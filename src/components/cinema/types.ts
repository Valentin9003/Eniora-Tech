export type CinemaView = 'panorama' | 'horizon' | 'planet'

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
}

export interface SpaceRenderer {
  resize(width: number, height: number, dpr: number): void
  draw(frame: SpaceFrame): void
  destroy(): void
}
export type CreateRenderer = (canvas: HTMLCanvasElement) => SpaceRenderer | null
