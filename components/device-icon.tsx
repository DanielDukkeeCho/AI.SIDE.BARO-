import type { DeviceKind } from "../lib/types.ts";

const shapes: Record<DeviceKind, React.ReactNode> = {
  laptop: <><rect x="8" y="9" width="32" height="22" rx="2.5" /><path d="M4 36h40l-2.5 3h-35z" /></>,
  desktop: <><rect x="6" y="7" width="36" height="25" rx="2.5" /><path d="M6 27h36M20 32l-1.5 8h11L28 32" /></>,
  phone: <><rect x="14" y="5" width="20" height="38" rx="4" /><path d="M21 9.5h6" /></>,
  tablet: <><rect x="9" y="6" width="30" height="36" rx="3.5" /><path d="M21 38h6" /></>,
  watch: <><rect x="13" y="14" width="21" height="21" rx="6" /><path d="M17 14l1.5-9h10l1.5 9M17 35l1.5 9h10l1.5-9M36.500 21v5" /></>,
  nas: <><rect x="8" y="8" width="32" height="32" rx="3" /><path d="M14 14v20M21.500 14v20M29 14v20M35 32v2" /></>,
};

export function DeviceIcon({ kind, size = 44 }: { kind: DeviceKind; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {shapes[kind]}
    </svg>
  );
}
