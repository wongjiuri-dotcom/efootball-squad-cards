import React, { useRef } from 'react';
import { Player } from '../types';
import { RARITY_CONFIG } from '../utils/stats';

interface HoloCardProps {
  player: Player;
  interactive?: boolean;
  showBadges?: boolean;
  boostActive?: boolean;
  boostAmount?: number;
  className?: string;
  onClick?: () => void;
}

export function HoloCard({
  player,
  interactive = true,
  showBadges = true,
  boostActive = false,
  boostAmount = 2,
  className = '',
  onClick,
}: HoloCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rarity = RARITY_CONFIG[player.rarity] ?? RARITY_CONFIG['epic-green'];

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 18;
    const rotX = (0.5 - py) * 16;
    cardRef.current.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
    cardRef.current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const handleLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  return (
    <div
      className={`holo-card-wrap ${interactive ? 'is-interactive' : ''} ${className}`}
      style={{ '--card-glow': rarity.glow } as React.CSSProperties}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onClick}
    >
      <div ref={cardRef} className="holo-card">
        <img
          src={player.image}
          alt={`${player.name} ${player.ovr} ${player.position}`}
          className="holo-card-img"
          draggable={false}
        />
        <div className="holo-card-foil" />
        <div className="holo-card-glare" />

        {showBadges && (
          <>
            {player.needsDataFix && (
              <div className="holo-badge-bl">
                <span className="warn-pill">待补录</span>
              </div>
            )}
            <div className="holo-badge-tr">
              {boostActive && (
                <span className="boost-pill">+{boostAmount}</span>
              )}
              {player.edition && (
                <span className="edition-pill">{player.edition}</span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
