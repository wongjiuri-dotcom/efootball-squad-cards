import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Download,
  ImagePlus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { Player, PlayerModel, PlayerStats, Position, RarityTheme, TeamMeta } from '../types';
import {
  MODEL_METRICS,
  RARITY_CONFIG,
  STAT_GROUPS,
  getPresetStatsForPosition,
} from '../utils/stats';

interface WorkshopViewProps {
  team: TeamMeta;
  players: Player[];
  hasLocalEdits: boolean;
  initialEditPlayerId?: string | null;
  onUpdateTeam: (team: TeamMeta) => void;
  onUpdatePlayer: (player: Player) => void;
  onAddPlayer: (player: Player) => void;
  onDeletePlayer: (playerId: string) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetOfficial: () => void;
}

const POSITIONS: Position[] = ['CF', 'SS', 'LWF', 'RWF', 'AMF', 'LMF', 'RMF', 'CMF', 'DMF', 'LB', 'RB', 'CB', 'GK'];

const RARITY_LIST: RarityTheme[] = [
  'epic-green',
  'bigtime-purple',
  'bigtime-gold',
  'showtime-blue',
  'legend-fire',
];

function drawCardToCanvas(
  canvas: HTMLCanvasElement,
  opts: {
    photo: HTMLImageElement | null;
    crest: HTMLImageElement | null;
    zoom: number;
    offsetX: number;
    offsetY: number;
    rarity: RarityTheme;
    ovr: number;
    position: Position;
    cardName: string;
    flag: string;
    stars: number;
    boosters: number;
  }
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 450;
  const H = 675;
  canvas.width = W;
  canvas.height = H;

  const palettes: Record<
    RarityTheme,
    { bg1: string; bg2: string; glow: string; border: string; ovr: string }
  > = {
    'epic-green': { bg1: '#031d13', bg2: '#006e3f', glow: '#00e676', border: '#d9c46c', ovr: '#f7e800' },
    'bigtime-purple': { bg1: '#140429', bg2: '#5a189a', glow: '#e0aaff', border: '#f7b801', ovr: '#ffffff' },
    'bigtime-gold': { bg1: '#181103', bg2: '#6e4e06', glow: '#ffd166', border: '#ffe066', ovr: '#fff6c2' },
    'showtime-blue': { bg1: '#031030', bg2: '#1d4ed8', glow: '#a855f7', border: '#60a5fa', ovr: '#e0f2fe' },
    'legend-fire': { bg1: '#260700', bg2: '#b33000', glow: '#ff9f1c', border: '#ffd60a', ovr: '#ffe57f' },
  };
  const pal = palettes[opts.rarity];

  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, pal.bg1);
  bg.addColorStop(0.55, pal.bg2);
  bg.addColorStop(1, '#040914');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Diagonal energy streaks
  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.strokeStyle = pal.glow;
  for (let i = 0; i < 8; i++) {
    ctx.lineWidth = 2 + (i % 3) * 3;
    ctx.beginPath();
    ctx.moveTo(-40 + i * 75, H + 20);
    ctx.lineTo(120 + i * 75, -20);
    ctx.stroke();
  }
  ctx.restore();

  // Radial aura
  const rad = ctx.createRadialGradient(W * 0.52, H * 0.44, 20, W * 0.52, H * 0.44, 270);
  rad.addColorStop(0, pal.glow + '66');
  rad.addColorStop(1, 'transparent');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  // Photo layer
  if (opts.photo) {
    ctx.save();
    const img = opts.photo;
    const baseScale = Math.max(W / img.width, H / img.height);
    const scale = baseScale * opts.zoom;
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = (W - dw) / 2 + opts.offsetX;
    const dy = (H - dh) / 2 + opts.offsetY;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  } else {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('上传球员照片以预览', W / 2, H / 2);
    ctx.restore();
  }

  // Bottom vignette for name plate legibility
  const vig = ctx.createLinearGradient(0, H * 0.52, 0, H);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.65, 'rgba(4,8,18,0.62)');
  vig.addColorStop(1, 'rgba(4,8,18,0.92)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, H * 0.52, W, H * 0.48);

  // Top-left dark wash for OVR readability
  const tlw = ctx.createRadialGradient(60, 80, 10, 80, 90, 190);
  tlw.addColorStop(0, 'rgba(4,8,18,0.72)');
  tlw.addColorStop(1, 'transparent');
  ctx.fillStyle = tlw;
  ctx.fillRect(0, 0, W, 260);

  // OVR & Position
  ctx.save();
  ctx.font = 'italic 800 94px "Barlow Condensed", Impact, sans-serif';
  ctx.fillStyle = pal.ovr;
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 14;
  ctx.textAlign = 'left';
  ctx.fillText(String(opts.ovr), 26, 98);

  ctx.shadowBlur = 8;
  ctx.font = '800 32px "Barlow Condensed", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(opts.position, 32, 136);

  if (opts.flag.trim()) {
    ctx.font = '32px sans-serif';
    ctx.fillText(opts.flag.trim(), 32, 178);
  }
  ctx.restore();

  // Optional custom crest
  if (opts.crest) {
    ctx.save();
    ctx.drawImage(opts.crest, 30, 194, 58, 58);
    ctx.restore();
  }

  // Name
  ctx.save();
  ctx.font = '800 40px "Barlow Condensed", "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 14;
  ctx.fillText(opts.cardName || 'PLAYER', W / 2, H - 108);
  ctx.restore();

  // Booster Hexagons
  if (opts.boosters > 0) {
    const startX = W / 2 - ((opts.boosters - 1) * 44) / 2;
    for (let i = 0; i < opts.boosters; i++) {
      const cx = startX + i * 44;
      const cy = H - 68;
      ctx.save();
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const ang = (Math.PI / 3) * s;
        const px = cx + Math.cos(ang) * 16;
        const py = cy + Math.sin(ang) * 16;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#072a24';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#00e676';
      ctx.stroke();
      ctx.fillStyle = '#00e676';
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('E', cx, cy + 1);
      ctx.restore();
    }
  }

  // Stars
  if (opts.stars > 0) {
    ctx.save();
    ctx.font = '24px sans-serif';
    ctx.fillStyle = '#ffd60a';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 8;
    ctx.fillText('★'.repeat(opts.stars), W / 2, H - 24);
    ctx.restore();
  }

  // eFootball-like bottom-right emblem mark
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(W - 40, H - 40, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(W - 50, H - 43, 20, 6);
  ctx.restore();

  // Outer Frame Border
  ctx.save();
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, W - 8, H - 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  ctx.restore();
}

export function WorkshopView({
  team,
  players,
  hasLocalEdits,
  initialEditPlayerId,
  onUpdateTeam,
  onUpdatePlayer,
  onAddPlayer,
  onDeletePlayer,
  onExportJson,
  onImportJson,
  onResetOfficial,
}: WorkshopViewProps) {
  const [subTab, setSubTab] = useState<'edit' | 'create'>('edit');
  const importRef = useRef<HTMLInputElement>(null);

  // ---- Team Meta Edit ----
  const [teamDraft, setTeamDraft] = useState<TeamMeta>(team);
  useEffect(() => setTeamDraft(team), [team]);

  // ---- Existing Player Editor ----
  const [editId, setEditId] = useState<string>(
    initialEditPlayerId || players.find((p) => p.needsDataFix)?.id || players[0]?.id || ''
  );
  useEffect(() => {
    if (initialEditPlayerId) {
      setEditId(initialEditPlayerId);
      setSubTab('edit');
    }
  }, [initialEditPlayerId]);

  const targetPlayer = players.find((p) => p.id === editId) ?? players[0];
  const [draft, setDraft] = useState<Player | null>(targetPlayer ? { ...targetPlayer } : null);
  const [skillsText, setSkillsText] = useState<string>(targetPlayer?.stSkills.join(' ') ?? '');

  useEffect(() => {
    if (targetPlayer) {
      setDraft(JSON.parse(JSON.stringify(targetPlayer)));
      setSkillsText(targetPlayer.stSkills.join(' '));
    }
  }, [editId, targetPlayer]);

  const handleSaveEdit = () => {
    if (!draft) return;
    const cleanedSkills = skillsText
      .split(/[\s,，/]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    onUpdatePlayer({
      ...draft,
      stSkills: cleanedSkills,
      needsDataFix: false,
      note: draft.needsDataFix ? undefined : draft.note,
    });
  };

  const handleCopyZhao104 = () => {
    if (!draft) return;
    const zhao104 = players.find((p) => p.id === 'p11-zhao-bt');
    if (!zhao104) return;
    setDraft({
      ...draft,
      weakFootUsage: zhao104.weakFootUsage,
      weakFootAccuracy: zhao104.weakFootAccuracy,
      model: { ...zhao104.model },
      stats: { ...zhao104.stats },
    });
  };

  // ---- New Card Maker ----
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [photoImg, setPhotoImg] = useState<HTMLImageElement | null>(null);
  const [crestImg, setCrestImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1.0);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [rarity, setRarity] = useState<RarityTheme>('epic-green');
  const [ovr, setOvr] = useState(108);
  const [position, setPosition] = useState<Position>('CF');
  const [name, setName] = useState('新队友');
  const [cardName, setCardName] = useState('Legend');
  const [playingStyle, setPlayingStyle] = useState('偷猎者');
  const [flag, setFlag] = useState('🇨🇳');
  const [stars, setStars] = useState(5);
  const [boosters, setBoosters] = useState(2);
  const [newSkills, setNewSkills] = useState('到位传球 旋风盘带');
  const [newStats, setNewStats] = useState<PlayerStats>(() => getPresetStatsForPosition('CF'));

  useEffect(() => {
    if (canvasRef.current && subTab === 'create') {
      drawCardToCanvas(canvasRef.current, {
        photo: photoImg,
        crest: crestImg,
        zoom,
        offsetX,
        offsetY,
        rarity,
        ovr,
        position,
        cardName,
        flag,
        stars,
        boosters,
      });
    }
  }, [subTab, photoImg, crestImg, zoom, offsetX, offsetY, rarity, ovr, position, cardName, flag, stars, boosters]);

  const handleLoadImage = (file: File | undefined, setter: (img: HTMLImageElement) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setter(img);
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadCardPng = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name || 'custom-card'}-${ovr}.png`;
    a.click();
  };

  const handleAddCardToSquad = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.85);
    const id = `custom-${Date.now()}`;
    const newModel: PlayerModel = {
      legCoverage: 176,
      legLengthHeight: 180,
      armCoverage: 148,
      torsoCollision: 48,
      jumpHeight: 270,
    };
    const newPlayer: Player = {
      id,
      personId: id,
      name: name.trim() || '新队友',
      cardName: cardName.trim() || 'Player',
      ovr,
      position,
      playingStyle: playingStyle.trim() || '全能',
      rarity,
      image: dataUrl,
      weakFootUsage: 3,
      weakFootAccuracy: 3,
      model: newModel,
      stats: { ...newStats },
      stSkills: newSkills
        .split(/[\s,，/]+/)
        .map((s) => s.trim())
        .filter(Boolean),
      isCustom: true,
    };
    onAddPlayer(newPlayer);
  };

  return (
    <div>
      {/* Data Sync Toolbar */}
      <section className="panel-card workshop-toolbar">
        <div>
          <div style={{ fontSize: 14, fontWeight: 900 }}>制卡与数据工坊（公开预览）</div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
            {hasLocalEdits
              ? '当前包含你的本地修改预览，导出 squad.json 覆盖仓库后即可同步全站'
              : '修改仅保存在本机浏览器预览；导出 JSON 可用于更新线上官方版本'}
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button className="btn-primary" style={{ padding: '7px 12px', fontSize: 12 }} onClick={onExportJson}>
            <Download size={14} /> 导出 squad.json
          </button>
          <button
            className="btn-secondary"
            style={{ padding: '7px 12px', fontSize: 12 }}
            onClick={() => importRef.current?.click()}
          >
            <Upload size={14} /> 导入 JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportJson(f);
              e.target.value = '';
            }}
          />
          <button
            className="btn-danger"
            style={{ padding: '7px 12px', fontSize: 12 }}
            onClick={() => {
              if (window.confirm('确定还原为官方原始数据吗？本地未导出的修改和新卡会被清空。')) {
                onResetOfficial();
              }
            }}
          >
            <RotateCcw size={14} /> 一键还原官方
          </button>
        </div>
      </section>

      {/* Sub Tabs */}
      <div className="subtab-bar">
        <button className={`subtab-btn ${subTab === 'edit' ? 'active' : ''}`} onClick={() => setSubTab('edit')}>
          <Save size={15} /> 编辑球队与现有球员
        </button>
        <button className={`subtab-btn ${subTab === 'create' ? 'active' : ''}`} onClick={() => setSubTab('create')}>
          <Wand2 size={15} /> 新建队友 · 实况制卡器
        </button>
      </div>

      {subTab === 'edit' && draft && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Team Title Meta */}
          <section className="panel-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--accent-cyan)', marginBottom: 8 }}>
              网站球队标题设置
            </div>
            <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
              <div className="field">
                <label>球队名称 / 主标题</label>
                <input
                  value={teamDraft.title}
                  onChange={(e) => setTeamDraft({ ...teamDraft, title: e.target.value })}
                />
              </div>
              <div className="field">
                <label>副标题</label>
                <input
                  value={teamDraft.subtitle}
                  onChange={(e) => setTeamDraft({ ...teamDraft, subtitle: e.target.value })}
                />
              </div>
            </div>
            <div style={{ marginTop: 10 }}>
              <button className="btn-secondary" style={{ fontSize: 12 }} onClick={() => onUpdateTeam(teamDraft)}>
                保存球队标题
              </button>
            </div>
          </section>

          <div className="workshop-grid">
            {/* Player Selector */}
            <aside className="panel-card" style={{ padding: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>选择要修改的球员</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 540, overflowY: 'auto' }}>
                {players.map((p) => {
                  const active = p.id === editId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setEditId(p.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: 6,
                        borderRadius: 8,
                        border: active
                          ? '1px solid var(--accent-volt)'
                          : p.needsDataFix
                            ? '1px solid rgba(255,190,11,0.55)'
                            : '1px solid var(--line-subtle)',
                        background: active ? 'rgba(247,232,0,0.12)' : 'rgba(6,15,36,0.68)',
                        textAlign: 'left',
                      }}
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: 34, height: 50, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {p.name}
                          </span>
                          {p.needsDataFix && <span className="warn-pill">待补录</span>}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                          {p.ovr} {p.position}
                          {p.edition ? ` · ${p.edition}` : ''}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Full Stat Editor */}
            <section className="panel-card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
                <div style={{ fontSize: 16, fontWeight: 900 }}>
                  编辑：{draft.name}
                  {draft.edition ? `（${draft.edition}）` : ''}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {draft.id === 'p15-zhao-109' && (
                    <button className="btn-secondary" style={{ fontSize: 12 }} onClick={handleCopyZhao104}>
                      <Copy size={13} /> 套用 104 赵军师中场底板
                    </button>
                  )}
                  <button className="btn-danger" style={{ fontSize: 12 }} onClick={() => onDeletePlayer(draft.id)}>
                    <Trash2 size={13} /> 删除
                  </button>
                  <button className="btn-primary" style={{ fontSize: 12 }} onClick={handleSaveEdit}>
                    <Save size={13} /> 保存修改
                  </button>
                </div>
              </div>

              {draft.needsDataFix && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '9px 12px',
                    marginBottom: 12,
                    borderRadius: 8,
                    background: 'rgba(255, 190, 11, 0.14)',
                    border: '1px solid rgba(255, 190, 11, 0.5)',
                    fontSize: 12,
                    color: '#ffe08a',
                  }}
                >
                  <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                  <span>重写下面数值并点击「保存修改」后，待补录标记会自动清除。</span>
                </div>
              )}

              <div className="form-grid" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>球员姓名</label>
                  <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                </div>
                <div className="field">
                  <label>卡面英文名</label>
                  <input value={draft.cardName} onChange={(e) => setDraft({ ...draft, cardName: e.target.value })} />
                </div>
                <div className="field">
                  <label>总评 OVR</label>
                  <input
                    type="number"
                    min={40}
                    max={150}
                    value={draft.ovr}
                    onChange={(e) => setDraft({ ...draft, ovr: Number(e.target.value) || 0 })}
                  />
                </div>
                <div className="field">
                  <label>位置</label>
                  <select
                    value={draft.position}
                    onChange={(e) => setDraft({ ...draft, position: e.target.value as Position })}
                  >
                    {POSITIONS.map((pos) => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>比赛风格</label>
                  <input
                    value={draft.playingStyle}
                    onChange={(e) => setDraft({ ...draft, playingStyle: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>卡面特效配色</label>
                  <select
                    value={draft.rarity}
                    onChange={(e) => setDraft({ ...draft, rarity: e.target.value as RarityTheme })}
                  >
                    {RARITY_LIST.map((r) => (
                      <option key={r} value={r}>{RARITY_CONFIG[r].label}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>非惯用脚使用频率 (1-4)</label>
                  <input
                    type="number"
                    min={1}
                    max={4}
                    value={draft.weakFootUsage}
                    onChange={(e) => setDraft({ ...draft, weakFootUsage: Number(e.target.value) || 1 })}
                  />
                </div>
                <div className="field">
                  <label>非惯用脚精度 (1-4)</label>
                  <input
                    type="number"
                    min={1}
                    max={4}
                    value={draft.weakFootAccuracy}
                    onChange={(e) => setDraft({ ...draft, weakFootAccuracy: Number(e.target.value) || 1 })}
                  />
                </div>
              </div>

              <div className="field" style={{ marginBottom: 12 }}>
                <label>ST 技能（空格或逗号分隔）</label>
                <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
              </div>

              <div className="stats-group-title">模型尺寸（cm）</div>
              <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', marginBottom: 10 }}>
                {MODEL_METRICS.map((m) => (
                  <div key={m.key} className="field">
                    <label>{m.label}</label>
                    <input
                      type="number"
                      value={draft.model[m.key]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          model: { ...draft.model, [m.key]: Number(e.target.value) || 0 },
                        })
                      }
                    />
                  </div>
                ))}
              </div>

              {STAT_GROUPS.map((g) => (
                <div key={g.id}>
                  <div className="stats-group-title">{g.label}</div>
                  <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))' }}>
                    {g.stats.map((st) => (
                      <div key={st.key} className="field">
                        <label>{st.label}</label>
                        <input
                          type="number"
                          min={1}
                          max={150}
                          value={draft.stats[st.key]}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              stats: { ...draft.stats, [st.key]: Number(e.target.value) || 0 },
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          </div>
        </div>
      )}

      {subTab === 'create' && (
        <div className="workshop-grid">
          {/* Live Canvas Preview */}
          <section className="panel-card canvas-preview-box">
            <canvas ref={canvasRef} className="maker-canvas" aria-label="自定义球员卡预览" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
              <button className="btn-primary" style={{ width: '100%' }} onClick={handleAddCardToSquad}>
                <Save size={15} /> 保存并加入球队预览
              </button>
              <button className="btn-secondary" style={{ width: '100%' }} onClick={handleDownloadCardPng}>
                <Download size={15} /> 下载高清 PNG 卡面
              </button>
            </div>
          </section>

          {/* Controls */}
          <section className="panel-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 15, fontWeight: 900, marginBottom: 10 }}>新建队友卡面参数</div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                <ImagePlus size={15} /> 上传球员照片
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleLoadImage(e.target.files?.[0], setPhotoImg)}
                />
              </label>
              <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                <ImagePlus size={15} /> 上传队徽（可选）
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleLoadImage(e.target.files?.[0], setCrestImg)}
                />
              </label>
            </div>

            <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', marginBottom: 12 }}>
              <div className="field">
                <label>照片缩放（{zoom.toFixed(2)}x）</label>
                <input
                  type="range"
                  min={0.5}
                  max={2.4}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                />
              </div>
              <div className="field">
                <label>水平偏移（{offsetX}）</label>
                <input
                  type="range"
                  min={-200}
                  max={200}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                />
              </div>
              <div className="field">
                <label>垂直偏移（{offsetY}）</label>
                <input
                  type="range"
                  min={-200}
                  max={200}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="form-grid" style={{ marginBottom: 12 }}>
              <div className="field">
                <label>卡种框体模板</label>
                <select value={rarity} onChange={(e) => setRarity(e.target.value as RarityTheme)}>
                  {RARITY_LIST.map((r) => (
                    <option key={r} value={r}>{RARITY_CONFIG[r].label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>总评 OVR</label>
                <input type="number" min={50} max={150} value={ovr} onChange={(e) => setOvr(Number(e.target.value) || 0)} />
              </div>
              <div className="field">
                <label>注册位置</label>
                <select
                  value={position}
                  onChange={(e) => {
                    const pos = e.target.value as Position;
                    setPosition(pos);
                    setNewStats(getPresetStatsForPosition(pos));
                  }}
                >
                  {POSITIONS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>中文名（图鉴显示）</label>
                <input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label>卡面英文名</label>
                <input value={cardName} onChange={(e) => setCardName(e.target.value)} />
              </div>
              <div className="field">
                <label>比赛风格</label>
                <input value={playingStyle} onChange={(e) => setPlayingStyle(e.target.value)} />
              </div>
              <div className="field">
                <label>国旗 Emoji</label>
                <input value={flag} onChange={(e) => setFlag(e.target.value)} />
              </div>
              <div className="field">
                <label>星级 / 增能徽章</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <select value={stars} onChange={(e) => setStars(Number(e.target.value))}>
                    {[3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n}星</option>
                    ))}
                  </select>
                  <select value={boosters} onChange={(e) => setBoosters(Number(e.target.value))}>
                    {[0, 1, 2].map((n) => (
                      <option key={n} value={n}>{n}增能</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="field" style={{ marginBottom: 12 }}>
              <label>ST 技能（空格分隔）</label>
              <input value={newSkills} onChange={(e) => setNewSkills(e.target.value)} />
            </div>

            <div className="stats-group-title">
              快捷能力值（切换位置会自动套用模板）
            </div>
            <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))' }}>
              {STAT_GROUPS.flatMap((g) => g.stats).map((st) => (
                <div key={st.key} className="field">
                  <label>{st.label}</label>
                  <input
                    type="number"
                    min={1}
                    max={150}
                    value={newStats[st.key]}
                    onChange={(e) =>
                      setNewStats({ ...newStats, [st.key]: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
