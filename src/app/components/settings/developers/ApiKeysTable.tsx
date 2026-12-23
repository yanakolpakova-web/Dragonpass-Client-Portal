import { useState } from 'react';
import { Badge } from '../../shared/Badge';
import { IconButton } from '../../shared/IconButton';
import { Copy, Check, DownloadSimple } from '@phosphor-icons/react';
import type { ApiKey } from '../../../types/portalTypes';
import { copyToClipboard } from '../../shared/copyToClipboard';
import { BODY_STRONG } from '../../shared/typeStyles';
import { cn } from '../../shared/cn';
import { Table, type Column } from '../../shared/Table';

interface ApiKeysTableProps {
  keys: ApiKey[];
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    // The key itself is never echoed back into the toast.
    copyToClipboard(value, 'API key copied');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <IconButton
      variant="text"
      icon={copied ? Check : Copy}
      aria-label={copied ? 'Copied' : 'Copy to clipboard'}
      title={copied ? 'Copied!' : 'Copy to clipboard'}
      onClick={handleCopy}
      className={copied ? 'text-[color:var(--status-success-text)]' : undefined}
    />
  );
}

function DownloadButton({ apiKey }: { apiKey: ApiKey }) {
  const disabled = !apiKey.fullKey;

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!apiKey.fullKey) return;
    const blob = new Blob([apiKey.fullKey], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${apiKey.name.replace(/\s+/g, '-').toLowerCase()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <IconButton
      variant="text"
      icon={DownloadSimple}
      aria-label="Download key"
      disabled={disabled}
      title={disabled ? 'Key not available for download' : 'Download key'}
      onClick={handleDownload}
    />
  );
}

// Dates read the same as everywhere else in the portal: 12 Mar 2026.
function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// A revoked key's row reads as switched off, name included.
const tone = (key: ApiKey) =>
  key.status === 'revoked' ? 'text-[color:var(--text-disabled)]' : 'text-[color:var(--text-primary)]';

const COLUMNS: Column<ApiKey>[] = [
  {
    title: 'Name',
    width: 126,
    pinned: 'left',
    cell: key => <span className={cn(BODY_STRONG, tone(key))}>{key.name}</span>,
  },
  {
    title: 'Key',
    width: 252,
    grow: 2,
    cell: key => <code className={`block font-mono truncate pr-4 ${tone(key)}`}>{key.maskedKey}</code>,
  },
  { title: 'Created', width: 126, cell: key => <span className={tone(key)}>{formatDate(key.createdAt)}</span> },
  { title: 'Last Used', width: 126, cell: key => <span className={tone(key)}>{key.lastUsedAt || 'Never'}</span> },
  {
    title: 'Status',
    width: 116,
    grow: 0,
    cell: key => (
      <Badge tone={key.status === 'active' ? 'success' : 'error'}>
        {key.status === 'active' ? 'Active' : 'Revoked'}
      </Badge>
    ),
  },
  {
    title: '',
    // 1px divider + 16 + two 36px buttons and the 4 between them + 16.
    width: 109,
    grow: 0,
    pinned: 'right',
    cell: key => (
      <div className="flex items-center gap-1 justify-end">
        <CopyButton value={key.fullKey || key.maskedKey} />
        <DownloadButton apiKey={key} />
      </div>
    ),
  },
];

export function ApiKeysTable({ keys }: ApiKeysTableProps) {
  return (
    <Table
      columns={COLUMNS}
      rows={keys}
      rowKey={key => key.id}
      empty="No API keys for this environment."
    />
  );
}
