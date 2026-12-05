import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import '../lib/fonts';
import {NL} from './brand';
import {Bg, DISPLAY_FONT, Icon, Marker, Punch, Rise, Slam, TEXT_FONT, Type3D, textStroke, useSpring} from './kit';
import {LAYERS, Printer3D} from './Printer3D';

/**
 * "¿Tenemos un problema?" — motion graphics 3D + 2D de Next Layer (9:16, 30 s).
 * Guion: lo difícil del negocio 3D → una capa falla → "Sí. Y nos encanta
 * resolverlo." → el monograma NL se imprime capa por capa → cierre de marca.
 * El drop de la música (Volatile Reaction, 29,8 s del tema) cae en el reveal.
 */

export const MOTION_FPS = 30;
export const MOTION_FRAMES = 900;

const T = {
  hook: 0,
  dificil: 75,
  pieza: 165,
  plano: 217,
  ayer: 269,
  horas: 321,
  falla: 375,
  si: 465,
  reveal: 525,
  proyectos: 690,
  cierre: 800,
  fin: 900,
};

const W = {width: '100%', display: 'flex', flexDirection: 'column' as const, alignItems: 'center'};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// ---------- 1. Gancho ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const tilt = interpolate(frame, [0, 75], [-14, 8]);
  const glitch = frame >= 24 && frame < 34 ? (random(`g${frame}`) - 0.5) * 30 : 0;
  const warn = useSpring(40, {damping: 9, mass: 0.5});
  return (
    <AbsoluteFill>
      <Bg hot={interpolate(frame, [24, 30, 60], [0, 1, 0.3], clamp)} />
      <AbsoluteFill style={{...W, justifyContent: 'center', gap: 10, top: -60}}>
        <Slam at={0}>
          <Type3D text="¿TENEMOS" size={132} ry={tilt} rx={10} />
        </Slam>
        <Slam at={13}>
          <Type3D text="UN" size={132} ry={tilt} rx={10} />
        </Slam>
        <Slam at={24}>
          <div style={{position: 'relative', transform: `translateX(${glitch}px)`}}>
            {glitch !== 0 ? (
              <div style={{position: 'absolute', inset: 0, transform: 'translate(-10px, 4px)', opacity: 0.8, mixBlendMode: 'screen'}}>
                <Type3D text="PROBLEMA?" size={150} ry={tilt} rx={10} color={NL.azul} depth={1} />
              </div>
            ) : null}
            <Type3D text="PROBLEMA?" size={150} ry={tilt} rx={10} color={NL.naranjo} front="#b85a00" back="#3a1600" />
          </div>
        </Slam>
      </AbsoluteFill>
      {frame >= 40 ? (
        <div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${warn}) rotate(${(1 - warn) * -30}deg)`}}>
          <Icon name="warning-fill" size={150} color={NL.naranjo} style={{filter: 'drop-shadow(0 0 30px rgba(251,131,15,0.7))'}} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- 2. El negocio 3D es difícil ----------
const Dificil: React.FC = () => {
  const frame = useCurrentFrame();
  const ry = interpolate(frame, [0, 90], [12, -10]);
  return (
    <AbsoluteFill>
      <Bg />
      <Punch>
        <AbsoluteFill style={{...W, justifyContent: 'center', gap: 34, top: -40}}>
          <Rise at={0}>
            <div style={{fontFamily: TEXT_FONT, fontWeight: 800, fontSize: 64, color: NL.azul, letterSpacing: 8}}>HABLEMOS CLARO:</div>
          </Rise>
          <Slam at={6} from={1.8}>
            <Type3D text={'EL NEGOCIO\n3D'} size={150} ry={ry} rx={8} />
          </Slam>
          <Slam at={26} from={1.6}>
            <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 132, color: NL.blanco, letterSpacing: -4, transform: 'rotate(-3deg)'}}>
              <Marker start={30}>ES DIFÍCIL.</Marker>
            </div>
          </Slam>
        </AbsoluteFill>
      </Punch>
    </AbsoluteFill>
  );
};

// ---------- 3. Los dolores ----------
const Pain: React.FC<{icon: string; l1: string; l2: string; iconAnim?: 'spin' | 'shake' | 'strike'}> = ({icon, l1, l2, iconAnim}) => {
  const frame = useCurrentFrame();
  const s = useSpring(-4, {damping: 10, mass: 0.6});
  const rot = iconAnim === 'spin' ? frame * 9 : iconAnim === 'shake' ? Math.sin(frame * 1.6) * 8 * Math.max(0, 1 - frame / 30) : 0;
  const strike = interpolate(frame, [16, 24], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Bg speed={8} />
      <Punch>
        <AbsoluteFill style={{...W, justifyContent: 'center', gap: 40, top: -80}}>
          <div style={{position: 'relative', transform: `scale(${s}) rotate(${rot}deg)`}}>
            <div style={{position: 'absolute', inset: -40, borderRadius: '50%', background: `radial-gradient(circle, ${NL.azul}66 0%, transparent 70%)`}} />
            <Icon name={icon} size={230} color={NL.blanco} />
            {iconAnim === 'strike' ? (
              <div style={{position: 'absolute', left: -30, right: -30, top: '50%', height: 22, background: NL.naranjo, transform: `rotate(-35deg) scaleX(${strike})`, borderRadius: 11}} />
            ) : null}
          </div>
          <Rise at={0}>
            <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 92, color: NL.blanco, letterSpacing: -3, textAlign: 'center', lineHeight: 1, ...textStroke(8)}}>{l1}</div>
          </Rise>
          <Slam at={12} from={1.7}>
            <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 112, color: NL.blanco, letterSpacing: -4, textAlign: 'center', lineHeight: 1}}>
              <Marker start={15}>{l2}</Marker>
            </div>
          </Slam>
        </AbsoluteFill>
      </Punch>
    </AbsoluteFill>
  );
};

const Horas: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [8, 34], [0, 14], {...clamp, easing: Easing.out(Easing.cubic)}));
  const pulse = frame > 34 ? 1 + Math.sin((frame - 34) * 0.5) * 0.02 : 1;
  return (
    <AbsoluteFill>
      <Bg speed={10} />
      <Punch>
        <AbsoluteFill style={{...W, justifyContent: 'center', gap: 20, top: -80}}>
          <Icon name="clock-countdown-fill" size={170} color={NL.azul} style={{transform: `rotate(${frame * 4}deg)`}} />
          <Rise at={2}>
            <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 88, color: NL.blanco, letterSpacing: -3, ...textStroke(8)}}>Y IMPRIMIR TOMA</div>
          </Rise>
          <div style={{transform: `scale(${pulse})`, display: 'flex', alignItems: 'baseline', gap: 18}}>
            <Type3D text={String(n).padStart(2, '0')} size={300} color={NL.naranjo} front="#b85a00" back="#3a1600" depth={16} rx={8} ry={-12} />
            <Type3D text="HORAS" size={120} depth={12} rx={8} ry={-12} />
          </div>
        </AbsoluteFill>
      </Punch>
    </AbsoluteFill>
  );
};

// ---------- 4. La falla ----------
const SHIFT_AT = 56;
const Falla: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, SHIFT_AT], [0.22, 0.62], clamp);
  const failed = frame >= SHIFT_AT;
  const shiftFrom = Math.floor(0.6 * LAYERS);
  const k = useSpring(SHIFT_AT, {damping: 8, mass: 0.4});
  const shake = failed ? (random(`s${frame}`) - 0.5) * 0.5 * Math.max(0, 1 - (frame - SHIFT_AT) / 22) : 0;
  const flash = interpolate(frame, [SHIFT_AT, SHIFT_AT + 2, SHIFT_AT + 10], [0, 0.7, 0], clamp);
  const capa = Math.min(LAYERS, Math.floor(progress * LAYERS) + 1);
  const blink = failed && Math.floor(frame / 4) % 2 === 0;
  return (
    <AbsoluteFill>
      <Bg speed={4} />
      <Punch amount={0.12}>
        <Printer3D
          progress={progress}
          angle={interpolate(frame, [0, 90], [-0.55, -0.3])}
          elevation={0.38}
          distance={12}
          lookY={-0.35}
          shiftFrom={failed ? shiftFrom : 9999}
          shift={failed ? k * 0.38 : 0}
          shake={shake}
          alarm={failed ? 1 : 0}
          nozzle
        />
      </Punch>
      <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22, fontFamily: TEXT_FONT, fontWeight: 800, fontSize: 46, letterSpacing: 4, color: failed ? NL.naranjo : '#9fc6ff'}}>
        <span>CAPA {String(capa).padStart(2, '0')} / {LAYERS}</span>
        <span style={{opacity: failed ? (blink ? 1 : 0.2) : 1}}>{failed ? '● ERROR' : '● IMPRIMIENDO'}</span>
      </div>
      {failed ? (
        <AbsoluteFill style={{...W, justifyContent: 'flex-end', paddingBottom: 470}}>
          <Slam at={SHIFT_AT + 4} from={2}>
            <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 104, color: NL.blanco, letterSpacing: -4, textAlign: 'center', lineHeight: 1, ...textStroke(10)}}>
              …Y FALLA
              <br />
              <Marker start={SHIFT_AT + 10}>UNA CAPA.</Marker>
            </div>
          </Slam>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{...W, justifyContent: 'flex-end', paddingBottom: 500}}>
          <Rise at={4}>
            <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 84, color: NL.blanco, letterSpacing: -3, ...textStroke(8)}}>HORA 11…</div>
          </Rise>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: NL.naranjo, opacity: flash, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

// ---------- 5. "Sí." ----------
const Si: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg dim={0.55} speed={2} />
      <AbsoluteFill style={{...W, justifyContent: 'center', gap: 40, top: -60}}>
        <Slam at={2} from={3}>
          <Type3D text="SÍ." size={300} rx={6} ry={interpolate(frame, [0, 60], [-10, 10])} depth={18} />
        </Slam>
        <Rise at={20}>
          <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 96, color: NL.blanco, letterSpacing: -3, textAlign: 'center', lineHeight: 1.05}}>
            Y NOS ENCANTA
            <br />
            <Marker start={27}>RESOLVERLO.</Marker>
          </div>
        </Rise>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 6. Reveal: NL capa por capa ----------
const SERVICIOS = [
  {at: 40, t: 'DISEÑO'},
  {at: 70, t: 'IMPRESIÓN 3D'},
  {at: 100, t: 'PROTOTIPADO'},
];
const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 122], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const shine = interpolate(frame, [124, 150], [-0.1, 1.15], clamp);
  const current = [...SERVICIOS].reverse().find((s) => frame >= s.at);
  const zoom = interpolate(frame, [0, 165], [13, 10.8], {easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Bg speed={6} />
      <Punch amount={0.25}>
        <Printer3D
          progress={progress}
          angle={interpolate(frame, [0, 165], [-0.9, 0.55], {easing: Easing.inOut(Easing.sin)})}
          elevation={interpolate(frame, [0, 165], [0.55, 0.28])}
          distance={zoom}
          lookY={-0.1}
          shine={frame >= 124 ? shine : -1}
          nozzle
        />
      </Punch>
      <AbsoluteFill style={{...W, top: 230, gap: 0}}>
        <div style={{display: 'flex', gap: 26}}>
          {['CAPA', 'POR', 'CAPA.'].map((w, i) => (
            <Slam key={i} at={i * 7} from={2.2}>
              <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 112, letterSpacing: -4, color: i === 2 ? NL.naranjo : NL.blanco, ...textStroke(9)}}>{w}</div>
            </Slam>
          ))}
        </div>
      </AbsoluteFill>
      {current ? (
        <AbsoluteFill style={{...W, justifyContent: 'flex-end', paddingBottom: 430}}>
          <Slam key={current.t} at={current.at} from={1.6}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
              <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 104, letterSpacing: -3, color: NL.blanco, ...textStroke(9)}}>{current.t}</div>
              <div style={{height: 12, width: 200, background: NL.naranjo, borderRadius: 6}} />
            </div>
          </Slam>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- 7. Proyectos ----------
const PROY = [
  {icon: 'trophy-fill', t: 'TROFEOS'},
  {icon: 't-shirt-fill', t: 'MERCH'},
  {icon: 'wrench-fill', t: 'REPUESTOS'},
  {icon: 'buildings-fill', t: 'MAQUETAS'},
];
const Tile: React.FC<{at: number; icon: string; t: string; i: number}> = ({at, icon, t, i}) => {
  const frame = useCurrentFrame();
  const s = useSpring(at, {damping: 10, mass: 0.6});
  if (frame < at) return <div style={{width: 400, height: 330}} />;
  const float = Math.sin((frame + i * 9) * 0.12) * 6;
  const ry = interpolate(s, [0, 1], [70, i % 2 ? -10 : 10]);
  return (
    <div style={{width: 400, height: 330, perspective: 900}}>
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `translateY(${float}px) rotateY(${ry}deg) scale(${0.6 + s * 0.4})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 22,
        }}
      >
        <div style={{position: 'relative'}}>
          <div style={{position: 'absolute', inset: -30, borderRadius: '50%', background: `radial-gradient(circle, ${NL.azul}88 0%, transparent 70%)`}} />
          <Icon name={icon} size={170} color={NL.blanco} style={{filter: `drop-shadow(10px 12px 0 ${NL.azul}) drop-shadow(6px 8px 0 ${NL.profundo})`}} />
        </div>
        <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 64, letterSpacing: -2, color: NL.blanco}}>{t}</div>
      </div>
    </div>
  );
};
const Proyectos: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg speed={6} />
      <Punch>
        <AbsoluteFill style={{...W, justifyContent: 'center', gap: 30, top: -70}}>
          <Slam at={0} from={1.8}>
            <Type3D text="PROYECTOS 3D" size={128} rx={8} ry={interpolate(frame, [0, 110], [-12, 10])} />
          </Slam>
          <Rise at={8}>
            <div style={{fontFamily: TEXT_FONT, fontWeight: 800, fontSize: 52, color: NL.blanco, textAlign: 'center'}}>
              para <span style={{color: NL.naranjo}}>empresas, marcas y eventos</span>
            </div>
          </Rise>
          <div style={{display: 'grid', gridTemplateColumns: '400px 400px', gap: 10, marginTop: 20}}>
            {PROY.map((p, i) => (
              <Tile key={p.t} at={22 + i * 10} icon={p.icon} t={p.t} i={i} />
            ))}
          </div>
        </AbsoluteFill>
      </Punch>
    </AbsoluteFill>
  );
};

// ---------- 8. Cierre ----------
const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const bar = interpolate(frame, [40, 52], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Bg speed={3} />
      <Punch amount={0.15}>
        <Printer3D progress={1} nozzle={false} angle={interpolate(frame, [0, 100], [-0.55, 0.35])} elevation={0.3} distance={12.5} lookY={-1.1} shine={interpolate(frame, [0, 30], [-0.1, 1.15], clamp)} />
      </Punch>
      <AbsoluteFill style={{...W, justifyContent: 'flex-end', paddingBottom: 420, gap: 8}}>
        <Rise at={4}>
          <div style={{fontFamily: DISPLAY_FONT, fontWeight: 900, fontSize: 76, color: NL.blanco, letterSpacing: -2, textAlign: 'center', lineHeight: 1.05, ...textStroke(7)}}>
            SIEMPRE HAY UNA
            <br />
            <span style={{color: NL.naranjo}}>SIGUIENTE CAPA.</span>
          </div>
        </Rise>
        <div style={{height: 10, width: 520 * bar, background: NL.naranjo, borderRadius: 5, margin: '26px 0 22px'}} />
        <Slam at={40} from={1.5}>
          <Type3D text="NEXT LAYER" size={136} depth={14} rx={6} ry={interpolate(frame, [40, 100], [-8, 6], clamp)} />
        </Slam>
        <Rise at={50}>
          <div style={{fontFamily: TEXT_FONT, fontWeight: 800, fontSize: 40, letterSpacing: 7, color: NL.azul, marginTop: 14, textAlign: 'center'}}>DISEÑO E IMPRESIÓN 3D</div>
        </Rise>
        <Rise at={58}>
          <div style={{fontFamily: TEXT_FONT, fontWeight: 800, fontSize: 46, color: NL.blanco, marginTop: 18}}>
            Cotiza tu proyecto · <span style={{color: NL.naranjo}}>@nextlayercl</span>
          </div>
        </Rise>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Sonido ----------
type Sfx = {at: number; id: string; pico: number; vol?: number};
const sfx = (at: number, id: string, pico: number, vol = 1): Sfx => ({at, id, pico, vol});
const SFX: Sfx[] = [
  // gancho
  sfx(T.hook, 'mixkit-498', 0.09, 1),
  sfx(T.hook + 13, 'mixkit-2182', 0.05, 0.7),
  sfx(T.hook + 24, 'mixkit-2150', 0.18, 1),
  sfx(T.hook + 40, 'mixkit-2358', 0.03, 0.6),
  // difícil
  sfx(T.dificil, 'mixkit-1491', 0.291, 0.8),
  sfx(T.dificil + 26, 'mixkit-2150', 0.18, 0.8),
  sfx(T.dificil + 30, 'mixkit-3124', 0.01, 0.5),
  // dolores
  sfx(T.pieza, 'mixkit-166', 0.331, 0.8),
  sfx(T.pieza + 1, 'mixkit-2356', 0.13, 0.7),
  sfx(T.pieza + 12, 'mixkit-2182', 0.05, 0.6),
  sfx(T.plano, 'mixkit-1473', 0.17, 0.7),
  sfx(T.plano + 16, 'mixkit-1485', 0.09, 0.6),
  sfx(T.ayer, 'mixkit-166', 0.331, 0.8),
  sfx(T.ayer + 12, 'mixkit-2182', 0.05, 0.6),
  sfx(T.horas, 'mixkit-1491', 0.291, 0.7),
  ...[10, 14, 18, 22, 26, 30, 34].map((d) => sfx(T.horas + d, 'mixkit-2568', 0, 0.35)),
  sfx(T.horas + 34, 'mixkit-2150', 0.18, 0.6),
  // falla
  sfx(T.falla, 'mixkit-1471', 0.431, 0.7),
  sfx(T.falla + 2, 'mixkit-1131', 0.53, 0.35),
  sfx(T.falla + SHIFT_AT, 'mixkit-773', 0.07, 1),
  sfx(T.falla + SHIFT_AT, 'mixkit-1110', 0.01, 0.7),
  // sí
  sfx(T.si + 2, 'mixkit-498', 0.09, 0.9),
  sfx(T.reveal, 'mixkit-790', 2.526, 0.8),
  // reveal
  sfx(T.reveal, 'mixkit-2150', 0.18, 1),
  sfx(T.reveal + 7, 'mixkit-2182', 0.05, 0.5),
  sfx(T.reveal + 14, 'mixkit-2182', 0.05, 0.5),
  ...SERVICIOS.map((s) => sfx(T.reveal + s.at, 'mixkit-3124', 0.01, 0.55)),
  sfx(T.reveal + 124, 'mixkit-3218', 0.241, 0.6),
  // proyectos
  sfx(T.proyectos, 'mixkit-1491', 0.291, 0.8),
  ...PROY.map((_, i) => sfx(T.proyectos + 22 + i * 10, 'mixkit-2356', 0.13, 0.6)),
  // cierre
  sfx(T.cierre, 'mixkit-1473', 0.17, 0.7),
  sfx(T.cierre + 40, 'mixkit-2150', 0.18, 0.9),
];

const MUSIC_START = 29.8 - T.reveal / MOTION_FPS; // el drop del tema cae en el reveal

const musicVolume = (f: number) =>
  interpolate(
    f,
    [0, 8, T.dificil, T.si - 6, T.si + 6, T.reveal - 4, T.reveal, T.fin - 40, T.fin - 2],
    [0, 0.32, 0.5, 0.5, 0.1, 0.1, 0.72, 0.72, 0],
    clamp,
  );

export const MotionNL: React.FC = () => {
  return (
    <AbsoluteFill style={{background: NL.noche}}>
      <Sequence from={T.hook} durationInFrames={T.dificil - T.hook}>
        <Hook />
      </Sequence>
      <Sequence from={T.dificil} durationInFrames={T.pieza - T.dificil}>
        <Dificil />
      </Sequence>
      <Sequence from={T.pieza} durationInFrames={T.plano - T.pieza}>
        <Pain icon="puzzle-piece-fill" l1="TE PIDEN UNA PIEZA" l2="QUE NO EXISTE." iconAnim="shake" />
      </Sequence>
      <Sequence from={T.plano} durationInFrames={T.ayer - T.plano}>
        <Pain icon="ruler-fill" l1="SIN PLANO." l2="SIN MEDIDAS." iconAnim="strike" />
      </Sequence>
      <Sequence from={T.ayer} durationInFrames={T.horas - T.ayer}>
        <Pain icon="clock-countdown-fill" l1="Y LA QUIEREN" l2="PARA AYER." iconAnim="spin" />
      </Sequence>
      <Sequence from={T.horas} durationInFrames={T.falla - T.horas}>
        <Horas />
      </Sequence>
      <Sequence from={T.falla} durationInFrames={T.si - T.falla}>
        <Falla />
      </Sequence>
      <Sequence from={T.si} durationInFrames={T.reveal - T.si}>
        <Si />
      </Sequence>
      <Sequence from={T.reveal} durationInFrames={T.proyectos - T.reveal}>
        <Reveal />
      </Sequence>
      <Sequence from={T.proyectos} durationInFrames={T.cierre - T.proyectos}>
        <Proyectos />
      </Sequence>
      <Sequence from={T.cierre} durationInFrames={T.fin - T.cierre}>
        <Cierre />
      </Sequence>

      <Audio src={staticFile('motion/music/Volatile-Reaction.mp3')} startFrom={Math.round(MUSIC_START * MOTION_FPS)} volume={musicVolume} />
      {SFX.map((s, i) => {
        const from = Math.round(s.at - s.pico * MOTION_FPS);
        return (
          <Sequence key={i} from={Math.max(0, from)} durationInFrames={150}>
            <Audio src={staticFile(`motion/sfx/${s.id}.mp3`)} volume={s.vol} startFrom={from < 0 ? -from : 0} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
