export interface SceneField { x: number; y: number; w: number; h: number }
export interface OrbitalBody { x: number; y: number; r: number }
export type InteractiveWorld = 'sun' | 'earth' | 'moon' | 'satellite' | 'shuttle'
export interface OrbitalLayout {
  field: SceneField
  sun: OrbitalBody
  earth: OrbitalBody
  moon: OrbitalBody
  satellite: OrbitalBody
}

export interface SpaceFrame {
  time: number
  yaw: number
  pitch: number
  compact: boolean
  immersive: number
  scroll: number
  field: SceneField
  detail: number
}

export interface SpaceScene {
  resize(width: number, height: number, dpr: number): void
  draw(frame: SpaceFrame): void
  begin(x: number, y: number, frame: SpaceFrame): object | null
  drag(rock: object, dx: number, dy: number, frame: SpaceFrame): void
  launch(rock: object, dx: number, dy: number, duration: number, frame: SpaceFrame, still?: boolean): void
  release(rock: object): void
  visitTargets(frame: SpaceFrame, visit: (index: number, x: number, y: number, radius: number) => void): void
  touch(x: number, y: number, frame: SpaceFrame, still?: boolean): void
  activate(world: InteractiveWorld, frame: SpaceFrame, still?: boolean): void
  deflect(frame: SpaceFrame, still?: boolean): boolean
  destroy(): void
}
