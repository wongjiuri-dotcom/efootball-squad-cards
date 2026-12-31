import { useCallback, useEffect, useState } from 'react';
import { FormationId, InMatchRoles, LineupMap, PitchSlotId, Player, RoleKey, SquadData, TeamMeta } from '../types';
import { getFormationById, mapPlayersToFormation } from '../utils/formations';
import { computeRecommendedRoles, getRoleLabel, reconcileRolesWithLineup } from '../utils/roles';

const STORAGE_KEY = 'efootball_hs_squad_v1';

interface StoredOverrides {
  team?: TeamMeta;
  lineup?: LineupMap;
  roles?: InMatchRoles;
  players?: Player[];
  boostActive?: boolean;
}

export function useSquadStore(onToast?: (msg: string, tone?: 'info' | 'success' | 'warn') => void) {
  const [officialData, setOfficialData] = useState<SquadData | null>(null);
  const [team, setTeam] = useState<TeamMeta>({
    title: '高中传奇十一人',
    subtitle: 'HIGH SCHOOL LEGENDS · eFootball 纪念册',
    formation: '4-2-2-2',
  });
  const [lineup, setLineup] = useState<LineupMap | null>(null);
  const [roles, setRoles] = useState<InMatchRoles | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [boostActive, setBoostActive] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasLocalEdits, setHasLocalEdits] = useState(false);

  const persist = useCallback((next: StoredOverrides) => {
    try {
      const existingRaw = localStorage.getItem(STORAGE_KEY);
      const existing: StoredOverrides = existingRaw ? JSON.parse(existingRaw) : {};
      const merged = { ...existing, ...next };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      setHasLocalEdits(true);
    } catch {
      onToast?.('本地存储空间不足，建议先导出 squad.json 备份', 'warn');
    }
  }, [onToast]);

  useEffect(() => {
    let active = true;
    fetch('./data/squad.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SquadData>;
      })
      .then((data) => {
        if (!active) return;
        setOfficialData(data);
        let overrides: StoredOverrides | null = null;
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) overrides = JSON.parse(raw);
        } catch {
          overrides = null;
        }
        const resolvedTeam = overrides?.team ?? data.team;
        const resolvedFormation = getFormationById(resolvedTeam.formation);
        setTeam({ ...resolvedTeam, formation: resolvedFormation.id });
        const resolvedPlayers = overrides?.players?.length ? overrides.players : data.players;
        setPlayers(resolvedPlayers);
        // Validate lineup references exist for the active formation slots
        const validIds = new Set(resolvedPlayers.map((p) => p.id));
        const candidateLineup = overrides?.lineup ?? data.defaultLineup;
        const allSlotsValid = resolvedFormation.slots.every(
          (slot) => Boolean(candidateLineup[slot.id] && validIds.has(candidateLineup[slot.id]))
        );
        let resolvedLineup: LineupMap;
        if (allSlotsValid) {
          const safeLineup: LineupMap = {};
          resolvedFormation.slots.forEach((slot) => {
            safeLineup[slot.id] = candidateLineup[slot.id];
          });
          resolvedLineup = safeLineup;
        } else {
          const preferred = new Set(Object.values(candidateLineup).filter((id) => validIds.has(id)));
          resolvedLineup = mapPlayersToFormation(resolvedFormation.id, resolvedPlayers, preferred);
        }
        setLineup(resolvedLineup);
        setRoles(
          reconcileRolesWithLineup(overrides?.roles ?? data.defaultRoles, resolvedLineup, resolvedPlayers)
        );
        setBoostActive(overrides?.boostActive ?? false);
        setHasLocalEdits(
          Boolean(overrides && (overrides.team || overrides.players || overrides.lineup || overrides.roles))
        );
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(`读取球员数据失败：${err.message}`);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleBoost = useCallback(
    (force?: boolean) => {
      setBoostActive((prev) => {
        const next = force !== undefined ? force : !prev;
        persist({ boostActive: next });
        onToast?.(next ? '已开启长传反击 89 主帅加成：全队能力 +2' : '已关闭主帅加成，显示原始数值', 'info');
        return next;
      });
    },
    [persist, onToast]
  );

  // Swap player into a starting slot with TRUE eFootball duplicate-person guard
  const assignPlayerToSlot = useCallback(
    (targetSlot: PitchSlotId, incomingPlayerId: string) => {
      if (!lineup) return;
      const incoming = players.find((p) => p.id === incomingPlayerId);
      if (!incoming) return;

      const currentInTargetId = lineup[targetSlot];
      if (currentInTargetId === incomingPlayerId) return;

      const nextLineup: LineupMap = { ...lineup };
      const playerMap = new Map(players.map((p) => [p.id, p]));

      const applyLineupChange = (next: LineupMap, toastMsg: string, tone: 'info' | 'success' | 'warn') => {
        const nextRoles = reconcileRolesWithLineup(roles, next, players);
        setLineup(next);
        setRoles(nextRoles);
        persist({ lineup: next, roles: nextRoles });
        onToast?.(toastMsg, tone);
      };

      // Case 1: incoming player is already on the pitch in another slot -> swap positions
      const existingSlotEntry = (Object.entries(lineup) as [PitchSlotId, string][]).find(
        ([slot, pid]) => slot !== targetSlot && pid === incomingPlayerId
      );
      if (existingSlotEntry) {
        const [otherSlot] = existingSlotEntry;
        nextLineup[otherSlot] = currentInTargetId;
        nextLineup[targetSlot] = incomingPlayerId;
        applyLineupChange(nextLineup, `已互换位置：${incoming.name} 移至 ${targetSlot}`, 'success');
        return;
      }

      // Case 2: duplicate personId on pitch (e.g. 杨防守版 vs 杨进攻版, 赵军师104 vs 赵军师109)
      const dupSlotEntry = (Object.entries(lineup) as [PitchSlotId, string][]).find(([slot, pid]) => {
        if (slot === targetSlot) return false;
        const p = playerMap.get(pid);
        return p && p.personId === incoming.personId;
      });

      if (dupSlotEntry) {
        const [dupSlot, dupPid] = dupSlotEntry;
        const dupPlayer = playerMap.get(dupPid);
        nextLineup[targetSlot] = incomingPlayerId;
        nextLineup[dupSlot] = currentInTargetId;
        applyLineupChange(
          nextLineup,
          `同人双版本保护：已自动将 ${dupPlayer?.name}${dupPlayer?.edition ? `（${dupPlayer.edition}）` : ''} 替下场，${incoming.name}${incoming.edition ? `（${incoming.edition}）` : ''} 上阵 ${targetSlot}`,
          'warn'
        );
        return;
      }

      // Case 3: normal bench -> pitch swap
      nextLineup[targetSlot] = incomingPlayerId;
      const displaced = playerMap.get(currentInTargetId);
      applyLineupChange(
        nextLineup,
        `换人成功：${incoming.name} 换下 ${displaced?.name ?? '原首发'}（${targetSlot}）`,
        'success'
      );
    },
    [lineup, roles, players, persist, onToast]
  );

  const updatePlayer = useCallback(
    (updated: Player) => {
      setPlayers((prev) => {
        const next = prev.map((p) => (p.id === updated.id ? updated : p));
        persist({ players: next });
        return next;
      });
      onToast?.(`已保存 ${updated.name} 的最新数据`, 'success');
    },
    [persist, onToast]
  );

  const addPlayer = useCallback(
    (newPlayer: Player) => {
      setPlayers((prev) => {
        const next = [...prev, newPlayer];
        persist({ players: next });
        return next;
      });
      onToast?.(`已将新队友「${newPlayer.name}」加入球队图鉴`, 'success');
    },
    [persist, onToast]
  );

  const deletePlayer = useCallback(
    (playerId: string) => {
      if (!officialData || !lineup) return;
      const isStarter = Object.values(lineup).includes(playerId);
      if (isStarter) {
        onToast?.('该球员当前处于首发阵容中，请先将其换至替补再删除', 'warn');
        return;
      }
      const target = players.find((p) => p.id === playerId);
      setPlayers((prev) => {
        const next = prev.filter((p) => p.id !== playerId);
        persist({ players: next });
        return next;
      });
      onToast?.(`已移除 ${target?.name ?? '球员'}`, 'info');
    },
    [officialData, lineup, players, persist, onToast]
  );

  const updateTeamMeta = useCallback(
    (nextTeam: TeamMeta) => {
      setTeam(nextTeam);
      persist({ team: nextTeam });
      onToast?.('已更新球队标题信息', 'success');
    },
    [persist, onToast]
  );

  const changeFormation = useCallback(
    (nextFormationId: FormationId) => {
      if (!lineup) return;
      const formationDef = getFormationById(nextFormationId);
      const currentStarterIds = new Set(Object.values(lineup));
      const remapped = mapPlayersToFormation(formationDef.id, players, currentStarterIds);
      const nextRoles = reconcileRolesWithLineup(roles, remapped, players);
      const nextTeam: TeamMeta = { ...team, formation: formationDef.id };
      setTeam(nextTeam);
      setLineup(remapped);
      setRoles(nextRoles);
      persist({ team: nextTeam, lineup: remapped, roles: nextRoles });
      onToast?.(`已切换至 ${formationDef.name}，已按位置自动排布当前首发`, 'success');
    },
    [lineup, roles, players, team, persist, onToast]
  );

  const autoPickLineup = useCallback(() => {
    const formationDef = getFormationById(team.formation);
    const optimal = mapPlayersToFormation(formationDef.id, players);
    const nextRoles = reconcileRolesWithLineup(roles, optimal, players);
    setLineup(optimal);
    setRoles(nextRoles);
    persist({ lineup: optimal, roles: nextRoles });
    onToast?.(`已按当前阵型（${formationDef.shortName}）智能优选首发 11 人`, 'success');
  }, [team.formation, players, roles, persist, onToast]);

  const updateRole = useCallback(
    (roleKey: RoleKey, playerId: string) => {
      if (!lineup) return;
      const base = roles ?? computeRecommendedRoles(lineup, players);
      const nextRoles: InMatchRoles = { ...base, [roleKey]: playerId };
      setRoles(nextRoles);
      persist({ roles: nextRoles });
      const target = players.find((p) => p.id === playerId);
      onToast?.(`已将 ${target?.name ?? '球员'} 设为${getRoleLabel(roleKey)}`, 'success');
    },
    [lineup, roles, players, persist, onToast]
  );

  const autoAssignRoles = useCallback(() => {
    if (!lineup) return;
    const recommended = computeRecommendedRoles(lineup, players);
    setRoles(recommended);
    persist({ roles: recommended });
    onToast?.('已根据当前首发能力自动推荐队长与定位球手', 'success');
  }, [lineup, players, persist, onToast]);

  const resetLineup = useCallback(() => {
    if (!officialData) return;
    const nextTeam: TeamMeta = { ...team, formation: officialData.team.formation };
    const nextLineup = { ...officialData.defaultLineup };
    const nextRoles = reconcileRolesWithLineup(officialData.defaultRoles, nextLineup, players);
    setTeam(nextTeam);
    setLineup(nextLineup);
    setRoles(nextRoles);
    persist({ team: nextTeam, lineup: nextLineup, roles: nextRoles });
    onToast?.(`已恢复默认 ${officialData.team.formation} 首发阵型与职责`, 'info');
  }, [officialData, team, players, persist, onToast]);

  const resetToOfficial = useCallback(() => {
    if (!officialData) return;
    localStorage.removeItem(STORAGE_KEY);
    setTeam(officialData.team);
    setPlayers(officialData.players);
    setLineup(officialData.defaultLineup);
    setRoles(reconcileRolesWithLineup(officialData.defaultRoles, officialData.defaultLineup, officialData.players));
    setBoostActive(false);
    setHasLocalEdits(false);
    onToast?.('已还原为官方原始数据', 'success');
  }, [officialData, onToast]);

  const exportSquadJson = useCallback(() => {
    if (!officialData || !lineup) return;
    const payload: SquadData = {
      version: officialData.version,
      team,
      manager: officialData.manager,
      defaultLineup: lineup,
      defaultRoles: roles ?? computeRecommendedRoles(lineup, players),
      players,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'squad.json';
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('已导出 squad.json，替换 public/data/squad.json 即可全站更新', 'success');
  }, [officialData, lineup, roles, team, players, onToast]);

  const importSquadJson = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result)) as SquadData;
          if (!Array.isArray(parsed.players) || parsed.players.length === 0 || !parsed.defaultLineup) {
            throw new Error('缺少 players 或 defaultLineup 字段');
          }
          setTeam(parsed.team ?? team);
          setPlayers(parsed.players);
          setLineup(parsed.defaultLineup);
          const nextRoles = reconcileRolesWithLineup(parsed.defaultRoles, parsed.defaultLineup, parsed.players);
          setRoles(nextRoles);
          persist({
            team: parsed.team ?? team,
            players: parsed.players,
            lineup: parsed.defaultLineup,
            roles: nextRoles,
          });
          onToast?.(`导入成功：共载入 ${parsed.players.length} 名球员`, 'success');
        } catch (e) {
          onToast?.(`导入失败：${(e as Error).message}`, 'warn');
        }
      };
      reader.readAsText(file, 'utf-8');
    },
    [team, persist, onToast]
  );

  return {
    loading,
    error,
    team,
    manager: officialData?.manager ?? null,
    lineup,
    roles,
    players,
    boostActive,
    hasLocalEdits,
    toggleBoost,
    assignPlayerToSlot,
    changeFormation,
    autoPickLineup,
    updateRole,
    autoAssignRoles,
    updatePlayer,
    addPlayer,
    deletePlayer,
    updateTeamMeta,
    resetLineup,
    resetToOfficial,
    exportSquadJson,
    importSquadJson,
  };
}
