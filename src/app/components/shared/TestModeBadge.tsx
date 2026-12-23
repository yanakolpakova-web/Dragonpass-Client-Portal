import { Tag } from 'antd';
import { useEnvironment } from '../../contexts/EnvironmentContext';

// Amber, from the approved scale: test data is a real but temporary state, the
// same reading the warning badges carry.
export function TestModeBadge() {
  const { isTestMode } = useEnvironment();
  if (!isTestMode) return null;

  return (
    <Tag variant="filled" style={{ background: 'var(--badge-warning-bg)', color: 'var(--badge-warning-text)', border: 'none', display: 'inline-flex', alignItems: 'center', height: 18 }} className="font-semibold">
      TEST
    </Tag>
  );
}
