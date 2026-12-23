import { useEffect, useState } from 'react';
import { ShieldCheck } from '@phosphor-icons/react';
import { Modal, MODAL_LG } from '../shared/Modal';
import { IconBox } from '../shared/IconBox';
import { Button } from '../shared/Button';
import { Checkbox } from '../shared/Checkbox';
import { BODY_STRONG } from '../shared/typeStyles';

const TERMS = [
  {
    heading: 'Data collected',
    body: 'The email addresses, names and membership tier in your file are personal data (PII) of your end users.',
  },
  {
    heading: 'Purpose of processing',
    body: 'Dragonpass processes this data solely to validate records, generate activation codes and links, and send activation emails on your behalf.',
  },
  {
    heading: 'Your authorization',
    body: 'You confirm you are authorized to share this data with Dragonpass and have a lawful basis, including any required consent from the individuals listed.',
  },
  {
    heading: 'Storage and security',
    body: 'Data is encrypted in transit and at rest, accessible only to authorized personnel, and retained only as long as needed for the program or as required by law.',
  },
  {
    heading: 'Data subject rights',
    body: 'You are responsible for handling access, correction and deletion requests from individuals. Contact the Dragonpass data protection team to action them.',
  },
];

const CONSENT_LABEL =
  'I have read and agree to the Data Processing & Privacy Agreement, and confirm I am authorized to upload this personal data.';

interface DataProcessingModalProps {
  open: boolean;
  onClose: () => void;
  onAgree: () => void;
}

export function DataProcessingModal({ open, onClose, onAgree }: DataProcessingModalProps) {
  const [agreed, setAgreed] = useState(false);

  // Consent is given per upload, so the box starts clear every time — a
  // deliberate choice, not an oversight. If it later needs to be remembered,
  // scope it to the session or record acceptance against the client; the only
  // change here is where `agreed` is seeded from.
  useEffect(() => {
    if (open) setAgreed(false);
  }, [open]);

  return (
    <Modal open={open} onClose={() => onClose()} width={MODAL_LG} label="Data processing">
        <div className="px-6 pt-6 pb-5 border-b border-[color:var(--border-default)]">
          <div className="flex items-start gap-3">
            <IconBox icon={ShieldCheck} />
            <div className="min-w-0">
              <h2 className="font-bold text-[20px] text-[color:var(--text-primary)] text-left">
                Data Processing &amp; Privacy Agreement
              </h2>
              <p className="text-[14px] text-[color:var(--text-tertiary)] text-left">
                Please review before uploading user data
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 max-h-[55vh] overflow-y-auto">
          <ol className="space-y-4">
            {TERMS.map((term, i) => (
              <li key={term.heading} className="flex items-start gap-3">
                <span className="w-6 h-6 shrink-0 rounded-full bg-[color:var(--badge-neutral-bg)] flex items-center justify-center font-semibold text-[12px] text-[color:var(--text-secondary)]">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className={BODY_STRONG}>
                    {term.heading}
                  </h3>
                  <p className="text-[14px] text-[color:var(--text-tertiary)] leading-relaxed mt-0.5">
                    {term.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <Checkbox
            checked={agreed}
            onChange={setAgreed}
            className="mt-5 flex w-full rounded-xl border border-[color:var(--border-default)] bg-[color:var(--surface-subtle)] px-4 py-3.5"
            label={
              <span className="font-medium text-[14px] text-[color:var(--text-primary)] leading-relaxed">
                {CONSENT_LABEL}
              </span>
            }
          />
        </div>

        <div className="px-6 py-4 border-t border-[color:var(--border-default)] flex items-center justify-end gap-3">
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!agreed} onClick={onAgree}>
            Agree &amp; Continue
          </Button>
        </div>
    </Modal>
  );
}
