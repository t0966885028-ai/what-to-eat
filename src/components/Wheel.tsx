import React, { useEffect, useRef, useState } from 'react';
import { Utensils } from 'lucide-react';
import type { RestaurantOption } from '../types/restaurant';
import {
  describeSectorPath,
  getSliceFontSize,
  truncateLabel,
} from '../utils/wheel';
import { playTickSound } from '../utils/sound';

interface WheelProps {
  items: RestaurantOption[];
  rotation: number;
  isSpinning: boolean;
  spinDurationMs: number;
  soundEnabled: boolean;
  onCenterClick: () => void;
}

const SIZE = 360;
const CENTER = SIZE / 2;
const OUTER_RIM_RADIUS = 172;
const WHEEL_RADIUS = 154;
const DOT_RADIUS = 163;
const DOT_COUNT = 24;

export const Wheel: React.FC<WheelProps> = ({
  items,
  rotation,
  isSpinning,
  spinDurationMs,
  soundEnabled,
  onCenterClick,
}) => {
  const rotorRef = useRef<SVGGElement | null>(null);
  const lastSliceRef = useRef<number>(-1);
  const [pointerTick, setPointerTick] = useState(false);

  // 追蹤旋轉過程經過扇形邊界的時機，觸發指針輕彈動畫與柔和撥動音效
  useEffect(() => {
    if (!isSpinning || items.length < 2) {
      setPointerTick(false);
      lastSliceRef.current = -1;
      return;
    }

    let rafId = 0;
    let tickTimeout = 0;
    const sliceAngle = 360 / items.length;

    const track = () => {
      const el = rotorRef.current;
      if (el) {
        const transform = window.getComputedStyle(el).transform;
        if (transform && transform !== 'none') {
          const matrix = new DOMMatrixReadOnly(transform);
          const angle =
            ((Math.atan2(matrix.b, matrix.a) * (180 / Math.PI)) % 360 + 360) % 360;
          const pointerAngle = ((360 - angle) % 360 + 360) % 360;
          const currentSlice = Math.floor(pointerAngle / sliceAngle);

          if (lastSliceRef.current !== -1 && currentSlice !== lastSliceRef.current) {
            playTickSound(soundEnabled);
            setPointerTick(true);
            window.clearTimeout(tickTimeout);
            tickTimeout = window.setTimeout(() => setPointerTick(false), 75);
          }
          lastSliceRef.current = currentSlice;
        }
      }
      rafId = window.requestAnimationFrame(track);
    };

    rafId = window.requestAnimationFrame(track);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(tickTimeout);
    };
  }, [isSpinning, items.length, soundEnabled]);

  const count = items.length;
  const sliceAngle = count > 0 ? 360 / count : 360;
  const useTangential = count <= 8;
  const fontSize = getSliceFontSize(count);

  const rimDots = Array.from({ length: DOT_COUNT }, (_, idx) => {
    const angle = ((idx * (360 / DOT_COUNT) - 90) * Math.PI) / 180;
    return {
      x: CENTER + DOT_RADIUS * Math.cos(angle),
      y: CENTER + DOT_RADIUS * Math.sin(angle),
      isAccent: idx % 2 === 0,
    };
  });

  return (
    <div className="wheel-stage" aria-label="今天吃什麼隨機轉盤">
      {/* 頂部指針 */}
      <div
        className={`wheel-pointer ${pointerTick ? 'wheel-pointer--tick' : ''} ${
          isSpinning ? 'wheel-pointer--spinning' : ''
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 46 52" width="46" height="52">
          <defs>
            <filter id="pointerShadow" x="-30%" y="-20%" width="160%" height="160%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#5C3D2E" floodOpacity="0.28" />
            </filter>
          </defs>
          <path
            d="M23 49 C23 49 6 26 6 16 C6 7.5 13.6 2 23 2 C32.4 2 40 7.5 40 16 C40 26 23 49 23 49 Z"
            fill="#FF7E67"
            stroke="#FFFDF9"
            strokeWidth="3.5"
            filter="url(#pointerShadow)"
          />
          <circle cx="23" cy="17" r="6" fill="#FFFDF9" />
        </svg>
      </div>

      {/* SVG 轉盤主體 */}
      <div className="wheel-frame">
        <svg
          className="wheel-svg"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={
            count > 0
              ? `目前轉盤上有 ${count} 個選項：${items.map((i) => i.name).join('、')}`
              : '轉盤目前沒有選項'
          }
        >
          {/* 外圈奶油邊框 */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={OUTER_RIM_RADIUS}
            fill="#FFF3E4"
            stroke="#F4C7A1"
            strokeWidth="4"
          />

          {/* 旋轉層 */}
          <g
            ref={rotorRef}
            style={{
              transform: `rotate(${rotation}deg)`,
              transformOrigin: `${CENTER}px ${CENTER}px`,
              transition: isSpinning
                ? `transform ${spinDurationMs}ms cubic-bezier(0.16, 1, 0.3, 1)`
                : 'none',
            }}
          >
            {count === 0 ? (
              <circle cx={CENTER} cy={CENTER} r={WHEEL_RADIUS} fill="#F5ECE2" />
            ) : count === 1 ? (
              <g>
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={WHEEL_RADIUS}
                  fill={items[0].color}
                  stroke="#FFFDF9"
                  strokeWidth="3"
                />
                <text
                  x={CENTER}
                  y={CENTER - 62}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="38"
                >
                  {items[0].emoji}
                </text>
                <text
                  x={CENTER}
                  y={CENTER - 22}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#3E312B"
                  fontSize="22"
                  fontWeight="700"
                >
                  {items[0].name}
                </text>
              </g>
            ) : (
              items.map((item, index) => {
                const startAngle = index * sliceAngle;
                const endAngle = startAngle + sliceAngle;
                const midAngle = startAngle + sliceAngle / 2;
                const pathData = describeSectorPath(
                  CENTER,
                  CENTER,
                  WHEEL_RADIUS,
                  startAngle,
                  endAngle
                );
                const label = truncateLabel(item.name, count);
                const isLeftHalf = midAngle > 180 && midAngle < 360;

                return (
                  <g key={item.id}>
                    <path
                      d={pathData}
                      fill={item.color}
                      stroke="#FFFDF9"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    {useTangential ? (
                      <g transform={`rotate(${midAngle} ${CENTER} ${CENTER})`}>
                        <text
                          x={CENTER}
                          y={CENTER - 110}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={count <= 5 ? 24 : 20}
                          className="wheel-slice-emoji"
                        >
                          {item.emoji}
                        </text>
                        <text
                          x={CENTER}
                          y={CENTER - 80}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#3E312B"
                          fontSize={fontSize}
                          fontWeight="700"
                          className="wheel-slice-label"
                        >
                          {label}
                        </text>
                      </g>
                    ) : (
                      <g transform={`rotate(${midAngle - 90} ${CENTER} ${CENTER})`}>
                        <g
                          transform={
                            isLeftHalf
                              ? `rotate(180 ${CENTER + 94} ${CENTER})`
                              : undefined
                          }
                        >
                          <text
                            x={CENTER + 94}
                            y={CENTER}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#3E312B"
                            fontSize={fontSize}
                            fontWeight="700"
                            className="wheel-slice-label"
                          >
                            {item.emoji} {label}
                          </text>
                        </g>
                      </g>
                    )}
                  </g>
                );
              })
            )}
          </g>

          {/* 外框裝飾圓點 */}
          {rimDots.map((dot, idx) => (
            <circle
              key={idx}
              cx={dot.x}
              cy={dot.y}
              r={dot.isAccent ? 3.8 : 2.6}
              fill={dot.isAccent ? '#FFB5A7' : '#F4C7A1'}
            />
          ))}

          {/* 內圈陰影底座 */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={34}
            fill="#FFFDF9"
            stroke="#F4C7A1"
            strokeWidth="3"
          />
        </svg>

        {/* 中央可點擊按鈕 */}
        <button
          type="button"
          className="wheel-hub-btn"
          onClick={onCenterClick}
          disabled={isSpinning || count < 2}
          aria-label={isSpinning ? '抽獎轉盤旋轉中' : '點擊轉盤開始抽選'}
        >
          <Utensils size={20} strokeWidth={2.4} />
          <span>{isSpinning ? '轉動中' : 'GO!'}</span>
        </button>

        {count === 0 && (
          <div className="wheel-empty-overlay">
            <span>快新增餐點吧 🍽️</span>
          </div>
        )}
      </div>
    </div>
  );
};
