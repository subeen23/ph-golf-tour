"use client";

import { Minus, Plus } from "lucide-react";

/** Small country-club crest (brass ring, linen pennant, dimpled ball). */
export function Crest({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      data-testid="brand-crest"
    >
      <circle cx="24" cy="24" r="22" fill="#123B2A" stroke="#B88E38" strokeWidth="2.5" />
      <circle cx="24" cy="24" r="18.5" fill="none" stroke="#F5F1E6" strokeOpacity="0.4" strokeWidth="1" />
      <line x1="29" y1="11.5" x2="29" y2="32" stroke="#B88E38" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="29" cy="10.8" r="2" fill="#D4AE5C" />
      <polygon points="29.8,13.2 40,17.6 29.8,22.2" fill="#F5F1E6" />
      <polygon points="29.8,19.2 36.2,17.7 29.8,22.2" fill="#D6CEBA" />
      <ellipse cx="29.4" cy="32.2" rx="4.6" ry="1.5" fill="#071912" stroke="#C59D4B" strokeWidth="1" />
      <circle cx="17" cy="28.6" r="5.3" fill="#F5F1E6" />
      <circle cx="15.7" cy="27" r="0.95" fill="#C4BCA6" />
      <circle cx="18.5" cy="27.6" r="0.95" fill="#C4BCA6" />
      <circle cx="16.9" cy="30.1" r="0.95" fill="#C4BCA6" />
      <circle cx="19.3" cy="30" r="0.8" fill="#C4BCA6" />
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
