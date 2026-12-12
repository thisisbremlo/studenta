import type { ReactNode } from "react";

export function H({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2
      id={id}
      className="mt-8 mb-3 scroll-mt-24 text-[20px] font-semibold leading-[1.3] tracking-[-0.015em] text-foreground first:mt-0"
    >
      {children}
    </h2>
  );
}

export function P({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`mb-3 text-sm leading-relaxed text-muted-foreground ${className}`}>{children}</p>;
}

export function Li({ children }: { children: ReactNode }) {
  return <li className="mb-1.5 ml-4 list-disc text-sm leading-relaxed text-muted-foreground">{children}</li>;
}
