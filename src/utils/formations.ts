import { FormationId, LineupMap, Player, Position } from '../types';

export interface FormationSlotDef {
  id: string;
  label: string;
  role: Position;
  x: number;
  y: number;
  group: 'FW' | 'MF' | 'DF' | 'GK';
}

export interface FormationDef {
  id: FormationId;
  name: string;
  shortName: string;
  slots: FormationSlotDef[];
}

export const FORMATIONS: FormationDef[] = [
  {
    id: '4-2-2-2',
    name: '4-2-2-2 · 经典双前腰',
    shortName: '4-2-2-2',
    slots: [
      { id: 'LCF', label: 'CF', role: 'CF', x: 32, y: 12, group: 'FW' },
      { id: 'RCF', label: 'CF', role: 'CF', x: 68, y: 12, group: 'FW' },
      { id: 'LAMF', label: 'AMF', role: 'AMF', x: 16, y: 31, group: 'MF' },
      { id: 'RAMF', label: 'AMF', role: 'AMF', x: 84, y: 31, group: 'MF' },
      { id: 'LDM', label: 'DMF', role: 'DMF', x: 35, y: 50, group: 'MF' },
      { id: 'RCM', label: 'CMF', role: 'CMF', x: 65, y: 50, group: 'MF' },
      { id: 'LB', label: 'LB', role: 'LB', x: 13, y: 69, group: 'DF' },
      { id: 'LCB', label: 'CB', role: 'CB', x: 38, y: 71, group: 'DF' },
      { id: 'RCB', label: 'CB', role: 'CB', x: 62, y: 71, group: 'DF' },
      { id: 'RB', label: 'RB', role: 'RB', x: 87, y: 69, group: 'DF' },
      { id: 'GK', label: 'GK', role: 'GK', x: 50, y: 90, group: 'GK' },
    ],
  },
  {
    id: '4-2-3-1',
    name: '4-2-3-1 · 单锋双后腰',
    shortName: '4-2-3-1',
    slots: [
      { id: 'CF', label: 'CF', role: 'CF', x: 50, y: 11, group: 'FW' },
      { id: 'LMF', label: 'LMF', role: 'LMF', x: 15, y: 31, group: 'MF' },
      { id: 'AMF', label: 'AMF', role: 'AMF', x: 50, y: 31, group: 'MF' },
      { id: 'RMF', label: 'RMF', role: 'RMF', x: 85, y: 31, group: 'MF' },
      { id: 'LDM', label: 'DMF', role: 'DMF', x: 34, y: 51, group: 'MF' },
      { id: 'RDM', label: 'DMF', role: 'DMF', x: 66, y: 51, group: 'MF' },
      { id: 'LB', label: 'LB', role: 'LB', x: 13, y: 70, group: 'DF' },
      { id: 'LCB', label: 'CB', role: 'CB', x: 38, y: 71, group: 'DF' },
      { id: 'RCB', label: 'CB', role: 'CB', x: 62, y: 71, group: 'DF' },
      { id: 'RB', label: 'RB', role: 'RB', x: 87, y: 70, group: 'DF' },
      { id: 'GK', label: 'GK', role: 'GK', x: 50, y: 90, group: 'GK' },
    ],
  },
  {
    id: '4-3-3',
    name: '4-3-3 · 经典三叉戟',
    shortName: '4-3-3',
    slots: [
      { id: 'LWF', label: 'LWF', role: 'LWF', x: 18, y: 14, group: 'FW' },
      { id: 'CF', label: 'CF', role: 'CF', x: 50, y: 10, group: 'FW' },
      { id: 'RWF', label: 'RWF', role: 'RWF', x: 82, y: 14, group: 'FW' },
      { id: 'LCM', label: 'CMF', role: 'CMF', x: 24, y: 40, group: 'MF' },
      { id: 'CM', label: 'DMF', role: 'DMF', x: 50, y: 46, group: 'MF' },
      { id: 'RCM', label: 'CMF', role: 'CMF', x: 76, y: 40, group: 'MF' },
      { id: 'LB', label: 'LB', role: 'LB', x: 13, y: 70, group: 'DF' },
      { id: 'LCB', label: 'CB', role: 'CB', x: 38, y: 71, group: 'DF' },
      { id: 'RCB', label: 'CB', role: 'CB', x: 62, y: 71, group: 'DF' },
      { id: 'RB', label: 'RB', role: 'RB', x: 87, y: 70, group: 'DF' },
      { id: 'GK', label: 'GK', role: 'GK', x: 50, y: 90, group: 'GK' },
    ],
  },
  {
    id: '4-4-2',
    name: '4-4-2 · 平行双前锋',
    shortName: '4-4-2',
    slots: [
      { id: 'LCF', label: 'CF', role: 'CF', x: 34, y: 13, group: 'FW' },
      { id: 'RCF', label: 'CF', role: 'CF', x: 66, y: 13, group: 'FW' },
      { id: 'LMF', label: 'LMF', role: 'LMF', x: 14, y: 40, group: 'MF' },
      { id: 'LCM', label: 'CMF', role: 'CMF', x: 38, y: 44, group: 'MF' },
      { id: 'RCM', label: 'CMF', role: 'CMF', x: 62, y: 44, group: 'MF' },
      { id: 'RMF', label: 'RMF', role: 'RMF', x: 86, y: 40, group: 'MF' },
      { id: 'LB', label: 'LB', role: 'LB', x: 13, y: 70, group: 'DF' },
      { id: 'LCB', label: 'CB', role: 'CB', x: 38, y: 71, group: 'DF' },
      { id: 'RCB', label: 'CB', role: 'CB', x: 62, y: 71, group: 'DF' },
      { id: 'RB', label: 'RB', role: 'RB', x: 87, y: 70, group: 'DF' },
      { id: 'GK', label: 'GK', role: 'GK', x: 50, y: 90, group: 'GK' },
    ],
  },
  {
    id: '3-4-3-diamond',
    name: '3-4-3 · 菱形中场',
    shortName: '3-4-3 菱形',
    slots: [
      { id: 'LWF', label: 'LWF', role: 'LWF', x: 18, y: 12, group: 'FW' },
      { id: 'CF', label: 'CF', role: 'CF', x: 50, y: 10, group: 'FW' },
      { id: 'RWF', label: 'RWF', role: 'RWF', x: 82, y: 12, group: 'FW' },
      { id: 'AMF', label: 'AMF', role: 'AMF', x: 50, y: 30, group: 'MF' },
      { id: 'LMF', label: 'LMF', role: 'LMF', x: 15, y: 43, group: 'MF' },
      { id: 'RMF', label: 'RMF', role: 'RMF', x: 85, y: 43, group: 'MF' },
      { id: 'DMF', label: 'DMF', role: 'DMF', x: 50, y: 52, group: 'MF' },
      { id: 'LCB', label: 'CB', role: 'CB', x: 22, y: 72, group: 'DF' },
      { id: 'CB', label: 'CB', role: 'CB', x: 50, y: 72, group: 'DF' },
      { id: 'RCB', label: 'CB', role: 'CB', x: 78, y: 72, group: 'DF' },
      { id: 'GK', label: 'GK', role: 'GK', x: 50, y: 91, group: 'GK' },
    ],
  },
  {
    id: '3-5-2',
    name: '3-5-2 · 三中卫双前锋',
    shortName: '3-5-2',
    slots: [
      { id: 'LCF', label: 'CF', role: 'CF', x: 34, y: 12, group: 'FW' },
      { id: 'RCF', label: 'CF', role: 'CF', x: 66, y: 12, group: 'FW' },
      { id: 'AMF', label: 'AMF', role: 'AMF', x: 50, y: 31, group: 'MF' },
      { id: 'LMF', label: 'LMF', role: 'LMF', x: 14, y: 44, group: 'MF' },
      { id: 'LDM', label: 'DMF', role: 'DMF', x: 34, y: 52, group: 'MF' },
      { id: 'RDM', label: 'CMF', role: 'CMF', x: 66, y: 52, group: 'MF' },
      { id: 'RMF', label: 'RMF', role: 'RMF', x: 86, y: 44, group: 'MF' },
      { id: 'LCB', label: 'CB', role: 'CB', x: 22, y: 72, group: 'DF' },
      { id: 'CB', label: 'CB', role: 'CB', x: 50, y: 72, group: 'DF' },
      { id: 'RCB', label: 'CB', role: 'CB', x: 78, y: 72, group: 'DF' },
      { id: 'GK', label: 'GK', role: 'GK', x: 50, y: 91, group: 'GK' },
    ],
  },
  {
    id: '5-3-2',
    name: '5-3-2 · 五后卫防反',
    shortName: '5-3-2',
    slots: [
      { id: 'LCF', label: 'CF', role: 'CF', x: 34, y: 12, group: 'FW' },
      { id: 'RCF', label: 'CF', role: 'CF', x: 66, y: 12, group: 'FW' },
      { id: 'LCM', label: 'CMF', role: 'CMF', x: 24, y: 33, group: 'MF' },
      { id: 'CM', label: 'DMF', role: 'DMF', x: 50, y: 36, group: 'MF' },
      { id: 'RCM', label: 'CMF', role: 'CMF', x: 76, y: 33, group: 'MF' },
      { id: 'LB', label: 'LB', role: 'LB', x: 10, y: 56, group: 'DF' },
      { id: 'RB', label: 'RB', role: 'RB', x: 90, y: 56, group: 'DF' },
      { id: 'LCB', label: 'CB', role: 'CB', x: 28, y: 72, group: 'DF' },
      { id: 'CB', label: 'CB', role: 'CB', x: 50, y: 72, group: 'DF' },
      { id: 'RCB', label: 'CB', role: 'CB', x: 72, y: 72, group: 'DF' },
      { id: 'GK', label: 'GK', role: 'GK', x: 50, y: 91, group: 'GK' },
    ],
  },
  {
    id: '4-3-2-1',
    name: '4-3-2-1 · 圣诞树',
    shortName: '4-3-2-1',
    slots: [
      { id: 'CF', label: 'CF', role: 'CF', x: 50, y: 10, group: 'FW' },
      { id: 'LAMF', label: 'AMF', role: 'AMF', x: 31, y: 29, group: 'MF' },
      { id: 'RAMF', label: 'AMF', role: 'AMF', x: 69, y: 29, group: 'MF' },
      { id: 'LCM', label: 'CMF', role: 'CMF', x: 22, y: 49, group: 'MF' },
      { id: 'CM', label: 'DMF', role: 'DMF', x: 50, y: 51, group: 'MF' },
      { id: 'RCM', label: 'CMF', role: 'CMF', x: 78, y: 49, group: 'MF' },
      { id: 'LB', label: 'LB', role: 'LB', x: 13, y: 70, group: 'DF' },
      { id: 'LCB', label: 'CB', role: 'CB', x: 38, y: 72, group: 'DF' },
      { id: 'RCB', label: 'CB', role: 'CB', x: 62, y: 72, group: 'DF' },
      { id: 'RB', label: 'RB', role: 'RB', x: 87, y: 70, group: 'DF' },
      { id: 'GK', label: 'GK', role: 'GK', x: 50, y: 91, group: 'GK' },
    ],
  },
  {
    id: '4-1-2-3',
    name: '4-1-2-3 · 单后腰双前腰',
    shortName: '4-1-2-3',
    slots: [
      { id: 'LWF', label: 'LWF', role: 'LWF', x: 18, y: 12, group: 'FW' },
      { id: 'CF', label: 'CF', role: 'CF', x: 50, y: 10, group: 'FW' },
      { id: 'RWF', label: 'RWF', role: 'RWF', x: 82, y: 12, group: 'FW' },
      { id: 'LAMF', label: 'AMF', role: 'AMF', x: 31, y: 32, group: 'MF' },
      { id: 'RAMF', label: 'AMF', role: 'AMF', x: 69, y: 32, group: 'MF' },
      { id: 'DMF', label: 'DMF', role: 'DMF', x: 50, y: 52, group: 'MF' },
      { id: 'LB', label: 'LB', role: 'LB', x: 13, y: 70, group: 'DF' },
      { id: 'LCB', label: 'CB', role: 'CB', x: 38, y: 72, group: 'DF' },
      { id: 'RCB', label: 'CB', role: 'CB', x: 62, y: 72, group: 'DF' },
      { id: 'RB', label: 'RB', role: 'RB', x: 87, y: 70, group: 'DF' },
      { id: 'GK', label: 'GK', role: 'GK', x: 50, y: 91, group: 'GK' },
    ],
  },
  {
    id: '5-4-1',
    name: '5-4-1 · 铁桶大巴',
    shortName: '5-4-1',
    slots: [
      { id: 'CF', label: 'CF', role: 'CF', x: 50, y: 11, group: 'FW' },
      { id: 'LMF', label: 'LMF', role: 'LMF', x: 13, y: 33, group: 'MF' },
      { id: 'LCM', label: 'CMF', role: 'CMF', x: 38, y: 35, group: 'MF' },
      { id: 'RCM', label: 'CMF', role: 'CMF', x: 62, y: 35, group: 'MF' },
      { id: 'RMF', label: 'RMF', role: 'RMF', x: 87, y: 33, group: 'MF' },
      { id: 'LB', label: 'LB', role: 'LB', x: 10, y: 56, group: 'DF' },
      { id: 'RB', label: 'RB', role: 'RB', x: 90, y: 56, group: 'DF' },
      { id: 'LCB', label: 'CB', role: 'CB', x: 28, y: 72, group: 'DF' },
      { id: 'CB', label: 'CB', role: 'CB', x: 50, y: 72, group: 'DF' },
      { id: 'RCB', label: 'CB', role: 'CB', x: 72, y: 72, group: 'DF' },
      { id: 'GK', label: 'GK', role: 'GK', x: 50, y: 91, group: 'GK' },
    ],
  },
];

export const FORMATION_MAP: Record<FormationId, FormationDef> = Object.fromEntries(
  FORMATIONS.map((f) => [f.id, f])
) as Record<FormationId, FormationDef>;

export function getFormationById(id: string | undefined): FormationDef {
  if (id && id in FORMATION_MAP) {
    return FORMATION_MAP[id as FormationId];
  }
  return FORMATION_MAP['4-2-2-2'];
}

const AFFINITY_MATRIX: Record<Position, Partial<Record<Position, number>>> = {
  GK: { GK: 100 },
  CB: { CB: 100, LB: 62, RB: 62, DMF: 58 },
  LB: { LB: 100, LMF: 78, CB: 74, RB: 68, DMF: 55, LWF: 52 },
  RB: { RB: 100, RMF: 78, CB: 74, LB: 68, DMF: 55, RWF: 52 },
  DMF: { DMF: 100, CMF: 88, CB: 72, AMF: 58, LB: 45, RB: 45 },
  CMF: { CMF: 100, DMF: 88, AMF: 86, LMF: 74, RMF: 74, LWF: 56, RWF: 56 },
  LMF: { LMF: 100, LWF: 92, RMF: 82, AMF: 80, CMF: 76, LB: 72, RWF: 68, SS: 65 },
  RMF: { RMF: 100, RWF: 92, LMF: 82, AMF: 80, CMF: 76, RB: 72, LWF: 68, SS: 65 },
  AMF: { AMF: 100, SS: 88, CMF: 86, LMF: 80, RMF: 80, LWF: 78, RWF: 78, CF: 72, DMF: 56 },
  LWF: { LWF: 100, LMF: 90, RWF: 82, SS: 84, AMF: 78, CF: 74, RMF: 70 },
  RWF: { RWF: 100, RMF: 90, LWF: 82, SS: 84, AMF: 78, CF: 74, LMF: 70 },
  SS: { SS: 100, CF: 92, AMF: 88, LWF: 84, RWF: 84, LMF: 68, RMF: 68 },
  CF: { CF: 100, SS: 92, LWF: 78, RWF: 78, AMF: 68, LMF: 55, RMF: 55 },
};

export function getSlotAffinity(playerPos: Position, slotRole: Position): number {
  if (playerPos === 'GK' && slotRole === 'GK') return 100;
  if (playerPos === 'GK' || slotRole === 'GK') return 5;
  return AFFINITY_MATRIX[playerPos]?.[slotRole] ?? 32;
}

/**
 * Assigns 11 unique-person players to a formation maximizing position affinity + OVR.
 * If `preferredIds` is provided (switching formations with the current starters),
 * those players are assigned first so the user's current XI stays on the pitch.
 */
export function mapPlayersToFormation(
  formationId: FormationId,
  allPlayers: Player[],
  preferredIds?: Set<string>
): LineupMap {
  const formation = getFormationById(formationId);
  const slots = formation.slots;
  const result: LineupMap = {};
  const usedSlots = new Set<string>();
  const usedPersons = new Set<string>();

  const runGreedyMatch = (pool: Player[], allowNeedsFixPenalty: boolean) => {
    const candidates: Array<{ slotId: string; player: Player; score: number }> = [];
    for (const slot of slots) {
      if (usedSlots.has(slot.id)) continue;
      for (const p of pool) {
        if (usedPersons.has(p.personId)) continue;
        const affinity = getSlotAffinity(p.position, slot.role);
        const fixPenalty = allowNeedsFixPenalty && p.needsDataFix ? 60 : 0;
        const score = affinity * 10 + p.ovr * 2.5 - fixPenalty;
        candidates.push({ slotId: slot.id, player: p, score });
      }
    }
    candidates.sort((a, b) => b.score - a.score);
    for (const c of candidates) {
      if (usedSlots.has(c.slotId) || usedPersons.has(c.player.personId)) continue;
      result[c.slotId] = c.player.id;
      usedSlots.add(c.slotId);
      usedPersons.add(c.player.personId);
      if (usedSlots.size === slots.length) break;
    }
  };

  if (preferredIds && preferredIds.size > 0) {
    const preferredPool = allPlayers.filter((p) => preferredIds.has(p.id));
    // Assign GK slot first so a GK starter never ends up stranded outfield
    const gkSlot = slots.find((s) => s.role === 'GK');
    if (gkSlot) {
      const gkPreferred = preferredPool.find((p) => p.position === 'GK');
      if (gkPreferred) {
        result[gkSlot.id] = gkPreferred.id;
        usedSlots.add(gkSlot.id);
        usedPersons.add(gkPreferred.personId);
      }
    }
    runGreedyMatch(preferredPool, false);
  }

  if (usedSlots.size < slots.length) {
    runGreedyMatch(allPlayers, true);
  }

  // Last-resort fill if fewer than 11 unique people exist
  if (usedSlots.size < slots.length) {
    for (const slot of slots) {
      if (!usedSlots.has(slot.id)) {
        const fallback = allPlayers.find((p) => !Object.values(result).includes(p.id)) ?? allPlayers[0];
        if (fallback) result[slot.id] = fallback.id;
      }
    }
  }

  return result;
}
