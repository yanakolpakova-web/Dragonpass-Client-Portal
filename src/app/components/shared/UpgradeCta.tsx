import { Button } from './Button';

// The fifth mark: the one route out of every gated state.
//
// It always says the same thing and always does the same thing, because after
// the 2 Dec call there is no in-product request flow left to offer — no upgrade
// request, no queue, no "request received" status. Contract and payment happen
// offline through the account manager, and the portal's whole job is to name
// him. Keeping the string here rather than at each call site is what stops a
// second, friendlier-sounding route appearing on one screen.
//
// Trial *extensions* are deliberately not mentioned. They exist — an account
// manager can have the enablement team add days — but Yasin's decision is that
// the interface never says so.

export const UPGRADE_CTA_LABEL = 'Talk to your Account Manager';

interface UpgradeCtaProps {
  /** `inline` for the banner's single right-hand action; `secondary` for the modal. */
  variant?: 'inline' | 'secondary';
  onClick?: () => void;
  className?: string;
}

export function UpgradeCta({ variant = 'inline', onClick, className = '' }: UpgradeCtaProps) {
  if (variant === 'secondary') {
    return (
      <Button variant="outlined" onClick={onClick} className={`whitespace-nowrap ${className}`}>
        {UPGRADE_CTA_LABEL}
      </Button>
    );
  }
  // Never wraps. It is five words on one line or it is not this control: broken
  // across two it stops reading as a button and takes the row's height with it.
  return (
    <Button variant="text" onClick={onClick} className={`font-semibold whitespace-nowrap ${className}`}>
      {UPGRADE_CTA_LABEL}
    </Button>
  );
}
