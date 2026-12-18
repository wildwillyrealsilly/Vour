import type { IconName } from "@/lib/types";

// Line icons drawn in the same style as the deck's room cards.
const PATHS: Record<IconName, React.ReactNode> = {
  chandelier: <path d="M24 3v8M24 11c-6 0-10 3-10 8h20c0-5-4-8-10-8zM8 19c0 6 4 9 8 9h16c4 0 8-3 8-9M14 28v6M24 28v8M34 28v6M12 38h4M22 40h4M32 38h4" />,
  lock: (<><path d="M24 4l16 6v12c0 11-7 18-16 22C15 40 8 33 8 22V10z" /><rect x="17" y="21" width="14" height="11" rx="2" /><path d="M20 21v-3a4 4 0 0 1 8 0v3" /></>),
  sun: (<><circle cx="24" cy="24" r="8" /><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4" /></>),
  floor: (<><rect x="6" y="6" width="36" height="36" /><path d="M6 18h12M18 6v36M18 30h12M30 6v36M30 20h12M6 32h12M42 34H30" /></>),
  fire: <path d="M4 8h40M8 8v34M40 8v34M14 42V18h20v24M24 38c-4 0-5-3-5-5 0-3 3-5 3-8 3 2 7 5 7 9 0 2-1 4-5 4z" />,
  stairs: (<><circle cx="20" cy="7" r="3.5" /><path d="M20 13v12l-4 14M20 25l6 6v8M20 16l-6 6M20 16l7 4M30 30h5v-5h5v-5h5" /></>),
  "stairs-down": (<><path d="M4 16h8v8h8v8h8v8h16" /><path d="M38 4v14M33 13l5 5 5-5" /></>),
  door: (<><path d="M8 44V6h20v38M4 44h40M22 26h.5" /><path d="M32 22h12M40 18l4 4-4 4" /></>),
  sofa: <path d="M6 22v14h36V22M10 22v-6a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v6M6 22a3 3 0 0 1 6 0v6h24v-6a3 3 0 0 1 6 0M10 36v4M38 36v4" />,
  dining: <path d="M4 22h40M10 22v18M38 22v18M18 22v-6M24 22v-9M30 22v-6M16 32h16" />,
  kitchen: (<><rect x="8" y="6" width="32" height="36" rx="2" /><path d="M8 18h32M14 12h4M14 24v8M28 12h6" /></>),
  bed: <path d="M4 38V12M4 28h40v10M44 28v-6a6 6 0 0 0-6-6H22v12M8 22a4 4 0 1 0 8 0 4 4 0 1 0-8 0" />,
  bath: <path d="M4 24h40v6a10 10 0 0 1-10 10H14A10 10 0 0 1 4 30zM10 24V10a4 4 0 0 1 8 0M14 40l-2 4M34 40l2 4" />,
  tree: <path d="M24 4l12 16h-6l8 12H10l8-12h-6zM24 32v12" />,
  star: <path d="M24 4l6 13 14 1.6-10.4 9.6 2.8 14L24 35.2 11.6 42.2l2.8-14L4 18.6 18 17z" />,
};

export const ICON_NAMES = Object.keys(PATHS) as IconName[];

export function Icon({ name, size = 104, color = "currentColor" }: { name: IconName; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.4}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name] ?? PATHS.star}
    </svg>
  );
}
