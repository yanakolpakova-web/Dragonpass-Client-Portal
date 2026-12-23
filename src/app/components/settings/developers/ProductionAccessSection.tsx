import { useState } from 'react';
import { Lock, CheckCircle } from '@phosphor-icons/react';
import { Modal, MODAL_SM } from '../../shared/Modal';
import { SectionHeading } from '../../shared/SectionHeading';
import { IconBox } from '../../shared/IconBox';
import { Button } from '../../shared/Button';
import type { ProductionAccessRequest } from '../../../types/portalTypes';
import { BODY_STRONG } from '../../shared/typeStyles';

export function ProductionAccessSection() {
  const [accessState, setAccessState] = useState<ProductionAccessRequest>({
    status: 'not_requested',
  });
  const [showRequestModal, setShowRequestModal] = useState(false);

  const handleSubmitRequest = () => {
    setAccessState({
      status: 'pending',
      requestedAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    });
    setShowRequestModal(false);
  };

  return (
    <div>
      <SectionHeading className="mb-4">Production Access</SectionHeading>

      {accessState.status === 'not_requested' && (
        <div className="bg-[color:var(--surface-default)] border border-[color:var(--border-default)] rounded-xl p-5">
          <div className="flex items-start gap-3">
            <IconBox icon={Lock} />
            <div className="flex-1">
              <h4 className={BODY_STRONG}>
                Production keys require approval
              </h4>
              <p className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
                Request production access when you're ready to go live. Your account manager will review and provision your production credentials.
              </p>
              <Button variant="primary" className="mt-4" onClick={() => setShowRequestModal(true)}>
                Request Production Access
              </Button>
            </div>
          </div>
        </div>
      )}

      {accessState.status === 'pending' && (
        <div className="bg-[color:var(--surface-default)] border border-[color:var(--border-default)] rounded-xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[color:var(--status-warning-bg-default)] flex items-center justify-center shrink-0">
              <Lock size={18} className="text-[color:var(--status-warning-action-hover)]" />
            </div>
            <div className="flex-1">
              <h4 className={BODY_STRONG}>
                Production access requested
              </h4>
              <p className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
                Requested on {accessState.requestedAt}. Your account manager will reach out to manage this.
              </p>
              <Button variant="primary" className="mt-4" disabled>
                Pending Review
              </Button>
            </div>
          </div>
        </div>
      )}

      {accessState.status === 'approved' && (
        <div className="bg-[color:var(--surface-default)] border border-[color:var(--border-default)] rounded-xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[color:var(--status-success-bg-default)] flex items-center justify-center shrink-0">
              <CheckCircle size={18} className="text-[color:var(--status-success-text)]" />
            </div>
            <div>
              <h4 className={BODY_STRONG}>
                Production access is active
              </h4>
              <p className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
                Your production API keys are available. Switch to the Production environment to view them.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Request confirmation modal */}
      <Modal
        open={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        width={MODAL_SM}
        label="Request production access"
      >
        <div className="px-6 pt-6">
          <h2 className="font-bold text-[20px] text-[color:var(--text-primary)]">
            Request Production Access?
          </h2>
          <p className="text-[14px] text-[color:var(--text-tertiary)] mt-1">
            Your account manager will be notified and will reach out to provision your production
            credentials. This typically takes 1-2 business days.
          </p>
        </div>
        <div className="flex justify-end gap-3 px-6 py-5 mt-5">
          <Button variant="outlined" onClick={() => setShowRequestModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmitRequest}>Submit Request</Button>
        </div>
      </Modal>
    </div>
  );
}
