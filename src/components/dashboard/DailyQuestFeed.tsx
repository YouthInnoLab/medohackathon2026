import { useState } from 'react';
import type { DailyQuest } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Calendar } from 'lucide-react';

interface DailyQuestFeedProps {
  dailyQuests: DailyQuest[];
  onQuestComplete: () => void;
}

export default function DailyQuestFeed({ dailyQuests, onQuestComplete }: DailyQuestFeedProps) {
  const { user } = useAuth();
  const [completing, setCompleting] = useState<string | null>(null);

  const handleComplete = async (quest: DailyQuest) => {
    if (!user) return;

    setCompleting(quest.id);

    try {
      // Update daily quest
      const { error: questError } = await supabase
        .from('daily_quests')
        .update({ is_completed: true, completed_at: new Date().toISOString() })
        .eq('id', quest.id);

      if (questError) throw questError;

      // Record completion
      await supabase.from('quest_completions').insert({
        user_id: user.id,
        quest_id: quest.quest_id,
        task_id: quest.task_id,
        xp_earned: quest.xp_reward,
      });

      // Update user level
      await supabase.rpc('update_user_level', {
        p_user_id: user.id,
        p_xp_gained: quest.xp_reward,
      });

      toast.success(`Daily quest completed! +${quest.xp_reward} XP`);
      onQuestComplete();
    } catch (error) {
      console.error('Error completing daily quest:', error);
      toast.error('Failed to complete quest');
    } finally {
      setCompleting(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <CardTitle className="text-balance">Today's Quests</CardTitle>
        </div>
        <CardDescription className="text-pretty">
          Complete these tasks to earn XP and maintain your streak
        </CardDescription>
      </CardHeader>
      <CardContent>
        {dailyQuests.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">
            No daily quests available. Create an active quest to receive daily tasks!
          </p>
        ) : (
          <div className="space-y-3">
            {dailyQuests.map((quest) => (
              <div
                key={quest.id}
                className={`flex items-start gap-3 rounded-lg border p-4 transition-colors ${
                  quest.is_completed ? 'bg-muted/50' : ''
                }`}
              >
                <Checkbox
                  checked={quest.is_completed}
                  onCheckedChange={() => !quest.is_completed && handleComplete(quest)}
                  disabled={quest.is_completed || completing === quest.id}
                  className="mt-1"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <p
                    className={`font-medium text-balance ${
                      quest.is_completed ? 'line-through text-muted-foreground' : ''
                    }`}
                  >
                    {quest.title}
                  </p>
                </div>
                <div className="shrink-0 text-sm font-medium text-accent">
                  +{quest.xp_reward} XP
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
