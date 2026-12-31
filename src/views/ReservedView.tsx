import { Clock } from 'lucide-react';

export function ReservedView() {
  return (
    <section
      className="panel-card reserved-panel"
      aria-label="待定预留模块"
    >
      <div className="reserved-icon-wrap" aria-hidden="true">
        <Clock size={30} color="var(--accent-cyan)" />
      </div>
      <h2 className="reserved-title">待定模块 · 预留槽位</h2>
      <p className="reserved-desc">
        这里暂时留空，后续想到新玩法随时接入。
      </p>
      <div className="reserved-meta">
        <span>SLOT 03</span>
        <span>RESERVED</span>
      </div>
    </section>
  );
}
