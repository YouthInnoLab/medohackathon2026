import type { UserAttribute } from '@/types/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface AttributeStatsProps {
  attributes: UserAttribute[];
}

export default function AttributeStats({ attributes }: AttributeStatsProps) {
  const maxValue = 999;

  const getAttributeColor = (name: string) => {
    switch (name) {
      case 'Intellect':
        return 'text-chart-1';
      case 'Strength':
        return 'text-chart-4';
      case 'Spirit':
        return 'text-chart-2';
      case 'Creativity':
        return 'text-chart-3';
      default:
        return 'text-primary';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">Attributes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {attributes.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">
            Complete quests to gain attributes
          </p>
        ) : (
          attributes.map((attr) => (
            <div key={attr.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{attr.attribute?.icon}</span>
                  <span className="font-medium">{attr.attribute?.name}</span>
                </div>
                <span className={`font-semibold ${getAttributeColor(attr.attribute?.name || '')}`}>
                  {attr.value}
                </span>
              </div>
              <Progress value={(attr.value / maxValue) * 100} className="h-2" />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
