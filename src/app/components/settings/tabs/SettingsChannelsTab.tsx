import { Smartphone, Globe, Cable, MessageCircle } from 'lucide-react';
import { Card } from '../../shared/Card';
import { IconBox } from '../../shared/IconBox';
import { Badge } from '../../shared/Badge';

// Icons match the channel types in the top bar's channel selector.
const CHANNELS = [
  { icon: Smartphone, name: 'Dragonpass App', status: 'Live', description: 'Dragonpass-branded mobile app experience for your members.' },
  { icon: Globe, name: 'H5', status: 'Live', description: 'H5 web portal experience for your members.' },
  { icon: Cable, name: 'Generic API', status: 'Live', description: 'Direct API integration with your own platform.' },
  { icon: MessageCircle, name: 'Eleva Beyond', status: 'Live', description: 'Chat-based concierge assistance for your members.' },
];

const badgeVariant: Record<string, 'confirmed' | 'inactive' | 'pending'> = {
  Live: 'confirmed',
  Inactive: 'inactive',
  Requested: 'pending',
};

export function SettingsChannelsTab() {
  return (
    <div className="py-6">
      <h2 className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333]">Channels</h2>
      <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] mb-4">
        Commercial channels enabled for your organization.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CHANNELS.map(channel => {
          const Icon = channel.icon;
          return (
            <Card key={channel.name}>
              <div className="flex items-start gap-3">
                <IconBox>
                  <Icon size={18} className="text-[#45556c]" />
                </IconBox>
                <div className="min-w-0 flex-1">
                  <h4 className="font-['Cabin',sans-serif] font-bold text-[15px] text-[#0a2333]">
                    {channel.name}
                  </h4>
                  <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] mt-1">
                    {channel.description}
                  </p>
                </div>
                <Badge variant={badgeVariant[channel.status] ?? 'pending'} className="shrink-0">
                  {channel.status}
                </Badge>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
