import type { SVGProps } from 'react'

export type IconName =
  | 'select'
  | 'hand'
  | 'crop'
  | 'text'
  | 'brush'
  | 'eraser'
  | 'shapes'
  | 'blur'
  | 'transform'
  | 'frame'
  | 'rectangle'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'zoom-in'
  | 'zoom-out'
  | 'undo'
  | 'redo'
  | 'layers'
  | 'history'
  | 'properties'
  | 'close'
  | 'chevron-down'
  | 'chevron-right'
  | 'eye'
  | 'eye-off'
  | 'trash'
  | 'duplicate'
  | 'upload'
  | 'image'
  | 'check'
  | 'lock-aspect'
  | 'unlock-aspect'
  | 'download'
  | 'folder'
  | 'save'
  | 'plus'
  | 'grid'
  | 'align-left'
  | 'align-center'
  | 'align-right'
  | 'flip-h'
  | 'flip-v'
  | 'rotate'
  | 'info'
  | 'menu'

const paths: Record<IconName, React.ReactNode> = {
  select: <path d="M5 3l14 8-6 2-2 6-6-16z" />,
  hand: (
    <>
      <path d="M8 12V5a1.5 1.5 0 0 1 3 0v6" />
      <path d="M11 11V4a1.5 1.5 0 0 1 3 0v7" />
      <path d="M14 11.5V6a1.5 1.5 0 0 1 3 0v8" />
      <path d="M8 12l-1.5-1.5a1.6 1.6 0 0 0-2.3 2.2L7.5 16.5C9 19 10.5 20 13.5 20h.5c3 0 4.5-2 4.5-5v-4" />
    </>
  ),
  crop: (
    <>
      <path d="M6 2v14a2 2 0 0 0 2 2h14" />
      <path d="M18 22V8a2 2 0 0 0-2-2H2" />
    </>
  ),
  text: (
    <>
      <path d="M5 5h14" />
      <path d="M12 5v14" />
      <path d="M9 19h6" />
    </>
  ),
  brush: (
    <>
      <path d="M9.5 14.5 18 6a2.1 2.1 0 0 1 3 3l-8.5 8.5" />
      <path d="M9 15c0 2.2-1.8 4-4 4-.7 0-1-.3-1-1 .5-.3 1-.8 1-1.5 0-1.4-1-1.5-1-3A4 4 0 0 1 8 10c1.6 0 1 3 1 5Z" />
    </>
  ),
  eraser: (
    <>
      <path d="M20 20H8l-5.5-5.5a2 2 0 0 1 0-2.8l9-9a2 2 0 0 1 2.8 0l6.2 6.2a2 2 0 0 1 0 2.8L13 19" />
      <path d="M6 12.5 11.5 18" />
    </>
  ),
  shapes: (
    <>
      <circle cx="8" cy="8" r="4.5" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" />
    </>
  ),
  blur: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="8.5" cy="8.5" r="1" />
      <circle cx="12" cy="8.5" r="1" />
      <circle cx="15.5" cy="8.5" r="1" />
      <circle cx="8.5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="15.5" cy="12" r="1" />
      <circle cx="8.5" cy="15.5" r="1" />
      <circle cx="12" cy="15.5" r="1" />
      <circle cx="15.5" cy="15.5" r="1" />
    </>
  ),
  transform: (
    <>
      <path d="M4 9V5a1 1 0 0 1 1-1h4" />
      <path d="M20 15v4a1 1 0 0 1-1 1h-4" />
      <rect x="7" y="7" width="10" height="10" rx="1" />
    </>
  ),
  frame: <rect x="3" y="3" width="18" height="18" rx="6" />,
  rectangle: <rect x="4" y="6" width="16" height="12" rx="1.5" />,
  ellipse: <ellipse cx="12" cy="12" rx="8" ry="6" />,
  line: <path d="M4 20 20 4" />,
  arrow: (
    <>
      <path d="M4 20 18 6" />
      <path d="M9 6h9v9" />
    </>
  ),
  'zoom-in': (
    <>
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="m21 21-5.6-5.6" />
      <path d="M10.5 7.5v6" />
      <path d="M7.5 10.5h6" />
    </>
  ),
  'zoom-out': (
    <>
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="m21 21-5.6-5.6" />
      <path d="M7.5 10.5h6" />
    </>
  ),
  undo: <path d="M9 8 4 12l5 4M4 12h11a5 5 0 0 1 0 10h-1" />,
  redo: <path d="m15 8 5 4-5 4M20 12H9A5 5 0 0 0 9 22h1" />,
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v4.5H7.5" />
      <path d="M12 8v4.5l3.5 2" />
    </>
  ),
  properties: (
    <>
      <path d="M4 6h9M4 12h16M4 18h9" />
      <circle cx="16.5" cy="6" r="2" />
      <circle cx="14.5" cy="18" r="2" />
    </>
  ),
  close: <path d="m5 5 14 14M19 5 5 19" />,
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  'chevron-right': <path d="m9 6 6 6-6 6" />,
  eye: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  'eye-off': (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a15.6 15.6 0 0 1-4.2 4.8" />
      <path d="M6.6 6.6C4 8.3 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4-.8" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M6 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
      <path d="M19 7l-1 13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 7" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  duplicate: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="1.5" />
      <path d="M4 15V5a1 1 0 0 1 1-1h10" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="m6 9 6-6 6 6" />
      <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="9" cy="10" r="1.75" />
      <path d="m21 16-5.5-5.5L4 20" />
    </>
  ),
  check: <path d="m5 12 5 5 9-10" />,
  'lock-aspect': (
    <>
      <rect x="5" y="10" width="14" height="9" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  'unlock-aspect': (
    <>
      <rect x="5" y="10" width="14" height="9" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 7.5-2" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v12" />
      <path d="m6 11 6 6 6-6" />
      <path d="M4 20h16" />
    </>
  ),
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />,
  save: (
    <>
      <path d="M5 4h11l3 3v13H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
      <path d="M8 4v5h7V4" />
      <path d="M8 14h8v6H8z" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  'align-left': <path d="M4 6h16M4 12h10M4 18h14" />,
  'align-center': <path d="M4 6h16M7 12h10M5 18h14" />,
  'align-right': <path d="M4 6h16M10 12h10M6 18h14" />,
  'flip-h': (
    <>
      <path d="M12 3v18" />
      <path d="M6 8 3 12l3 4" />
      <path d="m18 8 3 4-3 4" />
    </>
  ),
  'flip-v': (
    <>
      <path d="M3 12h18" />
      <path d="M8 6 12 3l4 3" />
      <path d="m8 18 4 3 4-3" />
    </>
  ),
  rotate: <path d="M4 4v6h6M4.5 13a8 8 0 1 0 2.5-7.5L4 10" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6" />
      <circle cx="12" cy="7.5" r="0.25" fill="currentColor" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
}

export function Icon({ name, size = 18, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {paths[name]}
    </svg>
  )
}
