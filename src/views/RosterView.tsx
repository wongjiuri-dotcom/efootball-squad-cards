import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Player } from '../types';
import {
  POSITION_GROUPS,
  RARITY_CONFIG,
  getEffectivePlayer,
  getPositionGroup,
} from '../utils/stats';
import { HoloCard } from '../components/HoloCard';

interface RosterViewProps {
  players: Player[];
  boostActive: boolean;
  boostAmount?: number;
  onSelectPlayer: (playerId: string) => void;
}

type SortKey = 'ovr' | 'speed' | 'finishing' | 'passing' | 'dribbling' | 'defense' | 'stamina';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'ovr', label: '按总评' },
  { key: 'speed', label: '按速度' },
  { key: 'finishing', label: '按射门' },
  { key: 'passing', label: '按地传' },
  { key: 'dribbling', label: '按盘球' },
  { key: 'defense', label: '按防守' },
  { key: 'stamina', label: '按体力' },
];

export function RosterView({ players, boostActive, boostAmount = 2, onSelectPlayer }: RosterViewProps) {
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('ovr');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = players.filter((p) => {
      if (groupFilter !== 'ALL' && getPositionGroup(p.position) !== groupFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.cardName.toLowerCase().includes(q) ||
        p.playingStyle.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q) ||
        p.stSkills.some((s) => s.toLowerCase().includes(q))
      );
    });

    const getVal = (p: Player) => {
      switch (sortBy) {
        case 'speed': return p.stats.speed;
        case 'finishing': return p.stats.finishing;
        case 'passing': return p.stats.lowPass;
        case 'dribbling': return p.stats.dribbling;
        case 'defense': return p.stats.defensiveAwareness;
        case 'stamina': return p.stats.stamina;
        default: return p.ovr;
      }
    };
    return [...list].sort((a, b) => getVal(b) - getVal(a));
  }, [players, query, groupFilter, sortBy]);

  return (
    <div>
      <section className="panel-card filter-bar">
        <div className="filter-row">
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="search-input"
              style={{ paddingLeft: 32, width: '100%' }}
              placeholder="搜名字、英文名、风格或 ST 技能…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="search-input"
            style={{ flex: '0 0 auto', minWidth: 112 }}
            aria-label="排序方式"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-row" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {POSITION_GROUPS.map((g) => (
              <button
                key={g.id}
                className={`pos-chip ${groupFilter === g.id ? 'active' : ''}`}
                onClick={() => setGroupFilter(g.id)}
              >
                {g.label}
              </button>
            ))}
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
            共 {filtered.length} 张球员卡
          </span>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="panel-card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
          没找到匹配的球员卡，试试换个关键词或筛选位置
        </div>
      ) : (
        <div className="roster-grid">
          {filtered.map((raw) => {
            const p = getEffectivePlayer(raw, boostActive, boostAmount);
            const rarity = RARITY_CONFIG[raw.rarity] ?? RARITY_CONFIG['epic-green'];
            return (
              <button
                key={raw.id}
                className="roster-card-tile"
                onClick={() => onSelectPlayer(raw.id)}
              >
                <HoloCard player={raw} interactive boostActive={boostActive} boostAmount={boostAmount} />
                <div>
                  <div className="roster-tile-name">
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {raw.name}
                    </span>
                    <span
                      className="num-display"
                      style={{
                        fontSize: 20,
                        fontStyle: 'italic',
                        color: boostActive ? 'var(--accent-pitch)' : rarity.accent,
                        flexShrink: 0,
                      }}
                    >
                      {p.ovr}
                    </span>
                  </div>
                  <div className="roster-tile-sub">
                    {raw.position} / {raw.playingStyle}
                  </div>
                  {raw.stSkills.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                      {raw.stSkills.slice(0, 2).map((sk) => (
                        <span key={sk} className="skill-badge" style={{ fontSize: 10, padding: '1px 6px' }}>
                          {sk}
                        </span>
                      ))}
                      {raw.stSkills.length > 2 && (
                        <span className="skill-badge" style={{ fontSize: 10, padding: '1px 6px' }}>
                          +{raw.stSkills.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
