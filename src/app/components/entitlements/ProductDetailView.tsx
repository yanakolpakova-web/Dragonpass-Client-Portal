import { ArrowLeft, ArrowSquareOut, DeviceMobile, Globe, CurrencyDollar, Star, TrendUp, Shield, MapPin, Clock, Users, CreditCard, Calendar, Package } from '@phosphor-icons/react';
import { productIcon } from './productIcons';
import { CATALOG_PRODUCTS } from './catalogData';
import type { Product } from '../../types/portalTypes';
import { Badge, type BadgeTone } from '../shared/Badge';
import { Button } from '../shared/Button';
import { IconBox } from '../shared/IconBox';
import { Card } from '../shared/Card';
import { BODY_STRONG } from '../shared/typeStyles';

// The feature bullets inside a product page, which are their own vocabulary —
// a globe, a price, a shield. The product's own glyph comes from
// `productIcon`, the one map the whole app shares.
const featureIcon: Record<string, React.ElementType> = {
  Globe, CurrencyDollar, Star, TrendUp, Shield, MapPin, Clock, Users, CreditCard,
  Calendar, DeviceMobile,
};

const statusLabels: Record<string, string> = {
  active: 'ACTIVE',
  available: 'AVAILABLE',
  payg: 'PAY AS YOU GO',
  requested: 'REQUESTED',
};

interface ProductDetailViewProps {
  slug: string;
  onBack: () => void;
  backLabel?: string;
}

// PAYG was not in Yana's list of 11 Dec. Warning keeps the amber it already
// wore, so this maps without inventing anything - worth her ruling on.
const PRODUCT_TONE: Record<string, BadgeTone> = {
  active: 'success',
  available: 'neutral',
  inactive: 'neutral',
  requested: 'warning',
  payg: 'warning',
};

export function ProductDetailView({ slug, onBack, backLabel = 'Back to Product Modules' }: ProductDetailViewProps) {
  const product = CATALOG_PRODUCTS.find(p => p.slug === slug);
  if (!product) return null;

  const ProductIcon = productIcon(product.icon);

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-3xl mx-auto px-6 py-6">
        {/* Back link */}
        <Button variant="text" onClick={onBack} className="mb-6">
          <ArrowLeft size={14} />
          {backLabel}
        </Button>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <IconBox icon={ProductIcon} />
            <div>
              <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">
                {product.name}
              </h1>
              <p className="text-[14px] text-[color:var(--text-tertiary)]">{product.shortDescription}</p>
            </div>
          </div>
          <Badge tone={PRODUCT_TONE[product.clientStatus]} className="px-2.5 py-1 text-[12px]">
            {statusLabels[product.clientStatus]}
          </Badge>
        </div>

        <div className="h-px bg-[color:var(--border-default)] mb-8" />

        {/* Video overview */}
        <section className="mb-8">
          <h2 className="font-bold text-[16px] text-[color:var(--text-primary)] mb-3">How It Works</h2>
          <div className="rounded-xl overflow-hidden border border-[color:var(--border-default)] bg-[#000] aspect-video">
            <iframe
              src="https://www.youtube.com/embed/dQw4w9WgXcQ"
              title={`How ${product.name} works`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </section>

        {/* Overview */}
        <section className="mb-8">
          <h2 className="font-bold text-[16px] text-[color:var(--text-primary)] mb-3">Overview</h2>
          <p className="text-[14px] text-[color:var(--text-secondary)] leading-relaxed">
            {product.fullDescription}
          </p>
        </section>

        {/* Key Benefits */}
        <section className="mb-8">
          <h2 className="font-bold text-[16px] text-[color:var(--text-primary)] mb-4">Key Benefits</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {product.benefits.map((benefit, i) => {
              const BenefitIcon = featureIcon[benefit.icon] || Star;
              return (
                <Card>
                  <div className="p-4">
                  <IconBox icon={BenefitIcon} className="mb-3" />
                  <h4 className={`${BODY_STRONG} mb-1`}>
                    {benefit.title}
                  </h4>
                  <p className="text-[12px] text-[color:var(--text-tertiary)] leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Integration Guide */}
        <section className="mb-8">
          <h2 className="font-bold text-[16px] text-[color:var(--text-primary)] mb-3">Integration Guide</h2>
          <div className="bg-[color:var(--surface-subtle)] rounded-xl border border-[color:var(--border-default)] p-5">
            <p className="text-[14px] text-[color:var(--text-secondary)] leading-relaxed">
              {product.integrationGuide}
            </p>
          </div>
        </section>

        {/* CTA row */}
        <div className="flex items-center gap-4 pt-2 pb-8">
          <Button variant="outlined" onClick={() => window.open(product.documentationUrl, '_blank')} className="h-auto py-2.5 px-4 gap-2 text-[14px] text-[color:var(--text-primary)]">
            View API Documentation
            <ArrowSquareOut size={13} />
          </Button>

          {product.clientStatus === 'available' && (
            <Button variant="primary">Request This Product</Button>
          )}
          {product.clientStatus === 'active' && (
            <Button variant="primary" onClick={onBack}>Manage Entitlements</Button>
          )}
          {product.clientStatus === 'requested' && (
            <button
              disabled
              className="px-4 py-2.5 rounded-lg bg-[color:var(--surface-disabled)] border border-[color:var(--border-default)] text-[color:var(--text-disabled)] font-medium text-[14px] cursor-not-allowed"
            >
              Requested — Pending Review
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
