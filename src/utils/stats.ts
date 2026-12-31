import { LineupMap, PitchSlotId, Player, PlayerModel, PlayerStats, Position, RarityTheme } from '../types';
import { getFormationById } from './formations';

export interface StatMeta {
  key: keyof PlayerStats;
  label: string;
}

export interface StatGroup {
  id: string;
  label: string;
  stats: StatMeta[];
}

export const STAT_GROUPS: StatGroup[] = [
  {
    id: 'attack',
    label: '进攻与盘控',
    stats: [
      { key: 'offensiveAwareness', label: '进攻意识' },
      { key: 'ballControl', label: '控球' },
      { key: 'dribbling', label: '盘球' },
      { key: 'tightPossession', label: '紧密控球' },
      { key: 'finishing', label: '射门' },
      { key: 'heading', label: '头球' },
    ],
  },
  {
    id: 'passing',
    label: '传球与定位',
    stats: [
      { key: 'lowPass', label: '地面传球' },
      { key: 'loftedPass', label: '空中传球' },
      { key: 'setPiece', label: '罚定位球' },
      { key: 'curl', label: '弧线球' },
    ],
  },
  {
    id: 'defense',
    label: '防守',
    stats: [
      { key: 'defensiveAwareness', label: '防守意识' },
      { key: 'tackling', label: '铲球' },
      { key: 'aggression', label: '积极性' },
      { key: 'defensiveEngagement', label: '防守参与度' },
    ],
  },
  {
    id: 'physical',
    label: '速度与身体',
    stats: [
      { key: 'speed', label: '速度' },
      { key: 'acceleration', label: '加速' },
      { key: 'kickingPower', label: '脚下力量' },
      { key: 'jumping', label: '跳起' },
      { key: 'physicalContact', label: '身体接触' },
      { key: 'balance', label: '平衡' },
      { key: 'stamina', label: '体力' },
    ],
  },
  {
    id: 'gk',
    label: '守门员',
    stats: [
      { key: 'gkAwareness', label: '守门意识' },
      { key: 'gkCatching', label: '守门接球' },
      { key: 'gkParrying', label: '守门扑救' },
      { key: 'gkReflexes', label: '守门反应' },
      { key: 'gkReach', label: '守门臂展' },
    ],
  },
];

export const ALL_STATS_FLAT: StatMeta[] = STAT_GROUPS.flatMap((g) => g.stats);

export interface ModelMeta {
  key: keyof PlayerModel;
  label: string;
  min: number;
  max: number;
}

export const MODEL_METRICS: ModelMeta[] = [
  { key: 'legCoverage', label: '伸腿覆盖直径', min: 155, max: 195 },
  { key: 'legLengthHeight', label: '腿长等效身高', min: 165, max: 200 },
  { key: 'armCoverage', label: '上肢覆盖直径', min: 130, max: 180 },
  { key: 'torsoCollision', label: '躯干碰撞直径', min: 36, max: 65 },
  { key: 'jumpHeight', label: '跳跃高度', min: 235, max: 300 },
];

export const RARITY_CONFIG: Record<
  RarityTheme,
  {
    label: string;
    shortLabel: string;
    accent: string;
    glow: string;
    gradient: string;
    packWeight: number;
    auraText: string;
  }
> = {
  'epic-green': {
    label: '绿电史诗 Epic',
    shortLabel: '史诗',
    accent: '#00E676',
    glow: 'rgba(0, 230, 118, 0.55)',
    gradient: 'linear-gradient(135deg, #022a1b 0%, #055936 45%, #00e676 100%)',
    packWeight: 42,
    auraText: '绿电史诗降临',
  },
  'bigtime-purple': {
    label: '紫金大时刻 Big Time',
    shortLabel: '大时刻',
    accent: '#C77DFF',
    glow: 'rgba(157, 78, 221, 0.65)',
    gradient: 'linear-gradient(135deg, #1b0536 0%, #5a189a 50%, #f7b801 100%)',
    packWeight: 20,
    auraText: '紫金大时刻闪耀',
  },
  'bigtime-gold': {
    label: '黑金传奇 Big Time',
    shortLabel: '黑金',
    accent: '#FFD166',
    glow: 'rgba(255, 209, 102, 0.65)',
    gradient: 'linear-gradient(135deg, #1f1705 0%, #8a610c 50%, #ffe066 100%)',
    packWeight: 18,
    auraText: '黑金时刻觉醒',
  },
  'showtime-blue': {
    label: '蓝紫决胜 Show Time',
    shortLabel: '决胜',
    accent: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.65)',
    gradient: 'linear-gradient(135deg, #031538 0%, #1d4ed8 48%, #a855f7 100%)',
    packWeight: 13,
    auraText: '决胜高光时刻',
  },
  'legend-fire': {
    label: '金红神卡 Legend',
    shortLabel: '神卡',
    accent: '#FF7B00',
    glow: 'rgba(255, 123, 0, 0.72)',
    gradient: 'linear-gradient(135deg, #330b00 0%, #c83e00 45%, #ffd60a 100%)',
    packWeight: 7,
    auraText: '金红神迹降临',
  },
};

export interface PitchSlotDef {
  id: PitchSlotId;
  label: string;
  x: number; // percent
  y: number; // percent (0 top attack, 100 bottom GK)
  group: 'FW' | 'MF' | 'DF' | 'GK';
}

export const PITCH_SLOTS_4222: PitchSlotDef[] = [
  { id: 'LCF', label: 'CF', x: 32, y: 12, group: 'FW' },
  { id: 'RCF', label: 'CF', x: 68, y: 12, group: 'FW' },
  { id: 'LAMF', label: 'AMF', x: 16, y: 31, group: 'MF' },
  { id: 'RAMF', label: 'AMF', x: 84, y: 31, group: 'MF' },
  { id: 'LDM', label: 'DMF', x: 35, y: 50, group: 'MF' },
  { id: 'RCM', label: 'CMF', x: 65, y: 50, group: 'MF' },
  { id: 'LB', label: 'LB', x: 13, y: 69, group: 'DF' },
  { id: 'LCB', label: 'CB', x: 38, y: 71, group: 'DF' },
  { id: 'RCB', label: 'CB', x: 62, y: 71, group: 'DF' },
  { id: 'RB', label: 'RB', x: 87, y: 69, group: 'DF' },
  { id: 'GK', label: 'GK', x: 50, y: 90, group: 'GK' },
];

export const POSITION_GROUPS: { id: string; label: string; positions: Position[] }[] = [
  { id: 'ALL', label: '全部', positions: [] },
  { id: 'FW', label: '前锋', positions: ['CF', 'SS', 'LWF', 'RWF'] },
  { id: 'MF', label: '中场', positions: ['AMF', 'LMF', 'RMF', 'CMF', 'DMF'] },
  { id: 'DF', label: '后卫', positions: ['LB', 'RB', 'CB'] },
  { id: 'GK', label: '门将', positions: ['GK'] },
];

export function getPositionGroup(pos: Position): 'FW' | 'MF' | 'DF' | 'GK' {
  if (['CF', 'SS', 'LWF', 'RWF'].includes(pos)) return 'FW';
  if (['AMF', 'LMF', 'RMF', 'CMF', 'DMF'].includes(pos)) return 'MF';
  if (pos === 'GK') return 'GK';
  return 'DF';
}

export function getStatTier(value: number): {
  color: string;
  bg: string;
  border: string;
  tier: 'god' | 'cyan' | 'green' | 'amber' | 'low';
} {
  if (value >= 100) {
    return {
      color: '#F5ECFF',
      bg: 'linear-gradient(135deg, rgba(157,78,221,0.52), rgba(0,216,255,0.42))',
      border: 'rgba(0, 216, 255, 0.7)',
      tier: 'god',
    };
  }
  if (value >= 90) {
    return {
      color: '#00D8FF',
      bg: 'rgba(0, 216, 255, 0.12)',
      border: 'rgba(0, 216, 255, 0.35)',
      tier: 'cyan',
    };
  }
  if (value >= 80) {
    return {
      color: '#35E85A',
      bg: 'rgba(53, 232, 90, 0.12)',
      border: 'rgba(53, 232, 90, 0.32)',
      tier: 'green',
    };
  }
  if (value >= 70) {
    return {
      color: '#FFC82C',
      bg: 'rgba(255, 200, 44, 0.12)',
      border: 'rgba(255, 200, 44, 0.32)',
      tier: 'amber',
    };
  }
  return {
    color: '#FF6B4A',
    bg: 'rgba(255, 107, 74, 0.1)',
    border: 'rgba(255, 107, 74, 0.25)',
    tier: 'low',
  };
}

export function getEffectivePlayer(player: Player, boostActive: boolean, boostAmount = 2): Player {
  if (!boostActive) return player;
  const boostedStats = { ...player.stats };
  (Object.keys(boostedStats) as (keyof PlayerStats)[]).forEach((k) => {
    boostedStats[k] = boostedStats[k] + boostAmount;
  });
  return {
    ...player,
    ovr: player.ovr + boostAmount,
    stats: boostedStats,
  };
}

export interface RadarPoint {
  label: string;
  value: number;
}

export function computeRadarAxes(player: Player): RadarPoint[] {
  const s = player.stats;
  const isGK = player.position === 'GK';
  if (isGK) {
    return [
      { label: '意识', value: s.gkAwareness },
      { label: '接球', value: s.gkCatching },
      { label: '扑救', value: s.gkParrying },
      { label: '反应', value: s.gkReflexes },
      { label: '臂展', value: s.gkReach },
      { label: '体跳', value: Math.round((s.jumping + s.stamina) / 2) },
    ];
  }
  return [
    { label: '进攻', value: Math.round((s.offensiveAwareness + s.dribbling + s.ballControl) / 3) },
    { label: '传控', value: Math.round((s.lowPass + s.loftedPass + s.tightPossession) / 3) },
    { label: '射门', value: Math.round((s.finishing + s.kickingPower + s.curl) / 3) },
    { label: '速度', value: Math.round((s.speed + s.acceleration) / 2) },
    { label: '身体', value: Math.round((s.physicalContact + s.jumping + s.stamina + s.balance) / 4) },
    { label: '防守', value: Math.round((s.defensiveAwareness + s.tackling + s.defensiveEngagement + s.aggression) / 4) },
  ];
}

export function computeTeamSummary(
  lineup: LineupMap,
  players: Player[],
  boostActive: boolean,
  boostAmount = 2,
  formationId = '4-2-2-2'
) {
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const slots = getFormationById(formationId).slots;
  const starters = slots
    .map((slot) => {
      const raw = playerMap.get(lineup[slot.id]);
      return raw ? getEffectivePlayer(raw, boostActive, boostAmount) : null;
    })
    .filter((p): p is Player => Boolean(p));

  if (starters.length === 0) {
    return { avgOvr: 0, teamStrength: 0, starterCount: 0 };
  }
  const sum = starters.reduce((acc, p) => acc + p.ovr, 0);
  const avgOvr = Math.round((sum / starters.length) * 10) / 10;
  // eFootball-style Team Strength scaled cleanly from starting XI OVR
  const teamStrength = Math.round(sum * 2.88);
  return { avgOvr, teamStrength, starterCount: starters.length };
}

export function getPresetStatsForPosition(pos: Position): PlayerStats {
  if (pos === 'GK') {
    return {
      tightPossession: 62, lowPass: 68, loftedPass: 70, heading: 72, finishing: 50,
      setPiece: 58, curl: 55, offensiveAwareness: 45, defensiveAwareness: 50,
      defensiveEngagement: 52, dribbling: 62, ballControl: 66, aggression: 55,
      tackling: 48, stamina: 75, speed: 78, acceleration: 76, jumping: 94,
      kickingPower: 76, physicalContact: 78, balance: 80,
      gkAwareness: 96, gkCatching: 94, gkReach: 90, gkParrying: 95, gkReflexes: 96,
    };
  }
  if (['CB', 'LB', 'RB'].includes(pos)) {
    return {
      tightPossession: 78, lowPass: 82, loftedPass: 80, heading: 86, finishing: 68,
      setPiece: 66, curl: 70, offensiveAwareness: 70, defensiveAwareness: 94,
      defensiveEngagement: 95, dribbling: 76, ballControl: 79, aggression: 92,
      tackling: 93, stamina: 88, speed: 86, acceleration: 85, jumping: 88,
      kickingPower: 84, physicalContact: 90, balance: 80,
      gkAwareness: 40, gkCatching: 40, gkReach: 40, gkParrying: 40, gkReflexes: 40,
    };
  }
  if (['CF', 'SS', 'LWF', 'RWF'].includes(pos)) {
    return {
      tightPossession: 88, lowPass: 80, loftedPass: 76, heading: 84, finishing: 96,
      setPiece: 78, curl: 86, offensiveAwareness: 95, defensiveAwareness: 55,
      defensiveEngagement: 58, dribbling: 90, ballControl: 89, aggression: 68,
      tackling: 52, stamina: 86, speed: 94, acceleration: 95, jumping: 86,
      kickingPower: 93, physicalContact: 82, balance: 86,
      gkAwareness: 40, gkCatching: 40, gkReach: 40, gkParrying: 40, gkReflexes: 40,
    };
  }
  return {
    tightPossession: 90, lowPass: 92, loftedPass: 90, heading: 76, finishing: 85,
    setPiece: 84, curl: 88, offensiveAwareness: 86, defensiveAwareness: 80,
    defensiveEngagement: 82, dribbling: 92, ballControl: 91, aggression: 76,
    tackling: 78, stamina: 90, speed: 88, acceleration: 89, jumping: 78,
    kickingPower: 88, physicalContact: 80, balance: 88,
    gkAwareness: 40, gkCatching: 40, gkReach: 40, gkParrying: 40, gkReflexes: 40,
  };
}
