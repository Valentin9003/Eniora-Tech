import type { OrbitalLayout, SpaceFrame } from './types'
export function orbitalLayout(frame: SpaceFrame, width: number, height: number): OrbitalLayout
export function createOrbitalAccents(canvas: HTMLCanvasElement): {
  resize(width: number, height: number, dpr?: number): void
  draw(ctx: CanvasRenderingContext2D, frame: SpaceFrame, layout: OrbitalLayout): void
  hit(x: number, y: number, frame: SpaceFrame, layout: OrbitalLayout, still?: boolean, exactOnly?: boolean): boolean
  destroy(): void
}
