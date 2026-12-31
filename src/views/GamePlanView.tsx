import { useMemo, useState } from 'react';
import { ArrowLeftRight, Eye, Flag, RotateCcw, Users, Wand2 } from 'lucide-react';
import { FormationId, InMatchRoles, LineupMap, Manager, PitchSlotId, Player, RoleKey, TeamMeta } from '../types';
import { FORMATIONS, getFormationById } from '../utils/formations';
import { ROLE_DEFS, formatRoleStatHint, getActiveStarters } from '../utils/roles';
import {
  computeTeamSummary,
  getEffectivePlayer,
} from '../utils/stats';

interface GamePlanViewProps {
  team: TeamMeta;
  manager: Manager | null;
  lineup: LineupMap;
  roles: InMatchRoles | null;
  players: Player[];
  boostActive: boolean;
  onToggleBoost: () => void;
  onOpenManager: () => void;
  onSelectPlayerDetail: (playerId: string) => void;
  onSwapSlot: (slot: PitchSlotId, incomingPlayerId: string) => void;
  onChangeFormation: (formation: FormationId) => void;
  onAutoPick: () => void;
  onUpdateRole: (roleKey: RoleKey, playerId: string) => void;
  onAutoAssignRoles: () => void;
  onResetLineup: () => void;
}

export function GamePlanView({
  team,
  manager,
  lineup,
  roles,
  players,
  boostActive,
  onToggleBoost,
  onOpenManager,
  onSelectPlayerDetail,
  onSwapSlot,
  onChangeFormation,
  onAutoPick,
  onUpdateRole,
  onAutoAssignRoles,
  onResetLineup,
}: GamePlanViewProps) {
  const [selectedSlot, setSelectedSlot] = useState<PitchSlotId | null>(null);
  const [selectedBenchId, setSelectedBenchId] = useState<string | null>(null);

  const playerMap = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);
  const boostAmount = manager?.boostAmount ?? 2;
  const activeFormation = useMemo(() => getFormationById(team.formation), [team.formation]);

  const summary = useMemo(
    () => computeTeamSummary(lineup, players, boostActive, boostAmount, activeFormation.id),
    [lineup, players, boostActive, boostAmount, activeFormation.id]
  );

  const starterIds = useMemo(() => new Set(Object.values(lineup)), [lineup]);
  const starterPlayers = useMemo(
    () =>
      getActiveStarters(lineup, players).map((p) =>
        getEffectivePlayer(p, boostActive, boostAmount)
      ),
    [lineup, players, boostActive, boostAmount]
  );
  const benchPlayers = useMemo(
    () => players.filter((p) => !starterIds.has(p.id)).sort((a, b) => b.ovr - a.ovr),
    [players, starterIds]
  );

  const activeStarter = selectedSlot ? playerMap.get(lineup[selectedSlot]) : null;
  const activeBench = selectedBenchId ? playerMap.get(selectedBenchId) : null;

  const clearSelection = () => {
    setSelectedSlot(null);
    setSelectedBenchId(null);
  };

  const handleSlotClick = (slotId: PitchSlotId) => {
    // If a bench player is waiting to come on -> put them into this slot
    if (selectedBenchId) {
      onSwapSlot(slotId, selectedBenchId);
      clearSelection();
      return;
    }
    // If another starter slot is already selected -> swap the two slots
    if (selectedSlot && selectedSlot !== slotId) {
      const incomingId = lineup[selectedSlot];
      onSwapSlot(slotId, incomingId);
      clearSelection();
      return;
    }
    // Toggle selection on this slot
    setSelectedSlot((prev) => (prev === slotId ? null : slotId));
  };

  const handleBenchClick = (playerId: string) => {
    if (selectedSlot) {
      onSwapSlot(selectedSlot, playerId);
      clearSelection();
      return;
    }
    setSelectedBenchId((prev) => (prev === playerId ? null : playerId));
  };

  return (
    <div>
      {/* Compact Stadium HUD Strip */}
      <section className="panel-card hud-strip">
        <div className="hud-metrics">
          <div className="hud-metric">
            <span className="hud-metric-label">阵型切换</span>
            <select
              className="formation-select"
              value={activeFormation.id}
              aria-label="选择球队阵型"
              onChange={(e) => {
                clearSelection();
                onChangeFormation(e.target.value as FormationId);
              }}
            >
              {FORMATIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.shortName}
                </option>
              ))}
            </select>
          </div>
          <div className="hud-metric">
            <span className="hud-metric-label">首发均评</span>
            <span
              className="hud-metric-val"
              style={{ color: boostActive ? 'var(--accent-pitch)' : 'var(--accent-volt)' }}
            >
              {summary.avgOvr}
            </span>
          </div>
          <div className="hud-metric">
            <span className="hud-metric-label">球队实力</span>
            <span className="hud-metric-val strength">{summary.teamStrength}</span>
          </div>
        </div>

        <div className="hud-controls">
          {manager && (
            <button className="manager-chip" onClick={onOpenManager} aria-label="查看主教练战术档案">
              <img src={manager.avatar} alt={manager.name} />
              <span className="manager-chip-text">
                <span className="manager-chip-title">{manager.name}</span>
                <span className="manager-chip-sub">
                  {manager.preferredStyle} {manager.proficiencies[manager.preferredStyle] ?? 89}
                </span>
              </span>
            </button>
          )}
          <button
            className={`boost-switch ${boostActive ? 'on' : ''}`}
            onClick={onToggleBoost}
            title="开启或关闭主教练全队 +2 加成预览"
          >
            <span className="boost-dot" />
            <span>主帅 +{boostAmount}</span>
          </button>
        </div>
      </section>

      {/* Active Swap/Inspect Banner */}
      {(activeStarter || activeBench) && (
        <div className="swap-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <ArrowLeftRight size={15} color="var(--accent-volt)" style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activeStarter && (
                <>已选首发 <strong>{activeStarter.name}</strong>（{selectedSlot}），点另一张卡换人或：</>
              )}
              {activeBench && (
                <>已选替补 <strong>{activeBench.name}</strong>，点球场任意位置替换上场或：</>
              )}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <button
              className="btn-primary"
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => {
                const targetId = activeStarter?.id ?? activeBench?.id;
                if (targetId) onSelectPlayerDetail(targetId);
              }}
            >
              <Eye size={13} /> 看详情
            </button>
            <button
              className="btn-secondary"
              style={{ padding: '6px 10px', fontSize: 12 }}
              onClick={clearSelection}
            >
              取消
            </button>
          </div>
        </div>
      )}

      <div className="gameplan-layout">
        {/* Floodlit 4-2-2-2 Football Pitch */}
        <div>
          <div className="pitch-stage" aria-label={`${activeFormation.name} 首发阵型球场`}>
            {/* Crisp SVG Pitch Markings */}
            <svg className="pitch-lines" viewBox="0 0 300 425" preserveAspectRatio="none">
              <rect x="10" y="10" width="280" height="405" fill="none" stroke="#fff" strokeWidth="2" />
              <line x1="10" y1="212.5" x2="290" y2="212.5" stroke="#fff" strokeWidth="2" />
              <circle cx="150" cy="212.5" r="38" fill="none" stroke="#fff" strokeWidth="2" />
              <circle cx="150" cy="212.5" r="3" fill="#fff" />
              {/* Top penalty box */}
              <rect x="70" y="10" width="160" height="62" fill="none" stroke="#fff" strokeWidth="2" />
              <rect x="108" y="10" width="84" height="24" fill="none" stroke="#fff" strokeWidth="2" />
              <path d="M 118 72 A 36 36 0 0 0 182 72" fill="none" stroke="#fff" strokeWidth="2" />
              {/* Bottom penalty box */}
              <rect x="70" y="353" width="160" height="62" fill="none" stroke="#fff" strokeWidth="2" />
              <rect x="108" y="391" width="84" height="24" fill="none" stroke="#fff" strokeWidth="2" />
              <path d="M 118 353 A 36 36 0 0 1 182 353" fill="none" stroke="#fff" strokeWidth="2" />
            </svg>

            {activeFormation.slots.map((slot) => {
              const raw = playerMap.get(lineup[slot.id]);
              if (!raw) return null;
              const p = getEffectivePlayer(raw, boostActive, boostAmount);
              const isSelected = selectedSlot === slot.id;
              const isTarget = Boolean((selectedSlot && selectedSlot !== slot.id) || selectedBenchId);

              return (
                <button
                  key={raw.id}
                  className={`pitch-slot ${isSelected ? 'is-selected' : ''} ${isTarget ? 'is-swap-target' : ''}`}
                  style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                  onClick={() => handleSlotClick(slot.id)}
                  onDoubleClick={() => onSelectPlayerDetail(raw.id)}
                  title={`${slot.label} · ${raw.name}（点击选择/换人，再点看详情）`}
                >
                  {(isSelected || isTarget) && (
                    <span className="pitch-role-chip">{slot.label}</span>
                  )}
                  <div className="pitch-slot-card-frame">
                    <img
                      src={raw.image}
                      alt={raw.name}
                      style={{ width: '100%', aspectRatio: '2 / 3', objectFit: 'cover', display: 'block' }}
                      draggable={false}
                    />
                    {raw.needsDataFix && (
                      <span
                        className="warn-pill"
                        style={{ position: 'absolute', bottom: 2, left: 2, fontSize: 8, padding: '1px 4px' }}
                      >
                        待补
                      </span>
                    )}
                    {boostActive && (
                      <span
                        className="boost-pill"
                        style={{ position: 'absolute', top: 2, right: 2, fontSize: 9, padding: '0 4px' }}
                      >
                        +{boostAmount}
                      </span>
                    )}
                  </div>
                  <span className="pitch-slot-label">
                    {roles?.captain === raw.id && (
                      <span className="captain-badge" title="队长">
                        C
                      </span>
                    )}
                    <span className={`pitch-slot-ovr ${boostActive ? 'boosted' : ''}`}>{p.ovr}</span>
                    <span>{raw.name.includes('.') ? raw.name.split('.').pop() : raw.name}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', margin: '8px 0 0' }}>
            提示：点选任意球星后点击「看详情」，或直接点另一位球星 / 替补完成换人（同人双版本自动替换防重）
          </p>
        </div>

        {/* Right column: Bench + In-Match Roles */}
        <div className="gameplan-sidebar">
          <aside className="panel-card bench-panel">
            <div className="bench-header">
              <h3 className="bench-title">
                <Users size={16} color="var(--accent-cyan)" />
                替补与多版本卡（{benchPlayers.length}）
              </h3>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <button
                  className="btn-primary"
                  style={{ padding: '5px 10px', fontSize: 11 }}
                  onClick={() => {
                    clearSelection();
                    onAutoPick();
                  }}
                >
                  <Wand2 size={12} /> 智能配阵
                </button>
                <button
                  className="btn-secondary"
                  style={{ padding: '5px 10px', fontSize: 11 }}
                  onClick={() => {
                    clearSelection();
                    onResetLineup();
                  }}
                >
                  <RotateCcw size={12} /> 恢复默认
                </button>
              </div>
            </div>

            {benchPlayers.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                暂无替补球员，去「制卡与编辑」添加更多老同学吧
              </div>
            ) : (
              <div className="bench-grid">
                {benchPlayers.map((raw) => {
                  const p = getEffectivePlayer(raw, boostActive, boostAmount);
                  const isSelected = selectedBenchId === raw.id;
                  const isSwapReady = Boolean(selectedSlot);
                  return (
                    <button
                      key={raw.id}
                      className={`bench-item ${isSelected ? 'is-selected' : ''} ${isSwapReady ? 'is-swap-ready' : ''}`}
                      onClick={() => handleBenchClick(raw.id)}
                    >
                      <div style={{ position: 'relative', borderRadius: 6, overflow: 'hidden' }}>
                        <img
                          src={raw.image}
                          alt={raw.name}
                          style={{ width: '100%', aspectRatio: '2 / 3', objectFit: 'cover', display: 'block' }}
                          draggable={false}
                        />
                        {raw.needsDataFix && (
                          <span
                            className="warn-pill"
                            style={{ position: 'absolute', bottom: 3, left: 3, fontSize: 8, padding: '1px 4px' }}
                          >
                            待补录
                          </span>
                        )}
                        {raw.edition && (
                          <span
                            className="edition-pill"
                            style={{ position: 'absolute', bottom: 3, right: 3, fontSize: 8 }}
                          >
                            {raw.edition}
                          </span>
                        )}
                      </div>
                      <div className="bench-item-name">{raw.name}</div>
                      <div className="bench-item-meta">
                        <span>{raw.position}</span>
                        <strong
                          className="num-display"
                          style={{ fontSize: 14, color: boostActive ? 'var(--accent-pitch)' : 'var(--accent-volt)' }}
                        >
                          {p.ovr}
                        </strong>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Legend of duplicate-person pairs */}
            <div
              style={{
                marginTop: 14,
                padding: 10,
                borderRadius: 8,
                background: 'rgba(4, 11, 26, 0.65)',
                border: '1px solid var(--line-subtle)',
                fontSize: 11,
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
              }}
            >
              <strong style={{ color: 'var(--accent-volt)' }}>实况同人防重规则：</strong>
              杨（防守版 / 进攻版）与赵军师（104 大时刻 / 109 指挥官）属于同一球员的双版本卡。将其中一张换上首发时，系统会自动把同人另一张替下场。
            </div>
          </aside>

          {/* In-Match Roles Panel */}
          <section className="panel-card roles-panel" aria-label="场上职责设置">
            <div className="bench-header">
              <h3 className="bench-title">
                <Flag size={16} color="var(--accent-volt)" />
                场上职责 · 队长与定位球手
              </h3>
              <button
                className="btn-secondary"
                style={{ padding: '5px 10px', fontSize: 11 }}
                onClick={onAutoAssignRoles}
              >
                <Wand2 size={12} /> 自动推荐
              </button>
            </div>

            <div className="roles-grid">
              {ROLE_DEFS.map((def) => {
                const assignedId = roles?.[def.key] ?? starterPlayers[0]?.id ?? '';
                const assigned = starterPlayers.find((p) => p.id === assignedId);
                return (
                  <div key={def.key} className="role-item">
                    <button
                      type="button"
                      className="role-thumb"
                      onClick={() => assigned && onSelectPlayerDetail(assigned.id)}
                      title={assigned ? `查看 ${assigned.name} 详情` : def.label}
                    >
                      {assigned && (
                        <img
                          src={assigned.image}
                          alt={assigned.name}
                          draggable={false}
                        />
                      )}
                    </button>
                    <div className="role-body">
                      <div className="role-label-row">
                        <span className={`role-tag ${def.key === 'captain' ? 'is-captain' : ''}`}>
                          {def.shortLabel}
                        </span>
                        <span className="role-name">{def.label}</span>
                      </div>
                      <select
                        className="role-select"
                        aria-label={def.label}
                        value={assignedId}
                        onChange={(e) => onUpdateRole(def.key, e.target.value)}
                      >
                        {starterPlayers.map((sp) => (
                          <option key={sp.id} value={sp.id}>
                            {sp.name}（{formatRoleStatHint(def.key, sp)}）
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
