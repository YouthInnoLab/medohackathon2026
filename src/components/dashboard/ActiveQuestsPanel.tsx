import { useNavigate } from 'react-router-dom';
import type { Quest } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, Flame } from 'lucide-react';

interface ActiveQuestsPanelProps {
  quests: Quest[];
}

export default function ActiveQuestsPanel({ quests }: ActiveQuestsPanelProps) {
  const navigate = useNavigate();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-balance">Active Quests</CardTitle>
            <CardDescription className="text-pretty">
              Your ongoing adventures and challenges
            </CardDescription>
          </div>
          <Button onClick={() => navigate('/goal-input')}>Create New Quest</Button>
        </div>
      </CardHeader>
      <CardContent>
        {quests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="mb-4 text-muted-foreground">No active quests yet</p>
            <Button onClick={() => navigate('/goal-input')}>Start Your First Quest</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {quests.map((quest) => {
              const completedTasks = quest.tasks?.filter((t) => t.is_completed).length || 0;
              const totalTasks = quest.tasks?.length || quest.total_days;
              const progressPercentage = (completedTasks / totalTasks) * 100;

              return (
                <div
                  key={quest.id}
                  className="flex flex-col gap-4 rounded-lg border p-4 md:flex-row md:items-center"
                >
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-balance">{quest.title}</h3>
                        {quest.is_boss_battle && (
                          <Badge className="bg-destructive text-destructive-foreground">
                            Boss Battle
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground text-pretty">
                        {quest.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Flame className="h-4 w-4 text-primary" />
                        <span>{quest.current_streak} day streak</span>
                      </div>
                      <span className="text-muted-foreground">
                        {completedTasks} / {totalTasks} tasks
                      </span>
                      <Badge variant="outline">{quest.category}</Badge>
                    </div>

                    <div className="space-y-1">
                      <Progress value={progressPercentage} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        {Math.round(progressPercentage)}% complete
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={() => navigate(`/quest/${quest.id}`)}
                    variant="outline"
                    className="shrink-0"
                  >
                    View Quest
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
