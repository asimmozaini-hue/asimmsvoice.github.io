"""Writes src/vol/VolFilm.tsx: «كُنّا هناك | حصاد التطوّع ٢٠٢٦» (16:9, ~6:21), cut to the narration.

Film time = narration time + VO_AT. Sections follow the narration; each fills its span with its clips,
a shot with a fixed length is a deliberate hold. Clip durations come from <durations.txt> (lines "name secs ...").
Run: python3 scripts/build_vol_timeline.py <durations.txt>
"""
import sys

FPS = 30
VO_AT = 4.0                      # four seconds of the mosque's own sound first
SPLIT = 367.10                   # narration time where the last line «وأنّنا كُنّا هناك» starts
PAUSE = 1.2                      # added breath before it
VO_END = 370.2
LAST_AT = VO_AT + SPLIT + PAUSE  # film time of the last line
END_AT = LAST_AT + (VO_END - SPLIT) + 0.6
END = END_AT + 5.2               # end card holds well over four seconds
dur = {l.split()[0]: float(l.split()[1]) for l in open(sys.argv[1])}

def v(t):
    return VO_AT + t

def fr(t):
    return round(t * FPS)

# (film start, film end, [(clip, fixed seconds or None, in-point or None)])
SECTIONS = [
    (0.0, v(43.12), [('V_017', 7.0, 0.0), ('R_069', None, None), ('R_028', None, 1.0), ('R_079', None, None), ('R_096', None, None),
                     ('R_097', None, None), ('R_044', None, None), ('R_085', None, None), ('R_084', None, None)]),
    (v(43.12), v(53.78), [('R_030', None, 0.5), ('R_115', None, None)]),
    (v(53.78), v(61.76), [('R_055', None, None), ('R_056', None, None), ('R_034', None, None)]),
    (v(61.76), v(84.76), [('R_087', 7.0, 0.0), ('R_016', None, None), ('R_098', None, None), ('R_091', None, None), ('R_092', None, None), ('R_099', None, None)]),
    (v(84.76), v(96.56), [('R_031', None, None), ('R_053', None, None), ('R_045', None, None)]),
    (v(96.56), v(105.22), [('R_104', None, 2.0)]),
    (v(105.22) - 1.5, v(116.72), [('R_060', None, None), ('R_061', None, None), ('R_062', None, None), ('R_066', None, None)]),
    (v(116.72), v(127.92), [('R_021', None, None), ('R_022', None, None), ('R_024', None, None), ('R_025', None, None)]),
    (v(127.92), v(141.48), [('R_017', None, None), ('R_018', None, None), ('R_063', None, None), ('R_012', None, None), ('R_036', None, None)]),
    (v(141.48), v(153.58), [('V_012', None, None), ('V_011', None, None), ('R_046', None, None), ('R_042', None, None)]),
    (v(153.58), v(162.84), [('R_041', None, None), ('V_016', None, None)]),
    (v(162.84), v(181.58), [('V_002', None, None), ('R_040', None, None), ('V_023', None, None), ('V_025', None, None), ('R_037', None, None), ('V_018', None, None)]),
    (v(181.58), v(192.5), [('R_019', None, None), ('R_110', None, None), ('R_073', None, None)]),
    (v(192.5), v(196.86) + 0.3, [('R_081', None, 3.0)]),
    (v(196.86) + 0.3, v(215.10), [('R_011', None, None), ('R_100', None, None), ('R_113', None, None), ('V_024', None, None), ('R_090', None, None)]),
    (v(215.10), v(219.10), [('R_029', None, None)]),
    (v(219.10), v(253.72), [('R_048', None, None), ('R_083', None, None), ('R_108', None, None)]),
    (v(253.72), v(293.50), [('R_058', None, None), ('R_088', None, None), ('R_095', None, None), ('R_107', None, None), ('R_078', None, None)]),
    (v(293.50), v(330.46), [('R_094', None, None), ('R_106', None, None), ('R_027', None, None), ('R_103', None, None), ('R_059', None, 8.0), ('R_057', None, None)]),
    (v(330.46), END_AT, [('R_086', None, None), ('R_082', None, 10.0), ('R_076', None, None), ('R_008', None, None)]),
]

PERIOD = 'إحصاءات عام ٢٠٢٦ · فرع منطقة المدينة المنورة'
STATS = [
    (219.10, 228.14, 'إجمالي عدد المتطوعين والمتطوعات', 39684, '', 223.22, 'تراكمي لعام ٢٠٢٦ · فرع منطقة المدينة المنورة'),
    (228.14, 235.54, 'عدد المسجّلين خلال عام ٢٠٢٦', 4271, '', 232.36, PERIOD),
    (235.54, 247.96, 'المتطوعون والمتطوعات المشاركون تراكميًّا خلال العام', 30913, '', 244.78, PERIOD),
    (247.96, 253.72, 'عدد الفرص التطوعية', 3049, 'فرصة', 250.70, PERIOD),
    (253.72, 264.04, 'الساعات التطوعية', 240627, 'ساعة', 255.86, PERIOD),
    (264.04, 270.64, 'عدد الفرق التطوعية', 5962, 'فريقًا', 266.78, PERIOD),
    (270.64, 276.74, 'عدد البلاغات', 11421, 'بلاغًا', 272.34, PERIOD),
    (276.74, 282.56, 'عدد المستفيدين', 50705, 'مستفيدًا', 278.82, PERIOD),
    (282.56, 296.80, 'القيمة الاقتصادية للجهود التطوعية', 27672105, 'ريال', 285.94, PERIOD),
]

shots, used = [], []
for s0, s1, clips in SECTIONS:
    fixed = sum(c[1] for c in clips if c[1])
    free = [c for c in clips if not c[1]]
    each = (s1 - s0 - fixed) / max(1, len(free))
    t = s0
    for i, (name, secs, trim) in enumerate(clips):
        length = secs if secs else each
        a, b = t, (s1 if i == len(clips) - 1 else t + length)
        sec = (fr(b) - fr(a)) / FPS
        rate = min(1.0, (dur[name] - 0.1) / sec)
        tin = trim if trim is not None else max(0.05, (dur[name] - sec * rate) / 2)
        tin = max(0.0, min(tin, dur[name] - sec * rate - 0.05))
        move = ['push', 'drift', 'pull'][len(shots) % 3]
        shots.append(f'        <Shot name="{name}" src="vol/clips/{name}.mp4" from={{{fr(a)}}} durationInFrames={{{fr(b) - fr(a)}}} trim={{{tin:.2f}}} rate={{{rate:.2f}}} motion="{move}" />')
        used.append(name)
        t = b

o = [f"""// Generated by scripts/build_vol_timeline.py — edit the tables there and re-run.
import {{Audio}} from '@remotion/media';
import {{AbsoluteFill, interpolate, staticFile, Track}} from 'remotion';
import {{Shot}} from '../medgo/Shot';
import {{EndCard, LogoBug, PulseLine, Stat, TitleCard}} from './Graphics';

export const VolFilm = () => {{
  return (
    <>
      <AbsoluteFill style={{{{backgroundColor: '#0B1D3F'}}}} />
      <Track name="Shots">"""]
o += shots
o.append('      </Track>')
o.append(f'      <LogoBug name="Logo" from={{{fr(v(53.78))}}} durationInFrames={{{fr(END_AT) - fr(v(53.78))}}} />')
o.append(f'      <PulseLine name="Pulse title" opacity={{1}} from={{{fr(v(43.12))}}} durationInFrames={{{fr(1.6)}}} />')
o.append(f'      <TitleCard name="Title" title="كُنّا هناك" sub="حصاد التطوّع ٢٠٢٦" from={{{fr(v(43.12) + 1.2)}}} durationInFrames={{{fr(5.6)}}} />')
o.append(f'      <PulseLine name="Pulse harvest" opacity={{1}} from={{{fr(v(215.10))}}} durationInFrames={{{fr(1.8)}}} />')
o.append('      <Track name="Harvest">')
# Each figure finishes counting as the narrator reaches it (or earlier), so it then holds for at least 3 s.
for a, b, label, val, unit, spoken, period in STATS:
    o.append(f'        <Stat name="{label}" label="{label}" value={{{val}}} unit="{unit}" period="{period}" countFrames={{{fr(min(spoken, b - 3.2) - a) - 6}}} from={{{fr(v(a))}}} durationInFrames={{{fr(v(b)) - fr(v(a))}}} />')
o.append('      </Track>')
o.append(f'      <PulseLine name="Pulse end" opacity={{0.55}} from={{{fr(END_AT - 0.6)}}} durationInFrames={{{fr(1.6)}}} />')
o.append(f'      <EndCard name="End card" l1="كُنّا هناك" l2="حصاد التطوّع ٢٠٢٦" l3="هيئة الهلال الأحمر السعودي بمنطقة المدينة المنوّرة" from={{{fr(END_AT)}}} durationInFrames={{{fr(END) - fr(END_AT)}}} />')
# Narration: everything up to the last line, a breath, then the last line alone.
o.append(f'      <Audio name="Narration" src={{staticFile(\'vol/vo.mp3\')}} from={{{fr(VO_AT)}}} durationInFrames={{{fr(SPLIT)}}} volume={{1.15}} />')
o.append(f'      <Audio name="Last line" src={{staticFile(\'vol/vo.mp3\')}} from={{{fr(LAST_AT)}}} trimBefore={{{fr(SPLIT)}}} durationInFrames={{{fr(VO_END - SPLIT) + 6}}} volume={{1.15}} />')
# Music: the branch's track (nastelbom "Love Story", 251.6 s), laid in sections with 2 s crossfades to cover the film.
# (film start, music in, music out): calm piano intro for the opening and the mosque, its build from the events on,
# its break landing on «واخترنا أن نجعل للناس نصيبًا منه», the full second half for the harvest, then the intro's warmth
# and the track's own ending, finished before the last line.
MUSIC = [
    (1.5, 0.0, 48.0),
    (47.5, 2.0, 48.0),
    (91.5, 30.0, 48.0),
    (107.5, 48.0, 144.0),
    (201.5, 146.0, 240.0),
    (293.5, 58.0, 124.0),
    (357.5, 238.0, 251.6),
]
XF = 2.0
# Overall level: under the narration, lower for «واحدًا من أهلنا», a little wider for the harvest, fading at the du'a.
LEVEL = [(0, 0.30), (5.0, 0.24), (v(96.0), 0.24), (v(96.56), 0.11), (v(101.2), 0.11), (v(102.5), 0.24), (v(105.0), 0.24),
         (v(107.6), 0.28), (v(215.0), 0.28), (v(219.1), 0.34), (v(296.0), 0.34), (v(330.0), 0.30), (v(336.0), 0.14),
         (v(360.0), 0.08), (LAST_AT - 0.4, 0.0)]
lv_in = ', '.join(str(fr(t)) for t, _ in LEVEL)
lv_out = ', '.join(str(x) for _, x in LEVEL)
o.append(f"      {{/* music level shared by every section */}}")
for i, (at, m0, m1) in enumerate(MUSIC):
    length = m1 - m0
    fin = 0 if i == 0 else fr(XF)
    fout = fr(XF) if i < len(MUSIC) - 1 else fr(1.0)
    o.append(f"      <Audio name=\"Music {i + 1}\" src={{staticFile('vol/music.mp3')}} from={{{fr(at)}}} trimBefore={{{fr(m0)}}} durationInFrames={{{fr(length)}}} "
             f"volume={{(f) => interpolate(f, [0, {max(1, fin)}, {fr(length) - fout - 1}, {fr(length)}], [{0 if fin else 1}, 1, 1, 0], {{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}}) * "
             f"interpolate(f + {fr(at)}, [{lv_in}], [{lv_out}], {{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}})}} />")
# Natural sound: the mosque before the narration, and the next event leading in under the cut.
CLAMP = "{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}"
o.append(f"      <Audio name=\"Mosque ambience\" src={{staticFile('vol/clips/V_017.mp4')}} durationInFrames={{{fr(7.0)}}} volume={{(f) => interpolate(f, [0, 10, {fr(4.2)}, {fr(7.0)}], [0, 0.9, 0.9, 0.12], {CLAMP})}} />")
o.append(f"      <Audio name=\"Event lead-in\" src={{staticFile('vol/clips/R_060.mp4')}} from={{{fr(v(105.22) - 3.0)}}} durationInFrames={{{fr(4.5)}}} volume={{(f) => interpolate(f, [0, 20, {fr(3.0)}, {fr(4.5)}], [0, 0.45, 0.45, 0.1], {CLAMP})}} />")
for i, t in enumerate([v(43.12), v(215.10), END_AT - 0.6]):
    o.append(f'      <Audio name="Heartbeat {i + 1}" src={{staticFile(\'vol/heartbeat.mp3\')}} from={{{fr(t)}}} volume={{{0.55 if i < 2 else 0.4}}} />')
o.append("""    </>
  );
};
""")
open('src/vol/VolFilm.tsx', 'w').write('\n'.join(o))
print('shots', len(used), 'unique', len(set(used)), 'end', round(END, 2), 'frames', fr(END))
print('repeats', sorted({u for u in used if used.count(u) > 1}))
