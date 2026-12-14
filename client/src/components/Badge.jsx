import { cn } from '../utils/cn.js';

const TONE_CLASSES = {
  neutral: 'border-[#E4E4E7] bg-zinc-100 text-zinc-700',
  todo: 'border-zinc-200 bg-zinc-100 text-zinc-700',
  in_progress: 'border-amber-200 bg-amber-50 text-amber-700',
  in_review: 'border-blue-200 bg-blue-50 text-blue-700',
  done: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  low: 'border-zinc-200 bg-zinc-50 text-zinc-600',
  medium: 'border-sky-200 bg-sky-50 text-sky-700',
  high: 'border-orange-200 bg-orange-50 text-orange-700',
  urgent: 'border-red-200 bg-red-50 text-red-700',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium',
        TONE_CLASSES[tone] || TONE_CLASSES.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}
