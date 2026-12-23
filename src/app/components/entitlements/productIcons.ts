import {
  AirplaneTilt, Buildings, Couch, Car, ForkKnife, Lightning,
  SimCard, Ticket, Heart, Shuffle, Package,
} from '@phosphor-icons/react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { CATALOG_PRODUCTS } from './catalogData';

/**
 * One product, one glyph — in one place.
 *
 * There were five copies of this map (EntitlementCard, EntitlementDetailPage,
 * AddBenefitModal, ProductDetailView, BenefitsFlow), and every one of them was
 * keyed by **Phosphor** names while the catalog data still carried the
 * **Lucide** names the prototype was drawn with. Only `Car`, `Ticket`, `Heart`
 * and `Shuffle` happen to be spelled the same in both libraries, so those four
 * resolved and the other six — `Plane`, `Building2`, `Sofa`, `Smartphone`,
 * `Zap`, `UtensilsCrossed` — fell through to the `|| DeviceMobile` fallback.
 * That is why a lounge, a hotel, a flight and a restaurant all wore a phone
 * (Yana, 18 Dec, who spotted it on eSIMs).
 *
 * The data now names the Phosphor icon it wants, and this is the only map. An
 * unknown name falls back to a neutral `Package` — something that reads as "a
 * product we have no glyph for", which is what it is. The old `DeviceMobile`
 * fallback was a lie that looked like a design.
 */
const BY_NAME: Record<string, PhosphorIcon> = {
  AirplaneTilt,  // flights
  Buildings,     // hotels
  Couch,         // airport lounge
  Car,           // airport transfer
  ForkKnife,     // airport dining
  Lightning,     // fast track
  SimCard,       // eSIMs
  Ticket,        // tickets
  Heart,         // health & wellness
  Shuffle,       // swappable entitlement
};

/**
 * `SimCard`, not `DeviceMobile`: an eSIM is a SIM, and the phone glyph is what
 * the **Dragonpass App** channel wears. Two different things two steps apart
 * in Settings were wearing one glyph (Yana, 18 Dec).
 */
export function productIcon(name: string): PhosphorIcon {
  return BY_NAME[name] ?? Package;
}

/**
 * The same glyph, found by the product's slug — which is what a row, a
 * membership template or an activity line carries. The catalog is the one
 * place a slug and an icon are tied together.
 */
export function productIconForSlug(slug: string): PhosphorIcon {
  return productIcon(CATALOG_PRODUCTS.find(p => p.slug === slug)?.icon ?? '');
}
