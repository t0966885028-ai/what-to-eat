import React, { useEffect, useMemo } from 'react';
import { Check, RefreshCw, X } from 'lucide-react';
import { pickRandomMessage } from '../data/defaults';
import type { RestaurantOption } from '../types/restaurant';

interface ResultModalProps {
  winner: RestaurantOption | null;
  onClose: () => void;
  onSpinAgain: () => void;
}

const CONFETTI_COLORS = [
  '#FF7E67',
  '#FFD166',
  '#06D6A0',
  '#A5B4FC',
  '#F9A8D4',
  '#FDBA74',
];

const CONFETTI_PIECES = Array.from({ length: 18 }, (_, index) => {
  const angle = (index / 18) * 360;
  const distance = 95 + (index % 3) * 32;
  const tx = Math.round(Math.cos((angle * Math.PI) / 180) * distance);
  const ty = Math.round(Math.sin((angle * Math.PI) / 180) * distance - 12);
  const rotate = (index % 2 === 0 ? 1 : -1) * (140 + (index % 4) * 55);
  return {
    id: index,
    color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
    tx,
    ty,
    rotate,
    delay: (index % 5) * 35,
    isCircle: index % 3 === 0,
  };
});

export const ResultModal: React.FC<ResultModalProps> = ({
  winner,
  onClose,
  onSpinAgain,
}) => {
  const message = useMemo(
    () => (winner ? pickRandomMessage() : ''),
    [winner]
  );

  useEffect(() => {
    if (!winner) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [winner, onClose]);

  if (!winner) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="關閉結果視窗"
        >
          <X size={20} />
        </button>

        {/* 純 CSS 慶祝紙花 */}
        <div className="confetti-layer" aria-hidden="true">
          {CONFETTI_PIECES.map((piece) => (
            <span
              key={piece.id}
              className={`confetti-piece ${piece.isCircle ? 'confetti-piece--dot' : ''}`}
              style={
                {
                  backgroundColor: piece.color,
                  '--tx': `${piece.tx}px`,
                  '--ty': `${piece.ty}px`,
                  '--rot': `${piece.rotate}deg`,
                  animationDelay: `${piece.delay}ms`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <p className="modal-badge">今天吃這個</p>

        <div
          className="modal-emoji-ring"
          style={{ backgroundColor: winner.color }}
        >
          <span className="modal-emoji" role="img" aria-label={winner.name}>
            {winner.emoji}
          </span>
        </div>

        <h2 id="result-modal-title" className="modal-winner-name">
          {winner.name}
        </h2>
        <p className="modal-subtitle">{message}</p>

        <div className="modal-actions">
          <button type="button" className="btn btn--primary" onClick={onClose}>
            <Check size={18} strokeWidth={2.5} />
            <span>好，就吃這個！</span>
          </button>
          <button
            type="button"
            className="btn btn--soft"
            onClick={onSpinAgain}
          >
            <RefreshCw size={17} strokeWidth={2.3} />
            <span>再轉一次</span>
          </button>
        </div>
      </div>
    </div>
  );
};
