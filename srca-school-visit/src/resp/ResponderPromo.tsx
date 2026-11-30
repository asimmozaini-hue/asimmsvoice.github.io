import {Audio, Video} from '@remotion/media';
import {AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const f = (s: number) => Math.round(s * 30);

// Voice-over phrases (source in/out in vo.wav) placed where the animation shows the same words.
const VO: [number, number, number][] = [
  [0.3, 0.0, 2.6],
  [4.0, 2.6, 6.92],
  [11.0, 6.92, 9.12],
  [15.0, 9.12, 15.7],
  [23.0, 15.7, 19.08],
  [27.0, 19.08, 23.32],
  [31.8, 23.32, 26.22],
  [35.6, 26.45, 28.96],
];
// Section changes in the animation: each gets a light sweep, a whoosh and a small push.
const CUTS = [4.0, 7.0, 15.0, 23.0, 27.0, 31.0];
const EMERGENCY: [number, number] = [11.0, 14.4];
// Three ambulance stills over "قبل وصول الإسعاف" (voice at 19.9-21.6), ending before the 23s change.
const AMB_AT = 19.8;
const AMB_LEN = 1.05;

// The source animation with a slow camera drift, punch-ins at each change and a shake on the alert.
const Picture = ({src}: {readonly src: string}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const punch = CUTS.reduce((acc, c) => acc + 0.05 * Math.exp(-Math.max(0, t - c) * 6) * (t >= c ? 1 : 0), 0);
  const drift = 1.02 + 0.015 * Math.sin(t * 0.35);
  const inAlert = t >= EMERGENCY[0] && t < EMERGENCY[1];
  const shake = inAlert ? Math.sin(t * 70) * 6 * Math.exp(-((t - EMERGENCY[0]) % 1.2) * 3) : 0;
  const split = inAlert && (t - EMERGENCY[0]) % 1.2 < 0.12 ? 10 : 0;
  const layer = (filter: string, dx: number, blend: 'normal' | 'screen') => (
    <AbsoluteFill style={{translate: `${dx}px 0px`, mixBlendMode: blend, filter}}>
      <Video src={staticFile(src)} muted style={{width: '100%', height: '100%'}} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{scale: String(drift + punch), translate: `${shake}px ${shake * 0.6}px`}}>
      {layer('none', 0, 'normal')}
      {split ? (
        <>
          {layer('sepia(1) saturate(8) hue-rotate(-50deg) opacity(0.5)', -split, 'screen')}
          {layer('sepia(1) saturate(8) hue-rotate(150deg) opacity(0.5)', split, 'screen')}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// Red emergency pulse at the frame edges, beating with the siren.
const AlertPulse = () => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const beat = 0.5 + 0.5 * Math.sin((frame / fps) * Math.PI * 2 * 1.6);
  const env = interpolate(frame, [0, 6, durationInFrames - 10, durationInFrames], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 50% 50%, rgba(255,0,40,0) 45%, rgba(255,20,60,0.75) 100%)',
        opacity: env * (0.35 + 0.65 * beat),
        mixBlendMode: 'screen',
      }}
    />
  );
};

// Diagonal light sweep across the frame.
const Sweep = () => {
  const frame = useCurrentFrame();
  const {durationInFrames, width} = useVideoConfig();
  const x = interpolate(frame, [0, durationInFrames], [-0.6, 1.4], clamp);
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(115deg, rgba(120,230,255,0) ${(x - 0.15) * 100}%, rgba(160,240,255,0.32) ${x * 100}%, rgba(120,230,255,0) ${(x + 0.15) * 100}%)`,
        mixBlendMode: 'screen',
        opacity: width > 0 ? 1 : 0,
      }}
    />
  );
};

// The authority's ambulance under "قبل وصول الإسعاف": a punch-in still with red/blue light-bar glow at the edges.
const AMBULANCE: [string, string][] = [
  ['resp/amb1.jpg', '58% 50%'],
  ['resp/amb2.jpg', '55% 50%'],
  ['resp/amb3.jpg', '50% 55%'],
];
const AmbulanceShot = ({src, focus}: {readonly src: string; readonly focus: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const red = Math.sin((frame / fps) * Math.PI * 2 * 3) > 0;
  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: focus,
          scale: String(interpolate(frame, [0, 6, durationInFrames], [1.22, 1.08, 1.0], {...clamp, easing: Easing.out(Easing.cubic)})),
          filter: `blur(${interpolate(frame, [0, 4], [10, 0], clamp)}px) contrast(1.08) saturate(1.12)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: red
            ? 'radial-gradient(ellipse at 0% 50%, rgba(255,20,40,0.45) 0%, rgba(255,20,40,0) 45%)'
            : 'radial-gradient(ellipse at 100% 50%, rgba(40,90,255,0.45) 0%, rgba(40,90,255,0) 45%)',
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,10,30,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

const Flash = ({peak}: {readonly peak: number}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: '#fff', opacity: interpolate(frame, [0, 6], [peak, 0], clamp)}} />;
};

// Floating cyan particles for depth, seeded so every render matches.
const Dust = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const dots = Array.from({length: 26}, (_, i) => {
    const r = (k: number) => {
      const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    const y = (r(1) * height - frame * (0.4 + r(2))) % height;
    return {x: r(3) * width + Math.sin(frame / 40 + i) * 12, y: y < 0 ? y + height : y, s: 2 + r(4) * 5, o: 0.15 + r(5) * 0.35};
  });
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen'}}>
      {dots.map((d, i) => (
        <div key={i} style={{position: 'absolute', left: d.x, top: d.y, width: d.s, height: d.s, borderRadius: '50%', backgroundColor: '#8fe9ff', opacity: d.o, filter: 'blur(1px)'}} />
      ))}
    </AbsoluteFill>
  );
};

export const ResponderPromo = ({src}: {readonly src: string}) => {
  const {durationInFrames} = useVideoConfig();
  // Music ducks under each voice phrase; keyframes are kept strictly increasing.
  const pts: [number, number][] = [[0, 0.2]];
  VO.forEach(([at, a, b]) => {
    pts.push([f(at - 0.3), 0.55], [f(at), 0.2], [f(at + b - a), 0.2], [f(at + b - a + 0.3), 0.55]);
  });
  pts.push([durationInFrames - 45, 0.55], [durationInFrames - 1, 0]);
  // Keep the music down through the short gap between the last two phrases.
  const gapA = f(31.8 + 26.22 - 23.32);
  const gapB = f(35.6);
  const kept = pts.filter((p) => !(p[0] > gapA && p[0] < gapB));
  const curve = kept.filter((p, i) => i === 0 || p[0] > kept[i - 1][0]);
  const keys = curve.map((p) => p[0]);
  const vals = curve.map((p) => p[1]);
  return (
    <>
      <AbsoluteFill style={{backgroundColor: '#06142e'}} />
      <Picture src={src} />
      <Dust />
      <Sequence name="Alert pulse" from={f(EMERGENCY[0])} durationInFrames={f(EMERGENCY[1] - EMERGENCY[0])}>
        <AlertPulse />
      </Sequence>
      {CUTS.map((c) => (
        <Sequence key={c} name={`Sweep ${c}`} from={f(c - 0.1)} durationInFrames={f(0.9)}>
          <Sweep />
        </Sequence>
      ))}
      {[EMERGENCY[0], 23.0, 31.0].map((c) => (
        <Sequence key={c} name={`Flash ${c}`} from={f(c)} durationInFrames={7}>
          <Flash peak={0.4} />
        </Sequence>
      ))}
      {AMBULANCE.map(([src, focus], i) => (
        <Sequence key={src} name={`Ambulance ${i + 1}`} from={f(AMB_AT + i * AMB_LEN)} durationInFrames={f(AMB_LEN)}>
          <AmbulanceShot src={src} focus={focus} />
        </Sequence>
      ))}
      <Sequence name="Fade out" from={durationInFrames - 12}>
        <FadeOut />
      </Sequence>
      {VO.map(([at, a, b], i) => (
        <Audio key={i} name={`VO ${i + 1}`} src={staticFile('resp/vo.wav')} from={f(at)} trimBefore={f(a)} durationInFrames={f(b - a)} volume={1.1} />
      ))}
      <Audio name="Music" src={staticFile('resp/music.mp3')} volume={(fr) => interpolate(fr, keys, vals, clamp)} />
      <Audio name="Siren" src={staticFile('resp/siren.mp3')} from={f(10.8)} trimBefore={f(3.0)} durationInFrames={f(3.8)} volume={(fr) => interpolate(fr, [0, 10, f(3.0), f(3.8)], [0, 0.32, 0.32, 0], clamp)} />
      {[0.4, 1.2, 2.0, 2.8].map((t, i) => (
        <Audio key={`p${i}`} name={`Ping ${i + 1}`} src={staticFile('resp/sfx/ping.mp3')} from={f(t)} volume={0.35} />
      ))}
      <Audio name="Buzz" src={staticFile('resp/sfx/buzz.mp3')} from={f(11.0)} volume={0.5} />
      {CUTS.map((c) => (
        <Audio key={`w${c}`} name={`Whoosh ${c}`} src={staticFile('resp/sfx/whoosh.mp3')} from={f(c - 0.35)} volume={0.4} />
      ))}
      <Audio name="Siren 2" src={staticFile('resp/siren.mp3')} from={f(AMB_AT)} trimBefore={f(6.0)} durationInFrames={f(AMB_LEN * 3)} volume={(fr) => interpolate(fr, [0, 6, f(AMB_LEN * 3) - 12, f(AMB_LEN * 3)], [0, 0.22, 0.22, 0], clamp)} />
      {[0, 1, 2].map((i) => (
        <Audio key={`aw${i}`} name={`Ambulance whoosh ${i + 1}`} src={staticFile('resp/sfx/whoosh.mp3')} from={f(AMB_AT + i * AMB_LEN - 0.3)} volume={0.35} />
      ))}
      {[14.4, 23.0, 31.0].map((c) => (
        <Audio key={`h${c}`} name={`Hit ${c}`} src={staticFile('resp/sfx/hit.mp3')} from={f(c)} volume={0.6} />
      ))}
    </>
  );
};

const FadeOut = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: '#000', opacity: interpolate(frame, [0, 11], [0, 1], clamp)}} />;
};
