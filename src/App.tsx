import { useCallback, useState } from 'react';
import { Clock, LayoutGrid, Shield, Sparkles, Wrench } from 'lucide-react';
import { TabId } from './types';
import { useSquadStore } from './hooks/useSquadStore';
import { GamePlanView } from './views/GamePlanView';
import { RosterView } from './views/RosterView';
import { ReservedView } from './views/ReservedView';
import { PackOpeningView } from './views/PackOpeningView';
import { WorkshopView } from './views/WorkshopView';
import { PlayerDetailModal } from './components/PlayerDetailModal';
import { ManagerModal } from './components/ManagerModal';

interface ToastItem {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'warn';
}

const NAV_ITEMS: { id: TabId; label: string; Icon: typeof Shield }[] = [
  { id: 'pitch', label: '阵容', Icon: Shield },
  { id: 'roster', label: '图鉴', Icon: LayoutGrid },
  { id: 'reserved', label: '待定', Icon: Clock },
  { id: 'pack', label: '抽卡', Icon: Sparkles },
  { id: 'workshop', label: '制卡', Icon: Wrench },
];

export default function App() {
  const [tab, setTab] = useState<TabId>('pitch');
  const [detailPlayerId, setDetailPlayerId] = useState<string | null>(null);
  const [managerOpen, setManagerOpen] = useState(false);
  const [editSeedId, setEditSeedId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, tone: 'info' | 'success' | 'warn' = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const store = useSquadStore(pushToast);
  const detailPlayer = detailPlayerId
    ? store.players.find((p) => p.id === detailPlayerId) ?? null
    : null;

  const handleJumpEdit = (playerId: string) => {
    setEditSeedId(playerId);
    setTab('workshop');
  };

  if (store.loading) {
    return (
      <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', color: 'var(--text-secondary)' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="brand-crest" style={{ margin: '0 auto 12px', width: 48, height: 48, fontSize: 22 }}>
            EF
          </div>
          <div style={{ fontWeight: 700 }}>正在载入高中传奇阵容…</div>
        </div>
      </div>
    );
  }

  if (store.error || !store.lineup) {
    return (
      <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
        <div className="panel-card" style={{ padding: 24, maxWidth: 420 }}>
          <h2 style={{ margin: '0 0 8px', color: 'var(--accent-danger)' }}>数据加载失败</h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            {store.error || '未找到 squad.json'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="top-bar">
        <div className="brand-mark">
          <div className="brand-crest" aria-hidden="true">HS</div>
          <div className="brand-text">
            <h1 className="brand-title">{store.team.title}</h1>
            <p className="brand-sub">{store.team.subtitle}</p>
          </div>
        </div>

        <nav className="desktop-nav" aria-label="主导航">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              className={`nav-pill ${tab === id ? 'active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {tab === 'pitch' && (
          <GamePlanView
            team={store.team}
            manager={store.manager}
            lineup={store.lineup}
            roles={store.roles}
            players={store.players}
            boostActive={store.boostActive}
            onToggleBoost={() => store.toggleBoost()}
            onOpenManager={() => setManagerOpen(true)}
            onSelectPlayerDetail={setDetailPlayerId}
            onSwapSlot={store.assignPlayerToSlot}
            onChangeFormation={store.changeFormation}
            onAutoPick={store.autoPickLineup}
            onUpdateRole={store.updateRole}
            onAutoAssignRoles={store.autoAssignRoles}
            onResetLineup={store.resetLineup}
          />
        )}

        {tab === 'roster' && (
          <RosterView
            players={store.players}
            boostActive={store.boostActive}
            boostAmount={store.manager?.boostAmount ?? 2}
            onSelectPlayer={setDetailPlayerId}
          />
        )}

        {tab === 'reserved' && <ReservedView />}

        {tab === 'pack' && (
          <PackOpeningView
            players={store.players}
            boostActive={store.boostActive}
            boostAmount={store.manager?.boostAmount ?? 2}
            onSelectPlayer={setDetailPlayerId}
          />
        )}

        {tab === 'workshop' && (
          <WorkshopView
            team={store.team}
            players={store.players}
            hasLocalEdits={store.hasLocalEdits}
            initialEditPlayerId={editSeedId}
            onUpdateTeam={store.updateTeamMeta}
            onUpdatePlayer={store.updatePlayer}
            onAddPlayer={store.addPlayer}
            onDeletePlayer={store.deletePlayer}
            onExportJson={store.exportSquadJson}
            onImportJson={store.importSquadJson}
            onResetOfficial={store.resetToOfficial}
          />
        )}
      </main>

      {/* Mobile Bottom 5-Tab Navigation */}
      <nav className="bottom-nav" aria-label="底部导航">
        {NAV_ITEMS.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`bottom-nav-btn ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={19} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Modals */}
      <PlayerDetailModal
        player={detailPlayer}
        boostActive={store.boostActive}
        boostAmount={store.manager?.boostAmount ?? 2}
        onClose={() => setDetailPlayerId(null)}
        onEdit={handleJumpEdit}
      />

      <ManagerModal
        manager={store.manager}
        open={managerOpen}
        boostActive={store.boostActive}
        onToggleBoost={store.toggleBoost}
        onClose={() => setManagerOpen(false)}
      />

      {/* Toast Stack */}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
