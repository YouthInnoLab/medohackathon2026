import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export default function Settings() {
  const { profile } = useAuth();

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-balance">Settings</h1>
        <p className="text-muted-foreground text-pretty">
          Manage your account preferences and quest settings
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Account Information</CardTitle>
          <CardDescription className="text-pretty">
            Your basic account details
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Username</Label>
            <Input value={profile?.username || ''} disabled className="px-3" />
          </div>
          <div className="space-y-2">
            <Label>Level</Label>
            <Input value={profile?.level || 1} disabled className="px-3" />
          </div>
          <div className="space-y-2">
            <Label>Total XP</Label>
            <Input value={profile?.total_xp || 0} disabled className="px-3" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Quest Preferences</CardTitle>
          <CardDescription className="text-pretty">
            Customize your quest experience
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dailyTime">Daily Quest Generation Time</Label>
            <Input
              id="dailyTime"
              type="time"
              defaultValue="06:00"
              className="px-3"
            />
            <p className="text-sm text-muted-foreground">
              Set when you want to receive your daily quests (default: 6:00 AM)
            </p>
          </div>
          <Button onClick={() => console.log('Save preferences')}>Save Preferences</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Notifications</CardTitle>
          <CardDescription className="text-pretty">
            Manage how you receive updates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Notification settings will be available in a future update
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
