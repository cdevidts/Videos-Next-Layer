import React from 'react';
import {AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {DISPLAY_FONT, TEXT_FONT} from '../lib/fonts';
import {NL} from './brand';

export {DISPLAY_FONT, TEXT_FONT};

export const useSpring = (start: number, config: Parameters<typeof spring>[0]['config'] = {damping: 13, mass: 0.7}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - start, fps, config});
};

/** Fondo de marca: degradé azul profundo y un piso de grilla en perspectiva que avanza. */
export const Bg: React.FC<{dim?: number; speed?: number; hot?: number}> = ({dim = 0, speed = 5, hot = 0}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 38%, #0b3596 0%, ${NL.profundo} 38%, ${NL.noche} 82%)`}}>
      <AbsoluteFill style={{perspective: 700, perspectiveOrigin: '50% 30%', overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            left: '-60%',
            width: '220%',
            top: '52%',
            height: '120%',
            transform: 'rotateX(72deg)',
            transformOrigin: '50% 0%',
            backgroundImage: `linear-gradient(${NL.azul} 2px, transparent 2px), linear-gradient(90deg, ${NL.azul} 2px, transparent 2px)`,
            backgroundSize: '110px 110px',
            backgroundPosition: `0px ${frame * speed}px`,
            opacity: 0.32,
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 30%, black 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 30%, black 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '-60%',
            width: '220%',
            bottom: '52%',
            height: '120%',
            transform: 'rotateX(-72deg)',
            transformOrigin: '50% 100%',
            backgroundImage: `linear-gradient(${NL.azul} 2px, transparent 2px), linear-gradient(90deg, ${NL.azul} 2px, transparent 2px)`,
            backgroundSize: '110px 110px',
            backgroundPosition: `0px ${-frame * speed}px`,
            opacity: 0.12,
            maskImage: 'linear-gradient(to top, transparent 0%, black 40%, black 100%)',
            WebkitMaskImage: 'linear-gradient(to top, transparent 0%, black 40%, black 100%)',
          }}
        />
      </AbsoluteFill>
      {hot > 0 ? (
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, ${NL.naranjo} 0%, transparent 65%)`, opacity: hot * 0.45, mixBlendMode: 'screen'}} />
      ) : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,4,20,0.85) 100%)'}} />
      {dim > 0 ? <AbsoluteFill style={{background: '#000310', opacity: dim}} /> : null}
    </AbsoluteFill>
  );
};

/** Tipografía extruida en 3D (capas de CSS en preserve-3d), como el isotipo NL. */
export const Type3D: React.FC<{
  text: string;
  size: number;
  color?: string;
  depth?: number;
  step?: number;
  rx?: number;
  ry?: number;
  front?: string;
  back?: string;
  style?: React.CSSProperties;
}> = ({text, size, color = NL.blanco, depth = 14, step = 2.6, rx = 0, ry = 0, front = NL.azul, back = NL.profundo, style}) => {
  const layers = Array.from({length: depth}, (_, i) => depth - 1 - i);
  return (
    <div style={{perspective: 1400, ...style}}>
      <div
        style={{
          position: 'relative',
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
          fontFamily: DISPLAY_FONT,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 0.95,
          letterSpacing: -size * 0.03,
          textTransform: 'uppercase',
          whiteSpace: 'pre',
          textAlign: 'center',
        }}
      >
        {layers.map((i) => {
          const t = depth <= 1 ? 0 : i / (depth - 1);
          const c = i === 0 ? color : mix(front, back, t);
          return (
            <div
              key={i}
              style={{
                position: i === 0 ? 'relative' : 'absolute',
                inset: i === 0 ? undefined : 0,
                transform: `translateZ(${-i * step}px)`,
                color: c,
                textShadow: i === depth - 1 ? '0 30px 60px rgba(0,0,0,0.6)' : undefined,
              }}
            >
              {text}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const hex = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * t)).join(',')})`;
};

/** Ícono de Iconify (Phosphor, MIT) pintado con máscara para darle color de marca. */
export const Icon: React.FC<{name: string; size: number; color: string; style?: React.CSSProperties}> = ({name, size, color, style}) => {
  const url = `url(${staticFile(`motion/icons/${name}.svg`)})`;
  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        maskImage: url,
        WebkitMaskImage: url,
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        ...style,
      }}
    />
  );
};

/** Resaltador naranjo que barre detrás de una palabra. */
export const Marker: React.FC<{start: number; children: React.ReactNode; color?: string; pad?: number}> = ({
  start,
  children,
  color = NL.naranjo,
  pad = 18,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - start, [0, 9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: `0 ${pad}px`}}>
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '8%',
          bottom: '4%',
          background: color,
          transform: `scaleX(${p}) skewX(-8deg)`,
          transformOrigin: 'left center',
          zIndex: 0,
        }}
      />
      <span style={{position: 'relative', zIndex: 1}}>{children}</span>
    </span>
  );
};

/** Entrada de escena: golpe de escala y desenfoque que se resuelve en 6 cuadros. */
export const Punch: React.FC<{children: React.ReactNode; from?: number; amount?: number}> = ({children, from = 0, amount = 0.2}) => {
  const frame = useCurrentFrame();
  const s = useSpring(from, {damping: 15, mass: 0.55});
  const scale = interpolate(s, [0, 1], [1 + amount, 1]);
  const blur = interpolate(frame - from, [0, 6], [16, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{transform: `scale(${scale})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined}}>{children}</AbsoluteFill>;
};

/** Palabra que entra de golpe (escala con sobrepaso). */
export const Slam: React.FC<{at: number; children: React.ReactNode; from?: number; style?: React.CSSProperties}> = ({
  at,
  children,
  from = 2.4,
  style,
}) => {
  const frame = useCurrentFrame();
  const s = useSpring(at, {damping: 11, mass: 0.6, stiffness: 160});
  if (frame < at) return null;
  const scale = interpolate(s, [0, 1], [from, 1]);
  const o = interpolate(frame - at, [0, 3], [0.5, 1], {extrapolateRight: 'clamp'});
  return <div style={{transform: `scale(${scale})`, opacity: o, ...style}}>{children}</div>;
};

/** Sube desde abajo con resorte. */
export const Rise: React.FC<{at: number; children: React.ReactNode; dist?: number; style?: React.CSSProperties}> = ({
  at,
  children,
  dist = 80,
  style,
}) => {
  const frame = useCurrentFrame();
  const s = useSpring(at, {damping: 14, mass: 0.6});
  if (frame < at) return null;
  return <div style={{transform: `translateY(${(1 - s) * dist}px)`, opacity: Math.min(1, s * 1.6), ...style}}>{children}</div>;
};

export const textStroke = (px: number) => ({
  WebkitTextStroke: `${px}px ${NL.noche}`,
  paintOrder: 'stroke fill' as const,
});
