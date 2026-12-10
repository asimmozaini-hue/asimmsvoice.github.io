import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {ICONS} from './icons';
import {WINNERS} from './winners';

const AR = 'FrutigerAR';
loadFont({family: AR, url: staticFile('vol/frutiger.ttf'), weight: '400'});

export const NAVY = '#0E1232';
const NAVY2 = '#1A2150';
const RED = '#CE2E26';
const RED_L = '#E8574F';
const GREEN = '#5DB56A';
const YELLOW = '#F1B944';
const MUTE = '#B9C0DE';
const FPS = 30;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Scene boundaries snapped to the music's beats (seconds).
const B = [0, 4.62, 8.06, 12.63, 17.21, 21.2, 25.22, 28.07, 37.22, 41.77, 43.49];
const F = B.map((s) => Math.round(s * FPS));
export const MAIN_FRAMES = F[F.length - 1];
const OUTRO_SKIP = 27; // the clip opens with a black block for ~0.9s
export const OUTRO_FRAMES = 181 - OUTRO_SKIP;
export const NABD_FRAMES = MAIN_FRAMES + OUTRO_FRAMES;

const Icon: React.FC<{name: string; size: number; color: string; style?: React.CSSProperties}> = ({name, size, color, style}) => (
  <div style={{width: size, height: size, color, ...style}} dangerouslySetInnerHTML={{__html: ICONS[name]}} />
);

const useIn = (delay: number, dur = 18) => {
  const f = useCurrentFrame();
  return interpolate(f - delay, [0, dur], [0, 1], {...clamp, easing: ease});
};

const Rise: React.FC<{delay?: number; dist?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({delay = 0, dist = 60, children, style}) => {
  const p = useIn(delay);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * dist}px)`, ...style}}>{children}</div>;
};

const Pop: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({delay = 0, children, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - delay, fps, config: {damping: 11, stiffness: 140}});
  return <div style={{transform: `scale(${s})`, opacity: Math.min(1, s * 1.5), ...style}}>{children}</div>;
};

const Text: React.FC<{size: number; color?: string; weight?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = '#fff', weight = 700, children, style}) => (
  <div dir="rtl" lang="ar" style={{fontFamily: AR, fontSize: size, color, fontWeight: weight, lineHeight: 1.3, textAlign: 'center', ...style}}>{children}</div>
);

// Navy brand background with drifting crescent pattern.
const NavyBg: React.FC<{pattern?: 'crescent' | 'lines'; glow?: string}> = ({pattern = 'lines', glow = RED}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: NAVY, overflow: 'hidden'}}>
      <Img src={staticFile(pattern === 'crescent' ? 'nabd/pat_navy_crescent.png' : 'nabd/pat_navy_lines.png')}
        style={{position: 'absolute', height: 1920, left: -900 - f * 0.6, top: 0, opacity: pattern === 'crescent' ? 0.55 : 0.5}} />
      <div style={{position: 'absolute', width: 1300, height: 1300, borderRadius: '50%', left: -110, top: 300,
        background: `radial-gradient(circle, ${glow}33 0%, transparent 62%)`, transform: `scale(${1 + 0.04 * Math.sin(f / 9)})`}} />
    </AbsoluteFill>
  );
};

// Photo with Ken Burns and the brand navy gradient.
const Photo: React.FC<{src: string; pos?: string; from?: number; to?: number; shade?: number}> = ({src, pos = '50% 50%', from = 1.08, to = 1.2, shade = 0.55}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const s = interpolate(f, [0, durationInFrames], [from, to]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: NAVY}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${s})`}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(14,18,50,${shade * 0.5}) 0%, rgba(14,18,50,${shade * 0.3}) 35%, rgba(14,18,50,${Math.min(1, shade + 0.35)}) 70%, ${NAVY} 100%)`}} />
    </AbsoluteFill>
  );
};

// ECG trace that draws itself.
const Ecg: React.FC<{y: number; delay?: number; dur?: number; color?: string; width?: number; opacity?: number}> = ({y, delay = 0, dur = 40, color = RED, width = 8, opacity = 1}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - delay, [0, dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const d = 'M0 100 L300 100 L340 100 L370 40 L400 160 L430 10 L465 190 L500 100 L560 100 L590 80 L620 100 L1080 100';
  return (
    <svg width={1080} height={200} viewBox="0 0 1080 200" style={{position: 'absolute', left: 0, top: y - 100, opacity, overflow: 'visible'}}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} style={{filter: `drop-shadow(0 0 14px ${color})`}} />
    </svg>
  );
};

const Sweep: React.FC = () => {
  // Slanted red + yellow bars that wipe across at each cut (brand slash motif).
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 12], [-1700, 1500], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: x, top: -300, width: 520, height: 2600, background: RED, transform: 'skewX(-22deg)'}} />
      <div style={{position: 'absolute', left: x - 170, top: -300, width: 110, height: 2600, background: YELLOW, transform: 'skewX(-22deg)'}} />
    </AbsoluteFill>
  );
};

const Kicker: React.FC<{children: React.ReactNode; delay?: number; color?: string}> = ({children, delay = 0, color = GREEN}) => (
  <Rise delay={delay} dist={30}>
    <Text size={44} color={color} weight={700}>{children}</Text>
  </Rise>
);

// ---------------- Scenes ----------------

const S1Intro: React.FC = () => {
  const f = useCurrentFrame();
  const beat = 1 + 0.05 * Math.max(0, Math.sin((f - 30) / 5.6) ** 16);
  return (
    <AbsoluteFill>
      <NavyBg pattern="crescent" />
      <Pop delay={2} style={{position: 'absolute', left: 390, top: 300}}>
        <Img src={staticFile('nabd/seal.png')} style={{width: 300}} />
      </Pop>
      <Ecg y={860} delay={8} dur={34} />
      <div style={{position: 'absolute', top: 960, left: 0, right: 0, transform: `scale(${beat})`}}>
        <Rise delay={24}><Text size={190} weight={700}>نبض <span style={{color: RED_L}}>المدينة</span></Text></Rise>
      </div>
      <div style={{position: 'absolute', top: 1250, left: 0, right: 0}}>
        <Rise delay={38}><Text size={56} color={YELLOW}>رصد · تحليل · تطوير</Text></Rise>
        <Rise delay={50} style={{marginTop: 40}}><Text size={40} color={MUTE} weight={400}>برنامج تطويري ومنافسة مهنية | 2026</Text></Rise>
      </div>
      <div style={{position: 'absolute', bottom: 150, left: 0, right: 0}}>
        <Rise delay={60}><Text size={36} color="#fff" weight={400}>فرع منطقة المدينة المنورة</Text></Rise>
      </div>
    </AbsoluteFill>
  );
};

const S2Idea: React.FC = () => (
  <AbsoluteFill>
    <Photo src="nabd/p1.jpg" pos="38% 50%" />
    <div style={{position: 'absolute', top: 1060, left: 70, right: 70}}>
      <Rise delay={4}><Icon name="LuHeartPulse" size={120} color={RED_L} style={{margin: '0 auto 30px'}} /></Rise>
      <Rise delay={8}><Text size={78}>برنامج لرفع جودة</Text></Rise>
      <Rise delay={13}><Text size={96} color={YELLOW}>الإنعاش القلبي الرئوي</Text></Rise>
      <Rise delay={20} style={{marginTop: 24}}><Text size={46} weight={400}>وتعزيز التميز بين المسعفين والقطاعات الإسعافية</Text></Rise>
    </div>
  </AbsoluteFill>
);

const STEPS: [string, string][] = [
  ['LuSearch', 'رصد الحالات'],
  ['LuFileCheck', 'مراجعة البيانات'],
  ['LuUpload', 'رفع الملفات'],
  ['LuChartColumn', 'تحليل النتائج'],
];
const S3Cycle: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <NavyBg />
      <div style={{position: 'absolute', top: 230, left: 0, right: 0}}>
        <Rise><Text size={84} color={YELLOW}>من الرصد إلى التقييم</Text></Rise>
        <Kicker delay={6}>دورة عمل موحدة.. نتائج شهرية وتراكمية</Kicker>
      </div>
      {STEPS.map(([ic, label], i) => {
        const d = 14 + i * 16;
        const y = 640 + i * 290;
        const lit = interpolate(f - d, [0, 10], [0, 1], clamp);
        return (
          <React.Fragment key={label}>
            {i < 3 ? (
              <div style={{position: 'absolute', right: 232, top: y + 190, width: 8, height: interpolate(f - d - 8, [0, 14], [0, 100], clamp), background: RED, borderRadius: 4}} />
            ) : null}
            <Pop delay={d} style={{position: 'absolute', right: 150, top: y}}>
              <div style={{width: 172, height: 172, borderRadius: '50%', background: lit > 0.5 ? RED : NAVY2, border: `5px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 40px ${RED}66`}}>
                <Icon name={ic} size={86} color="#fff" />
              </div>
            </Pop>
            <div style={{position: 'absolute', right: 370, top: y + 40, opacity: lit, transform: `translateX(${(1 - lit) * -60}px)`}}>
              <div dir="rtl" style={{display: 'flex', alignItems: 'baseline', gap: 26, fontFamily: AR}}>
                <span style={{fontSize: 52, color: YELLOW, fontWeight: 700}}>{`0${i + 1}`}</span>
                <span style={{fontSize: 68, color: '#fff', fontWeight: 700}}>{label}</span>
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const CRIT: [string, string, string][] = [
  ['LuTimer', 'سرعة الاستجابة', 'زمن التحرك والوصول'],
  ['LuHeartPulse', 'خطوات الإنعاش', 'الرجفان · مجرى الهواء · الأدرينالين'],
  ['LuClipboardCheck', 'التوثيق الصحيح', 'التسلسل الزمني واكتمال البيانات'],
  ['LuActivity', 'الأثر السريري', 'استعادة النبض حتى التسليم'],
];
const S4Criteria: React.FC = () => (
  <AbsoluteFill>
    <Photo src="nabd/p2.jpg" pos="45% 50%" shade={0.85} />
    <AbsoluteFill style={{background: 'rgba(14,18,50,0.55)'}} />
    <div style={{position: 'absolute', top: 210, left: 0, right: 0}}>
      <Rise><Text size={80} color={YELLOW}>معايير قياس الأداء</Text></Rise>
      <Kicker delay={6}>أربعة محاور وفق نموذج الرصد المعتمد</Kicker>
    </div>
    {CRIT.map(([ic, t, s], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      return (
        <Pop key={t} delay={12 + i * 9} style={{position: 'absolute', right: 70 + col * 485, top: 560 + row * 600, width: 455}}>
          <div style={{height: 540, borderRadius: 40, background: 'rgba(26,33,80,0.88)', border: '2px solid #3B4A82', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 30, boxShadow: '0 20px 60px rgba(0,0,0,0.35)'}}>
            <div style={{width: 170, height: 170, borderRadius: '50%', background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 34}}>
              <Icon name={ic} size={92} color="#fff" />
            </div>
            <Text size={54}>{t}</Text>
            <Text size={34} color={MUTE} weight={400} style={{marginTop: 14}}>{s}</Text>
          </div>
        </Pop>
      );
    })}
  </AbsoluteFill>
);

const Count: React.FC<{to: number; delay: number; dur?: number}> = ({to, delay, dur = 24}) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f - delay, [0, dur], [0, to], {...clamp, easing: Easing.out(Easing.cubic)}));
  return <>{v}</>;
};

const S5Points: React.FC = () => {
  const f = useCurrentFrame();
  const ring = interpolate(f - 40, [0, 30], [0, 1], {...clamp, easing: ease});
  const R = 300, C = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <NavyBg glow={YELLOW} />
      <div style={{position: 'absolute', top: 210, left: 0, right: 0}}>
        <Rise><Text size={84} color={YELLOW}>التقييم الفردي</Text></Rise>
        <Kicker delay={6}>كل مسعف يجمع نقاطه من كل بلاغ</Kicker>
      </div>
      <div dir="rtl" style={{position: 'absolute', top: 520, left: 70, right: 70, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, fontFamily: AR}}>
        <Pop delay={10}><div style={{textAlign: 'center'}}><div style={{fontSize: 150, fontWeight: 700, color: '#fff'}}><Count to={100} delay={10} /></div><div style={{fontSize: 40, color: MUTE}}>نقطة أساسية</div></div></Pop>
        <Pop delay={20}><div style={{fontSize: 120, color: RED_L, fontWeight: 700}}>+</div></Pop>
        <Pop delay={24}><div style={{textAlign: 'center'}}><div style={{fontSize: 150, fontWeight: 700, color: '#fff'}}><Count to={60} delay={24} /></div><div style={{fontSize: 40, color: MUTE}}>نقطة إضافية</div></div></Pop>
      </div>
      <div style={{position: 'absolute', left: 540 - R - 30, top: 920, width: 2 * R + 60, height: 2 * R + 60}}>
        <svg width={2 * R + 60} height={2 * R + 60}>
          <circle cx={R + 30} cy={R + 30} r={R} fill="none" stroke="#2A3368" strokeWidth={34} />
          <circle cx={R + 30} cy={R + 30} r={R} fill="none" stroke={YELLOW} strokeWidth={34} strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - ring)} transform={`rotate(-90 ${R + 30} ${R + 30})`} style={{filter: `drop-shadow(0 0 18px ${YELLOW}88)`}} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <Icon name="LuTrophy" size={110} color={YELLOW} style={{opacity: ring}} />
          <div style={{fontFamily: AR, fontSize: 210, fontWeight: 700, color: '#fff', lineHeight: 1}}><Count to={160} delay={40} dur={30} /></div>
          <Text size={46} color={YELLOW}>الحد الأعلى للنقاط</Text>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SECTOR: [number, string, string, string][] = [
  [60, 'جودة الأداء', 'LuShieldCheck', RED],
  [25, 'البلاغات المتميزة', 'LuStar', YELLOW],
  [15, 'استمرارية الأداء', 'LuTrendingUp', GREEN],
];
const S6Sector: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Photo src="nabd/p4.jpg" pos="50% 50%" shade={0.9} />
      <AbsoluteFill style={{background: 'rgba(14,18,50,0.6)'}} />
      <div style={{position: 'absolute', top: 210, left: 0, right: 0}}>
        <Rise><Text size={84} color={YELLOW}>التميز القطاعي</Text></Rise>
        <Kicker delay={6}>تقييم جودة الأداء.. لا حجم البلاغات وحده</Kicker>
      </div>
      {SECTOR.map(([v, t, ic, col], i) => {
        const d = 12 + i * 10;
        const w = interpolate(f - d, [0, 26], [0, v / 60], {...clamp, easing: ease});
        const y = 640 + i * 330;
        return (
          <div key={t} style={{position: 'absolute', top: y, left: 80, right: 80}}>
            <Rise delay={d} dist={30}>
              <div dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 24, marginBottom: 22}}>
                <Icon name={ic} size={70} color={col} />
                <span style={{fontFamily: AR, fontSize: 56, fontWeight: 700, color: '#fff'}}>{t}</span>
              </div>
            </Rise>
            <div style={{height: 110, borderRadius: 55, background: 'rgba(255,255,255,0.1)', position: 'relative', overflow: 'hidden'}}>
              <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: `${w * 100}%`, background: col, borderRadius: 55, boxShadow: `0 0 30px ${col}88`}} />
              <div style={{position: 'absolute', left: 40, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: AR, fontSize: 64, fontWeight: 700, color: '#fff'}}>
                <span dir="rtl"><Count to={v} delay={d} dur={26} /> نقطة</span>
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const SECTORS = ['أحد', 'السلام', 'المسجد النبوي', 'المركزية'];
const S7Scope: React.FC = () => (
  <AbsoluteFill>
    <NavyBg pattern="crescent" />
    <div style={{position: 'absolute', top: 260, left: 0, right: 0}}>
      <Rise><Text size={84} color={YELLOW}>القطاعات المشاركة</Text></Rise>
    </div>
    {SECTORS.map((s, i) => (
      <Pop key={s} delay={6 + i * 5} style={{position: 'absolute', left: 120 + (i % 2) * 440, top: 520 + Math.floor(i / 2) * 330, width: 400}}>
        <div style={{height: 280, borderRadius: 36, background: NAVY2, border: `3px solid ${RED}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}}>
          <Icon name="LuMapPin" size={84} color={RED_L} />
          <Text size={56}>{s}</Text>
        </div>
      </Pop>
    ))}
    <div style={{position: 'absolute', top: 1260, left: 100, right: 100}}>
      <Rise delay={30}>
        <div dir="rtl" style={{borderRadius: 36, background: 'rgba(241,185,68,0.12)', border: `3px dashed ${YELLOW}`, padding: '34px 40px', display: 'flex', alignItems: 'center', gap: 30}}>
          <Icon name="LuZap" size={90} color={YELLOW} />
          <div>
            <Text size={52} style={{textAlign: 'right'}}>فريق التدخل النوعي</Text>
            <Text size={36} color={MUTE} weight={400} style={{textAlign: 'right'}}>مسار تقييم مستقل</Text>
          </div>
        </div>
      </Rise>
    </div>
  </AbsoluteFill>
);

const PODIUM = [
  {rank: 2, h: 300, x: 60, col: '#C9CEDF'},
  {rank: 1, h: 400, x: 380, col: YELLOW},
  {rank: 3, h: 230, x: 700, col: '#D68A4B'},
];
const WinnersMonth: React.FC<{month: string; names: string[]}> = ({month, names}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <NavyBg glow={YELLOW} />
      <div style={{position: 'absolute', top: 200, left: 0, right: 0}}>
        <Rise dist={30}><Text size={46} color={GREEN}>أبطال نبض المدينة</Text></Rise>
        <Pop delay={3}><Text size={120} color={YELLOW}>شهر {month}</Text></Pop>
      </div>
      {PODIUM.map((p, i) => {
        const d = 8 + (p.rank === 1 ? 14 : p.rank === 2 ? 7 : 0);
        const h = interpolate(f - d, [0, 16], [0, p.h], {...clamp, easing: ease});
        return (
          <React.Fragment key={p.rank}>
            <div style={{position: 'absolute', left: p.x, width: 320, bottom: 300, height: h, background: `linear-gradient(180deg, ${p.col} 0%, ${p.col}55 100%)`, borderRadius: '24px 24px 0 0', display: 'flex', justifyContent: 'center', paddingTop: 20}}>
              <span style={{fontFamily: AR, fontSize: 120, fontWeight: 700, color: NAVY, opacity: h / p.h}}>{p.rank}</span>
            </div>
            <Pop delay={d + 12} style={{position: 'absolute', left: p.x - 10, width: 340, bottom: 300 + p.h + 26}}>
              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                <Icon name={p.rank === 1 ? 'LuCrown' : 'LuMedal'} size={p.rank === 1 ? 100 : 76} color={p.col} />
                <Text size={p.rank === 1 ? 48 : 40} style={{marginTop: 8}}>{names[p.rank - 1]}</Text>
              </div>
            </Pop>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', bottom: 300, left: 40, right: 40, height: 6, background: YELLOW, borderRadius: 3}} />
    </AbsoluteFill>
  );
};

const MONTHS = ['9', '10', '11', '12'];
const S9December: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Photo src="nabd/p5.jpg" pos="55% 50%" shade={0.9} />
      <AbsoluteFill style={{background: 'rgba(14,18,50,0.6)'}} />
      <div style={{position: 'absolute', top: 240, left: 0, right: 0}}>
        <Rise><Text size={64} color={GREEN}>وفي ديسمبر..</Text></Rise>
        <Rise delay={6}><Text size={96} color={YELLOW}>النتيجة تراكمية</Text></Rise>
        <Rise delay={12}><Text size={50} weight={400}>تُجمع نقاط جميع الأشهر</Text></Rise>
      </div>
      <div dir="rtl" style={{position: 'absolute', top: 820, left: 60, right: 60, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18}}>
        {MONTHS.map((m, i) => (
          <React.Fragment key={m}>
            <Pop delay={18 + i * 6}>
              <div style={{width: 190, height: 190, borderRadius: 30, background: i === 3 ? RED : NAVY2, border: `3px solid ${i === 3 ? RED_L : '#3B4A82'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                <Icon name="LuCalendarDays" size={56} color={i === 3 ? '#fff' : YELLOW} />
                <span style={{fontFamily: AR, fontSize: 70, fontWeight: 700, color: '#fff', lineHeight: 1.1}}>{m}</span>
              </div>
            </Pop>
            {i < 3 ? <Pop delay={21 + i * 6}><span style={{fontFamily: AR, fontSize: 70, color: YELLOW, fontWeight: 700}}>+</span></Pop> : null}
          </React.Fragment>
        ))}
      </div>
      <div style={{position: 'absolute', top: 1160, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Pop delay={46}><Icon name="LuTrophy" size={210} color={YELLOW} style={{filter: `drop-shadow(0 0 ${30 + 10 * Math.sin(f / 4)}px ${YELLOW})`}} /></Pop>
        <Rise delay={54} style={{marginTop: 20}}><Text size={78}>والإعلان النهائي</Text></Rise>
        <Rise delay={60}><Text size={60} color={RED_L}>بطل نبض المدينة 2026</Text></Rise>
      </div>
    </AbsoluteFill>
  );
};

const S10End: React.FC = () => (
  <AbsoluteFill>
    <NavyBg pattern="crescent" />
    <Ecg y={760} dur={20} />
    <div style={{position: 'absolute', top: 860, left: 0, right: 0}}>
      <Pop><Text size={150}>نبض <span style={{color: RED_L}}>المدينة</span></Text></Pop>
      <Rise delay={8}><Text size={52} color={YELLOW}>رصد · تحليل · تطوير</Text></Rise>
    </div>
  </AbsoluteFill>
);

const Seq: React.FC<{i: number; children: React.ReactNode; sweep?: boolean}> = ({i, children, sweep = true}) => (
  <Sequence from={F[i]} durationInFrames={F[i + 1] - F[i]}>
    {children}
    {sweep && i > 0 ? <Sequence durationInFrames={12}><Sweep /></Sequence> : null}
  </Sequence>
);

const Logo: React.FC = () => {
  const f = useCurrentFrame();
  return <Img src={staticFile('nabd/logo_h_white.png')} style={{position: 'absolute', left: 50, top: 60, width: 300, opacity: interpolate(f, [F[1], F[1] + 12], [0, 1], clamp)}} />;
};

export const NabdFilm: React.FC = () => {
  const wf = Math.round((F[8] - F[7]) / 3);
  const f = useCurrentFrame();
  const musicVol = interpolate(f, [0, 10, MAIN_FRAMES - 20, MAIN_FRAMES + 20], [0, 0.9, 0.9, 0], clamp);
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <Audio src={staticFile('nabd/music.mp3')} volume={() => musicVol} />
      <Seq i={0}><S1Intro /></Seq>
      <Seq i={1}><S2Idea /></Seq>
      <Seq i={2}><S3Cycle /></Seq>
      <Seq i={3}><S4Criteria /></Seq>
      <Seq i={4}><S5Points /></Seq>
      <Seq i={5}><S6Sector /></Seq>
      <Seq i={6}><S7Scope /></Seq>
      {WINNERS.map((w, k) => (
        <Sequence key={w.month} from={F[7] + k * wf} durationInFrames={k === 2 ? F[8] - F[7] - 2 * wf : wf}>
          <WinnersMonth month={w.month} names={w.names} />
          <Sequence durationInFrames={12}><Sweep /></Sequence>
        </Sequence>
      ))}
      <Seq i={8}><S9December /></Seq>
      <Seq i={9}><S10End /></Seq>
      <Sequence from={0} durationInFrames={F[9]}><Logo /></Sequence>
      <Sequence from={MAIN_FRAMES} durationInFrames={OUTRO_FRAMES}>
        <OffthreadVideo src={staticFile('nabd/outro.mp4')} trimBefore={OUTRO_SKIP} style={{width: '100%', height: '100%'}} />
        <Sequence durationInFrames={12}><Sweep /></Sequence>
      </Sequence>
    </AbsoluteFill>
  );
};
