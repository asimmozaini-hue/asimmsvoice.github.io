import {Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {arabicFont, latinFont} from '../medgo/theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Colours from the event poster.
export const NAVY = '#0E2A6E';
export const DEEP = '#081a4a';
export const SKY = '#7FD9F4';

const fade = (frame: number, dur: number, a = 8, b = 8) => interpolate(frame, [0, a, dur - b, dur], [0, 1, 1, 0], clamp);
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const LogoBugInner = () => {
  const frame = useCurrentFrame();
  return (
    <Img
      src={staticFile('health/logo-new.png')}
      style={{position: 'absolute', left: 50, top: 60, width: 150, opacity: interpolate(frame, [0, 15], [0, 0.95], clamp), filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.45))'}}
    />
  );
};
export const LogoBug = Interactive.create({Component: LogoBugInner, layout: 'absolute-fill', schema: {}});

// The poster's chevron shapes, drifting at the frame edges.
const Chevrons = ({frame}: {readonly frame: number}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s < 0 ? -120 + Math.sin(frame / 40) * 10 : 1200 - Math.sin(frame / 40) * 10} 520) scale(${s} 1)`}>
        <path d="M0 0 L260 260 L0 520" fill="none" stroke={SKY} strokeOpacity={0.35} strokeWidth={6} />
        <path d="M-60 60 L140 260 L-60 460" fill="none" stroke={SKY} strokeOpacity={0.18} strokeWidth={40} />
      </g>
    ))}
  </svg>
);

// Opening: the event name exactly as on the invitation.
const OpeningInner = ({kicker, line1, line2, date}: {readonly kicker: string; readonly line1: string; readonly line2: string; readonly date: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const rise = (at: number, dist = 50) => ({
    opacity: interpolate(frame, [at, at + 12], [0, 1], clamp),
    translate: `0px ${interpolate(frame, [at, at + 20], [dist, 0], {...clamp, easing: ease})}px`,
    filter: `blur(${interpolate(frame, [at, at + 12], [10, 0], clamp)}px)`,
  });
  return (
    <div style={{position: 'absolute', inset: 0, opacity: interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], clamp)}}>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${DEEP}99 0%, ${NAVY}b3 50%, ${DEEP}e0 100%)`}} />
      <Chevrons frame={frame} />
      <div dir="rtl" lang="ar" style={{position: 'absolute', left: 0, right: 0, top: 580, textAlign: 'center', color: '#fff', fontFamily: arabicFont}}>
        <Img src={staticFile('health/logo.png')} style={{width: 150, ...rise(0, 30)}} />
        <div style={{fontWeight: 700, fontSize: 48, marginTop: 30, ...rise(6)}}>{kicker}</div>
        <div style={{fontWeight: 900, fontSize: 140, lineHeight: 1.2, marginTop: 30, ...rise(14, 80)}}>{line1}</div>
        <div style={{fontWeight: 900, fontSize: 140, lineHeight: 1.2, color: SKY, textShadow: `0 0 40px ${SKY}55`, ...rise(22, 80)}}>{line2}</div>
        <div style={{width: interpolate(frame, [32, 52], [0, 460], {...clamp, easing: ease}), height: 6, borderRadius: 3, backgroundColor: SKY, margin: '40px auto 34px', boxShadow: `0 0 18px ${SKY}`}} />
        <div style={{fontWeight: 700, fontSize: 52, ...rise(40, 30)}}>{date}</div>
      </div>
    </div>
  );
};
export const Opening = Interactive.create({
  Component: OpeningInner,
  layout: 'absolute-fill',
  schema: {
    kicker: {type: 'string', default: '', description: 'Kicker'},
    line1: {type: 'string', default: '', description: 'Line 1'},
    line2: {type: 'string', default: '', description: 'Line 2'},
    date: {type: 'string', default: '', description: 'Date'},
  },
});

const ICONS: Record<string, string> = {
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zm10 3.2a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4z',
  steth: 'M6 3v6a5 5 0 0010 0V3M6 3H4m2 0h2m8 0h-2m2 0h2M11 14v2a4 4 0 008 0v-2m0 0a2 2 0 100-4 2 2 0 000 4z',
  scale: 'M4 4h16v16H4zM8 9a6 6 0 018 0l-2.5 2.5M12 12l2-2',
  drop: 'M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11zm-3 11h2l1-2 2 4 1-2h1',
  physio: 'M3 17h18M5 17v-3h14v3M8 11a2 2 0 100-4 2 2 0 000 4zm2 3l3-4 4 1',
};

// Service chip in the poster's icon style: sky circle with a navy line icon, title on a navy pill.
const ServiceTagInner = ({icon, title}: {readonly icon: string; readonly title: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 250, display: 'flex', justifyContent: 'center', opacity: fade(frame, durationInFrames, 6, 6)}}>
      <div
        dir="rtl"
        lang="ar"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          padding: '14px 40px 14px 16px',
          borderRadius: 80,
          backgroundColor: `${NAVY}e8`,
          border: `2px solid ${SKY}88`,
          boxShadow: '0 14px 40px rgba(0,0,0,0.45)',
          translate: `0px ${interpolate(frame, [0, 14], [40, 0], {...clamp, easing: ease})}px`,
        }}
      >
        <div
          style={{
            width: 104,
            height: 104,
            borderRadius: 52,
            backgroundColor: '#E6F7FD',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            scale: String(interpolate(frame, [0, 12], [0.4, 1], {...clamp, easing: Easing.out(Easing.back(1.8))})),
          }}
        >
          <svg width={60} height={60} viewBox="0 0 24 24">
            <path d={ICONS[icon] ?? ICONS.steth} fill="none" stroke={NAVY} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{fontFamily: arabicFont, fontWeight: 800, fontSize: 56, color: '#fff'}}>{title}</div>
      </div>
    </div>
  );
};
export const ServiceTag = Interactive.create({
  Component: ServiceTagInner,
  layout: 'absolute-fill',
  schema: {
    icon: {type: 'enum', default: 'steth', description: 'Icon', variants: {eye: {}, steth: {}, scale: {}, drop: {}, physio: {}}},
    title: {type: 'string', default: '', description: 'Service'},
  },
});

// Clean section title: a sky rule draws in, then the words rise.
const SectionInner = ({title, sub}: {readonly title: string; readonly sub: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', inset: 0, opacity: fade(frame, durationInFrames, 6, 10)}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 900, background: `linear-gradient(180deg, ${DEEP}cc 0%, ${DEEP}55 55%, transparent 100%)`}} />
      <div dir="rtl" lang="ar" style={{position: 'absolute', left: 80, right: 80, top: 300, textAlign: 'center', color: '#fff', fontFamily: arabicFont}}>
        <div style={{width: interpolate(frame, [0, 16], [0, 200], {...clamp, easing: ease}), height: 6, borderRadius: 3, backgroundColor: SKY, margin: '0 auto 30px'}} />
        <div style={{fontWeight: 900, fontSize: 92, lineHeight: 1.25, opacity: interpolate(frame, [4, 14], [0, 1], clamp), translate: `0px ${interpolate(frame, [4, 22], [40, 0], {...clamp, easing: ease})}px`}}>{title}</div>
        {sub ? <div style={{fontWeight: 700, fontSize: 50, color: SKY, marginTop: 14, opacity: interpolate(frame, [12, 22], [0, 1], clamp)}}>{sub}</div> : null}
      </div>
    </div>
  );
};
export const Section = Interactive.create({
  Component: SectionInner,
  layout: 'absolute-fill',
  schema: {
    title: {type: 'string', default: '', description: 'Title'},
    sub: {type: 'string', default: '', description: 'Subtitle'},
  },
});

// Partners: the poster's partner panel on a navy card.
const PartnersInner = ({title}: {readonly title: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', inset: 0, opacity: fade(frame, durationInFrames, 10, 10)}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, ${NAVY}ee 0%, ${DEEP}f5 75%)`}} />
      <Chevrons frame={frame} />
      <div dir="rtl" lang="ar" style={{position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', fontFamily: arabicFont, fontWeight: 900, fontSize: 76, color: '#fff', opacity: interpolate(frame, [4, 16], [0, 1], clamp)}}>
        {title}
      </div>
      <Img
        src={staticFile('health/partners.png')}
        style={{
          position: 'absolute',
          left: 50,
          width: 980,
          top: 790,
          borderRadius: 30,
          boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
          opacity: interpolate(frame, [10, 22], [0, 1], clamp),
          scale: String(interpolate(frame, [10, 30], [0.9, 1], {...clamp, easing: ease})),
        }}
      />
    </div>
  );
};
export const Partners = Interactive.create({
  Component: PartnersInner,
  layout: 'absolute-fill',
  schema: {title: {type: 'string', default: '', description: 'Title'}},
});

// Closing card.
const EndCardInner = ({line, handle}: {readonly line: string; readonly handle: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const rise = (at: number) => ({
    opacity: interpolate(frame, [at, at + 12], [0, 1], clamp),
    translate: `0px ${interpolate(frame, [at, at + 18], [40, 0], {...clamp, easing: ease})}px`,
  });
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(ellipse at 50% 40%, #173a8f 0%, ${NAVY} 50%, ${DEEP} 100%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        textAlign: 'center',
        opacity: interpolate(frame, [0, 12, durationInFrames - 18, durationInFrames], [0, 1, 1, 0], clamp),
      }}
    >
      <Chevrons frame={frame} />
      <div dir="rtl" lang="ar" style={{fontFamily: arabicFont, fontWeight: 900, fontSize: 96, lineHeight: 1.3, padding: '0 80px', ...rise(4)}}>
        {line}
      </div>
      <div style={{width: interpolate(frame, [16, 34], [0, 360], {...clamp, easing: ease}), height: 6, borderRadius: 3, backgroundColor: SKY, margin: '50px 0 70px'}} />
      <Img src={staticFile('health/logo.png')} style={{width: 170, ...rise(22)}} />
      <Img src={staticFile('health/name.png')} style={{width: 640, marginTop: 26, ...rise(28)}} />
      <div style={{fontFamily: latinFont, fontWeight: 800, fontSize: 34, letterSpacing: 8, marginTop: 70, color: SKY, ...rise(36)}}>{handle}</div>
    </div>
  );
};
export const EndCard = Interactive.create({
  Component: EndCardInner,
  layout: 'absolute-fill',
  schema: {
    line: {type: 'string', default: '', description: 'Line'},
    handle: {type: 'string', default: '', description: 'Handle'},
  },
});
