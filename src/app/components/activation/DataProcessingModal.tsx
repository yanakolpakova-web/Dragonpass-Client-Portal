import { useEffect, useState } from 'react';
import { ShieldCheck, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { IconBox } from '../shared/IconBox';
import { Button } from '../shared/Button';
import { CONTROL_BASE } from '../shared/fieldStyles';
import { cn } from '../ui/utils';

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
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="sm:max-w-[640px] p-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-5 border-b border-[#e5e7eb]">
          <div className="flex items-start gap-3">
            <IconBox>
              <ShieldCheck size={18} className="text-[#0a2333]" />
            </IconBox>
            <div className="min-w-0">
              <DialogTitle className="font-['Cabin',sans-serif] font-bold text-[18px] text-[#0a2333] text-left">
                Data Processing &amp; Privacy Agreement
              </DialogTitle>
              <DialogDescription className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] text-left">
                Please review before uploading user data
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="px-6 py-5 max-h-[55vh] overflow-y-auto">
          <ol className="space-y-4">
            {TERMS.map((term, i) => (
              <li key={term.heading} className="flex items-start gap-3">
                <span className="w-6 h-6 shrink-0 rounded-full bg-[#f1f5f9] flex items-center justify-center font-['Cabin',sans-serif] font-semibold text-[11px] text-[#45556c]">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-['Cabin',sans-serif] font-semibold text-[14px] text-[#0a2333]">
                    {term.heading}
                  </h3>
                  <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] leading-relaxed mt-0.5">
                    {term.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <label className="mt-5 flex items-start gap-3 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-4 py-3.5 cursor-pointer">
            <button
              type="button"
              role="checkbox"
              aria-checked={agreed}
              onClick={() => setAgreed(v => !v)}
              className={cn(
                CONTROL_BASE,
                'w-[18px] h-[18px] shrink-0 mt-0.5 rounded flex items-center justify-center cursor-pointer',
                agreed && 'bg-[#0a2333] border-[#0a2333] hover:border-[#0a2333]',
              )}
            >
              {agreed && <Check size={12} className="text-white" strokeWidth={3} />}
            </button>
            <span className="font-['Cabin',sans-serif] font-medium text-[13px] text-[#0a2333] leading-relaxed">
              {CONSENT_LABEL}
            </span>
          </label>
        </div>

        <div className="px-6 py-4 border-t border-[#e5e7eb] flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!agreed} onClick={onAgree}>
            Agree &amp; Continue
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
