import { ShieldCheck, X } from 'lucide-react';
import { Manager } from '../types';
import { getStatTier } from '../utils/stats';

interface ManagerModalProps {
  manager: Manager | null;
  open: boolean;
  boostActive: boolean;
  onToggleBoost: (next?: boolean) => void;
  onClose: () => void;
}

export function ManagerModal({ manager, open, boostActive, onToggleBoost, onClose }: ManagerModalProps) {
  if (!open || !manager) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="主教练档案">
      <div className="modal-sheet" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={20} color="var(--accent-pitch)" />
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>主教练战术档案</h2>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="关闭主教练弹窗">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
          <img
            src={manager.avatar}
            alt={manager.name}
            style={{
              width: 76,
              height: 76,
              borderRadius: 14,
              objectFit: 'cover',
              border: '2px solid var(--accent-cyan)',
              boxShadow: '0 0 22px rgba(0, 216, 255, 0.3)',
            }}
          />
          <div>
            <div style={{ fontSize: 18, fontWeight: 900 }}>{manager.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
              年龄 {manager.age} 岁 / 擅长风格：<strong style={{ color: 'var(--accent-pitch)' }}>{manager.preferredStyle}</strong>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
              西班牙 / 葡萄牙双国徽风格
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          {Object.entries(manager.proficiencies).map(([styleName, val]) => {
            const tier = getStatTier(val);
            const isBest = styleName === manager.preferredStyle;
            return (
              <div
                key={styleName}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '86px 1fr 44px',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: isBest ? 'rgba(0, 230, 118, 0.12)' : 'rgba(6, 15, 36, 0.72)',
                  border: isBest ? '1px solid rgba(0, 230, 118, 0.55)' : '1px solid var(--line-subtle)',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: isBest ? 800 : 600 }}>{styleName}</span>
                <div className="model-bar-track">
                  <div
                    className="model-bar-fill"
                    style={{
                      width: `${val}%`,
                      background: isBest ? 'linear-gradient(90deg, #00e676, #f7e800)' : tier.color,
                    }}
                  />
                </div>
                <strong
                  className="num-display"
                  style={{ fontSize: 19, textAlign: 'right', color: isBest ? 'var(--accent-pitch)' : tier.color }}
                >
                  {val}
                </strong>
              </div>
            );
          })}
        </div>

        <div
          style={{
            padding: 12,
            borderRadius: 10,
            background: 'rgba(0, 230, 118, 0.08)',
            border: '1px solid rgba(0, 230, 118, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 800 }}>
              主帅加成预览（全队 +{manager.boostAmount}）
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
              开启后，阵型总评、雷达图和 26 项能力值统一按长传反击 89 熟练度 +2 预览
            </div>
          </div>
          <button
            className={`boost-switch ${boostActive ? 'on' : ''}`}
            onClick={() => onToggleBoost()}
            style={{ flexShrink: 0 }}
          >
            <span className="boost-dot" />
            {boostActive ? '已开启' : '已关闭'}
          </button>
        </div>
      </div>
    </div>
  );
}
