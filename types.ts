export interface Particle {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speedX: number;
  speedY: number;
  update: () => void;
  draw: (p: any) => void;
}

export interface Reed {
  baseX: number;
  height: number;
  thickness: number;
  colorOffset: number;
  draw: (p: any, wind: number) => void;
}

export enum ViewMode {
  IMMERSIVE = 'IMMERSIVE',
  READING = 'READING'
}