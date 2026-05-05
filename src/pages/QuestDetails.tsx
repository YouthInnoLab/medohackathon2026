import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import type { Quest, QuestTask } from '@/types/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { ArrowLeft, Flame, Trophy } from 'lucide-react';

export default function QuestDetails() {
  const { questId } = useParams<{ questId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quest, setQuest] = useState<Quest | null>(null);
  const [tasks, setTasks] = useState<QuestTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !questId) return;

    const fetchQuest = async () => {
      try {
        const { data: questData } = await supabase
          .from('quests')
          .select('*, attribute:attributes(*)')
          .eq('id', questId)
          .eq('user_id', user.id)
          .maybeSingle();

        if (questData) {
          setQuest(questData);

          const { data: tasksData } = await supabase
            .from('quest_tasks')
            .select('*')
            .eq('quest_id', questId)
            .order('day_number');

          setTasks(tasksData || []);
        }
      } catch (error) {
        console.error('Error fetching quest:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuest();
  }, [user, questId]);

  const handleTaskComplete = async (task: QuestTask) => {
    if (!user || !quest) return;

    try {
      // Update task completion
      const { error: taskError } = await supabase
        .from('quest_tasks')
        .update({ is_completed: true, completed_at: new Date().toISOString() })
        .eq('id', task.id);

      if (taskError) throw taskError;

      // Record completion
      await supabase.from('quest_completions').insert({
        user_id: user.id,
        quest_id: quest.id,
        task_id: task.id,
        xp_earned: task.xp_reward,
      });

      // Update user level and XP
      await supabase.rpc('update_user_level', {
        p_user_id: user.id,
        p_xp_gained: task.xp_reward,
      });

      // Update user attribute
      if (quest.attribute_id) {
        const attributeGain = Math.floor(task.xp_reward / 10);
        const { data: existingAttr } = await supabase
          .from('user_attributes')
          .select('*')
          .eq('user_id', user.id)
          .eq('attribute_id', quest.attribute_id)
          .maybeSingle();

        if (existingAttr) {
          await supabase
            .from('user_attributes')
            .update({ value: existingAttr.value + attributeGain })
            .eq('id', existingAttr.id);
        }
      }

      // Update quest progress
      const completedCount = tasks.filter((t) => t.is_completed).length + 1;
      const { error: questError } = await supabase
        .from('quests')
        .update({
          days_completed: completedCount,
          current_streak: quest.current_streak + 1,
        })
        .eq('id', quest.id);

      if (questError) throw questError;

      toast.success(`Task completed! +${task.xp_reward} XP`);
      
      // Refresh data
      window.location.reload();
    } catch (error) {
      console.error('Error completing task:', error);
      toast.error('Failed to complete task');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
        <Skeleton className="h-12 w-full bg-muted" />
        <Skeleton className="h-64 w-full bg-muted" />
      </div>
    );
  }

  if (!quest) {
    return (
      <div className="mx-auto max-w-4xl p-4 md:p-8">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">Quest not found</p>
            <Button onClick={() => navigate('/dashboard')} className="mt-4">
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completedTasks = tasks.filter((t) => t.is_completed).length;
  const progressPercentage = (completedTasks / tasks.length) * 100;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <Button variant="ghost" onClick={() => navigate('/dashboard')} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Dashboard
      </Button>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex-1 min-w-0 space-y-2">
              <CardTitle className="text-2xl text-balance">{quest.title}</CardTitle>
              <CardDescription className="text-pretty">{quest.description}</CardDescription>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Badge variant="outline">{quest.category}</Badge>
              <Badge variant="outline">{quest.difficulty}</Badge>
              {quest.is_boss_battle && (
                <Badge className="bg-destructive text-destructive-foreground">
                  Boss Battle
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Progress</span>
              <span className="text-muted-foreground">
                {completedTasks} / {tasks.length} tasks completed
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <Trophy className="h-5 w-5 text-accent" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-muted-foreground">Total XP</p>
                <p className="font-semibold">{quest.total_xp}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <Flame className="h-5 w-5 text-primary" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-muted-foreground">Current Streak</p>
                <p className="font-semibold">{quest.current_streak} days</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {quest.attribute?.icon || '⭐'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-muted-foreground">Attribute</p>
                <p className="font-semibold">{quest.attribute?.name || 'None'}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold">Quest Tasks</h3>
            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-start gap-3 rounded-lg border p-4 transition-colors ${
                    task.is_completed ? 'bg-muted/50' : ''
                  }`}
                >
                  <Checkbox
                    checked={task.is_completed}
                    onCheckedChange={() => !task.is_completed && handleTaskComplete(task)}
                    disabled={task.is_completed}
                    className="mt-1"
                  />
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {task.day_number}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className={`font-medium text-balance ${task.is_completed ? 'line-through text-muted-foreground' : ''}`}>
                      {task.title}
                    </p>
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
    </div>
  );
}
