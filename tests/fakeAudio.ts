/** A tiny stand-in for AudioContext that records which nodes get created. */
export interface FakeCtx {
  state: 'suspended' | 'running' | 'closed';
  created: string[];
  started: number;
  resumeCalls: number;
  ctx: AudioContext;
}

function param() {
  const p = { value: 0 } as Record<string, unknown>;
  for (const m of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues']) {
    p[m] = () => p;
  }
  return p;
}

export function fakeAudio(initialState: FakeCtx['state'] = 'running'): FakeCtx {
  const rec: FakeCtx = { state: initialState, created: [], started: 0, resumeCalls: 0, ctx: null as unknown as AudioContext };
  const node = (kind: string) => {
    rec.created.push(kind);
    return {
      connect: (n: unknown) => n,
      disconnect: () => undefined,
      start: () => void rec.started++,
      stop: () => undefined,
      gain: param(),
      frequency: param(),
      detune: param(),
      Q: param(),
      playbackRate: param(),
      type: 'sine',
      buffer: null,
      loop: false,
      onended: null,
    };
  };
  const ctx = {
    get state() {
      return rec.state;
    },
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    resume: () => {
      rec.resumeCalls++;
      rec.state = 'running';
      return Promise.resolve();
    },
    createOscillator: () => node('osc'),
    createGain: () => node('gain'),
    createBiquadFilter: () => node('filter'),
    createBufferSource: () => node('source'),
    createBuffer: (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n), duration: n / 44100 }),
    decodeAudioData: (data: ArrayBuffer) => Promise.resolve({ duration: data.byteLength, decoded: true }),
  };
  rec.ctx = ctx as unknown as AudioContext;
  return rec;
}
