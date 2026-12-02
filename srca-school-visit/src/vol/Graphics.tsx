import {Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/IBMPlexSansArabic';

// Frutiger LT Arabic is not available here; IBM Plex Sans Arabic is the closest humanist Arabic sans.
export const {fontFamily: arabic} = loadFont('normal', {weights: ['300', '500', '700'], subsets: ['arabic', 'latin']});

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const NAVY = '#0B1D3F';
export const RED = '#D7262E';
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// One red ECG beat drawn across the frame, then gone.
const PulseLineInner = ({opacity}: {readonly opacity: number}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, width, height} = useVideoConfig();
  const mid = height / 2;
  const d = `M0 ${mid} L${width * 0.40} ${mid} L${width * 0.43} ${mid - 40} L${width * 0.46} ${mid + 30} L${width * 0.49} ${mid - 190} L${width * 0.52} ${mid + 110} L${width * 0.55} ${mid} L${width * 0.60} ${mid} L${width * 0.62} ${mid - 30} L${width * 0.64} ${mid} L${width} ${mid}`;
  const head = interpolate(frame, [0, durationInFrames * 0.7], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const tail = interpolate(frame, [durationInFrames * 0.35, durationInFrames], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0, opacity}}>
      <defs>
        <filter id="vglow" filterUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d={d} fill="none" stroke={RED} strokeWidth={6} strokeLinejoin="round" filter="url(#vglow)" pathLength={1} strokeDasharray={`${Math.max(0.0001, head - tail)} 1`} strokeDashoffset={-tail} />
    </svg>
  );
};
export const PulseLine = Interactive.create({
  Component: PulseLineInner,
  layout: 'absolute-fill',
  schema: {opacity: {type: 'number', default: 1, description: 'Opacity', hiddenFromList: false}},
});

// Film title: «كُنّا هناك» with the subtitle, over a navy wash.
const TitleCardInner = ({title, sub}: {readonly title: string; readonly sub: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const rise = (at: number) => ({
    opacity: interpolate(frame, [at, at + 18], [0, 1], clamp),
    translate: `0px ${interpolate(frame, [at, at + 30], [30, 0], {...clamp, easing: ease})}px`,
  });
  return (
    <div style={{position: 'absolute', inset: 0, opacity: interpolate(frame, [durationInFrames - 20, durationInFrames], [1, 0], clamp)}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 50%, ${NAVY}99 0%, ${NAVY}dd 75%)`}} />
      <div dir="rtl" lang="ar" style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: arabic}}>
        <div style={{fontWeight: 700, fontSize: 150, lineHeight: 1.2, ...rise(0)}}>{title}</div>
        <div style={{width: interpolate(frame, [14, 40], [0, 360], {...clamp, easing: ease}), height: 5, backgroundColor: RED, borderRadius: 3, margin: '26px 0'}} />
        <div style={{fontWeight: 500, fontSize: 56, ...rise(20)}}>{sub}</div>
      </div>
    </div>
  );
};
export const TitleCard = Interactive.create({
  Component: TitleCardInner,
  layout: 'absolute-fill',
  schema: {
    title: {type: 'string', default: '', description: 'Title'},
    sub: {type: 'string', default: '', description: 'Subtitle'},
  },
});

// Quiet place label, bottom right, once per location.
const PlaceLabelInner = ({title, sub}: {readonly title: string; readonly sub: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: 'absolute',
        right: 110,
        bottom: 110,
        display: 'flex',
        gap: 18,
        alignItems: 'stretch',
        color: '#fff',
        fontFamily: arabic,
        opacity: interpolate(frame, [0, 15, durationInFrames - 15, durationInFrames], [0, 1, 1, 0], clamp),
        textShadow: '0 2px 12px rgba(0,0,0,0.6)',
      }}
    >
      <div style={{width: 5, backgroundColor: RED, borderRadius: 3}} />
      <div>
        <div style={{fontWeight: 700, fontSize: 46}}>{title}</div>
        {sub ? <div style={{fontWeight: 300, fontSize: 32, opacity: 0.9}}>{sub}</div> : null}
      </div>
    </div>
  );
};
export const PlaceLabel = Interactive.create({
  Component: PlaceLabelInner,
  layout: 'absolute-fill',
  schema: {
    title: {type: 'string', default: '', description: 'Place'},
    sub: {type: 'string', default: '', description: 'Detail'},
  },
});

const fmt = (n: number) => n.toLocaleString('ar-SA', {maximumFractionDigits: 0});

// A harvest figure: label, then the number counts up to its value in red and holds; a navy band keeps it readable.
const StatInner = ({label, value, unit, period, countFrames}: {readonly label: string; readonly value: number; readonly unit: string; readonly period: string; readonly countFrames: number}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = interpolate(frame, [6, 6 + countFrames], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', inset: 0, opacity: interpolate(frame, [0, 10, durationInFrames - 10, durationInFrames], [0, 1, 1, 0], clamp)}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, height: 480, background: `linear-gradient(180deg, transparent, ${NAVY}e6 18%, ${NAVY}e6 82%, transparent)`}} />
      <div dir="rtl" lang="ar" style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', color: '#fff', fontFamily: arabic}}>
        <div style={{fontWeight: 500, fontSize: 54}}>{label}</div>
        <div style={{fontWeight: 700, fontSize: 150, color: RED, lineHeight: 1.25, textShadow: '0 0 30px rgba(215,38,46,0.35)', fontVariantNumeric: 'tabular-nums'}}>
          {fmt(Math.round(value * p))}
          {unit ? <span style={{fontSize: 64, color: '#fff', marginRight: 22}}>{unit}</span> : null}
        </div>
        <div style={{fontWeight: 300, fontSize: 34, opacity: 0.9}}>{period}</div>
      </div>
    </div>
  );
};
export const Stat = Interactive.create({
  Component: StatInner,
  layout: 'absolute-fill',
  schema: {
    label: {type: 'string', default: '', description: 'Label'},
    value: {type: 'number', default: 0, description: 'Value', hiddenFromList: false},
    unit: {type: 'string', default: '', description: 'Unit'},
    period: {type: 'string', default: '', description: 'Period'},
    countFrames: {type: 'number', default: 45, description: 'Count-up frames', hiddenFromList: false},
  },
});

// Closing card.
const EndCardInner = ({l1, l2, l3}: {readonly l1: string; readonly l2: string; readonly l3: string}) => {
  const frame = useCurrentFrame();
  const rise = (at: number) => ({
    opacity: interpolate(frame, [at, at + 18], [0, 1], clamp),
    translate: `0px ${interpolate(frame, [at, at + 28], [24, 0], {...clamp, easing: ease})}px`,
  });
  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: NAVY, opacity: interpolate(frame, [0, 20], [0, 1], clamp)}}>
      <div dir="rtl" lang="ar" style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: arabic, textAlign: 'center'}}>
        <Img src={staticFile('vol/logo.png')} style={{width: 190, marginBottom: 46, ...rise(0)}} />
        <div style={{fontWeight: 700, fontSize: 120, ...rise(8)}}>{l1}</div>
        <div style={{width: 300, height: 5, backgroundColor: RED, borderRadius: 3, margin: '22px 0 26px', ...rise(14)}} />
        <div style={{fontWeight: 500, fontSize: 56, ...rise(18)}}>{l2}</div>
        <div style={{fontWeight: 300, fontSize: 42, marginTop: 16, ...rise(26)}}>{l3}</div>
      </div>
    </div>
  );
};
export const EndCard = Interactive.create({
  Component: EndCardInner,
  layout: 'absolute-fill',
  schema: {
    l1: {type: 'string', default: '', description: 'Line 1'},
    l2: {type: 'string', default: '', description: 'Line 2'},
    l3: {type: 'string', default: '', description: 'Line 3'},
  },
});

const LogoBugInner = () => {
  const frame = useCurrentFrame();
  return <Img src={staticFile('vol/logo.png')} style={{position: 'absolute', left: 60, top: 50, width: 110, opacity: interpolate(frame, [0, 20], [0, 0.9], clamp)}} />;
};
export const LogoBug = Interactive.create({Component: LogoBugInner, layout: 'absolute-fill', schema: {}});
