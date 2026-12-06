import { useEffect, useState } from "react";

/**
 * False during server rendering and the first client render, true afterwards.
 * Keeps local-storage-dependent UI identical between the prerendered HTML and
 * the hydrating client.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
