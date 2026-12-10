import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {AR, Ecg, FPS, GREEN, Icon, MUTE, NAVY, NAVY2, NavyBg, Photo, Pop, RED, RED_L, Rise, Sweep, Text, YELLOW, clamp, ease} from './NabdFilm';
import {BEATS} from './beats';
import {FAKHR} from './fakhr';

const PLAN: [string, number][] = [['intro', 4.62], ['name', 4.6], ['case', 4.0], ['steps', 10.4], ['praise', 7.5], ['thanks', 3.6]];
const snap = (t: number) => BEATS.reduce((x, y) => (Math.abs(y - t) < Math.abs(x - t) ? y : x), BEATS[0]);
const AT: Record<string, [number, number]> = {};
{
  let t = 0;
  for (const [k, d] of PLAN) {
    const e = snap(t + d);
    AT[k] = [Math.round(t * FPS), Math.round(e * FPS)];
    t = e;
  }
}
const OUTRO_SKIP = 27;
const OUTRO = 181 - OUTRO_SKIP;
const MAIN = AT.thanks[1];
export const FAKHR_FRAMES = MAIN + OUTRO;

const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const shine = 0.5 + 0.5 * Math.sin(f / 6);
  return (
    <AbsoluteFill>
      <NavyBg pattern="crescent" glow={YELLOW} />
      <Pop delay={2} style={{position: 'absolute', left: 420, top: 300}}>
        <Img src={staticFile('nabd/seal.png')} style={{width: 240}} />
      </Pop>
      <Ecg y={760} delay={8} dur={30} />
      <div style={{position: 'absolute', top: 880, left: 0, right: 0}}>
        <Pop delay={22}>
          <Text size={230} color={RED_L} style={{textShadow: `0 0 ${30 + 30 * shine}px ${RED}88`}}>لحظة فخر</Text>
        </Pop>
        <Rise delay={36}><Text size={64} color={YELLOW}>{FAKHR.role}</Text></Rise>
      </div>
    </AbsoluteFill>
  );
};

const NameScene: React.FC = () => {
  const f = useCurrentFrame();
  const R = 200;
  const ring = interpolate(f - 6, [0, 24], [0, 1], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      <NavyBg glow={GREEN} />
      <div style={{position: 'absolute', left: 540 - R, top: 400, width: 2 * R, height: 2 * R}}>
        <svg width={2 * R} height={2 * R} style={{position: 'absolute'}}>
          <circle cx={R} cy={R} r={R - 12} fill={NAVY2} stroke={YELLOW} strokeWidth={10} strokeDasharray={2 * Math.PI * (R - 12)} strokeDashoffset={2 * Math.PI * (R - 12) * (1 - ring)} transform={`rotate(-90 ${R} ${R})`} />
        </svg>
        <Pop delay={10} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Icon name="LuHeadset" size={200} color="#fff" />
        </Pop>
      </div>
      <div style={{position: 'absolute', top: 920, left: 0, right: 0}}>
        <Rise delay={12}><Text size={56} color={YELLOW}>{FAKHR.role}</Text></Rise>
        <Pop delay={20}><Text size={190} color={GREEN} style={{textShadow: '0 8px 40px rgba(0,0,0,0.5)'}}>{FAKHR.name}</Text></Pop>
        <Rise delay={34} style={{marginTop: 30}}>
          <div dir="rtl" style={{display: 'flex', justifyContent: 'center', gap: 24, fontFamily: AR}}>
            <div style={{background: RED, borderRadius: 14, padding: '10px 34px', fontSize: 44, fontWeight: 700, color: '#fff'}}>{FAKHR.report}</div>
            <div style={{background: NAVY2, border: '2px solid #3B4A82', borderRadius: 14, padding: '10px 34px', fontSize: 44, fontWeight: 700, color: '#fff'}}>{FAKHR.city}</div>
          </div>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

const CaseScene: React.FC = () => {
  const f = useCurrentFrame();
  const beat = 1 + 0.08 * Math.max(0, Math.sin(f / 4.6)) ** 12;
  return (
    <AbsoluteFill>
      <Photo src="nabd/p3.jpg" pos="40% 50%" shade={0.9} />
      <AbsoluteFill style={{background: 'rgba(14,18,50,0.55)'}} />
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Pop delay={4}>
          <div style={{transform: `scale(${beat})`}}><Icon name="LuHeartPulse" size={220} color={RED_L} style={{filter: `drop-shadow(0 0 30px ${RED})`}} /></div>
        </Pop>
        <Rise delay={10} style={{marginTop: 30}}><Text size={50} color={MUTE} weight={400}>بلاغ عاجل..</Text></Rise>
        <Rise delay={14}><Text size={94}>{FAKHR.caseLine1}</Text></Rise>
        <Rise delay={22}><Text size={84} color={YELLOW}>{FAKHR.caseLine2}</Text></Rise>
      </div>
    </AbsoluteFill>
  );
};

const StepsScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <NavyBg />
      <div style={{position: 'absolute', top: 210, left: 0, right: 0}}>
        <Rise><Text size={84} color={YELLOW}>كيف تعامل مع الحالة؟</Text></Rise>
        <Rise delay={6} dist={30}><Text size={44} color={GREEN}>تميّز في كل خطوة</Text></Rise>
      </div>
      {FAKHR.steps.map(([ic, label], i) => {
        const d = 16 + i * 42;
        const y = 520 + i * 250;
        const lit = interpolate(f - d, [0, 12], [0, 1], {...clamp, easing: ease});
        return (
          <React.Fragment key={label}>
            {i < FAKHR.steps.length - 1 ? (
              <div style={{position: 'absolute', right: 155, top: y + 160, width: 8, height: interpolate(f - d - 10, [0, 20], [0, 90], clamp), background: RED, borderRadius: 4}} />
            ) : null}
            <Pop delay={d} style={{position: 'absolute', right: 80, top: y}}>
              <div style={{width: 160, height: 160, borderRadius: '50%', background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 40px ${RED}66`}}>
                <Icon name={ic} size={80} color="#fff" />
              </div>
            </Pop>
            <div dir="rtl" style={{position: 'absolute', right: 280, left: 60, top: y + 8, height: 150, display: 'flex', alignItems: 'center', opacity: lit, transform: `translateX(${(1 - lit) * -60}px)`}}>
              <div style={{fontFamily: AR, fontSize: 50, fontWeight: 700, color: '#fff', lineHeight: 1.3}}>{label}</div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const PraiseScene: React.FC = () => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4] = FAKHR.praise;
  return (
    <AbsoluteFill>
      <NavyBg pattern="crescent" glow={YELLOW} />
      <div style={{position: 'absolute', top: 420, left: 70, right: 70, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Pop delay={2}><Icon name="LuQuote" size={130} color={RED_L} /></Pop>
        <Pop delay={8}><Text size={150} color={YELLOW} style={{marginTop: 20, textShadow: `0 0 ${30 + 15 * Math.sin(f / 5)}px ${YELLOW}66`}}>{l1}</Text></Pop>
        <Rise delay={32} style={{marginTop: 50}}><Text size={68}>{l2}</Text></Rise>
        <Rise delay={70} style={{marginTop: 50}}><Text size={64} color={GREEN}>{l3}</Text></Rise>
        <Rise delay={110} style={{marginTop: 50}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Icon name="LuHandHeart" size={100} color={RED_L} />
            <Text size={60} style={{marginTop: 14}}>{l4}</Text>
          </div>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

const ThanksScene: React.FC = () => (
  <AbsoluteFill>
    <NavyBg pattern="crescent" />
    <Ecg y={720} dur={22} />
    <div style={{position: 'absolute', top: 820, left: 0, right: 0}}>
      <Pop><Text size={110} color={RED_L}>لحظة فخر</Text></Pop>
      <Rise delay={8}><Text size={56}>كل الشكر والتقدير</Text></Rise>
      <Rise delay={16} style={{marginTop: 20}}><Text size={44} color={YELLOW}>{FAKHR.credit}</Text></Rise>
    </div>
  </AbsoluteFill>
);

const Scene: React.FC<{k: string; children: React.ReactNode}> = ({k, children}) => {
  const [a, b] = AT[k];
  return (
    <Sequence from={a} durationInFrames={b - a}>
      {children}
      {a > 0 ? <Sequence durationInFrames={12}><Sweep /></Sequence> : null}
    </Sequence>
  );
};

export const FakhrFilm: React.FC = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 10, MAIN - 20, MAIN + 20], [0, 0.9, 0.9, 0], clamp);
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <Audio src={staticFile('nabd/music.mp3')} volume={() => vol} />
      <Scene k="intro"><Intro /></Scene>
      <Scene k="name"><NameScene /></Scene>
      <Scene k="case"><CaseScene /></Scene>
      <Scene k="steps"><StepsScene /></Scene>
      <Scene k="praise"><PraiseScene /></Scene>
      <Scene k="thanks"><ThanksScene /></Scene>
      <Sequence from={AT.name[0]} durationInFrames={AT.thanks[0] - AT.name[0]}>
        <Img src={staticFile('nabd/logo_h_white.png')} style={{position: 'absolute', left: 50, top: 60, width: 300}} />
      </Sequence>
      <Sequence from={MAIN} durationInFrames={OUTRO}>
        <OffthreadVideo src={staticFile('nabd/outro.mp4')} trimBefore={OUTRO_SKIP} style={{width: '100%', height: '100%'}} />
        <Sequence durationInFrames={12}><Sweep /></Sequence>
      </Sequence>
    </AbsoluteFill>
  );
};
