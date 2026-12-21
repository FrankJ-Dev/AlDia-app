export interface MotionVector {
  x: number | null;
  y: number | null;
  z: number | null;
  magnitude: number | null;
}

export interface MotionReading {
  acceleration: MotionVector;
  accelerationIncludingGravity: MotionVector;
}

export interface MotionState {
  status: 'idle' | 'waiting' | 'reading' | 'stopping' | 'cleanup';
  reading: MotionReading | null;
  error: 'denied' | 'unavailable' | null;
}
