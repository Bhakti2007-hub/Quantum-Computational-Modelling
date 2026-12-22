import React from 'react';
import { Info } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

interface PhaseBannerProps {
  targetPhase: number;
  title: string;
  description: string;
}

export const PhaseBanner: React.FC<PhaseBannerProps> = ({ targetPhase, title, description }) => {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-voltage-orange/35 bg-forest-secondary/90 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-voltage-orange" />
        <div>
          <p className="text-xs font-semibold tracking-wide text-ink-main">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{description}</p>
        </div>
      </div>
      <StatusBadge tone="orange" label={`Phase ${targetPhase} Engine`} className="shrink-0 self-start sm:self-center" />
    </div>
  );
};
