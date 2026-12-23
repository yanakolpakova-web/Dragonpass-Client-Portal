import { DeviceMobile, Globe, Plugs, ChatCircle } from '@phosphor-icons/react';
import { Card } from '../../shared/Card';
import { IconBox } from '../../shared/IconBox';
import { Badge, type BadgeTone } from '../../shared/Badge';

// Icons match the channel types in the top bar's channel selector.
const CHANNELS = [
  { icon: DeviceMobile, name: 'Dragonpass App', status: 'Live', description: 'Dragonpass-branded mobile app experience for your members.' },
  { icon: Globe, name: 'H5', status: 'Live', description: 'H5 web portal experience for your members.' },
  { icon: Plugs, name: 'Generic API', status: 'Live', description: 'Direct API integration with your own platform.' },
  { icon: ChatCircle, name: 'Eleva Beyond', status: 'Live', description: 'Chat-based concierge assistance for your members.' },
];

const channelTone: Record<string, BadgeTone> = {
  Live: 'success',
  Inactive: 'neutral',
  Requested: 'warning',
};

export function SettingsChannelsTab() {
  return (
    <div className="py-6">
      <h2 className="font-bold text-[24px] text-[color:var(--text-primary)]">Channels</h2>
      <p className="text-[14px] text-[color:var(--text-tertiary)] mb-4">
        Commercial channels enabled for your organization.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CHANNELS.map(channel => {
          const Icon = channel.icon;
          return (
            <Card key={channel.name}>
              <div className="p-5 flex items-start gap-3">
                <IconBox icon={Icon} />
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-[16px] text-[color:var(--text-primary)]">
                    {channel.name}
                  </h4>
                  <p className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
                    {channel.description}
                  </p>
                </div>
                <Badge tone={channelTone[channel.status] ?? 'warning'} className="shrink-0">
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
