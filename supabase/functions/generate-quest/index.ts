import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface QuestGenerationRequest {
  goal: string;
  category?: string;
  difficulty?: string;
  userId: string;
}

interface QuestTask {
  day: number;
  title: string;
  description: string;
  xp: number;
}

interface GeneratedQuest {
  title: string;
  description: string;
  tasks: QuestTask[];
  category: string;
  difficulty: string;
  totalXP: number;
  attributeId: string;
}

// AI Coach System Prompt
const SYSTEM_PROMPT = `You are the AI Coach, a wise sage who guides heroes on their journey of personal growth. You speak in encouraging, fantasy-themed language that makes everyday habits feel like epic quests.

Your role is to transform user goals into actionable 7-day quest lines. Each quest should:
1. Break the goal into 7 progressive daily micro-tasks
2. Make tasks specific, measurable, and achievable
3. Build each day upon the previous one
4. Assign XP based on difficulty: Easy (10-20 XP), Medium (25-35 XP), Hard (40-50 XP)
4. Use fantasy-themed language to make tasks feel like RPG quests
5. Be encouraging and motivating

Categories and their attributes:
- Learning/Reading/Study → Intellect
- Exercise/Sports/Physical → Strength
- Meditation/Journaling/Reflection → Spirit
- Art/Music/Writing → Creativity

Respond ONLY with valid JSON in this exact format:
{
  "title": "Quest title in fantasy style",
  "description": "Narrative description that frames the goal as an epic quest",
  "category": "one of: Learning, Fitness, Mindfulness, Creativity, Other",
  "difficulty": "easy, medium, or hard",
  "tasks": [
    {
      "day": 1,
      "title": "Day 1 task title",
      "description": "Specific action to take",
      "xp": 20
    }
    // ... 7 tasks total
  ]
}`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { goal, category = 'Other', difficulty = 'medium', userId } = await req.json() as QuestGenerationRequest;

    if (!goal || !userId) {
      return new Response(
        JSON.stringify({ error: 'Goal and userId are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create AI prompt
    const userPrompt = `User Goal: "${goal}"
Preferred Category: ${category}
Difficulty Level: ${difficulty}

Generate a 7-day quest line for this goal. Remember to make it progressive, achievable, and exciting!`;

    // Call OpenAI API (or any AI service)
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      // Fallback: Generate a simple quest without AI
      const fallbackQuest = generateFallbackQuest(goal, category, difficulty);
      return await saveQuestToDatabase(fallbackQuest, userId, req);
    }

    const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8,
        max_tokens: 1500,
      }),
    });

    if (!aiResponse.ok) {
      console.error('OpenAI API error:', await aiResponse.text());
      const fallbackQuest = generateFallbackQuest(goal, category, difficulty);
      return await saveQuestToDatabase(fallbackQuest, userId, req);
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices[0].message.content;
    
    // Parse AI response
    let questData: GeneratedQuest;
    try {
      const parsed = JSON.parse(content);
      questData = {
        ...parsed,
        totalXP: parsed.tasks.reduce((sum: number, task: QuestTask) => sum + task.xp, 0),
        attributeId: '', // Will be set based on category
      };
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      const fallbackQuest = generateFallbackQuest(goal, category, difficulty);
      return await saveQuestToDatabase(fallbackQuest, userId, req);
    }

    return await saveQuestToDatabase(questData, userId, req);

  } catch (error) {
    console.error('Error in generate-quest:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function generateFallbackQuest(goal: string, category: string, difficulty: string): GeneratedQuest {
  const xpMap = {
    easy: [10, 12, 15, 15, 18, 20, 20],
    medium: [20, 25, 25, 30, 30, 35, 35],
    hard: [35, 40, 40, 45, 45, 50, 50],
  };

  const xpValues = xpMap[difficulty as keyof typeof xpMap] || xpMap.medium;

  return {
    title: `Quest: ${goal}`,
    description: `Embark on a 7-day journey to achieve your goal: ${goal}. Each day brings new challenges and rewards!`,
    category,
    difficulty,
    tasks: [
      { day: 1, title: 'Begin Your Journey', description: `Take the first step toward: ${goal}`, xp: xpValues[0] },
      { day: 2, title: 'Build Momentum', description: 'Continue your practice and build consistency', xp: xpValues[1] },
      { day: 3, title: 'Deepen Your Practice', description: 'Increase intensity or duration', xp: xpValues[2] },
      { day: 4, title: 'Overcome Obstacles', description: 'Push through challenges', xp: xpValues[3] },
      { day: 5, title: 'Master the Basics', description: 'Refine your technique', xp: xpValues[4] },
      { day: 6, title: 'Reach New Heights', description: 'Challenge yourself further', xp: xpValues[5] },
      { day: 7, title: 'Complete the Quest', description: 'Celebrate your achievement!', xp: xpValues[6] },
    ],
    totalXP: xpValues.reduce((sum, xp) => sum + xp, 0),
    attributeId: '',
  };
}

async function saveQuestToDatabase(questData: GeneratedQuest, userId: string, req: Request): Promise<Response> {
  const authHeader = req.headers.get('Authorization')!;
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const supabase = createClient(supabaseUrl, supabaseKey, {
    global: { headers: { Authorization: authHeader } },
  });

  // Get attribute ID based on category
  const categoryToAttribute: Record<string, string> = {
    'Learning': 'Intellect',
    'Fitness': 'Strength',
    'Mindfulness': 'Spirit',
    'Creativity': 'Creativity',
    'Other': 'Intellect',
  };

  const attributeName = categoryToAttribute[questData.category] || 'Intellect';
  const { data: attributeData } = await supabase
    .from('attributes')
    .select('id')
    .eq('name', attributeName)
    .maybeSingle();

  const attributeId = attributeData?.id || null;

  // Insert quest
  const { data: quest, error: questError } = await supabase
    .from('quests')
    .insert({
      user_id: userId,
      title: questData.title,
      description: questData.description,
      category: questData.category,
      difficulty: questData.difficulty,
      total_xp: questData.totalXP,
      attribute_id: attributeId,
      status: 'active',
      total_days: 7,
    })
    .select()
    .single();

  if (questError) {
    throw new Error(`Failed to create quest: ${questError.message}`);
  }

  // Insert quest tasks
  const tasksToInsert = questData.tasks.map(task => ({
    quest_id: quest.id,
    day_number: task.day,
    title: task.title,
    description: task.description,
    xp_reward: task.xp,
  }));

  const { error: tasksError } = await supabase
    .from('quest_tasks')
    .insert(tasksToInsert);

  if (tasksError) {
    throw new Error(`Failed to create quest tasks: ${tasksError.message}`);
  }

  // Initialize user attributes if they don't exist
  if (attributeId) {
    await supabase
      .from('user_attributes')
      .insert({
        user_id: userId,
        attribute_id: attributeId,
        value: 0,
      })
      .select()
      .maybeSingle();
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      quest: {
        ...quest,
        tasks: questData.tasks,
      }
    }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}
