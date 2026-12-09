import { Plane, Building2, Sofa, Car, UtensilsCrossed, Zap, Smartphone, Ticket, Heart } from 'lucide-react';
import { Card } from '../../shared/Card';
import { IconBox } from '../../shared/IconBox';
import { Badge } from '../../shared/Badge';
import { CATALOG_PRODUCTS } from '../../entitlements/catalogData';

// The modules shown here, with the icon each one keeps across the product.
// Status is never written down twice: it comes from the same catalog entry
// the Benefits page reads, so the two screens can't drift apart.
const MODULES = [
  { icon: Plane, slug: 'flights' },
  { icon: Building2, slug: 'hotels' },
  { icon: Sofa, slug: 'airport-lounge' },
  { icon: Car, slug: 'airport-transfer' },
  { icon: UtensilsCrossed, slug: 'airport-dining' },
  { icon: Zap, slug: 'fast-track' },
  { icon: Smartphone, slug: 'esims' },
  { icon: Ticket, slug: 'tickets' },
  { icon: Heart, slug: 'health-wellness' },
];

// Whether the module is live under the contract. Pay-as-you-go counts as
// active here — the billing model is only called out on the Benefits page.
const STATUS: Record<string, { label: string; variant: 'confirmed' | 'pending' | 'inactive' }> = {
  active: { label: 'Active', variant: 'confirmed' },
  payg: { label: 'Active', variant: 'confirmed' },
  requested: { label: 'Requested', variant: 'pending' },
  available: { label: 'Inactive', variant: 'inactive' },
};

export function SettingsModulesTab() {
  return (
    <div className="py-6">
      <h2 className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333]">Product Modules</h2>
      <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] mb-4">
        Product modules activated under your contract.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {MODULES.map(mod => {
          const Icon = mod.icon;
          const product = CATALOG_PRODUCTS.find(p => p.slug === mod.slug)!;
          const status = STATUS[product.clientStatus];
          return (
            <Card key={mod.slug} padding="sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <IconBox size="sm">
                    <Icon size={16} className="text-[#45556c]" />
                  </IconBox>
                  <span className="font-['Cabin',sans-serif] font-medium text-[14px] text-[#0a2333] truncate">
                    {product.name}
                  </span>
                </div>
                <Badge variant={status.variant} className="shrink-0 whitespace-nowrap">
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
