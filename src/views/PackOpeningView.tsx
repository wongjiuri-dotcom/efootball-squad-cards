import { useEffect, useRef, useState } from 'react';
import { FastForward, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { Player, RarityTheme } from '../types';
import { RARITY_CONFIG } from '../utils/stats';
import { HoloCard } from '../components/HoloCard';
import { SfxHandle, playChargeSfx, playRevealSfx } from '../utils/packAudio';

interface PackOpeningViewProps {
  players: Player[];
  boostActive: boolean;
  boostAmount?: number;
  onSelectPlayer: (playerId: string) => void;
}

type Stage = 'idle' | 'stadium' | 'tunnel' | 'revealed';
type PreviewFilter = 'random' | RarityTheme;

interface ThemeCinema {
  title: string;
  subtitle: string;
  badge: string;
  primary: string;
  secondary: string;
  spark: string;
  skyTop: string;
  skyBottom: string;
}

const CINEMA_THEMES: Record<RarityTheme, ThemeCinema> = {
  'epic-green': {
    title: 'EPIC',
    subtitle: '¡ESTADIO VERDE! · LIGHTNING',
    badge: 'EPIC · ¡LEYENDA VIVA!',
    primary: '#00FF7B',
    secondary: '#F7E800',
    spark: '#B8FFD9',
    skyTop: '#011a10',
    skyBottom: '#043822',
  },
  'bigtime-purple': {
    title: 'BIG TIME',
    subtitle: '¡MOMENTO ESTELAR! · SPHERE',
    badge: 'BIG TIME · VIOLET SPHERE',
    primary: '#C77DFF',
    secondary: '#FFD166',
    spark: '#F4DCFF',
    skyTop: '#120324',
    skyBottom: '#330b5c',
  },
  'bigtime-gold': {
    title: 'BIG TIME',
    subtitle: '¡ORO HISTÓRICO! · SPHERE',
    badge: 'BIG TIME · GOLD SPHERE',
    primary: '#FFE066',
    secondary: '#F59E0B',
    spark: '#FFF7D1',
    skyTop: '#120c02',
    skyBottom: '#3f2905',
  },
  'showtime-blue': {
    title: 'SHOW TIME',
    subtitle: '¡ESPECTÁCULO! · CYLINDER',
    badge: 'SHOW TIME · CYLINDER DRUM',
    primary: '#00E5FF',
    secondary: '#A855F7',
    spark: '#D8F8FF',
    skyTop: '#020d26',
    skyBottom: '#162364',
  },
  'legend-fire': {
    title: 'LEGEND',
    subtitle: '¡LEYENDA ETERNA! · CONE',
    badge: 'LEGEND · CRIMSON CONE',
    primary: '#FF5400',
    secondary: '#FFD60A',
    spark: '#FFE6A8',
    skyTop: '#1e0400',
    skyBottom: '#591600',
  },
};

const PREVIEW_OPTIONS: { id: PreviewFilter; label: string }[] = [
  { id: 'random', label: 'RANDOM' },
  { id: 'epic-green', label: 'EPIC' },
  { id: 'bigtime-purple', label: 'BIG TIME · VIOLET' },
  { id: 'bigtime-gold', label: 'BIG TIME · GOLD' },
  { id: 'showtime-blue', label: 'SHOW TIME' },
  { id: 'legend-fire', label: 'LEGEND' },
];

const PLAYING_STYLE_EN: Record<string, string> = {
  破坏性中场: 'The Destroyer',
  有创意的中场指挥官: 'Creative Playmaker',
  迭瓦式终结者: 'Full-back Finisher',
  影子前锋: 'Hole Player',
  骑乘位边后卫: 'Attacking Full-back',
  后场组织者: 'Build Up',
  防守型守门员: 'Defensive Goalkeeper',
  进攻型守门员: 'Offensive Goalkeeper',
  偷猎者: 'Goal Poacher',
  禁区之狐: 'Fox in the Box',
  全能中场: 'Box-to-Box',
  指挥官: 'Orchestrator',
};

const ST_SKILL_EN: Record<string, string> = {
  伸腿抢劫: 'Long-Reach Tackle',
  空中堡垒: 'Aerial Fort',
  无定形传球: 'Phenomenal Pass',
  无定形射门: 'Phenomenal Finishing',
  落叶弧线式射门: 'Blitz Curler',
  外脚背落叶弧线式射门: 'Trivela Blitz Curler',
  掠地瞬击: 'Low Screamer',
  后防领袖: 'Defensive Leader',
  后方领袖: 'Defensive Leader',
  到位传球: 'Visionary Pass',
  落叶横传: 'Edged Crossing',
  落叶弧线弧线传中: 'Edged Crossing',
  旋风盘带: 'Momentum Dribbling',
  门神战吼: 'Battle Cry',
  守门员指挥防守: 'GK Directing Defense',
  鼓舞士气: 'Game-changing Pass',
  百折不挠: 'Relentless',
  进攻号手: 'Attacking Catalyst',
  瞬间加速: 'Acceleration Burst',
  进攻提速: 'Attacking Surge',
};

const EDITION_EN: Record<string, string> = {
  防守版: 'DEFENSIVE ED.',
  进攻版: 'OFFENSIVE ED.',
  '2020大时刻': '2020 BIG TIME',
  '109指挥官': '109 ORCHESTRATOR',
};

function toEnglishStyle(raw: string): string {
  return PLAYING_STYLE_EN[raw] ?? 'Special Style';
}

function toEnglishSkill(raw: string): string {
  return ST_SKILL_EN[raw] ?? 'Show Time Skill';
}

function toEnglishEdition(raw?: string | null): string | null {
  if (!raw) return null;
  return EDITION_EN[raw] ?? null;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  kind: 'spark' | 'confetti' | 'ember' | 'diamond';
}

function pickWeightedPlayer(players: Player[]): Player {
  const weighted = players.map((p) => {
    const r = RARITY_CONFIG[p.rarity] ?? RARITY_CONFIG['epic-green'];
    return { p, w: r.packWeight };
  });
  const total = weighted.reduce((acc, item) => acc + item.w, 0);
  let roll = Math.random() * total;
  for (const item of weighted) {
    roll -= item.w;
    if (roll <= 0) return item.p;
  }
  return players[0];
}

function spawnFireworkBurst(
  particles: Particle[],
  cx: number,
  cy: number,
  colorA: string,
  colorB: string,
  count: number,
  kind: Particle['kind'] = 'spark'
) {
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const speed = 75 + Math.random() * 195;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      life: 0,
      maxLife: 0.65 + Math.random() * 0.75,
      size: kind === 'diamond' ? 3.5 + Math.random() * 4 : 2 + Math.random() * 3,
      color: i % 3 === 0 ? colorB : colorA,
      gravity: kind === 'ember' ? -35 : 120,
      kind,
    });
  }
}

function drawLightningArc(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width: number
) {
  const segs = 10;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const jitter = (Math.random() - 0.5) * 44;
    ctx.lineTo(x1 + (x2 - x1) * t + jitter, y1 + (y2 - y1) * t + (Math.random() - 0.5) * 18);
  }
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1, width * 0.35);
  ctx.stroke();
  ctx.restore();
}

function drawStadiumSilhouette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ledColor: string,
  ledAlpha: number
) {
  const horizonY = h * 0.78;
  ctx.save();
  ctx.fillStyle = '#020612';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h * 0.24);
  ctx.quadraticCurveTo(w * 0.5, h * 0.08, 0, h * 0.24);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = ledColor;
  ctx.globalAlpha = ledAlpha;
  ctx.lineWidth = 3;
  ctx.shadowColor = ledColor;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.235);
  ctx.quadraticCurveTo(w * 0.5, h * 0.08, w, h * 0.235);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#030816';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, horizonY - h * 0.14);
  ctx.quadraticCurveTo(w * 0.5, horizonY - h * 0.01, w, horizonY - h * 0.14);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = ledColor;
  ctx.globalAlpha = ledAlpha * 0.72;
  ctx.lineWidth = 2;
  ctx.shadowColor = ledColor;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(0, horizonY - h * 0.09);
  ctx.quadraticCurveTo(w * 0.5, horizonY + h * 0.035, w, horizonY - h * 0.09);
  ctx.stroke();
  ctx.restore();
}

/**
 * Show Time (showtime-blue): 3D Rotating Cylindrical LED Drum
 */
function drawShowTimeCylinder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  th: ThemeCinema,
  tunnelProgress: number
) {
  const cx = w / 2;
  const cy = h * 0.5;
  const zoom = 1 + tunnelProgress * 1.45;
  const R = Math.min(w, h) * 0.34 * zoom;
  const H = h * 0.68 * (1 + tunnelProgress * 0.55);
  const ry = R * 0.22;
  const topY = cy - H / 2;
  const botY = cy + H / 2;
  const rot = elapsed * (0.0018 + tunnelProgress * 0.0065);

  ctx.save();

  // Inner volumetric cylinder glow core
  const core = ctx.createLinearGradient(cx - R, cy, cx + R, cy);
  core.addColorStop(0, th.secondary + '14');
  core.addColorStop(0.5, th.primary + '52');
  core.addColorStop(1, th.secondary + '14');
  ctx.fillStyle = core;
  ctx.fillRect(cx - R, topY, R * 2, H);

  // Horizontal glowing drum bands (back half first, then front)
  const bands = 6;
  for (let b = 0; b <= bands; b++) {
    const t = b / bands;
    const y = topY + t * H;
    const isRim = b === 0 || b === bands;
    ctx.beginPath();
    ctx.ellipse(cx, y, R, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = isRim ? th.spark : b % 2 === 0 ? th.primary : th.secondary;
    ctx.globalAlpha = isRim ? 0.92 : 0.42 + tunnelProgress * 0.32;
    ctx.lineWidth = isRim ? 3.2 : 1.6;
    ctx.shadowColor = isRim ? th.primary : th.secondary;
    ctx.shadowBlur = isRim ? 22 : 12;
    ctx.stroke();

    // Chasing neon arc on each band
    const arcStart = rot * (b % 2 === 0 ? 1.3 : -1.1) + b * 0.8;
    ctx.beginPath();
    ctx.ellipse(cx, y, R, ry, 0, arcStart, arcStart + 1.05);
    ctx.strokeStyle = '#FFFFFF';
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = isRim ? 4 : 2.6;
    ctx.stroke();
  }

  // 20 depth-sorted vertical LED slats around the cylinder axis
  const slatCount = 20;
  const slats: Array<{ x: number; z: number; yTop: number; yBot: number; idx: number }> = [];
  for (let i = 0; i < slatCount; i++) {
    const a = rot + (Math.PI * 2 * i) / slatCount;
    const x = cx + Math.sin(a) * R;
    const z = Math.cos(a); // -1 back, +1 front
    slats.push({
      x,
      z,
      yTop: topY + z * ry,
      yBot: botY + z * ry,
      idx: i,
    });
  }
  slats.sort((a, b) => a.z - b.z);

  for (const s of slats) {
    const front = (s.z + 1) / 2; // 0..1
    const isCyan = s.idx % 2 === 0;
    ctx.beginPath();
    ctx.moveTo(s.x, s.yTop);
    ctx.lineTo(s.x, s.yBot);
    ctx.strokeStyle = isCyan ? th.primary : th.secondary;
    ctx.globalAlpha = 0.18 + front * 0.76;
    ctx.lineWidth = 1.2 + front * 3.8;
    ctx.shadowColor = isCyan ? th.primary : th.secondary;
    ctx.shadowBlur = 8 + front * 16;
    ctx.stroke();

    if (front > 0.72) {
      ctx.beginPath();
      ctx.moveTo(s.x, s.yTop);
      ctx.lineTo(s.x, s.yBot);
      ctx.strokeStyle = '#FFFFFF';
      ctx.globalAlpha = (front - 0.65) * 1.4;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }

  // Spinning diagonal diamond prism rings during tunnel rush
  if (tunnelProgress > 0) {
    for (let k = 0; k < 5; k++) {
      const z = (k / 5 + tunnelProgress * 2.1) % 1;
      const rr = Math.pow(z, 1.8) * Math.max(w, h) * 0.62;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rr, rr * 0.34, 0, 0, Math.PI * 2);
      ctx.strokeStyle = k % 2 === 0 ? th.primary : th.secondary;
      ctx.globalAlpha = z * 0.85;
      ctx.lineWidth = 2 + z * 5;
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Legend (legend-fire): 3D Blazing Conical Vortex
 */
function drawLegendCone(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  th: ThemeCinema,
  tunnelProgress: number
) {
  const cx = w / 2;
  const zoom = 1 + tunnelProgress * 1.55;
  const apexY = h * (0.11 - tunnelProgress * 0.08);
  const baseY = h * (0.85 + tunnelProgress * 0.1);
  const Rbase = Math.min(w, h) * 0.42 * zoom;
  const rot = elapsed * (0.002 + tunnelProgress * 0.007);

  ctx.save();

  // Volumetric molten cone wash
  const coneGrad = ctx.createLinearGradient(cx, apexY, cx, baseY);
  coneGrad.addColorStop(0, th.secondary + 'AA');
  coneGrad.addColorStop(0.35, th.primary + '55');
  coneGrad.addColorStop(1, th.primary + '12');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(cx, apexY);
  ctx.lineTo(cx - Rbase, baseY);
  ctx.lineTo(cx + Rbase, baseY);
  ctx.closePath();
  ctx.fill();

  // 10 concentric horizontal elliptical cross-section rings scaling linearly along slope
  const ringCount = 10;
  for (let i = 1; i <= ringCount; i++) {
    const rawT = i / ringCount;
    const t = tunnelProgress > 0 ? ((rawT + tunnelProgress * 1.8) % 1) : rawT;
    const y = apexY + t * (baseY - apexY);
    const rx = t * Rbase;
    const ry = rx * 0.23;
    ctx.beginPath();
    ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 === 0 ? th.secondary : th.primary;
    ctx.globalAlpha = 0.28 + t * 0.65;
    ctx.lineWidth = 1.2 + t * 2.8;
    ctx.shadowColor = i % 2 === 0 ? th.secondary : th.primary;
    ctx.shadowBlur = 14;
    ctx.stroke();
  }

  // 16 depth-sorted generatrix beams converging sharply to apex
  const rays = 16;
  const beams: Array<{ bx: number; by: number; z: number; idx: number }> = [];
  for (let i = 0; i < rays; i++) {
    const a = rot + (Math.PI * 2 * i) / rays;
    const z = Math.cos(a);
    beams.push({
      bx: cx + Math.sin(a) * Rbase,
      by: baseY + z * Rbase * 0.23,
      z,
      idx: i,
    });
  }
  beams.sort((a, b) => a.z - b.z);

  for (const b of beams) {
    const front = (b.z + 1) / 2;
    ctx.beginPath();
    ctx.moveTo(cx, apexY);
    ctx.lineTo(b.bx, b.by);
    ctx.strokeStyle = b.idx % 2 === 0 ? th.secondary : th.primary;
    ctx.globalAlpha = 0.16 + front * 0.78;
    ctx.lineWidth = 1.1 + front * 3.1;
    ctx.shadowColor = th.primary;
    ctx.shadowBlur = 12 + front * 12;
    ctx.stroke();
  }

  // 2 fiery spiral ribbons winding up the cone surface to apex
  for (let s = 0; s < 2; s++) {
    ctx.beginPath();
    const steps = 64;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps; // 0 apex -> 1 base
      const y = apexY + t * (baseY - apexY);
      const rx = t * Rbase;
      const ang = rot * 2.2 + s * Math.PI + t * Math.PI * 5.2;
      const x = cx + Math.sin(ang) * rx;
      const py = y + Math.cos(ang) * rx * 0.2;
      if (k === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.strokeStyle = s === 0 ? '#FFFFFF' : th.secondary;
    ctx.globalAlpha = 0.78;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = th.secondary;
    ctx.shadowBlur = 20;
    ctx.stroke();
  }

  // Radiant apex flare
  const flare = ctx.createRadialGradient(cx, apexY, 2, cx, apexY, 64 * (1 + tunnelProgress));
  flare.addColorStop(0, '#FFFFFF');
  flare.addColorStop(0.3, th.secondary);
  flare.addColorStop(0.7, th.primary + '66');
  flare.addColorStop(1, 'transparent');
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = flare;
  ctx.beginPath();
  ctx.arc(cx, apexY, 64 * (1 + tunnelProgress), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

const SPHERE_STARS = Array.from({ length: 42 }, (_, i) => {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / 42);
  const theta = Math.PI * (1 + Math.sqrt(5)) * i;
  return { phi, theta };
});

/**
 * Big Time (bigtime-purple & bigtime-gold): 3D Rotating Luminous Sphere / Globe
 */
function drawBigTimeSphere(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  th: ThemeCinema,
  tunnelProgress: number
) {
  const cx = w / 2;
  const cy = h * 0.5;
  const scale = 1 + Math.pow(tunnelProgress, 1.5) * 1.6;
  const R = Math.min(w, h) * 0.35 * scale;
  const yaw = elapsed * (0.0014 + tunnelProgress * 0.005);
  const pitch = 0.32 + Math.sin(elapsed * 0.0009) * 0.14;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const project = (nx: number, ny: number, nz: number) => {
    // Rotate Y (yaw)
    const x1 = nx * cosY + nz * sinY;
    const z1 = -nx * sinY + nz * cosY;
    // Rotate X (pitch)
    const y2 = ny * cosP - z1 * sinP;
    const z2 = ny * sinP + z1 * cosP;
    return { x: cx + x1 * R, y: cy + y2 * R, z: z2 };
  };

  ctx.save();

  // Pulsing radial core aura
  const core = ctx.createRadialGradient(cx, cy, R * 0.08, cx, cy, R * 1.18);
  core.addColorStop(0, th.spark + '88');
  core.addColorStop(0.42, th.primary + '38');
  core.addColorStop(0.84, th.secondary + '1E');
  core.addColorStop(1, 'transparent');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
  ctx.fill();

  // Outer silhouette rim
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = th.primary;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 2.2;
  ctx.shadowColor = th.primary;
  ctx.shadowBlur = 22;
  ctx.stroke();

  // 7 latitude circles rendered segment-by-segment with z-depth shading
  const lats = 7;
  const segs = 36;
  for (let i = 1; i <= lats; i++) {
    const phi = (Math.PI * i) / (lats + 1);
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    for (let s = 0; s < segs; s++) {
      const t1 = (Math.PI * 2 * s) / segs;
      const t2 = (Math.PI * 2 * (s + 1)) / segs;
      const p1 = project(sinPhi * Math.cos(t1), cosPhi, sinPhi * Math.sin(t1));
      const p2 = project(sinPhi * Math.cos(t2), cosPhi, sinPhi * Math.sin(t2));
      const zAvg = (p1.z + p2.z) * 0.5;
      const front = (zAvg + 1) * 0.5;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.strokeStyle = i === 4 ? th.secondary : th.primary;
      ctx.globalAlpha = 0.1 + front * 0.72;
      ctx.lineWidth = (i === 4 ? 1.8 : 1.0) + front * 1.6;
      ctx.shadowBlur = front > 0.6 ? 12 : 0;
      ctx.stroke();
    }
  }

  // 12 longitude meridians
  const lons = 12;
  const lSegs = 28;
  for (let j = 0; j < lons; j++) {
    const theta = (Math.PI * 2 * j) / lons;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    for (let s = 0; s < lSegs; s++) {
      const phi1 = (Math.PI * s) / lSegs;
      const phi2 = (Math.PI * (s + 1)) / lSegs;
      const p1 = project(Math.sin(phi1) * cosT, Math.cos(phi1), Math.sin(phi1) * sinT);
      const p2 = project(Math.sin(phi2) * cosT, Math.cos(phi2), Math.sin(phi2) * sinT);
      const front = ((p1.z + p2.z) * 0.5 + 1) * 0.5;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.strokeStyle = j % 3 === 0 ? th.secondary : th.primary;
      ctx.globalAlpha = 0.1 + front * 0.65;
      ctx.lineWidth = 0.9 + front * 1.4;
      ctx.shadowBlur = front > 0.65 ? 10 : 0;
      ctx.stroke();
    }
  }

  // 3 tilted glowing equatorial/orbital rings
  const orbits = [
    { rx: R * 1.24, ry: R * 0.34, rot: 0.38 + elapsed * 0.0005, col: th.secondary },
    { rx: R * 1.18, ry: R * 0.28, rot: -0.62 - elapsed * 0.0007, col: th.primary },
    { rx: R * 1.32, ry: R * 0.22, rot: 1.15 + elapsed * 0.0004, col: '#FFFFFF' },
  ];
  for (const o of orbits) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, o.rx, o.ry, o.rot, 0, Math.PI * 2);
    ctx.strokeStyle = o.col;
    ctx.globalAlpha = 0.68;
    ctx.lineWidth = o.col === '#FFFFFF' ? 1.4 : 2.6;
    ctx.shadowColor = o.col;
    ctx.shadowBlur = 16;
    ctx.stroke();
  }

  // 42 rotating 3D starlight vertices on the sphere surface
  for (const st of SPHERE_STARS) {
    const p = project(
      Math.sin(st.phi) * Math.cos(st.theta),
      Math.cos(st.phi),
      Math.sin(st.phi) * Math.sin(st.theta)
    );
    const front = (p.z + 1) * 0.5;
    if (front < 0.18) continue;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.5 + front * 3.0, 0, Math.PI * 2);
    ctx.fillStyle = front > 0.72 ? '#FFFFFF' : th.spark;
    ctx.globalAlpha = front * 0.92;
    ctx.shadowColor = th.secondary;
    ctx.shadowBlur = 12;
    ctx.fill();
  }

  ctx.restore();
}

export function PackOpeningView({
  players,
  boostActive,
  boostAmount = 2,
  onSelectPlayer,
}: PackOpeningViewProps) {
  const [stage, setStage] = useState<Stage>('idle');
  const [previewFilter, setPreviewFilter] = useState<PreviewFilter>('random');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [pulled, setPulled] = useState<Player | null>(null);
  const [activeTheme, setActiveTheme] = useState<RarityTheme>('epic-green');
  const [history, setHistory] = useState<Player[]>([]);
  const [flashAlpha, setFlashAlpha] = useState(0);
  const [showRarityTitle, setShowRarityTitle] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const stageRef = useRef<Stage>('idle');
  const themeRef = useRef<RarityTheme>('epic-green');
  const startTimeRef = useRef<number>(0);
  const sfxRef = useRef<SfxHandle | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const burstFlagsRef = useRef({ b1: false, b2: false, b3: false, b4: false });
  const timersRef = useRef<number[]>([]);

  stageRef.current = stage;
  themeRef.current = activeTheme;

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  const stopSfx = () => {
    sfxRef.current?.stop();
    sfxRef.current = null;
  };

  useEffect(() => {
    return () => {
      clearTimers();
      stopSfx();
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Main 60fps Canvas 3D geometry & cinema loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTs = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : 640;
      const h = parent ? parent.clientHeight : 480;
      const curStage = stageRef.current;
      const curThemeKey = themeRef.current;
      const th = CINEMA_THEMES[curThemeKey];
      const elapsed = ts - startTimeRef.current;

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();

      if (curStage === 'idle') {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#040c21');
        bg.addColorStop(1, '#020612');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const sweep = Math.sin(ts * 0.0008) * 0.25;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const anchorX of [0.16, 0.84]) {
          const ax = w * anchorX;
          const grad = ctx.createLinearGradient(ax, 0, ax + w * sweep, h * 0.85);
          grad.addColorStop(0, 'rgba(0, 216, 255, 0.16)');
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(ax - 12, 0);
          ctx.lineTo(ax + 12, 0);
          ctx.lineTo(ax + w * sweep + 110, h);
          ctx.lineTo(ax + w * sweep - 110, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        drawStadiumSilhouette(ctx, w, h, '#00d8ff', 0.36);
      } else if (curStage === 'stadium' || curStage === 'tunnel') {
        const isTunnel = curStage === 'tunnel';
        const isLit = isTunnel || elapsed >= 380;
        const tunnelProgress = isTunnel ? Math.min(1, (elapsed - 1300) / 950) : 0;
        const shakeAmp =
          curThemeKey === 'legend-fire' && isLit
            ? (4.0 + tunnelProgress * 3.5) * Math.sin(elapsed * 0.085)
            : 0;

        ctx.save();
        ctx.translate(shakeAmp, (Math.random() - 0.5) * Math.abs(shakeAmp));

        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, isLit ? th.skyTop : '#030816');
        sky.addColorStop(1, isLit ? th.skyBottom : '#061535');
        ctx.fillStyle = sky;
        ctx.fillRect(-14, -14, w + 28, h + 28);

        // Signature 3D geometry per rarity
        if (curThemeKey === 'showtime-blue') {
          drawShowTimeCylinder(ctx, w, h, elapsed, th, tunnelProgress);
        } else if (curThemeKey === 'legend-fire') {
          drawLegendCone(ctx, w, h, elapsed, th, tunnelProgress);
        } else if (curThemeKey === 'bigtime-purple' || curThemeKey === 'bigtime-gold') {
          drawBigTimeSphere(ctx, w, h, elapsed, th, tunnelProgress);
        } else {
          // Epic Green: floodlight stadium + crackling lightning + emerald tunnel
          if (!isTunnel) {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            for (let i = 0; i < 4; i++) {
              const ax = w * ((i + 0.5) / 4);
              const angle = Math.sin(elapsed * 0.0045 + i * 1.45) * 0.5 + (i % 2 === 0 ? 0.12 : -0.12);
              const tx = ax + Math.sin(angle) * h * 0.9;
              const grad = ctx.createLinearGradient(ax, h * 0.15, tx, h);
              grad.addColorStop(0, isLit ? th.primary : '#4aa3ff');
              grad.addColorStop(0.55, isLit ? th.secondary + '55' : 'rgba(74,163,255,0.16)');
              grad.addColorStop(1, 'transparent');
              ctx.globalAlpha = isLit ? 0.48 : 0.26;
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.moveTo(ax - 10, h * 0.14);
              ctx.lineTo(ax + 10, h * 0.14);
              ctx.lineTo(tx + 95, h);
              ctx.lineTo(tx - 95, h);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
            if (isLit && Math.random() < 0.44) {
              const sx = w * (0.1 + Math.random() * 0.8);
              drawLightningArc(ctx, sx, h * 0.08, sx + (Math.random() - 0.5) * 140, h * 0.76, th.primary, 2.8);
            }
            drawStadiumSilhouette(ctx, w, h, isLit ? th.primary : '#4aa3ff', isLit ? 0.92 : 0.4);
          } else {
            ctx.save();
            for (let i = 0; i < 11; i++) {
              const z = (i / 11 + tunnelProgress * 2.35) % 1;
              const sc = Math.pow(z, 2.0) * 1.65;
              const rw = w * sc;
              const rh = h * sc * 0.9;
              ctx.strokeStyle = i % 2 === 0 ? th.primary : th.secondary;
              ctx.globalAlpha = Math.min(1, z * 1.35);
              ctx.lineWidth = 2 + z * 8;
              ctx.shadowColor = ctx.strokeStyle;
              ctx.shadowBlur = 18;
              ctx.strokeRect(w / 2 - rw / 2, h / 2 - rh / 2, rw, rh);
            }
            ctx.restore();
          }
        }

        // Trigger synchronized fireworks
        if (isLit && !burstFlagsRef.current.b1) {
          burstFlagsRef.current.b1 = true;
          const pKind =
            curThemeKey === 'showtime-blue'
              ? 'diamond'
              : curThemeKey === 'legend-fire'
                ? 'ember'
                : 'spark';
          spawnFireworkBurst(particlesRef.current, w * 0.24, h * 0.32, th.primary, th.secondary, 34, pKind);
          spawnFireworkBurst(particlesRef.current, w * 0.76, h * 0.32, th.secondary, th.primary, 34, pKind);
        }
        if (elapsed >= 760 && !burstFlagsRef.current.b2) {
          burstFlagsRef.current.b2 = true;
          spawnFireworkBurst(particlesRef.current, w * 0.5, h * 0.26, th.spark, th.primary, 42, 'spark');
        }
        if (isTunnel && !burstFlagsRef.current.b4) {
          burstFlagsRef.current.b4 = true;
          spawnFireworkBurst(
            particlesRef.current,
            w / 2,
            h / 2,
            th.primary,
            th.secondary,
            52,
            curThemeKey === 'showtime-blue' ? 'diamond' : curThemeKey === 'legend-fire' ? 'ember' : 'spark'
          );
        }

        ctx.restore();
      } else if (curStage === 'revealed') {
        const bg = ctx.createRadialGradient(w / 2, h * 0.44, 18, w / 2, h * 0.44, Math.max(w, h) * 0.72);
        bg.addColorStop(0, th.primary + '38');
        bg.addColorStop(0.45, th.skyBottom);
        bg.addColorStop(1, '#020612');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Subtle faint background echo of the rarity's signature 3D geometry
        ctx.save();
        ctx.globalAlpha = 0.22;
        if (curThemeKey === 'showtime-blue') {
          drawShowTimeCylinder(ctx, w, h, ts * 0.4, th, 0);
        } else if (curThemeKey === 'legend-fire') {
          drawLegendCone(ctx, w, h, ts * 0.4, th, 0);
        } else if (curThemeKey === 'bigtime-purple' || curThemeKey === 'bigtime-gold') {
          drawBigTimeSphere(ctx, w, h, ts * 0.4, th, 0);
        } else {
          drawStadiumSilhouette(ctx, w, h, th.primary, 0.55);
        }
        ctx.restore();

        if (particlesRef.current.length < 44 && Math.random() < 0.36) {
          particlesRef.current.push({
            x: Math.random() * w,
            y: curThemeKey === 'legend-fire' ? h + 8 : -8,
            vx: (Math.random() - 0.5) * 32,
            vy: curThemeKey === 'legend-fire' ? -(42 + Math.random() * 55) : 38 + Math.random() * 55,
            life: 0,
            maxLife: 3.4 + Math.random() * 2,
            size: 2.5 + Math.random() * 4,
            color: Math.random() < 0.5 ? th.primary : th.secondary,
            gravity: 0,
            kind: curThemeKey === 'legend-fire' ? 'ember' : 'confetti',
          });
        }
      }

      // Render & update particles
      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.kind === 'confetti' ? 0 : 10;
        if (p.kind === 'diamond') {
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else if (p.kind === 'confetti') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.life * 4);
          ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        alive.push(p);
      }
      particlesRef.current = alive;

      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const finishReveal = (chosen: Player, overrideRarity?: RarityTheme) => {
    clearTimers();
    stopSfx();
    const r = overrideRarity ?? chosen.rarity;
    setActiveTheme(r);
    setPulled(chosen);
    setStage('revealed');
    setShowRarityTitle(false);
    setFlashAlpha(0.85);
    timersRef.current.push(window.setTimeout(() => setFlashAlpha(0), 220));

    const canvas = canvasRef.current;
    if (canvas?.parentElement) {
      const th = CINEMA_THEMES[r];
      spawnFireworkBurst(
        particlesRef.current,
        canvas.parentElement.clientWidth / 2,
        canvas.parentElement.clientHeight * 0.42,
        th.primary,
        th.secondary,
        48,
        r === 'showtime-blue' ? 'diamond' : 'spark'
      );
    }

    if (soundEnabled) {
      sfxRef.current = playRevealSfx(r);
    }
    setHistory((prev) => [chosen, ...prev.slice(0, 11)]);
  };

  const handleOpenPack = () => {
    if (players.length === 0) return;
    clearTimers();
    stopSfx();

    let chosen: Player;
    let cinemaRarity: RarityTheme;

    if (previewFilter === 'random') {
      chosen = pickWeightedPlayer(players);
      cinemaRarity = chosen.rarity;
    } else {
      const pool = players.filter((p) => p.rarity === previewFilter);
      chosen = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : pickWeightedPlayer(players);
      cinemaRarity = previewFilter;
    }

    particlesRef.current = [];
    burstFlagsRef.current = { b1: false, b2: false, b3: false, b4: false };
    setPulled(chosen);
    setActiveTheme(cinemaRarity);
    setShowRarityTitle(false);
    setFlashAlpha(0);
    startTimeRef.current = performance.now();
    setStage('stadium');

    if (soundEnabled) {
      sfxRef.current = playChargeSfx(cinemaRarity);
    }

    timersRef.current.push(window.setTimeout(() => setShowRarityTitle(true), 420));
    timersRef.current.push(window.setTimeout(() => setStage('tunnel'), 1300));
    timersRef.current.push(window.setTimeout(() => setFlashAlpha(0.96), 2120));
    timersRef.current.push(window.setTimeout(() => finishReveal(chosen, cinemaRarity), 2250));
  };

  const isAnimating = stage === 'stadium' || stage === 'tunnel';
  const th = CINEMA_THEMES[activeTheme];
  const pulledEditionEn = pulled ? toEnglishEdition(pulled.edition) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Pack Stage Cinema */}
      <section
        className={`pack-stage ${isAnimating ? 'is-animating' : ''} ${stage === 'revealed' ? 'is-revealed' : ''}`}
        style={
          {
            '--pack-glow': `${th.primary}99`,
            '--pack-accent': th.primary,
          } as React.CSSProperties
        }
      >
        <canvas ref={canvasRef} className="pack-canvas" aria-hidden="true" />
        <div className="pack-flash-overlay" style={{ opacity: flashAlpha }} aria-hidden="true" />

        <button
          className="pack-audio-btn"
          onClick={() => {
            setSoundEnabled((prev) => {
              const next = !prev;
              if (!next) stopSfx();
              return next;
            });
          }}
          aria-label={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          <span>{soundEnabled ? 'AUDIO ON' : 'MUTE'}</span>
        </button>

        {stage === 'idle' && (
          <div className="pack-idle-content">
            <div className="pack-envelope">
              <div className="pack-emblem-tags" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
                <span style={{ color: '#00FF7B' }}>EPIC</span>
                <span style={{ color: '#FFD166' }}>BIG TIME</span>
                <span style={{ color: '#00E5FF' }}>SHOW TIME</span>
                <span style={{ color: '#FF7B00' }}>LEGEND</span>
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 32,
                  fontWeight: 800,
                  fontStyle: 'italic',
                  color: 'var(--accent-volt)',
                  letterSpacing: '0.06em',
                  lineHeight: 1.05,
                }}
              >
                SPECIAL AGENT
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#dbe7ff', letterSpacing: '0.06em' }}>
                EL CLÁSICO · LEGENDS BOX
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                3D STAGE · WALKOUT · ¡GOLAZO!
              </div>
            </div>

            <button
              className="btn-primary"
              style={{ fontSize: 15, padding: '12px 30px', letterSpacing: '0.08em' }}
              onClick={handleOpenPack}
            >
              <Sparkles size={17} /> OPEN PACK
            </button>

            <div className="pack-mode-row">
              <span className="pack-mode-label">STAGE PREVIEW</span>
              <div className="pack-mode-pills">
                {PREVIEW_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    className={`pos-chip ${previewFilter === opt.id ? 'active' : ''}`}
                    style={{ padding: '4px 10px', fontSize: 11, letterSpacing: '0.04em' }}
                    onClick={() => setPreviewFilter(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {isAnimating && (
          <div className="pack-cinema-hud">
            {showRarityTitle && (
              <div className="pack-rarity-title-wrap">
                <div
                  className="pack-rarity-title"
                  style={{
                    color: th.primary,
                    textShadow: `0 0 28px ${th.primary}, 0 0 58px ${th.secondary}`,
                  }}
                >
                  {th.title}
                </div>
                <div className="pack-rarity-sub" style={{ color: th.spark }}>
                  {th.subtitle}
                </div>
              </div>
            )}

            <button
              className="btn-secondary pack-skip-btn"
              onClick={() => pulled && finishReveal(pulled, activeTheme)}
            >
              <FastForward size={15} /> SKIP
            </button>
          </div>
        )}

        {stage === 'revealed' && pulled && (
          <div className="pack-reveal-content">
            <div
              className="pack-revealed-badge"
              style={{
                color: '#061026',
                background: th.primary,
                boxShadow: `0 0 22px ${th.primary}`,
                letterSpacing: '0.08em',
              }}
            >
              {th.badge}
            </div>

            <div className="pack-reveal-card-wrap">
              <div className="pack-shockwave" style={{ borderColor: th.primary }} aria-hidden="true" />
              <div className="pack-reveal-card">
                <HoloCard
                  player={pulled}
                  interactive
                  showBadges={false}
                  boostActive={boostActive}
                  boostAmount={boostAmount}
                  onClick={() => onSelectPlayer(pulled.id)}
                />
              </div>
            </div>

            <div style={{ textAlign: 'center', zIndex: 4 }}>
              <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: '0.03em' }}>
                {pulled.cardName}
                {pulledEditionEn ? ` · ${pulledEditionEn}` : ''}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3, fontWeight: 700 }}>
                <strong style={{ color: th.primary }}>{pulled.ovr}</strong> {pulled.position} · {toEnglishStyle(pulled.playingStyle)}
              </div>
              {pulled.stSkills.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, justifyContent: 'center', marginTop: 8 }}>
                  {pulled.stSkills.map((sk) => (
                    <span key={sk} className="skill-badge">
                      {toEnglishSkill(sk)}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', zIndex: 4 }}>
              <button className="btn-primary" onClick={handleOpenPack}>
                <Sparkles size={15} /> SIGN AGAIN
              </button>
              <button className="btn-secondary" onClick={() => onSelectPlayer(pulled.id)}>
                PLAYER STATS
              </button>
            </div>

            <div className="pack-mode-row" style={{ marginTop: 4 }}>
              <span className="pack-mode-label">SWITCH STAGE</span>
              <div className="pack-mode-pills">
                {PREVIEW_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    className={`pos-chip ${previewFilter === opt.id ? 'active' : ''}`}
                    style={{ padding: '4px 10px', fontSize: 11, letterSpacing: '0.04em' }}
                    onClick={() => setPreviewFilter(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Session Signings History */}
      <section className="panel-card" style={{ padding: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <h3 style={{ margin: 0, fontSize: 13, fontWeight: 800, letterSpacing: '0.05em' }}>
            RECENT SIGNINGS ({history.length})
          </h3>
          {history.length > 0 && (
            <button
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: 11 }}
              onClick={() => setHistory([])}
            >
              CLEAR
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '10px 0' }}>
            No signings yet — hit OPEN PACK or preview a 3D stage above.
          </div>
        ) : (
          <div className="pull-history">
            {history.map((p, idx) => (
              <button
                key={`${p.id}-${idx}`}
                className="pull-history-chip"
                onClick={() => onSelectPlayer(p.id)}
              >
                <img
                  src={p.image}
                  alt={p.cardName}
                  style={{ width: '100%', aspectRatio: '2 / 3', objectFit: 'cover', borderRadius: 5 }}
                />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.cardName}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
