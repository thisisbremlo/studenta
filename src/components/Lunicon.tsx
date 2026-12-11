import type { SVGProps } from "react";
import { paths, type LuniconName } from "@/components/lunicons/paths";

/**
 * Lunicons two-tone icon. Each icon has a soft filled shape at 40% and the
 * detail on top, so it still reads at small sizes. The call site sets size
 * and colour with a className.
 */
export function Lunicon({
  name,
  className,
  tintOpacity = 0.4,
  ...props
}: { name: LuniconName; tintOpacity?: number } & SVGProps<SVGSVGElement>) {
  const [main, tint] = paths[name];

  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      {tint ? <path opacity={tintOpacity} d={tint} /> : null}
      {main ? <path d={main} /> : null}
    </svg>
  );
}
