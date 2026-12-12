import type { ReactNode } from "react";

export function H({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2
      id={id}
      className="mb-2 mt-10 scroll-mt-24 text-[16px] font-medium leading-[1.4] tracking-[-0.01em] text-foreground first:mt-0"
    >
      {children}
    </h2>
  );
}

export function P({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`mb-4 text-[14px] leading-[1.7] text-muted-foreground ${className}`}>
      {children}
    </p>
  );
}

export function Li({ children }: { children: ReactNode }) {
  return (
    <li className="mb-1.5 ml-4 list-disc text-[14px] leading-[1.7] text-muted-foreground marker:text-muted-foreground/60">
      {children}
    </li>
  );
}
