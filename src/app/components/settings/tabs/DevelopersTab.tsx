import { ApiDocsCard } from '../developers/ApiDocsCard';
import { ApiKeysSection } from '../developers/ApiKeysSection';
import { ProductionAccessSection } from '../developers/ProductionAccessSection';
import { WebhooksSection } from '../developers/WebhooksSection';

export function DevelopersTab() {
  return (
    <div className="py-6 space-y-8">
      <div>
        <h2 className="font-bold text-[24px] text-[color:var(--text-primary)]">Developers</h2>
        <p className="text-[14px] text-[color:var(--text-tertiary)]">
          API keys, documentation and webhooks for your integration.
        </p>
      </div>
      <ApiDocsCard />
      <ApiKeysSection />
      <ProductionAccessSection />
      <WebhooksSection />
    </div>
  );
}
