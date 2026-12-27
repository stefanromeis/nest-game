/** Flight velocity model: tap to flap, hold to glide. Y points down. */
export interface FlightVelocity {
  vx: number;
  vy: number;
  gliding: boolean;
  facing: 1 | -1;
}

export interface FlightInput {
  /** A tap started this frame. */
  tapped: boolean;
  holding: boolean;
  /** Screen half the pointer is on; 0 = no pointer. */
  side: -1 | 0 | 1;
}

export interface FlightParams {
  gravity: number;
  flapImpulse: number;
  maxRise: number;
  maxFall: number;
  glideFall: number;
  flapForward: number;
  glideForward: number;
  airDrag: number;
  groundDrag: number;
}

export const DEFAULT_FLIGHT: FlightParams = {
  gravity: 700,
  flapImpulse: 280,
  maxRise: 340,
  maxFall: 320,
  glideFall: 70,
  flapForward: 160,
  glideForward: 200,
  airDrag: 0.6,
  groundDrag: 6,
};

/** How fast a glide slows a fall down to glideFall (px/s²). */
const GLIDE_BRAKE = 900;
/** How quickly a glide reaches glideForward (1/s). */
const GLIDE_ACCEL = 3;
/** Long frames (tab switch, hiccup) are clamped so the bird never jumps. */
const MAX_DT = 0.05;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function stepFlight(
  v: FlightVelocity,
  input: FlightInput,
  grounded: boolean,
  dt: number,
  p: FlightParams = DEFAULT_FLIGHT,
): FlightVelocity {
  const d = Math.min(Math.max(dt, 0), MAX_DT);

  if (input.tapped) {
    const facing = input.side === 0 ? v.facing : input.side;
    return { vx: facing * p.flapForward, vy: -p.flapImpulse, gliding: false, facing };
  }

  if (grounded) {
    return { vx: v.vx * Math.exp(-p.groundDrag * d), vy: 0, gliding: false, facing: v.facing };
  }

  if (input.holding && v.vy > 0) {
    const vy = v.vy > p.glideFall ? Math.max(p.glideFall, v.vy - GLIDE_BRAKE * d) : Math.min(p.glideFall, v.vy + p.gravity * d);
    const target = v.facing * p.glideForward;
    const vx = v.vx + (target - v.vx) * (1 - Math.exp(-GLIDE_ACCEL * d));
    return { vx, vy, gliding: true, facing: v.facing };
  }

  return {
    vx: v.vx * Math.exp(-p.airDrag * d),
    vy: clamp(v.vy + p.gravity * d, -p.maxRise, p.maxFall),
    gliding: false,
    facing: v.facing,
  };
}
