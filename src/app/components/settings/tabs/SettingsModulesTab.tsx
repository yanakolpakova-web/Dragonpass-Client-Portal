import { AirplaneTilt, Buildings, Couch, Car, ForkKnife, Lightning, SimCard, Ticket, Heart } from '@phosphor-icons/react';
import { Card } from '../../shared/Card';
import { IconBox } from '../../shared/IconBox';
import { Badge, type BadgeTone } from '../../shared/Badge';
import { CATALOG_PRODUCTS } from '../../entitlements/catalogData';

// The modules shown here, with the icon each one keeps across the product.
// Status is never written down twice: it comes from the same catalog entry
// the Benefits page reads, so the two screens can't drift apart.
const MODULES = [
  { icon: AirplaneTilt, slug: 'flights' },
  { icon: Buildings, slug: 'hotels' },
  { icon: Couch, slug: 'airport-lounge' },
  { icon: Car, slug: 'airport-transfer' },
  { icon: ForkKnife, slug: 'airport-dining' },
  { icon: Lightning, slug: 'fast-track' },
  { icon: SimCard, slug: 'esims' },
  { icon: Ticket, slug: 'tickets' },
  { icon: Heart, slug: 'health-wellness' },
];

// Whether the module is live under the contract. Pay-as-you-go counts as
// active here — the billing model is only called out on the Benefits page.
const STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  active: { label: 'Active', tone: 'success' },
  payg: { label: 'Active', tone: 'success' },
  requested: { label: 'Requested', tone: 'warning' },
  available: { label: 'Inactive', tone: 'neutral' },
};

export function SettingsModulesTab() {
  return (
    <div className="py-6">
      <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">Product Modules</h1>
      <p className="text-[14px] text-[color:var(--text-tertiary)] mb-4">
        Product modules activated under your contract.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {MODULES.map(mod => {
          const Icon = mod.icon;
          const product = CATALOG_PRODUCTS.find(p => p.slug === mod.slug)!;
          const status = STATUS[product.clientStatus];
          return (
            <Card key={mod.slug}>
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <IconBox icon={Icon} />
                  <span className="font-medium text-[14px] text-[color:var(--text-primary)] truncate">
                    {product.name}
                  </span>
                </div>
                <Badge tone={status.tone} className="shrink-0 whitespace-nowrap">
                  {status.label}
                </Badge>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
