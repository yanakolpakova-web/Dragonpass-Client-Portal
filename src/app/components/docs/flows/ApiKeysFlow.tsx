import type { Frame } from '../types';
import { DocFrame } from '../DocFrame';
import { DocPageShell } from '../DocPageShell';
import { PageHeader } from '../../shared/PageHeader';
import { ApiKeysTable } from '../../settings/developers/ApiKeysTable';
import { ApiDocsCard } from '../../settings/developers/ApiDocsCard';
import { WebhooksSection } from '../../settings/developers/WebhooksSection';
import { MOCK_API_KEYS } from '../../settings/developers/mockApiKeys';
import { Info, X, Lock, CheckCircle, Warning, Eye, ArrowClockwise, XCircle, Copy, Check } from '@phosphor-icons/react';

function SettingsShell({ env = 'test' as const, children }: { env?: 'test' | 'production'; children: React.ReactNode }) {
  return (
    <DocFrame environment={env}>
      <DocPageShell activeView="settings:developers" onNavigate={() => {}}>
        <div className="flex flex-col flex-1 overflow-hidden w-full max-w-[1440px] mx-auto">
          <PageHeader title="Settings" description="Manage your account, team, and developer settings" className="pb-0" />
          <div className="px-8 shrink-0">
            <div role="tablist" className="flex justify-start border-b border-[color:var(--border-default)] -mb-px">
              {[
                { value: 'channels', label: 'Channels' },
                { value: 'modules', label: 'Product Modules' },
                { value: 'team', label: 'Team' },
                { value: 'developers', label: 'Developers' },
                { value: 'general', label: 'General' },
              ].map(tab => {
                const active = tab.value === 'developers';
                return (
                  <button
                    key={tab.value}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    className={`flex-none whitespace-nowrap border-b-2 focus-visible:outline-none px-4 py-2.5 text-[14px] transition-colors ${
                      active
                        ? 'border-b-[#0a2333] text-[color:var(--text-primary)] font-semibold'
                        : 'border-b-transparent text-[color:var(--text-tertiary)] hover:text-[color:var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex-1 overflow-auto px-8">
            <div className="py-6 space-y-8">
              {children}
            </div>
          </div>
        </div>
      </DocPageShell>
    </DocFrame>
  );
}

function InfoBanner() {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl border border-[#8ec5ff] bg-[#eff6ff]">
      <Info size={16} className="text-[#155dfc] shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-[14px] text-[#193cb8]">
          These are your test credentials. Use them to integrate and test the Dragonpass API. When you're ready for production, request access below.
        </p>
      </div>
      <button className="w-5 h-5 flex items-center justify-center rounded hover:bg-[#dbeafe]">
        <X size={12} className="text-[#8ec5ff]" />
      </button>
    </div>
  );
}

function ConfirmDialog({ title, message, confirmLabel, variant = 'default' }: {
  title: string; message: string; confirmLabel: string; variant?: 'default' | 'destructive';
}) {
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-[420px] p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${variant === 'destructive' ? 'bg-[#ffe2e2]' : 'bg-[#fef3c6]'}`}>
            <Warning size={20} className={variant === 'destructive' ? 'text-[#9f0712]' : 'text-[#e17100]'} />
          </div>
          <div className="flex-1">
            <h3 className={`font-bold text-[16px] mb-1 ${variant === 'destructive' ? 'text-[#9f0712]' : 'text-[color:var(--text-primary)]'}`}>
              {title}
            </h3>
            <p className="text-[14px] text-[color:var(--text-tertiary)]">{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button className="h-9 px-4 rounded-lg border border-[color:var(--border-interactive)] font-medium text-[14px] text-[color:var(--text-primary)]">
            Cancel
          </button>
          <button className={`h-9 px-4 rounded-lg font-medium text-[14px] text-white ${
            variant === 'destructive' ? 'bg-[#c10007]' : 'bg-[#0a2333]'
          }`}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function KeyActionMenuOpen() {
  return (
    <div className="relative inline-block">
      <div className="w-8 h-8 flex items-center justify-center rounded-md bg-[color:var(--surface-tile)] text-[color:var(--text-primary)]">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="3" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="8" cy="13" r="1.5"/></svg>
      </div>
      <div className="absolute right-0 top-9 z-20 w-40 bg-white border border-[color:var(--border-default)] rounded-xl shadow-lg py-1">
        <div className="flex items-center gap-2.5 px-3 py-2 text-[14px] text-[color:var(--text-primary)]">
          <Eye size={13} className="text-[color:var(--text-tertiary)]" /> Reveal
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2 text-[14px] text-[color:var(--text-primary)]">
          <ArrowClockwise size={13} className="text-[color:var(--text-tertiary)]" /> Rotate
        </div>
        <div className="border-t border-[color:var(--border-default)] my-1" />
        <div className="flex items-center gap-2.5 px-3 py-2 text-[14px] text-[#c10007]">
          <XCircle size={13} className="text-[#c10007]" /> Revoke
        </div>
      </div>
    </div>
  );
}

function ProductionAccessState({ status }: { status: 'not_requested' | 'pending' | 'approved' }) {
  if (status === 'not_requested') {
    return (
      <div className="bg-[color:var(--surface-default)] border border-[color:var(--border-default)] rounded-xl p-6 flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-[color:var(--surface-tile)] flex items-center justify-center shrink-0">
          <Lock size={18} className="text-[color:var(--text-tertiary)]" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-[16px] text-[color:var(--text-primary)] mb-1">Production keys require approval</h4>
          <p className="text-[14px] text-[color:var(--text-tertiary)] mb-4">Request production access when you're ready to go live. Your account manager will review and approve.</p>
          <button className="bg-[#0a2333] text-white rounded-lg px-4 py-2 font-medium text-[14px]">
            Request Production Access
          </button>
        </div>
      </div>
    );
  }
  if (status === 'pending') {
    return (
      <div className="bg-[color:var(--surface-default)] border border-[color:var(--border-default)] rounded-xl p-6 flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-[#fef3c6] flex items-center justify-center shrink-0">
          <Lock size={18} className="text-[#e17100]" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-[16px] text-[color:var(--text-primary)] mb-1">Production access requested</h4>
          <p className="text-[14px] text-[color:var(--text-tertiary)] mb-4">Requested on 23 Mar 2026. Your account manager will reach out within 1–2 business days.</p>
          <button disabled className="bg-[color:var(--surface-disabled)] text-[color:var(--text-disabled)] rounded-lg px-4 py-2 font-medium text-[14px] cursor-not-allowed">
            Pending Review
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="bg-[color:var(--surface-default)] border border-[color:var(--border-default)] rounded-xl p-6 flex items-start gap-4">
      <div className="w-10 h-10 rounded-full bg-[#dcfce7] flex items-center justify-center shrink-0">
        <CheckCircle size={18} className="text-[#016630]" />
      </div>
      <div className="flex-1">
        <h4 className="font-semibold text-[16px] text-[color:var(--text-primary)] mb-1">Production access is active</h4>
        <p className="text-[14px] text-[color:var(--text-tertiary)]">Your production API keys are available. Switch to the Production environment to view them.</p>
      </div>
    </div>
  );
}

function RevealedKeyRow() {
  const key = MOCK_API_KEYS.find(k => k.type === 'secret')!;
  return (
    <div className="border border-[color:var(--border-default)] rounded-lg overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="bg-[color:var(--surface-table-header)] border-b border-[color:var(--border-default)]">
            <th className="text-left px-4 py-2 text-[12px] text-[color:var(--text-tertiary)] font-semibold uppercase tracking-wider">Name</th>
            <th className="text-left px-4 py-2 text-[12px] text-[color:var(--text-tertiary)] font-semibold uppercase tracking-wider">Key</th>
            <th className="text-left px-4 py-2 text-[12px] text-[color:var(--text-tertiary)] font-semibold uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="px-4 py-3 text-[14px] text-[color:var(--text-primary)]">{key.name}</td>
            <td className="px-4 py-3">
              <code className="font-mono text-[12px] text-[color:var(--text-primary)] bg-[#f1f5f9] px-2 py-1 rounded">{key.fullKey}</code>
            </td>
            <td className="px-4 py-3">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#dcfce7] text-[#016630]">active</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function CreateKeyStep1() {
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-[480px] p-6">
        <h2 className="font-bold text-[20px] text-[color:var(--text-primary)] mb-1">Create new API key</h2>
        <p className="text-[14px] text-[color:var(--text-tertiary)] mb-6">Generate a new API key for the test environment.</p>
        <div className="space-y-4">
          <div>
            <label className="text-[14px] text-[color:var(--text-primary)] font-medium block mb-1.5">Key name</label>
            <input type="text" placeholder="e.g. Production backend" className="w-full h-9 px-3 rounded-lg border border-[color:var(--border-default)] text-[14px] bg-[#f8fafc]" />
          </div>
          <div>
            <label className="text-[14px] text-[color:var(--text-primary)] font-medium block mb-1.5">Key type</label>
            <div className="h-9 px-3 flex items-center rounded-lg border border-[color:var(--border-default)] bg-[#f1f5f9] text-[14px] text-[color:var(--text-tertiary)]">Standard (full access)</div>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button className="h-9 px-4 rounded-lg border border-[color:var(--border-interactive)] font-medium text-[14px] text-[color:var(--text-primary)]">Cancel</button>
          <button disabled className="h-9 px-4 rounded-lg bg-[#0a2333] font-medium text-[14px] text-white opacity-50 cursor-not-allowed">Generate Key</button>
        </div>
      </div>
    </div>
  );
}

function CreateKeyStep2() {
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-[480px] p-6">
        <h2 className="font-bold text-[20px] text-[color:var(--text-primary)] mb-1">API key created</h2>
        <p className="text-[14px] text-[color:var(--text-tertiary)] mb-6">Copy your key now — you won't be able to see it again.</p>
        <div className="bg-[color:var(--surface-subtle)] rounded-lg p-3 flex items-center justify-between mb-4">
          <code className="font-mono text-[12px] text-[color:var(--text-primary)] break-all">dp_test_sk_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6</code>
          <div className="w-8 h-8 flex items-center justify-center rounded-md text-[#016630]">
            <Check size={14} />
          </div>
        </div>
        <label className="flex items-center gap-2 cursor-pointer mb-6">
          <input type="checkbox" checked readOnly className="rounded border-[color:var(--border-interactive)]" />
          <span className="text-[14px] text-[color:var(--text-primary)]">I have saved this key securely</span>
        </label>
        <div className="flex justify-end">
          <button className="h-9 px-4 rounded-lg bg-[#0a2333] font-medium text-[14px] text-white">Done</button>
        </div>
      </div>
    </div>
  );
}

export const apiKeysFrames: Frame[] = [
  {
    id: 'api-keys-table',
    title: 'Test Environment — Keys Table',
    description: 'Default view showing 2 API keys: publishable (visible) and secret (masked). Action menu (⋮) per row. All Settings tabs visible.',
    category: 'Key Management',
    render: () => (
      <SettingsShell env="test">
        <ApiDocsCard />
        <ApiKeysTable keys={MOCK_API_KEYS} />
        <ProductionAccessState status="not_requested" />
        <WebhooksSection />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-banner',
    title: 'First-Visit Info Banner',
    description: 'Blue info banner shown on first visit in test environment. Dismissible via X button. Appears above keys table.',
    category: 'Key Management',
    render: () => (
      <SettingsShell env="test">
        <ApiDocsCard />
        <div className="space-y-4">
          <InfoBanner />
          <ApiKeysTable keys={MOCK_API_KEYS} />
        </div>
        <ProductionAccessState status="not_requested" />
        <WebhooksSection />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-revealed',
    title: 'Secret Key — Revealed',
    description: 'Secret key fully visible after clicking "Reveal". Shows full key string in monospace.',
    category: 'Key Management',
    render: () => (
      <SettingsShell env="test">
        <ApiDocsCard />
        <RevealedKeyRow />
        <ProductionAccessState status="not_requested" />
        <WebhooksSection />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-create-step1',
    title: 'Create Key — Step 1',
    description: 'Modal with key name input and type selector. "Generate Key" button disabled until name is filled.',
    category: 'Key Creation',
    render: () => (
      <SettingsShell env="test">
        <ApiDocsCard />
        <ApiKeysTable keys={MOCK_API_KEYS} />
        <ProductionAccessState status="not_requested" />
        <WebhooksSection />
        <CreateKeyStep1 />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-create-step2',
    title: 'Create Key — Step 2',
    description: 'Key generated. Copy button shows check state. "Done" enabled after confirming key is saved.',
    category: 'Key Creation',
    render: () => (
      <SettingsShell env="test">
        <ApiDocsCard />
        <ApiKeysTable keys={MOCK_API_KEYS} />
        <ProductionAccessState status="not_requested" />
        <WebhooksSection />
        <CreateKeyStep2 />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-menu',
    title: 'Key Action Menu — Open',
    description: 'Row menu showing Reveal, Rotate, and Revoke options. Revoke is red with a divider above it.',
    category: 'Key Actions',
    render: () => (
      <SettingsShell env="test">
        <ApiDocsCard />
        <div className="space-y-4">
          <div className="flex items-start gap-6">
            <div>
              <h4 className="font-semibold text-[14px] text-[color:var(--text-primary)] uppercase tracking-wider mb-3">Action Menu</h4>
              <KeyActionMenuOpen />
            </div>
          </div>
          <ApiKeysTable keys={MOCK_API_KEYS} />
        </div>
        <ProductionAccessState status="not_requested" />
        <WebhooksSection />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-rotate',
    title: 'Rotate Confirmation',
    description: 'Confirmation dialog warning that rotating will invalidate the current key immediately.',
    category: 'Key Actions',
    render: () => (
      <SettingsShell env="test">
        <ApiDocsCard />
        <ApiKeysTable keys={MOCK_API_KEYS} />
        <ProductionAccessState status="not_requested" />
        <WebhooksSection />
        <ConfirmDialog
          title="Rotate API Key?"
          message="This will invalidate the current key immediately. Any integrations using this key will stop working. Are you sure?"
          confirmLabel="Rotate Key"
        />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-revoke',
    title: 'Revoke Confirmation',
    description: 'Red destructive dialog. Revoking is permanent and cannot be undone.',
    category: 'Key Actions',
    render: () => (
      <SettingsShell env="test">
        <ApiDocsCard />
        <ApiKeysTable keys={MOCK_API_KEYS} />
        <ProductionAccessState status="not_requested" />
        <WebhooksSection />
        <ConfirmDialog
          title="Revoke API Key?"
          message="This action is permanent and cannot be undone. Any integrations using this key will stop working immediately."
          confirmLabel="Revoke Key"
          variant="destructive"
        />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-prod-not-requested',
    title: 'Production — Not Requested',
    description: 'Lock icon with "Request Production Access" CTA button. Shown before user requests production keys.',
    category: 'Production Access',
    render: () => (
      <SettingsShell env="production">
        <ApiDocsCard />
        <ProductionAccessState status="not_requested" />
        <WebhooksSection />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-prod-pending',
    title: 'Production — Pending',
    description: 'Amber banner showing request is under review. CTA disabled with "Pending Review" label.',
    category: 'Production Access',
    render: () => (
      <SettingsShell env="production">
        <ApiDocsCard />
        <ProductionAccessState status="pending" />
        <WebhooksSection />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-prod-approved',
    title: 'Production — Approved',
    description: 'Green banner confirming production access is active. Prompts to switch to Production environment.',
    category: 'Production Access',
    render: () => (
      <SettingsShell env="production">
        <ApiDocsCard />
        <ProductionAccessState status="approved" />
        <ApiKeysTable keys={MOCK_API_KEYS} />
        <WebhooksSection />
      </SettingsShell>
    ),
  },
  {
    id: 'api-keys-empty',
    title: 'Empty Table',
    description: 'No API keys exist for the current environment. Centered placeholder text.',
    category: 'Empty States',
    render: () => (
      <SettingsShell env="production">
        <ApiDocsCard />
        <div className="border border-[color:var(--border-default)] rounded-lg p-8 text-center">
          <p className="text-[14px] text-[color:var(--text-tertiary)]">No API keys for this environment.</p>
        </div>
        <WebhooksSection />
      </SettingsShell>
    ),
  },
];
