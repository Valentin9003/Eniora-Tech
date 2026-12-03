export type StellarMode = 'orbit' | 'eclipse' | 'nebula';

export interface StellarController {
  toggle(): void;
  pulse(): void;
  setMode(mode: StellarMode): void;
  destroy(): void;
}

export function mountStellar(
  canvas: HTMLCanvasElement | null,
  onMotionChange?: (running: boolean) => void
): StellarController | null;
