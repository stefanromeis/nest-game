import { describe, expect, it } from 'vitest';
import { DEFAULT_FLIGHT as P, stepFlight, type FlightInput, type FlightVelocity } from '../src/logic/flight';

const dt = 1 / 60;
const rest: FlightVelocity = { vx: 0, vy: 0, gliding: false, facing: 1 };
const none: FlightInput = { tapped: false, holding: false, side: 0 };

function run(v: FlightVelocity, input: FlightInput, frames: number, grounded = false): FlightVelocity {
  for (let i = 0; i < frames; i++) v = stepFlight(v, input, grounded, dt);
  return v;
}

describe('flight model', () => {
  it('a tap flaps up', () => {
    expect(stepFlight(rest, { tapped: true, holding: true, side: 0 }, false, dt).vy).toBe(-P.flapImpulse);
  });

  it('rapid tapping never exceeds the rise cap', () => {
    let v = rest;
    for (let i = 0; i < 30; i++) {
      v = stepFlight(v, { tapped: true, holding: true, side: 1 }, false, dt);
      expect(v.vy).toBeGreaterThanOrEqual(-P.maxRise);
    }
  });

  it('with no input it falls gently, capped', () => {
    expect(run(rest, none, 180).vy).toBe(P.maxFall);
  });

  it('holding while falling glides at a slow fall speed', () => {
    const falling = run(rest, none, 40);
    expect(falling.vy).toBeGreaterThan(P.glideFall);
    const g = run(falling, { tapped: false, holding: true, side: 0 }, 60);
    expect(g.gliding).toBe(true);
    expect(g.vy).toBeLessThanOrEqual(P.glideFall + 0.001);
    expect(g.vy).toBeGreaterThan(0);
  });

  it('holding while still rising does not glide yet', () => {
    const v = stepFlight({ ...rest, vy: -200 }, { tapped: false, holding: true, side: 0 }, false, dt);
    expect(v.gliding).toBe(false);
  });

  it('the tap side steers and sets facing', () => {
    const r = stepFlight(rest, { tapped: true, holding: true, side: 1 }, false, dt);
    expect(r.vx).toBe(P.flapForward);
    expect(r.facing).toBe(1);
    const l = stepFlight(rest, { tapped: true, holding: true, side: -1 }, false, dt);
    expect(l.vx).toBe(-P.flapForward);
    expect(l.facing).toBe(-1);
  });

  it('a tap with no side keeps facing and pushes forward', () => {
    const v = stepFlight({ ...rest, facing: -1 }, { tapped: true, holding: true, side: 0 }, false, dt);
    expect(v.facing).toBe(-1);
    expect(v.vx).toBe(-P.flapForward);
  });

  it('gliding keeps moving forward', () => {
    const falling = run({ ...rest, facing: 1 }, none, 40);
    const g = run(falling, { tapped: false, holding: true, side: 0 }, 120);
    expect(g.vx).toBeGreaterThan(P.glideForward * 0.9);
    expect(g.vx).toBeLessThanOrEqual(P.glideForward);
  });

  it('on the ground, holding does nothing odd', () => {
    const v = run({ vx: 100, vy: 0, gliding: false, facing: 1 }, { tapped: false, holding: true, side: 1 }, 60, true);
    expect(v.vy).toBe(0);
    expect(v.gliding).toBe(false);
    expect(Math.abs(v.vx)).toBeLessThan(5);
  });

  it('on the ground a tap takes off', () => {
    const v = stepFlight(rest, { tapped: true, holding: true, side: 0 }, true, dt);
    expect(v.vy).toBe(-P.flapImpulse);
  });

  it('a huge frame time does not explode', () => {
    const v = stepFlight(rest, none, false, 5);
    expect(v.vy).toBeLessThanOrEqual(P.maxFall);
    expect(Number.isFinite(v.vx)).toBe(true);
  });
});
