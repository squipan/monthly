import { PARTY_META } from '../constants';
import type { PartyId } from '../types';

interface Props {
  party: PartyId;
  label: string;
  size?: 'xs' | 'sm';
}

export function PartyPill({ party, label, size = 'xs' }: Props) {
  const meta = PARTY_META[party];
  const pad = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${pad}`}
      style={{
        backgroundColor: meta.bg,
        color: meta.color,
        border: `1px solid ${meta.border}`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.dot }}
      />
      {label}
    </span>
  );
}
