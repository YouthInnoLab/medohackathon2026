import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, Sparkles } from 'lucide-react';
import type { QuestCategory, QuestDifficulty, Quest, QuestTask } from '@/types/types';

export default function GoalInput() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [goal, setGoal] = useState('');
  const [category, setCategory] = useState<QuestCategory>('Other');
  const [difficulty, setDifficulty] = useState<QuestDifficulty>('medium');
  const [loading, setLoading] = useState(false);
  const [generatedQuest, setGeneratedQuest] = useState<(Quest & { tasks: QuestTask[] }) | null>(null);

  const handleGenerate = async () => {
    if (!goal.trim()) {
      toast.error('Please enter your goal');
      return;
    }

    if (!user) {
      toast.error('Please log in to create quests');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('generate-quest', {
        body: {
          goal: goal.trim(),
          category,
          difficulty,
          userId: user.id,
        },
      });

      if (error) {
        const errorMsg = await error?.context?.text();
        console.error('Edge function error:', errorMsg || error?.message);
        toast.error('Failed to generate quest. Please try again.');
        return;
      }

      if (data?.success && data?.quest) {
        setGeneratedQuest(data.quest);
        toast.success('Quest generated successfully!');
      } else {
        toast.error('Failed to generate quest. Please try again.');
      }
    } catch (error) {
      console.error('Error generating quest:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = () => {
    toast.success('Quest accepted! Redirecting to dashboard...');
    setTimeout(() => navigate('/dashboard'), 1000);
  };

  const handleRegenerate = () => {
    setGeneratedQuest(null);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-4 md:p-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-balance">Create Your Quest</h1>
        <p className="text-muted-foreground text-pretty">
          Share your goal and let the AI Coach transform it into an epic 7-day quest line
        </p>
      </div>

      {!generatedQuest ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-balance">What do you want to achieve?</CardTitle>
            <CardDescription className="text-pretty">
              Describe your goal in detail. The more specific you are, the better your quest will be.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="goal">Your Goal</Label>
              <Textarea
                id="goal"
                placeholder="e.g., I want to learn Python programming, improve my fitness, start a meditation practice..."
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                disabled={loading}
                rows={4}
                className="resize-none px-3"
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={(value) => setCategory(value as QuestCategory)} disabled={loading}>
                  <SelectTrigger id="category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Learning">Learning</SelectItem>
                    <SelectItem value="Fitness">Fitness</SelectItem>
                    <SelectItem value="Mindfulness">Mindfulness</SelectItem>
                    <SelectItem value="Creativity">Creativity</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select value={difficulty} onValueChange={(value) => setDifficulty(value as QuestDifficulty)} disabled={loading}>
                  <SelectTrigger id="difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={handleGenerate} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Your Quest...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Quest
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-balance">{generatedQuest.title}</CardTitle>
              <CardDescription className="text-pretty">{generatedQuest.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                  {generatedQuest.category}
                </span>
                <span className="rounded-full bg-accent/10 px-3 py-1 text-sm font-medium text-accent-foreground">
                  {generatedQuest.difficulty}
                </span>
                <span className="rounded-full bg-muted px-3 py-1 text-sm font-medium">
                  {generatedQuest.total_xp} XP
                </span>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">7-Day Quest Line</h3>
                <div className="space-y-2">
                  {generatedQuest.tasks?.map((task) => (
                    <div key={task.id} className="flex items-start gap-3 rounded-lg border p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {task.day_number}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="font-medium text-balance">{task.title}</p>
                        <p className="text-sm text-muted-foreground text-pretty">{task.description}</p>
                      </div>
                      <div className="shrink-0 text-sm font-medium text-accent">
                        +{task.xp_reward} XP
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3 md:flex-row">
            <Button onClick={handleAccept} className="flex-1">
              Accept Quest
            </Button>
            <Button onClick={handleRegenerate} variant="outline" className="flex-1">
              Regenerate Quest
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
