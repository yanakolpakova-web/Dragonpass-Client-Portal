import { ArrowRight } from '@phosphor-icons/react';
import type { Entitlement, Product } from '../../types/portalTypes';
import { Badge } from '../shared/Badge';
import type { BadgeTone } from '../shared/Badge';
import { IconBox } from '../shared/IconBox';
import { benefitTags, usageRingColor } from './benefitStatus';
import { Card } from '../shared/Card';
import { productIcon } from './productIcons';

interface EntitlementCardProps {
  entitlement: Entitlement;
  onClick: (id: string) => void;
}

function DonutArc({ pct, size = 64, unlimited = false }: { pct: number; size?: number; unlimited?: boolean }) {
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - 8) / 2;
  const circumference = 2 * Math.PI * r;
  const filled = Math.min(pct / 100, 1) * circumference;
  const color = usageRingColor(pct);
  const isComplete = pct >= 100;

  if (unlimited) {
    return (
      <div className="shrink-0 relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute inset-0">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--status-info-bg-default)" strokeWidth="6" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <svg width="29" height="19" viewBox="-1 -1 26 14" fill="none">
            <path
              d="M12 6C12 6 9.5 1 5.5 1C2.46 1 0 3.24 0 6C0 8.76 2.46 11 5.5 11C9.5 11 12 6 12 6ZM12 6C12 6 14.5 11 18.5 11C21.54 11 24 8.76 24 6C24 3.24 21.54 1 18.5 1C14.5 1 12 6 12 6Z"
              className="stroke-[color:var(--status-info-bg-default)]"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M12 6C12 6 9.5 1 5.5 1C2.46 1 0 3.24 0 6C0 8.76 2.46 11 5.5 11C9.5 11 12 6 12 6ZM12 6C12 6 14.5 11 18.5 11C21.54 11 24 8.76 24 6C24 3.24 21.54 1 18.5 1C14.5 1 12 6 12 6Z"
              className="stroke-[color:var(--status-info-accent)]"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              style={{
                strokeDasharray: '20 46',
                strokeDashoffset: 0,
                animation: 'infinitySnake 2s linear infinite',
              }}
            />
            <style>{`
              @keyframes infinitySnake {
                from { stroke-dashoffset: 0; }
                to   { stroke-dashoffset: -66; }
              }
            `}</style>
          </svg>
        </div>
      </div>
    );
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border-default)" strokeWidth="6" />
      <circle
        cx={cx} cy={cy} r={r} fill="none"
        stroke={color} strokeWidth="6"
        strokeDasharray={`${filled} ${circumference}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      {isComplete ? (
        <path
          d={`M${cx - 9.5} ${cy - 1} l7 7 l12 -12`}
          stroke="var(--icon-secondary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"
        />
      ) : (
        <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--text-tertiary)">
          {pct.toFixed(0)}%
        </text>
      )}
    </svg>
  );
}

export function EntitlementCard({ entitlement, onClick }: EntitlementCardProps) {
  const Icon = productIcon(entitlement.productIcon);
  const hasCap = entitlement.cap !== null && entitlement.cap !== undefined;
  const pct = hasCap ? Math.min(100, (entitlement.used / entitlement.cap!) * 100) : 0;
  const tags = benefitTags(entitlement);

  return (
    <Card
      onClick={() => onClick(entitlement.id)}
      aria-label={`Open ${entitlement.productName}`}
      className="group"
    >
      <div className="p-6 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <IconBox icon={Icon} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-[16px] text-[color:var(--text-primary)] leading-tight truncate">
                {entitlement.productName}
              </h3>
              {tags.map(t => (
                <Badge key={t.label} tone={t.tone}>{t.label}</Badge>
              ))}
            </div>
            <p className="font-normal text-[12px] text-[color:var(--text-tertiary)] mt-0.5 truncate">
              {entitlement.description}
            </p>
          </div>
        </div>
        <ArrowRight
          size={16}
          className="shrink-0 mt-1 text-[color:var(--icon-secondary)] transition-colors group-hover:text-[color:var(--text-primary)]"
        />
      </div>

      <div className="flex items-center gap-4 pt-6">
        {hasCap ? <DonutArc pct={pct} /> : <DonutArc pct={0} unlimited />}
        <div className="min-w-0">
          <div className="font-bold text-[24px] leading-none text-[color:var(--text-primary)] tracking-tight">
            {entitlement.used.toLocaleString()}
          </div>
          <div className="font-normal text-[14px] text-[color:var(--text-tertiary)] mt-2">
            {hasCap ? (
              /* AC-12: "X of Y remaining", remaining value in bold. */
              <>
                <span className="font-semibold text-[color:var(--text-primary)]">
                  {entitlement.remaining.toLocaleString()}
                </span>
                {' '}of {entitlement.allocation.toLocaleString()} remaining
              </>
            ) : (
              /* AC-14 */
              'redemptions this period'
            )}
          </div>
        </div>
      </div>

      </div>
    </Card>
  );
}

// Cards for categories with no entitlement behind them: rendered from the
// catalogue, with no ring, usage or balance.
function PlaceholderCard({
  product,
  disabled = false,
  badges = [],
  note,
  onClick,
}: {
  product: Product;
  disabled?: boolean;
  badges?: { label: string; tone: BadgeTone }[];
  note: string;
  onClick?: () => void;
}) {
  const Icon = productIcon(product.icon);

  return (
    <Card
      onClick={onClick}
      aria-label={onClick ? product.name : undefined}
    >
      <div className="p-6 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <IconBox icon={Icon} disabled={disabled} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className={`font-bold text-[16px] leading-tight truncate ${disabled ? 'text-[color:var(--text-disabled)]' : 'text-[color:var(--text-primary)]'}`}>
                {product.name}
              </h3>
              {badges.map(b => (
                <Badge key={b.label} tone={b.tone}>{b.label}</Badge>
              ))}
            </div>
            <p className={`text-[12px] mt-0.5 truncate ${disabled ? 'text-[color:var(--text-disabled)]' : 'text-[color:var(--text-tertiary)]'}`}>
              {product.shortDescription}
            </p>
          </div>
        </div>
      </div>

      {/* min-h matches the height of the usage block on an active card, so both
          card types come out the same size. */}
      <div className="flex items-center gap-4 pt-6 min-h-[88px]">
        <p className={`text-[14px] ${disabled ? 'text-[color:var(--text-disabled)]' : 'text-[color:var(--text-tertiary)]'}`}>{note}</p>
      </div>
      </div>
    </Card>
  );
}

// AC-07: a Dragonpass category this channel does not carry.
export function InactiveCategoryCard({ product, onClick }: { product: Product; onClick?: () => void }) {
  return (
    <PlaceholderCard
      product={product}
      onClick={onClick}
      disabled
      badges={[{ label: 'Inactive', tone: 'neutral' }]}
      note="This category is not available for this channel."
    />
  );
}

// AC-16: pay-as-you-go category — no points are issued, so there is no ring,
// usage volume or balance to show.
export function PayAsYouGoCard({ product, onClick }: { product: Product; onClick?: () => void }) {
  return (
    <PlaceholderCard
      product={product}
      onClick={onClick}
      badges={[
        { label: 'Active', tone: 'success' },
        { label: 'Pay as you go', tone: 'warning' },
      ]}
      note="This product module is provided to users on a pay-as-you-go basis."
    />
  );
}
