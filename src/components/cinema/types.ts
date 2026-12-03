export type CinemaView = 'panorama' | 'horizon' | 'planet'

export type CelestialBody = 'sun' | 'horizon' | 'planet' | 'galaxy'

export interface BodyTarget {
  body: CelestialBody
  part?: 'planet' | 'moon'
  x: number
  y: number
  r: number
}

export interface SpaceFrame {
  time: number
  yaw: number
  pitch: number
  focus: number
  impulse: number
  comet: number
  compact: boolean
  immersive: number
  scroll: number
  activity: Record<CelestialBody, number>
}

export interface SpaceRenderer {
  resize(width: number, height: number, dpr: number): void
  draw(frame: SpaceFrame): void
  getTargets(): BodyTarget[]
  destroy(): void
}
export type CreateRenderer = (canvas: HTMLCanvasElement) => SpaceRenderer | null
