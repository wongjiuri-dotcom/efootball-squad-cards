import { InMatchRoles, LineupMap, Player, RoleKey } from '../types';

export interface RoleDef {
  key: RoleKey;
  label: string;
  shortLabel: string;
}

export const ROLE_DEFS: RoleDef[] = [
  { key: 'captain', label: '队长', shortLabel: 'C' },
  { key: 'shortFreeKick', label: '短任意球手', shortLabel: '短FK' },
  { key: 'longFreeKick', label: '长任意球手', shortLabel: '长FK' },
  { key: 'leftCorner', label: '左角球手', shortLabel: '左CK' },
  { key: 'rightCorner', label: '右角球手', shortLabel: '右CK' },
  { key: 'penalty', label: '点球手', shortLabel: 'PK' },
];

const LEADERSHIP_SKILLS = ['后防领袖', '后方领袖', '鼓舞士气', '守门员指挥防守'];

function getRoleScore(roleKey: RoleKey, p: Player): number {
  const s = p.stats;
  switch (roleKey) {
    case 'captain': {
      const hasLead = p.stSkills.some((sk) => LEADERSHIP_SKILLS.includes(sk)) ? 14 : 0;
      return p.ovr + hasLead + (p.position === 'GK' ? -2 : 0);
    }
    case 'shortFreeKick':
      return s.setPiece * 1.15 + s.curl * 1.05;
    case 'longFreeKick':
      return s.loftedPass * 1.1 + s.setPiece * 1.0 + s.kickingPower * 0.85;
    case 'leftCorner':
    case 'rightCorner':
      return s.curl * 1.15 + s.loftedPass * 1.05 + s.setPiece * 0.8;
    case 'penalty':
      return s.finishing * 1.2 + s.kickingPower * 0.9 + s.offensiveAwareness * 0.7;
  }
}

export function getActiveStarters(lineup: LineupMap, players: Player[]): Player[] {
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const seen = new Set<string>();
  const starters: Player[] = [];
  for (const pid of Object.values(lineup)) {
    if (seen.has(pid)) continue;
    const p = playerMap.get(pid);
    if (p) {
      seen.add(pid);
      starters.push(p);
    }
  }
  return starters;
}

export function computeRecommendedRoles(lineup: LineupMap, players: Player[]): InMatchRoles {
  const starters = getActiveStarters(lineup, players);
  const outfield = starters.filter((p) => p.position !== 'GK');
  const setPiecePool = outfield.length > 0 ? outfield : starters;

  const pickBest = (roleKey: RoleKey, pool: Player[], excludeId?: string): string => {
    if (pool.length === 0) return '';
    const ranked = [...pool].sort((a, b) => getRoleScore(roleKey, b) - getRoleScore(roleKey, a));
    if (excludeId) {
      const alt = ranked.find((p) => p.id !== excludeId);
      if (alt) return alt.id;
    }
    return ranked[0].id;
  };

  const leftCorner = pickBest('leftCorner', setPiecePool);
  return {
    captain: pickBest('captain', starters),
    shortFreeKick: pickBest('shortFreeKick', setPiecePool),
    longFreeKick: pickBest('longFreeKick', setPiecePool),
    leftCorner,
    rightCorner: pickBest('rightCorner', setPiecePool, leftCorner),
    penalty: pickBest('penalty', setPiecePool),
  };
}

export function reconcileRolesWithLineup(
  current: Partial<InMatchRoles> | null | undefined,
  lineup: LineupMap,
  players: Player[]
): InMatchRoles {
  const starters = getActiveStarters(lineup, players);
  const starterIds = new Set(starters.map((p) => p.id));
  const recommended = computeRecommendedRoles(lineup, players);
  const next: InMatchRoles = { ...recommended };
  for (const def of ROLE_DEFS) {
    const existing = current?.[def.key];
    if (existing && starterIds.has(existing)) {
      next[def.key] = existing;
    }
  }
  return next;
}

export function formatRoleStatHint(roleKey: RoleKey, player: Player): string {
  const s = player.stats;
  switch (roleKey) {
    case 'captain': {
      const lead = player.stSkills.find((sk) => LEADERSHIP_SKILLS.includes(sk));
      return `${player.ovr} ${player.position}${lead ? ` · ${lead}` : ''}`;
    }
    case 'shortFreeKick':
      return `定位${s.setPiece} 弧线${s.curl}`;
    case 'longFreeKick':
      return `空传${s.loftedPass} 定位${s.setPiece} 脚力${s.kickingPower}`;
    case 'leftCorner':
    case 'rightCorner':
      return `弧线${s.curl} 空传${s.loftedPass} 定位${s.setPiece}`;
    case 'penalty':
      return `射门${s.finishing} 脚力${s.kickingPower} 进意${s.offensiveAwareness}`;
  }
}

export function getRoleLabel(roleKey: RoleKey): string {
  return ROLE_DEFS.find((d) => d.key === roleKey)?.label ?? roleKey;
}
