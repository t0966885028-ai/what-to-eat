import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { RestaurantPanel } from './components/RestaurantPanel';
import { ResultModal } from './components/ResultModal';
import { Wheel } from './components/Wheel';
import { useRestaurants } from './hooks/useRestaurants';
import type { RestaurantOption } from './types/restaurant';
import { playWinSound } from './utils/sound';
import { calculateTargetRotation } from './utils/wheel';

const NORMAL_SPIN_DURATION_MS = 4200;
const REDUCED_SPIN_DURATION_MS = 650;

export function App() {
  const {
    restaurants,
    history,
    soundEnabled,
    addRestaurant,
    deleteRestaurant,
    resetDefaults,
    recordHistory,
    clearHistory,
    toggleSound,
  } = useRestaurants();

  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<RestaurantOption | null>(null);
  const [spinHint, setSpinHint] = useState<string | null>(null);
  const [spinDurationMs, setSpinDurationMs] = useState(NORMAL_SPIN_DURATION_MS);

  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  const canSpin = restaurants.length >= 2;

  const handleSpin = useCallback(() => {
    if (isSpinning) return;
    if (restaurants.length < 2) {
      setSpinHint('至少要有 2 個餐點選項才能轉動喔！');
      return;
    }

    setSpinHint(null);
    setWinner(null);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReducedMotion
      ? REDUCED_SPIN_DURATION_MS
      : NORMAL_SPIN_DURATION_MS;
    setSpinDurationMs(duration);

    const winnerIndex = Math.floor(Math.random() * restaurants.length);
    const selected = restaurants[winnerIndex];
    const nextRotation = calculateTargetRotation(
      rotation,
      winnerIndex,
      restaurants.length,
      prefersReducedMotion ? 1 : 5,
      prefersReducedMotion ? 2 : 7
    );

    setIsSpinning(true);
    setRotation(nextRotation);

    spinTimerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      setWinner(selected);
      recordHistory(selected);
      playWinSound(soundEnabled);
    }, duration + 80);
  }, [isSpinning, restaurants, rotation, recordHistory, soundEnabled]);

  const handleSpinAgain = useCallback(() => {
    setWinner(null);
    // 讓 modal 先卸載再啟動下一輪動畫
    window.setTimeout(() => {
      handleSpin();
    }, 60);
  }, [handleSpin]);

  return (
    <div className="app-shell">
      <div className="bg-blob bg-blob--peach" aria-hidden="true" />
      <div className="bg-blob bg-blob--mint" aria-hidden="true" />

      <header className="app-header">
        <div className="header-top-row">
          <span className="header-badge">🎓 大學生午餐救星</span>
          <button
            type="button"
            className="sound-toggle-btn"
            onClick={toggleSound}
            aria-label={soundEnabled ? '關閉音效' : '開啟音效'}
            title={soundEnabled ? '關閉音效' : '開啟音效'}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span>{soundEnabled ? '音效開' : '靜音'}</span>
          </button>
        </div>
        <h1 className="app-title">今天吃什麼？</h1>
        <p className="app-subtitle">
          別再站在校門口發呆了，轉一轉把選擇障礙交給命運 ✨
        </p>
      </header>

      <main className="main-grid">
        {/* 左側：轉盤與開始抽選按鈕 */}
        <section className="wheel-card" aria-label="隨機抽獎轉盤區">
          <Wheel
            items={restaurants}
            rotation={rotation}
            isSpinning={isSpinning}
            spinDurationMs={spinDurationMs}
            soundEnabled={soundEnabled}
            onCenterClick={handleSpin}
          />

          <div className="spin-action-area">
            <button
              type="button"
              className={`btn-spin ${isSpinning ? 'btn-spin--spinning' : ''}`}
              onClick={handleSpin}
              disabled={isSpinning || !canSpin}
            >
              <Sparkles size={21} strokeWidth={2.4} />
              <span>{isSpinning ? '命運旋轉中…' : '開始抽選'}</span>
            </button>

            <p className="spin-tip" role="status">
              {spinHint
                ? spinHint
                : !canSpin
                  ? '再新增幾個餐廳，轉盤就能開轉囉！'
                  : isSpinning
                    ? '屏住呼吸，美味即將揭曉…'
                    : '點擊按鈕或轉盤中間的 GO! 立即開轉'}
            </p>
          </div>
        </section>

        {/* 右側：餐廳清單管理 */}
        <RestaurantPanel
          restaurants={restaurants}
          history={history}
          isSpinning={isSpinning}
          onAdd={addRestaurant}
          onDelete={deleteRestaurant}
          onResetDefaults={resetDefaults}
          onClearHistory={clearHistory}
        />
      </main>

      <footer className="app-footer">
        <p>清單資料僅儲存在你的瀏覽器 localStorage，免登入、免後端、打開就能玩 🍱</p>
      </footer>

      <ResultModal
        winner={winner}
        onClose={() => setWinner(null)}
        onSpinAgain={handleSpinAgain}
      />
    </div>
  );
}

export default App;
