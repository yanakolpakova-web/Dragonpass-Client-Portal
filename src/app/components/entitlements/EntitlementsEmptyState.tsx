import { Package } from '@phosphor-icons/react';
import { EmptyState } from '../shared/EmptyState';
import { Button } from '../shared/Button';

interface EntitlementsEmptyStateProps {
  onBrowseCategories: () => void;
  filtered?: boolean;
}

export function EntitlementsEmptyState({ onBrowseCategories, filtered = false }: EntitlementsEmptyStateProps) {
  return (
    <EmptyState
      icon={<Package size={28} className="text-[color:var(--text-tertiary)]" />}
      title={filtered ? 'No benefits found' : 'No active entitlements yet'}
      description={
        filtered
          ? 'Try adjusting your search or filter to find what you are looking for'
          : 'Browse the product modules in Settings to explore what is available and request entitlements for your account.'
      }
    >
      {!filtered && (
        <Button variant="primary" onClick={onBrowseCategories}>
          Browse Product Modules
        </Button>
      )}
    </EmptyState>
  );
}
