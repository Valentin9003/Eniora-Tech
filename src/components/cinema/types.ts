export interface SignalContact {
  x: number
  y: number
  age: number
  strength: number
}

export interface SpaceFrame {
  time: number
  yaw: number
  pitch: number
  compact: boolean
  immersive: number
  scroll: number
  contacts: SignalContact[]
}

export interface SpaceRenderer {
  resize(width: number, height: number, dpr: number): void
  draw(frame: SpaceFrame): void
  destroy(): void
}
export type CreateRenderer = (canvas: HTMLCanvasElement) => SpaceRenderer | null
