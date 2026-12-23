import { Button, Input, Select, Modal, Tag, Alert, Card, Typography } from 'antd';
import { useState } from 'react';
import { CONTROL_BASE } from '../app/components/shared/fieldStyles';
import { BadgeCheck } from './BadgeCheck';
import { SharedCheck } from './SharedCheck';

/**
 * A dev-only harness for stage 1: every Ant component that the theme touches,
 * beside the prototype's current Tailwind version of the same thing, so the
 * two can be measured against each other rather than eyeballed.
 *
 * Not reachable from the app. Opened directly at /theme-check.html.
 */
const { Title, Text } = Typography;

function Row({ label, ant, now }: { label: string; ant: React.ReactNode; now: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[150px_1fr_1fr] gap-5 items-center py-4 border-b border-[color:var(--border-default)]">
      <div className="text-[12px] text-[color:var(--text-tertiary)]">{label}</div>
      <div data-ant>{ant}</div>
      <div data-now>{now}</div>
    </div>
  );
}

export function ThemeCheck() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[color:var(--surface-page)] p-10">
      <div className="max-w-[1180px] mx-auto">
        <h1 className="text-[28px] font-bold text-[color:var(--text-primary)] mb-1">Theme check</h1>
        <p className="text-[14px] text-[color:var(--text-tertiary)] mb-8">
          Ant with the theme applied, beside what the prototype renders today.
        </p>

        <BadgeCheck />
      <SharedCheck />

        <h2 className="text-[20px] font-bold text-[color:var(--text-primary)] mb-1">Stage 1 harness</h2>
        <p className="text-[14px] text-[color:var(--text-tertiary)] mb-6 max-w-[720px]">
          Written in stage 1, when nothing had been ported yet. The right-hand
          column hand-rolls what the prototype used to render, so it no longer
          says anything about the live components - those are Ant now. Kept for
          the type scale at the foot.
        </p>

        <div className="grid grid-cols-[150px_1fr_1fr] gap-5 pb-2 border-b-2 border-[#0a2333]">
          <div />
          <div className="text-[12px] font-semibold text-[color:var(--text-primary)] uppercase tracking-wider">Ant 6 + theme</div>
          <div className="text-[12px] font-semibold text-[color:var(--text-primary)] uppercase tracking-wider">Prototype today</div>
        </div>

        <Row label="Primary button"
          ant={<Button type="primary">Save changes</Button>}
          now={<button className="bg-[#0a2333] text-white rounded-lg h-9 px-4 text-[14px] font-medium">Save changes</button>} />
        <Row label="Default button"
          ant={<Button>Cancel</Button>}
          now={<button className={`${CONTROL_BASE} h-9 px-3 rounded-lg text-[14px] text-[color:var(--text-secondary)]`}>Cancel</button>} />
        <Row label="Danger button"
          ant={<Button danger type="primary">Delete</Button>}
          now={<button className="bg-[#9f0712] text-white rounded-lg h-9 px-4 text-[14px] font-medium">Delete</button>} />
        <Row label="Text field"
          ant={<Input placeholder="Search by name, ID…" style={{ width: 260 }} />}
          now={<input placeholder="Search by name, ID…" className={`${CONTROL_BASE} text-[color:var(--text-primary)] placeholder:text-[color:var(--text-tertiary)] h-9 w-[260px] rounded-lg px-3 text-[14px]`} />} />
        <Row label="Select"
          ant={<Select placeholder="Any status" style={{ width: 180 }}
                 options={[{ value: 'c', label: 'Confirmed' }, { value: 'p', label: 'Pending' }]} />}
          now={<div className={`${CONTROL_BASE} h-9 w-[180px] rounded-lg px-3 text-[14px] text-[color:var(--text-disabled)] flex items-center`}>Any status</div>} />
        <Row label="Status tags"
          ant={<div className="flex gap-2">
                 <Tag color="success">CONFIRMED</Tag><Tag color="warning">PENDING</Tag><Tag color="error">CANCELLED</Tag>
               </div>}
          now={<div className="flex gap-2 items-center">
                 <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#dcfce7] text-[#016630]">CONFIRMED</span>
                 <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#fef3c6] text-[#973c00]">PENDING</span>
                 <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#ffe2e2] text-[#9f0712]">CANCELLED</span>
               </div>} />
        <Row label="Alert"
          ant={<Alert type="error" showIcon title="Export failed" style={{ maxWidth: 320 }} />}
          now={<div className="bg-[#fef2f2] border border-[#ffc9c9] rounded-lg px-3 py-2 text-[14px] text-[#9f0712] max-w-[320px]">Export failed</div>} />
        <Row label="Card"
          ant={<Card title="Requests today" style={{ maxWidth: 240 }}><Text>1,284</Text></Card>}
          now={<div className="bg-white rounded-xl border border-[color:var(--border-default)] p-4 max-w-[240px]">
                 <div className="text-[16px] font-bold text-[color:var(--text-primary)] mb-1">Requests today</div>
                 <div className="text-[14px] text-[color:var(--text-primary)]">1,284</div></div>} />
        <Row label="Modal"
          ant={<><Button onClick={() => setOpen(true)}>Open modal</Button>
                 <Modal open={open} onCancel={() => setOpen(false)} onOk={() => setOpen(false)}
                   title="Discard changes?">This dashboard has unsaved changes.</Modal></>}
          now={<span className="text-[12px] text-[color:var(--text-disabled)]">see UnsavedChangesDialog</span>} />

        <div className="mt-10">
          <Title level={1}>Heading 1 — 28px</Title>
          <Title level={2}>Heading 2 — 24px</Title>
          <Title level={3}>Heading 3 — 20px</Title>
          <Title level={4}>Heading 4 — 16px</Title>
          <Text>Body text — 14px</Text>
        </div>
      </div>
    </div>
  );
}
