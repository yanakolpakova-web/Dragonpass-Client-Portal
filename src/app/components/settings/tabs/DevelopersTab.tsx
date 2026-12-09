import { ApiDocsCard } from '../developers/ApiDocsCard';
import { ApiKeysSection } from '../developers/ApiKeysSection';
import { ProductionAccessSection } from '../developers/ProductionAccessSection';
import { WebhooksSection } from '../developers/WebhooksSection';

export function DevelopersTab() {
  return (
    <div className="py-6 space-y-8">
      <div>
        <h2 className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333]">Developers</h2>
        <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282]">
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
