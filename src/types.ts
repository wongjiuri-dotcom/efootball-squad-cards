export type Position =
  | 'CF'
  | 'SS'
  | 'LWF'
  | 'RWF'
  | 'AMF'
  | 'LMF'
  | 'RMF'
  | 'CMF'
  | 'DMF'
  | 'LB'
  | 'RB'
  | 'CB'
  | 'GK';

export type FormationId =
  | '4-2-2-2'
  | '4-2-3-1'
  | '4-3-3'
  | '4-4-2'
  | '3-4-3-diamond'
  | '3-5-2'
  | '5-3-2'
  | '4-3-2-1'
  | '4-1-2-3'
  | '5-4-1';

export type PitchSlotId = string;

export type RarityTheme =
  | 'epic-green'
  | 'bigtime-purple'
  | 'bigtime-gold'
  | 'showtime-blue'
  | 'legend-fire';

export interface PlayerModel {
  legCoverage: number;      // 伸腿覆盖直径 (cm)
  legLengthHeight: number;  // 腿长等效身高 (cm)
  armCoverage: number;      // 上肢覆盖直径 (cm)
  torsoCollision: number;   // 躯干碰撞直径 (cm)
  jumpHeight: number;       // 跳跃高度 (cm)
}

export interface PlayerStats {
  tightPossession: number;     // 紧密控球
  lowPass: number;             // 地面传球
  loftedPass: number;          // 空中传球
  heading: number;             // 头球
  finishing: number;           // 射门
  setPiece: number;            // 罚定位球
  curl: number;                // 弧线球
  offensiveAwareness: number;  // 进攻意识
  defensiveAwareness: number;  // 防守意识
  defensiveEngagement: number; // 防守参与度
  dribbling: number;           // 盘球
  ballControl: number;         // 控球
  aggression: number;          // 积极性
  tackling: number;            // 铲球
  stamina: number;             // 体力
  speed: number;               // 速度
  acceleration: number;        // 加速
  jumping: number;             // 跳起
  kickingPower: number;        // 脚下力量
  physicalContact: number;     // 身体接触
  balance: number;             // 平衡
  gkAwareness: number;         // 守门意识
  gkCatching: number;          // 守门接球
  gkReach: number;             // 守门臂展
  gkParrying: number;          // 守门扑救
  gkReflexes: number;          // 守门反应
}

export interface Player {
  id: string;
  personId: string;
  name: string;
  cardName: string;
  edition?: string | null;
  ovr: number;
  position: Position;
  playingStyle: string;
  rarity: RarityTheme;
  image: string;
  weakFootUsage: number;    // 1-4
  weakFootAccuracy: number; // 1-4
  model: PlayerModel;
  stats: PlayerStats;
  stSkills: string[];
  needsDataFix?: boolean;
  note?: string;
  isCustom?: boolean;
}

export interface TeamMeta {
  title: string;
  subtitle: string;
  formation: string;
}

export interface Manager {
  name: string;
  age: number;
  nationality: string;
  avatar: string;
  preferredStyle: string;
  boostAmount: number;
  proficiencies: Record<string, number>;
}

export type LineupMap = Record<string, string>;

export type RoleKey =
  | 'captain'
  | 'shortFreeKick'
  | 'longFreeKick'
  | 'leftCorner'
  | 'rightCorner'
  | 'penalty';

export type InMatchRoles = Record<RoleKey, string>;

export interface SquadData {
  version: number;
  team: TeamMeta;
  manager: Manager;
  defaultLineup: LineupMap;
  defaultRoles?: InMatchRoles;
  players: Player[];
}

export type TabId = 'pitch' | 'roster' | 'reserved' | 'pack' | 'workshop';
