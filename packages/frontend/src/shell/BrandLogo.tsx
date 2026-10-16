import { brandLogos } from '@/brand/tokens';
import { useTheme } from '@/hooks/theme.context';
import { cn } from '@/lib/utils';

/** Full Red Barnet logo, switching to the negative variant in dark mode. */
export function BrandLogo({ className }: { className?: string }) {
  const { isDark } = useTheme();
  return (
    <img
      src={isDark ? brandLogos.colorNegative : brandLogos.colorPositive}
      alt="Red Barnet"
      className={cn('block h-auto w-full select-none', className)}
      draggable={false}
    />
  );
}
