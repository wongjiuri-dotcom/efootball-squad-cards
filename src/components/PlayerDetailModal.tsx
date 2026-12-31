import { useEffect } from 'react';
import { AlertTriangle, Edit3, Sparkles, X } from 'lucide-react';
import { Player } from '../types';
import {
  MODEL_METRICS,
  RARITY_CONFIG,
  STAT_GROUPS,
  computeRadarAxes,
  getEffectivePlayer,
  getStatTier,
} from '../utils/stats';
import { HoloCard } from './HoloCard';
import { RadarChart } from './RadarChart';

interface PlayerDetailModalProps {
  player: Player | null;
  boostActive: boolean;
  boostAmount?: number;
  onClose: () => void;
  onEdit: (playerId: string) => void;
}

export function PlayerDetailModal({
  player,
  boostActive,
  boostAmount = 2,
  onClose,
  onEdit,
}: PlayerDetailModalProps) {
  useEffect(() => {
    if (!player) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [player, onClose]);

  if (!player) return null;

  const effective = getEffectivePlayer(player, boostActive, boostAmount);
  const rarity = RARITY_CONFIG[player.rarity] ?? RARITY_CONFIG['epic-green'];
  const radar = computeRadarAxes(effective);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={player.name}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>{player.name}</h2>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 4,
                  background: 'rgba(255,255,255,0.08)',
                  color: rarity.accent,
                  border: `1px solid ${rarity.accent}55`,
                }}
              >
                {rarity.label}
              </span>
              {player.edition && (
                <span className="edition-pill" style={{ fontSize: 11 }}>
                  {player.edition}
                </span>
              )}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
              {player.cardName} / 注册位置 <strong style={{ color: 'var(--accent-volt)' }}>{player.position}</strong> / 风格【{player.playingStyle}】
            </div>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="关闭详情">
            <X size={18} />
          </button>
        </div>

        {player.needsDataFix && (
          <button
            onClick={() => {
              onClose();
              onEdit(player.id);
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '10px 12px',
              marginBottom: 14,
              borderRadius: 8,
              background: 'rgba(255, 190, 11, 0.14)',
              border: '1px solid rgba(255, 190, 11, 0.55)',
              color: '#ffe08a',
              fontSize: 12,
              fontWeight: 700,
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              {player.note || '该球员数值待补录，原文档误复制了门将杨的数据。'}
            </span>
            <span style={{ whiteSpace: 'nowrap', textDecoration: 'underline' }}>立即去重写</span>
          </button>
        )}

        <div className="detail-grid">
          {/* Left column: card, radar, quick actions, weak foot, skills */}
          <div>
            <div className="detail-hero-card">
              <HoloCard player={player} interactive boostActive={boostActive} boostAmount={boostAmount} />
            </div>

            <div className="detail-top-meta">
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>当前总评</div>
                <div
                  className="num-display"
                  style={{
                    fontSize: 32,
                    fontWeight: 800,
                    fontStyle: 'italic',
                    color: boostActive ? 'var(--accent-pitch)' : 'var(--accent-volt)',
                    lineHeight: 1,
                  }}
                >
                  {effective.ovr}
                  {boostActive && (
                    <span style={{ fontSize: 14, marginLeft: 4 }}>(+{boostAmount})</span>
                  )}
                </div>
              </div>
              <button
                className="btn-secondary"
                onClick={() => {
                  onClose();
                  onEdit(player.id);
                }}
              >
                <Edit3 size={15} /> 编辑数值
              </button>
            </div>

            {/* ST Skills */}
            <div style={{ marginTop: 14 }}>
              <div className="stats-group-title" style={{ marginTop: 0 }}>
                <Sparkles size={13} /> 特殊增能技能（ST Skill）
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {player.stSkills.length > 0 ? (
                  player.stSkills.map((sk) => (
                    <span key={sk} className="skill-badge">
                      {sk}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>暂无特殊技能</span>
                )}
              </div>
            </div>

            {/* Weak Foot */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 14 }}>
              <div className="wf-row">
                <span>非惯用脚使用频率</span>
                <div className="wf-pips" aria-label={`使用频率 ${player.weakFootUsage} / 4`}>
                  {[1, 2, 3, 4].map((n) => (
                    <span key={n} className={`wf-pip ${n <= player.weakFootUsage ? 'on' : ''}`} />
                  ))}
                  <strong style={{ marginLeft: 6 }}>{player.weakFootUsage}</strong>
                </div>
              </div>
              <div className="wf-row">
                <span>非惯用脚精度</span>
                <div className="wf-pips" aria-label={`精度 ${player.weakFootAccuracy} / 4`}>
                  {[1, 2, 3, 4].map((n) => (
                    <span key={n} className={`wf-pip ${n <= player.weakFootAccuracy ? 'on' : ''}`} />
                  ))}
                  <strong style={{ marginLeft: 6 }}>{player.weakFootAccuracy}</strong>
                </div>
              </div>
            </div>

            {/* Radar Chart */}
            <div style={{ marginTop: 14, padding: 10, borderRadius: 10, background: 'rgba(4,11,26,0.6)', border: '1px solid var(--line-subtle)' }}>
              <RadarChart primary={radar} size={236} />
            </div>
          </div>

          {/* Right column: physical model + 26 stats */}
          <div>
            <div className="stats-group-title" style={{ marginTop: 0 }}>
              模型尺寸数据（cm）
            </div>
            <div style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(4,11,26,0.6)', border: '1px solid var(--line-subtle)' }}>
              {MODEL_METRICS.map((m) => {
                const val = player.model[m.key];
                const pct = Math.max(8, Math.min(100, ((val - m.min) / (m.max - m.min)) * 100));
                return (
                  <div key={m.key} className="model-bar-row">
                    <span style={{ color: 'var(--text-secondary)' }}>{m.label}</span>
                    <div className="model-bar-track">
                      <div className="model-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <strong className="num-display" style={{ fontSize: 15, textAlign: 'right', color: '#E8F4FF' }}>
                      {val}cm
                    </strong>
                  </div>
                );
              })}
            </div>

            {STAT_GROUPS.map((group) => (
              <div key={group.id}>
                <div className="stats-group-title">
                  {group.label}
                  {boostActive && (
                    <span style={{ fontSize: 10, color: 'var(--accent-pitch)' }}>已含主帅 +{boostAmount}</span>
                  )}
                </div>
                <div className="stats-grid">
                  {group.stats.map((st) => {
                    const val = effective.stats[st.key];
                    const tier = getStatTier(val);
                    return (
                      <div key={st.key} className="stat-cell">
                        <span className="stat-label">{st.label}</span>
                        <span
                          className="stat-value-box"
                          style={{
                            color: tier.color,
                            background: tier.bg,
                            border: `1px solid ${tier.border}`,
                          }}
                        >
                          {val}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
