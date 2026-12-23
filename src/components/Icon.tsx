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
  counter: <path d="M4 16h40v6H4zM8 22v20h32V22M24 22v20M20 30v4M28 30v4" />,
  cabinet: <path d="M8 5h32v38H8zM24 5v26M8 31h32M20 16v6M28 16v6M21 37h6" />,
  oven: (<><rect x="7" y="6" width="34" height="36" rx="3" /><path d="M7 16h34M14 11h.5M21 11h.5M34 11h.5M14 22h20M14 27h20v9H14z" /></>),
  drop: <path d="M24 5c7 9 12 15 12 22a12 12 0 0 1-24 0c0-7 5-13 12-22zM18 28a6 6 0 0 0 6 6" />,
  brush: <path d="M8 6h28v11H8zM36 11h6v11H24v6M20 28h8v15h-8z" />,
  beams: <path d="M4 22L24 6l20 16M10 17v25M38 17v25M10 26h28M24 6v20M17 26l7-8 7 8" />,
  brick: <path d="M5 9h38v30H5zM5 19h38M5 29h38M18 9v10M31 9v10M12 19v10M24 19v10M36 19v10M18 29v10M31 29v10" />,
  arch: <path d="M6 43V6h36v37M14 43V25a10 10 0 0 1 20 0v18M4 43h40" />,
  book: <path d="M24 12c-5-4-11-5-19-5v30c8 0 14 1 19 5 5-4 11-5 19-5V7c-8 0-14 1-19 5zM24 12v30" />,
  waves: <path d="M4 16c5-5 8-5 13 0s9 5 14 0 8-5 13 0M4 26c5-5 8-5 13 0s9 5 14 0 8-5 13 0M4 36c5-5 8-5 13 0s9 5 14 0 8-5 13 0" />,
  grill: <path d="M7 20h34c0 9-7 14-17 14S7 29 7 20zM17 33l-5 11M31 33l5 11M16 14c-3-3 3-5 0-9M24 14c-3-3 3-5 0-9M32 14c-3-3 3-5 0-9" />,
  fence: <path d="M7 43V13l5-6 5 6v30zM19 43V13l5-6 5 6v30zM31 43V13l5-6 5 6v30zM3 20h4M3 34h4M17 20h2M17 34h2M29 20h2M29 34h2M41 20h4M41 34h4" />,
  phone: (<><rect x="13" y="4" width="22" height="40" rx="4" /><path d="M22 38h4M19 21l5-5 5 5v8H19z" /></>),
  bolt: <path d="M27 4L10 27h12l-2 17 18-24H26z" />,
  leaf: <path d="M8 40C8 18 18 8 41 7c1 23-9 33-27 29M8 40c4-10 11-17 20-21" />,
  game: (<><circle cx="24" cy="24" r="18" /><path d="M11 12c8 6 8 18 0 24M37 12c-8 6-8 18 0 24" /></>),
  wine: <path d="M15 5h18l1 11a10 10 0 0 1-20 0zM14 15h20M24 26v16M16 43h16" />,
  key: (<><circle cx="15" cy="24" r="9" /><path d="M24 24h20v7M36 24v6M15 24h.5" /></>),
  pin: (<><path d="M24 44C15 33 10 26 10 19a14 14 0 0 1 28 0c0 7-5 14-14 25z" /><circle cx="24" cy="19" r="5" /></>),
  desk: <path d="M4 32h40M9 32v11M39 32v11M13 8h22v16H13zM24 24v8" />,
  washer: (<><rect x="8" y="5" width="32" height="38" rx="3" /><path d="M8 14h32M14 9.5h.5M20 9.5h.5" /><circle cx="24" cy="28" r="9" /><path d="M16 28c4-3 6 3 16 0" /></>),
  car: (<><path d="M5 35V24l5-3 4-10h20l4 10 5 3v11zM10 21h28" /><path d="M10 35v5M38 35v5M12 28h4M32 28h4" /></>),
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
