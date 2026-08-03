import type { PresetSize } from '../types/editor'

export const PRESET_SIZES: PresetSize[] = [
  { id: 'instagram-square', label: 'Instagram Square', width: 1080, height: 1080 },
  { id: 'instagram-portrait', label: 'Instagram Portrait', width: 1080, height: 1350 },
  { id: 'instagram-story', label: 'Instagram Story', width: 1080, height: 1920 },
  { id: 'facebook-landscape', label: 'Facebook Landscape', width: 1200, height: 630 },
  { id: 'youtube-thumbnail', label: 'YouTube Thumbnail', width: 1280, height: 720 },
  { id: 'telegram-landscape', label: 'Telegram Landscape', width: 1280, height: 720 },
]

export type FitMode = 'fit' | 'fill' | 'stretch'
