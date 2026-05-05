import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Flame, Target, TrendingUp } from 'lucide-react';

export default function Progress() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    totalQuests: 0,
    completedQuests: 0,
    activeQuests: 0,
    totalXP: 0,
    currentStreak: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      try {
        const { count: totalCount } = await supabase
          .from('quests')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        const { count: completedCount } = await supabase
          .from('quests')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('status', 'completed');

        const { count: activeCount } = await supabase
          .from('quests')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('status', 'active');

        const { data: streakData } = await supabase
          .from('quests')
          .select('current_streak')
          .eq('user_id', user.id)
          .order('current_streak', { ascending: false })
          .limit(1)
          .maybeSingle();

        setStats({
          totalQuests: totalCount || 0,
          completedQuests: completedCount || 0,
          activeQuests: activeCount || 0,
          totalXP: profile?.total_xp || 0,
          currentStreak: streakData?.current_streak || 0,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user, profile]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
        <Skeleton className="h-12 w-full bg-muted" />
        <Skeleton className="h-96 w-full bg-muted" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-balance">Progress & Analytics</h1>
        <p className="text-muted-foreground text-pretty">
          Track your journey and celebrate your achievements
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Quests</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{stats.totalQuests}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Trophy className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{stats.completedQuests}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalQuests > 0
                ? `${Math.round((stats.completedQuests / stats.totalQuests) * 100)}% completion rate`
                : 'No quests yet'}
            </p>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Flame className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{stats.currentStreak}</div>
            <p className="text-xs text-muted-foreground">Days in a row</p>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total XP</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{stats.totalXP}</div>
            <p className="text-xs text-muted-foreground">Level {profile?.level || 1}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Your Journey</CardTitle>
          <CardDescription className="text-pretty">
            Keep up the great work! Every quest completed brings you closer to your goals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Active Quests</span>
              <span className="text-2xl font-semibold">{stats.activeQuests}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Completion Rate</span>
              <span className="text-2xl font-semibold">
                {stats.totalQuests > 0
                  ? `${Math.round((stats.completedQuests / stats.totalQuests) * 100)}%`
                  : '0%'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
