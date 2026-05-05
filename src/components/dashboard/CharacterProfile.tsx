import type { Profile } from '@/types/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { User } from 'lucide-react';

interface CharacterProfileProps {
  profile: Profile | null;
}

export default function CharacterProfile({ profile }: CharacterProfileProps) {
  if (!profile) return null;

  const calculateXPForLevel = (level: number) => {
    return 100 + (level - 1) * 50;
  };

  const xpNeeded = calculateXPForLevel(profile.level);
  const progressPercentage = (profile.current_level_xp / xpNeeded) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">Your Character</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center gap-4 md:flex-row">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-primary/10">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt="Avatar"
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <User className="h-12 w-12 text-primary" />
            )}
          </div>
          <div className="flex-1 min-w-0 space-y-3 text-center md:text-left">
            <div>
              <h3 className="text-2xl font-semibold text-balance">{profile.username}</h3>
              <p className="text-sm text-muted-foreground">Level {profile.level} Hero</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">XP Progress</span>
                <span className="text-muted-foreground">
                  {profile.current_level_xp} / {xpNeeded} XP
                </span>
              </div>
              <Progress value={progressPercentage} className="h-3" />
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border p-4 text-center">
            <p className="text-sm text-muted-foreground">Level</p>
            <p className="text-2xl font-semibold">{profile.level}</p>
          </div>
          <div className="rounded-lg border p-4 text-center">
            <p className="text-sm text-muted-foreground">Total XP</p>
            <p className="text-2xl font-semibold">{profile.total_xp}</p>
          </div>
          <div className="rounded-lg border p-4 text-center">
            <p className="text-sm text-muted-foreground">Next Level</p>
            <p className="text-2xl font-semibold">{xpNeeded - profile.current_level_xp}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
