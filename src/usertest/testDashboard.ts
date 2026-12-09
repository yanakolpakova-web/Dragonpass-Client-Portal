import type { Dashboard } from '../app/types';

// A custom dashboard for the participant to land on. The system five can be
// shared and exported but never edited or deleted, so on one of those the
// actions under test are two rather than four — and the icon row's premise is
// a row of four. This is the only data the test build adds.
export const TEST_DASHBOARD: Dashboard = {
  id: 'ut-partner-performance',
  name: 'Partner Performance',
  description: 'Lounge partner performance',
  isSystem: false,
  widgets: [
    'w-engagement-rate',
    'w-entitlement-util',
    'w-active-members',
    'w-gmv',
    'w-channel-distribution',
    'w-orders-by-category',
  ],
  layout: {
    'w-engagement-rate': 3,
    'w-entitlement-util': 3,
    'w-active-members': 3,
    'w-gmv': 3,
  },
  createdAt: '2025-01-01',
  updatedAt: '2025-03-01',
  isDirty: false,
};
