import type { ReactNode } from 'react';

type Tone = 'teal' | 'amber' | 'crimson' | 'slate';

const TONE_CLASSES: Record<Tone, string> = {
  teal: 'bg-teal-50 text-[#0F766E] border-teal-200',
  amber: 'bg-amber-50 text-[#B45309] border-amber-200',
  crimson: 'bg-rose-50 text-[#BE123C] border-rose-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function resolveStatusTone(value: string): Tone {
  switch (value) {
    case 'Audit_Ready':
    case 'Fresh':
    case 'Approved':
    case 'Allowed':
    case 'Bindable - Preferred':
    case 'Built':
    case 'On_Track':
    case 'PASS':
    case 'Verified':
      return 'teal';
    case 'Pending_Review':
    case 'Expiring_Soon':
    case 'Conditional - Surcharge':
    case 'Draft':
    case 'Draft_Evidence':
    case 'Due_Soon':
    case 'ConfigUpdated':
      return 'amber';
    case 'Stale_Expired':
    case 'Rejected_Gap':
    case 'Blocked':
    case 'Rejected':
    case 'Declined - Remediation Required':
    case 'Overdue_POAM':
    case 'FAIL':
    case 'Not built':
      return 'crimson';
    default:
      return 'slate';
  }
}

export function StatusBadge({
  label,
  tone,
  children,
}: {
  label?: string;
  tone?: Tone;
  children?: ReactNode;
}) {
  const display = label ?? (typeof children === 'string' ? children : '');
  const resolved = tone ?? resolveStatusTone(display);
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium border rounded whitespace-nowrap leading-tight ${TONE_CLASSES[resolved]}`}
    >
      {children ?? label}
    </span>
  );
}
