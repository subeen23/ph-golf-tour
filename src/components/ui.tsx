"use client";

import { Minus, Plus } from "lucide-react";

/** Clean modern golf-flag mark (leaf-green pennant on a soft tint tile). */
export function Crest({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      data-testid="brand-crest"
    >
      <rect x="1" y="1" width="34" height="34" rx="11" fill="var(--brand-soft)" />
      <path d="M12.5 8.5v19" stroke="var(--fairway)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M13.8 9.4l11.6 4.1-11.6 4.6z" fill="var(--fairway)" />
      <ellipse cx="12.5" cy="27.6" rx="5.4" ry="1.7" fill="var(--fairway)" opacity="0.18" />
      <circle cx="24.4" cy="24.6" r="3" fill="var(--paper)" stroke="var(--fairway)" strokeWidth="1.5" />
      <circle cx="23.5" cy="23.7" r="0.6" fill="var(--fairway)" opacity="0.55" />
      <circle cx="25.4" cy="24.9" r="0.6" fill="var(--fairway)" opacity="0.55" />
    </svg>
  );
}

interface StepperProps {
  label: string;
  value: string;
  minusAria: string;
  plusAria: string;
  onMinus: () => void;
  onPlus: () => void;
  canMinus: boolean;
  canPlus: boolean;
  testId?: string;
}

export function Stepper({
  label,
  value,
  minusAria,
  plusAria,
  onMinus,
  onPlus,
  canMinus,
  canPlus,
  testId,
}: StepperProps) {
  return (
    <div className="min-w-0">
      {label && (
        <div className="mb-1.5 text-[12px] font-semibold text-[color:var(--muted)]">{label}</div>
      )}
      <div className="stepper">
        <button
          type="button"
          onClick={onMinus}
          disabled={!canMinus}
          aria-label={minusAria}
          data-testid={testId ? `${testId}-minus` : undefined}
        >
          <Minus size={16} strokeWidth={2.6} />
        </button>
        <span className="val" data-testid={testId}>
          {value}
        </span>
        <button
          type="button"
          onClick={onPlus}
          disabled={!canPlus}
          aria-label={plusAria}
          data-testid={testId ? `${testId}-plus` : undefined}
        >
          <Plus size={16} strokeWidth={2.6} />
        </button>
      </div>
    </div>
  );
}

/** Small inline notice/alert used across screens. */
export function DemoNote({ children }: { children: React.ReactNode }) {
  return <p className="notice-soft">{children}</p>;
}
