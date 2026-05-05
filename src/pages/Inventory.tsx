import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import type { UserInventory, InventoryItem } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Crown, Map, Sparkles, Award } from 'lucide-react';
import { toast } from 'sonner';

export default function Inventory() {
  const { user } = useAuth();
  const [inventory, setInventory] = useState<UserInventory[]>([]);
  const [allItems, setAllItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchInventory = async () => {
      try {
        const { data: inventoryData } = await supabase
          .from('user_inventory')
          .select('*, item:inventory_items(*)')
          .eq('user_id', user.id);

        setInventory(inventoryData || []);

        const { data: itemsData } = await supabase
          .from('inventory_items')
          .select('*')
          .order('unlock_level');

        setAllItems(itemsData || []);
      } catch (error) {
        console.error('Error fetching inventory:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, [user]);

  const handleEquip = async (inventoryId: string, currentlyEquipped: boolean) => {
    try {
      const { error } = await supabase
        .from('user_inventory')
        .update({ is_equipped: !currentlyEquipped })
        .eq('id', inventoryId);

      if (error) throw error;

      toast.success(currentlyEquipped ? 'Item unequipped' : 'Item equipped');
      window.location.reload();
    } catch (error) {
      console.error('Error equipping item:', error);
      toast.error('Failed to equip item');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'avatar':
        return <Crown className="h-5 w-5" />;
      case 'map':
        return <Map className="h-5 w-5" />;
      case 'effect':
        return <Sparkles className="h-5 w-5" />;
      case 'badge':
        return <Award className="h-5 w-5" />;
      default:
        return <Crown className="h-5 w-5" />;
    }
  };

  const renderItems = (type: string) => {
    const userItems = inventory.filter((inv) => inv.item?.item_type === type);
    const availableItems = allItems.filter((item) => item.item_type === type);

    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {availableItems.map((item) => {
          const userItem = userItems.find((inv) => inv.item_id === item.id);
          const isUnlocked = !!userItem;

          return (
            <Card key={item.id} className={`h-full ${!isUnlocked ? 'opacity-50' : ''}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {getIcon(item.item_type)}
                    <CardTitle className="text-lg text-balance">{item.name}</CardTitle>
                  </div>
                  {item.is_rare && (
                    <Badge className="bg-accent text-accent-foreground">Rare</Badge>
                  )}
                </div>
                <CardDescription className="text-pretty">{item.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-muted-foreground">
                  Unlock Level: {item.unlock_level}
                </div>
                {isUnlocked ? (
                  <Button
                    onClick={() => handleEquip(userItem.id, userItem.is_equipped)}
                    variant={userItem.is_equipped ? 'default' : 'outline'}
                    className="w-full"
                  >
                    {userItem.is_equipped ? 'Equipped' : 'Equip'}
                  </Button>
                ) : (
                  <Button disabled onClick={() => {}} className="w-full">
                    Locked
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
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
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-balance">Inventory & Rewards</h1>
        <p className="text-muted-foreground text-pretty">
          View and manage your unlocked rewards and achievements
        </p>
      </div>

      <Tabs defaultValue="avatar" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="avatar">Avatar</TabsTrigger>
          <TabsTrigger value="map">Maps</TabsTrigger>
          <TabsTrigger value="effect">Effects</TabsTrigger>
          <TabsTrigger value="badge">Badges</TabsTrigger>
        </TabsList>
        <TabsContent value="avatar" className="mt-6">
          {renderItems('avatar')}
        </TabsContent>
        <TabsContent value="map" className="mt-6">
          {renderItems('map')}
        </TabsContent>
        <TabsContent value="effect" className="mt-6">
          {renderItems('effect')}
        </TabsContent>
        <TabsContent value="badge" className="mt-6">
          {renderItems('badge')}
        </TabsContent>
      </Tabs>
    </div>
  );
}
