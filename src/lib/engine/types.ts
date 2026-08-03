import type { FabricObject } from 'fabric'
import type { ShapeKind } from '../../types/editor'

export interface RedaGalusMeta {
  id: string
  name: string
  kind: 'image' | 'text' | 'shape' | 'drawing' | 'blur'
  shapeKind?: ShapeKind
  locked?: boolean
  excludeFromExport?: boolean
}

export type MetaObject = FabricObject & { redagalus?: RedaGalusMeta }

export const BASE_IMAGE_ID = 'base-image'
