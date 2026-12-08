import type { ReactNode } from 'react';

const DELAY_CLASSES = [
  '',
  '[animation-delay:70ms]',
  '[animation-delay:140ms]',
  '[animation-delay:210ms]',
  '[animation-delay:280ms]',
  '[animation-delay:350ms]',
  '[animation-delay:420ms]',
  '[animation-delay:490ms]',
] as const;

export function getRevealClass(active: boolean, step = 0): string {
  if (!active) return 'expo-reveal-idle';
  const clampedStep = Math.max(0, Math.min(DELAY_CLASSES.length - 1, step));
  const delayClass = DELAY_CLASSES[clampedStep];
  return delayClass ? `expo-reveal-in ${delayClass}` : 'expo-reveal-in';
}

interface SlideRevealProps {
  active: boolean;
  step?: number;
  className?: string;
  children: ReactNode;
}

export function SlideReveal({
  active,
  step = 0,
  className = '',
  children,
}: SlideRevealProps) {
  return (
    <div className={`${getRevealClass(active, step)} ${className}`.trim()}>
      {children}
    </div>
  );
}
