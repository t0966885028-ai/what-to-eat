import React, { useState } from 'react';
import {
  AlertCircle,
  History,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { QUICK_EMOJIS } from '../data/defaults';
import type { AddRestaurantResult } from '../hooks/useRestaurants';
import type { RestaurantOption, SpinHistoryItem } from '../types/restaurant';

interface RestaurantPanelProps {
  restaurants: RestaurantOption[];
  history: SpinHistoryItem[];
  isSpinning: boolean;
  onAdd: (name: string, emoji: string) => AddRestaurantResult;
  onDelete: (id: string) => void;
  onResetDefaults: () => void;
  onClearHistory: () => void;
}

export const RestaurantPanel: React.FC<RestaurantPanelProps> = ({
  restaurants,
  history,
  isSpinning,
  onAdd,
  onDelete,
  onResetDefaults,
  onClearHistory,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🍜');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onAdd(nameInput, selectedEmoji);
    if (!result.ok) {
      setErrorMsg(result.error ?? '新增失敗，請再試一次。');
      return;
    }
    setNameInput('');
    setErrorMsg(null);
    // 新增成功後自動輪換一個可愛表情符號，讓連續新增更有趣
    const nextIdx = (QUICK_EMOJIS.indexOf(selectedEmoji) + 1) % QUICK_EMOJIS.length;
    setSelectedEmoji(QUICK_EMOJIS[nextIdx]);
  };

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    onResetDefaults();
    setConfirmReset(false);
    setErrorMsg(null);
  };

  return (
    <section className="panel-card" aria-labelledby="restaurant-panel-title">
      <div className="panel-header">
        <div>
          <h2 id="restaurant-panel-title" className="panel-title">
            我的口袋名單
          </h2>
          <p className="panel-count">
            目前共 <strong>{restaurants.length}</strong> 個選項 · 自動儲存於瀏覽器
          </p>
        </div>

        <button
          type="button"
          className={`btn-text ${confirmReset ? 'btn-text--danger' : ''}`}
          onClick={handleResetClick}
          onBlur={() => setConfirmReset(false)}
          disabled={isSpinning}
          title="恢復成預設的大學生餐點清單"
        >
          <RotateCcw size={15} />
          <span>{confirmReset ? '再點一次確認' : '恢復預設'}</span>
        </button>
      </div>

      {/* 新增餐廳表單 */}
      <form className="add-form" onSubmit={handleSubmit} noValidate>
        <div className="add-input-row">
          <div className="emoji-preview" aria-hidden="true">
            {selectedEmoji}
          </div>
          <input
            type="text"
            className="text-input"
            placeholder="輸入餐廳名稱（例如：滷味、漢堡）"
            value={nameInput}
            maxLength={16}
            disabled={isSpinning}
            onChange={(event) => {
              setNameInput(event.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            aria-label="新增餐廳名稱"
          />
          <button
            type="submit"
            className="btn btn--accent"
            disabled={isSpinning}
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>新增</span>
          </button>
        </div>

        <div className="emoji-picker" role="group" aria-label="選擇餐點圖示">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className={`emoji-chip ${selectedEmoji === emoji ? 'emoji-chip--active' : ''}`}
              onClick={() => setSelectedEmoji(emoji)}
              aria-label={`選擇圖示 ${emoji}`}
              aria-pressed={selectedEmoji === emoji}
            >
              {emoji}
            </button>
          ))}
        </div>

        {errorMsg && (
          <p className="form-error" role="alert">
            <AlertCircle size={15} />
            <span>{errorMsg}</span>
          </p>
        )}
      </form>

      {/* 餐廳清單 */}
      {restaurants.length === 0 ? (
        <div className="empty-list">
          <p>清單空空的～先新增至少 2 個餐點就能開轉囉！</p>
        </div>
      ) : (
        <ul className="restaurant-list" aria-label="餐廳清單">
          {restaurants.map((item) => (
            <li key={item.id} className="restaurant-item">
              <span
                className="item-dot"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span className="item-emoji" aria-hidden="true">
                {item.emoji}
              </span>
              <span className="item-name">{item.name}</span>
              <button
                type="button"
                className="icon-delete-btn"
                onClick={() => onDelete(item.id)}
                disabled={isSpinning}
                aria-label={`刪除 ${item.name}`}
                title={`刪除 ${item.name}`}
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* 最近抽獎紀錄 */}
      {history.length > 0 && (
        <div className="history-box">
          <div className="history-header">
            <span className="history-title">
              <History size={14} />
              最近抽到
            </span>
            <button
              type="button"
              className="btn-clear-history"
              onClick={onClearHistory}
            >
              清除
            </button>
          </div>
          <div className="history-chips">
            {history.map((entry) => (
              <span key={entry.id} className="history-chip">
                {entry.emoji} {entry.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
