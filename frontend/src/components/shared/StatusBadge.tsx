import React from 'react';

type BadgeTone = 'lime' | 'green' | 'orange' | 'muted' | 'deep';

const TONE_CLASSES: Record<BadgeTone, string> = {
  lime: 'bg-voltage-lime/15 text-voltage-lime border-voltage-lime/40',
  green: 'bg-voltage-green/15 text-voltage-green border-voltage-green/40',
  orange: 'bg-voltage-orange/15 text-voltage-orange border-voltage-orange/40',
  muted: 'bg-forest-secondary text-ink-muted border-forest-border',
  deep: 'bg-forest-deep text-ink-main border-voltage-green/35',
};

interface StatusBadgeProps {
  tone?: BadgeTone;
  label: string;
  dot?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  tone = 'muted',
  label,
  dot = false,
  className = '',
}) => {
  const dotColor =
    tone === 'lime'
      ? 'bg-voltage-lime'
      : tone === 'green'
        ? 'bg-voltage-green'
        : tone === 'orange'
          ? 'bg-voltage-orange'
          : 'bg-ink-muted';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider ${TONE_CLASSES[tone]} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
      {label}
    </span>
  );
};
