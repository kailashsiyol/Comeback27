import { Check } from 'lucide-react';
import { APPLE_COLORS, type AppleColorKey } from '@/src/types/app';

interface IosCheckboxProps {
  checked: boolean;
  onChange: () => void;
  color?: AppleColorKey;
  label: string;
  size?: 'sm' | 'md';
}

export function IosCheckbox({
  checked,
  onChange,
  color = 'blue',
  label,
  size = 'md',
}: IosCheckboxProps) {
  const hex = APPLE_COLORS[color].hex;
  const circleClass = size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';
  const iconSize = size === 'sm' ? 12 : 14;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className="group relative flex items-center justify-center min-w-[44px] min-h-[44px] -m-2.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] active:scale-90 transition-transform duration-150 cursor-pointer shrink-0"
    >
      <span
        className={`${circleClass} rounded-full flex items-center justify-center transition-all duration-150 ${
          checked
            ? 'border-transparent text-white scale-100'
            : 'border-[1.75px] border-[#C7C7CC] dark:border-[#48484A] bg-transparent group-hover:border-[#8E8E93]'
        }`}
        style={checked ? { backgroundColor: hex } : undefined}
      >
        <Check
          size={iconSize}
          strokeWidth={3}
          className={`transition-all duration-150 ${
            checked ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
          }`}
        />
      </span>
    </button>
  );
}
