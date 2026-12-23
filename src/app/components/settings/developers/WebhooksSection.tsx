import { WebhooksLogo } from '@phosphor-icons/react';
import { SectionHeading } from '../../shared/SectionHeading';
import { Badge } from '../../shared/Badge';
import { ComingSoon } from '../../shared/ComingSoon';

export function WebhooksSection() {
  return (
    <div>
      <SectionHeading>
        Webhooks
        <Badge tone="neutral" className="ml-2">Coming Soon</Badge>
      </SectionHeading>
      <p className="text-[14px] text-[color:var(--text-tertiary)] mb-3">
        Configure webhook endpoints for real-time event delivery.
      </p>
      <ComingSoon
        icon={<WebhooksLogo size={24} className="text-[color:var(--icon-secondary)] mx-auto mb-2" />}
        message="Webhook configuration will be available in a future release."
        className="p-6"
      />
    </div>
  );
}
