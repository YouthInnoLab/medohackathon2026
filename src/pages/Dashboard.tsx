import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import type { Quest, QuestTask, UserAttribute, DailyQuest } from '@/types/types';
import CharacterProfile from '@/components/dashboard/CharacterProfile';
import AttributeStats from '@/components/dashboard/AttributeStats';
import ActiveQuestsPanel from '@/components/dashboard/ActiveQuestsPanel';
import DailyQuestFeed from '@/components/dashboard/DailyQuestFeed';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [activeQuests, setActiveQuests] = useState<Quest[]>([]);
  const [dailyQuests, setDailyQuests] = useState<DailyQuest[]>([]);
  const [userAttributes, setUserAttributes] = useState<UserAttribute[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchDashboardData = async () => {
      try {
        // Fetch active quests
        const { data: questsData } = await supabase
          .from('quests')
          .select('*, attribute:attributes(*)')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .order('created_at', { ascending: false });

        if (questsData) {
          // Fetch tasks for each quest
          const questsWithTasks = await Promise.all(
            questsData.map(async (quest) => {
              const { data: tasksData } = await supabase
                .from('quest_tasks')
                .select('*')
                .eq('quest_id', quest.id)
                .order('day_number');

              return { ...quest, tasks: tasksData || [] };
            })
          );
          setActiveQuests(questsWithTasks);
        }

        // Fetch daily quests
        const today = new Date().toISOString().split('T')[0];
        const { data: dailyData } = await supabase
          .from('daily_quests')
          .select('*')
          .eq('user_id', user.id)
          .eq('quest_date', today)
          .order('created_at');

        setDailyQuests(dailyData || []);

        // Fetch user attributes
        const { data: attributesData } = await supabase
          .from('user_attributes')
          .select('*, attribute:attributes(*)')
          .eq('user_id', user.id);

        setUserAttributes(attributesData || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-8 p-4 md:p-8">
        <Skeleton className="h-48 w-full bg-muted" />
        <Skeleton className="h-64 w-full bg-muted" />
        <Skeleton className="h-64 w-full bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 md:p-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-balance">Welcome back, {profile?.username}</h1>
        <p className="text-muted-foreground text-pretty">
          Continue your journey of personal growth and achievement
        </p>
      </div>

      <CharacterProfile profile={profile} />

      <AttributeStats attributes={userAttributes} />

      <DailyQuestFeed dailyQuests={dailyQuests} onQuestComplete={() => window.location.reload()} />

      <ActiveQuestsPanel quests={activeQuests} />
    </div>
  );
}
