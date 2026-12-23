import type { RestaurantOption } from '../types/restaurant';

/** 柔和可愛的馬卡龍／奶茶系色票，兼顧深色文字對比度 */
export const WHEEL_PALETTE = [
  '#FFD6A5', // 暖杏桃
  '#FFB5A7', // 蜜桃粉
  '#FDE4A6', // 奶油黃
  '#CDEAC0', // 抹茶嫩綠
  '#B8E0D2', // 薄荷汽水
  '#C7CEEA', // 芋泥紫
  '#FFC8DD', // 草莓牛奶
  '#D6EADF', // 蘇打青綠
  '#F5D0C5', // 奶茶玫瑰
  '#E2E2B6', // 檸檬起司
];

export const QUICK_EMOJIS = [
  '🍜',
  '🍱',
  '🍛',
  '🥟',
  '🍝',
  '🏪',
  '🍚',
  '🍲',
  '🍔',
  '🍕',
  '🍣',
  '🥪',
  '🌮',
  '🥗',
  '🍟',
  '🧋',
];

export const DEFAULT_RESTAURANTS: RestaurantOption[] = [
  { id: 'default-cafeteria', name: '學餐', emoji: '🍱', color: WHEEL_PALETTE[0] },
  { id: 'default-ramen', name: '拉麵', emoji: '🍜', color: WHEEL_PALETTE[1] },
  { id: 'default-bento', name: '便當', emoji: '🍛', color: WHEEL_PALETTE[2] },
  { id: 'default-dumpling', name: '鍋貼', emoji: '🥟', color: WHEEL_PALETTE[3] },
  { id: 'default-pasta', name: '義大利麵', emoji: '🍝', color: WHEEL_PALETTE[4] },
  { id: 'default-cvs', name: '超商', emoji: '🏪', color: WHEEL_PALETTE[5] },
  { id: 'default-lurou', name: '滷肉飯', emoji: '🍚', color: WHEEL_PALETTE[6] },
  { id: 'default-korean', name: '韓式料理', emoji: '🍲', color: WHEEL_PALETTE[7] },
];

export const RESULT_MESSAGES = [
  '今天就決定是它了！趁還沒排隊快衝～',
  '命運之神已經幫你選好了，安心開動吧 ✨',
  '吃飽才有力氣趕報告（或安心睡覺）！',
  '這餐看起來超讚，叫上室友一起去吧～',
  '別猶豫了，再想下去等一下都要打烊囉！',
  '大學生的煩惱交給轉盤解決，快樂吃飯 💛',
];

export function pickRandomMessage(): string {
  const index = Math.floor(Math.random() * RESULT_MESSAGES.length);
  return RESULT_MESSAGES[index];
}

export function getNextColor(currentCount: number, usedColors: string[]): string {
  const lastColor = usedColors[usedColors.length - 1];
  const candidate = WHEEL_PALETTE[currentCount % WHEEL_PALETTE.length];
  if (candidate !== lastColor) return candidate;
  return WHEEL_PALETTE[(currentCount + 1) % WHEEL_PALETTE.length];
}
