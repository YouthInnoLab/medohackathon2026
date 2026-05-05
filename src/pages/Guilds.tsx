import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import type { Guild, GuildMember } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Plus, Crown } from 'lucide-react';
import { toast } from 'sonner';

export default function Guilds() {
  const { user } = useAuth();
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [myGuild, setMyGuild] = useState<Guild | null>(null);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newGuildName, setNewGuildName] = useState('');
  const [newGuildDescription, setNewGuildDescription] = useState('');

  useEffect(() => {
    if (!user) return;

    const fetchGuilds = async () => {
      try {
        // Fetch all guilds with member count
        const { data: guildsData } = await supabase
          .from('guilds')
          .select('*')
          .order('total_xp', { ascending: false });

        if (guildsData) {
          const guildsWithCounts = await Promise.all(
            guildsData.map(async (guild) => {
              const { count } = await supabase
                .from('guild_members')
                .select('*', { count: 'exact', head: true })
                .eq('guild_id', guild.id);

              const { data: memberData } = await supabase
                .from('guild_members')
                .select('*')
                .eq('guild_id', guild.id)
                .eq('user_id', user.id)
                .maybeSingle();

              return {
                ...guild,
                member_count: count || 0,
                is_member: !!memberData,
              };
            })
          );

          setGuilds(guildsWithCounts);

          const userGuild = guildsWithCounts.find((g) => g.is_member);
          setMyGuild(userGuild || null);
        }
      } catch (error) {
        console.error('Error fetching guilds:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGuilds();
  }, [user]);

  const handleCreateGuild = async () => {
    if (!user || !newGuildName.trim()) {
      toast.error('Please enter a guild name');
      return;
    }

    try {
      const { data: guildData, error: guildError } = await supabase
        .from('guilds')
        .insert({
          name: newGuildName.trim(),
          description: newGuildDescription.trim(),
          owner_id: user.id,
        })
        .select()
        .single();

      if (guildError) throw guildError;

      // Add creator as member
      const { error: memberError } = await supabase
        .from('guild_members')
        .insert({
          guild_id: guildData.id,
          user_id: user.id,
        });

      if (memberError) throw memberError;

      toast.success('Guild created successfully!');
      setCreateDialogOpen(false);
      setNewGuildName('');
      setNewGuildDescription('');
      window.location.reload();
    } catch (error) {
      console.error('Error creating guild:', error);
      toast.error('Failed to create guild');
    }
  };

  const handleJoinGuild = async (guildId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('guild_members')
        .insert({
          guild_id: guildId,
          user_id: user.id,
        });

      if (error) throw error;

      toast.success('Joined guild successfully!');
      window.location.reload();
    } catch (error) {
      console.error('Error joining guild:', error);
      toast.error('Failed to join guild');
    }
  };

  const handleLeaveGuild = async (guildId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('guild_members')
        .delete()
        .eq('guild_id', guildId)
        .eq('user_id', user.id);

      if (error) throw error;

      toast.success('Left guild successfully');
      window.location.reload();
    } catch (error) {
      console.error('Error leaving guild:', error);
      toast.error('Failed to leave guild');
    }
  };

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
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold text-balance">Guilds</h1>
          <p className="text-muted-foreground text-pretty">
            Join or create a guild to collaborate on quests with others
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Guild
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-balance">Create a New Guild</DialogTitle>
              <DialogDescription className="text-pretty">
                Start your own guild and invite others to join your quest
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="guildName">Guild Name</Label>
                <Input
                  id="guildName"
                  placeholder="Enter guild name"
                  value={newGuildName}
                  onChange={(e) => setNewGuildName(e.target.value)}
                  className="px-3"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="guildDescription">Description</Label>
                <Textarea
                  id="guildDescription"
                  placeholder="Describe your guild's purpose"
                  value={newGuildDescription}
                  onChange={(e) => setNewGuildDescription(e.target.value)}
                  rows={3}
                  className="resize-none px-3"
                />
              </div>
              <Button onClick={handleCreateGuild} className="w-full">
                Create Guild
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {myGuild && (
        <Card className="border-primary">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-balance">{myGuild.name}</CardTitle>
                  <Badge>Your Guild</Badge>
                </div>
                <CardDescription className="text-pretty">{myGuild.description}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {myGuild.member_count} / {myGuild.max_members} members
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-accent" />
                <span className="text-sm">{myGuild.total_xp} Total XP</span>
              </div>
            </div>
            <Button variant="outline" onClick={() => handleLeaveGuild(myGuild.id)}>
              Leave Guild
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Available Guilds</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {guilds
            .filter((guild) => !guild.is_member)
            .map((guild) => (
              <Card key={guild.id} className="h-full">
                <CardHeader>
                  <CardTitle className="text-balance">{guild.name}</CardTitle>
                  <CardDescription className="text-pretty">{guild.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {guild.member_count} / {guild.max_members}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Crown className="h-4 w-4 text-accent" />
                      <span>{guild.total_xp} XP</span>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleJoinGuild(guild.id)}
                    disabled={(guild.member_count ?? 0) >= guild.max_members}
                    className="w-full"
                  >
                    {(guild.member_count ?? 0) >= guild.max_members ? 'Full' : 'Join Guild'}
                  </Button>
                </CardContent>
              </Card>
            ))}
        </div>
      </div>
    </div>
  );
}
