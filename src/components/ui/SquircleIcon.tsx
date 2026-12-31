import type { LucideIcon } from 'lucide-react';
import { APPLE_COLORS, type AppleColorKey } from '@/src/types/app';

interface SquircleIconProps {
  icon: LucideIcon;
  color: AppleColorKey;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: { box: 'w-7 h-7 rounded-[9px]', icon: 14 },
  sm: { box: 'w-9 h-9 rounded-[11px]', icon: 17 },
  md: { box: 'w-11 h-11 rounded-[14px]', icon: 20 },
  lg: { box: 'w-12 h-12 rounded-2xl', icon: 22 },
};

export function SquircleIcon({
  icon: Icon,
  color,
  size = 'md',
  className = '',
}: SquircleIconProps) {
  const cfg = SIZE_MAP[size];
  const hex = APPLE_COLORS[color].hex;

  return (
    <div
      className={`${cfg.box} shrink-0 flex items-center justify-center text-white select-none ${className}`}
      style={{ backgroundColor: hex }}
      aria-hidden="true"
    >
      <Icon size={cfg.icon} strokeWidth={2.1} />
    </div>
  );
}
