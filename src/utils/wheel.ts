/**
 * 將極座標（以正上方 12 點鐘為 0°，順時針遞增）轉換為 SVG 笛卡兒座標
 */
export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleInDegrees: number
): { x: number; y: number } {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

/**
 * 產生單一扇形區域的 SVG path 字串（以 12 點鐘為 0° 順時針繪製）
 */
export function describeSectorPath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M',
    cx,
    cy,
    'L',
    end.x,
    end.y,
    'A',
    radius,
    radius,
    0,
    largeArcFlag,
    1,
    start.x,
    start.y,
    'Z',
  ].join(' ');
}

/**
 * 計算旋轉後的目標角度，使指定索引的扇形正對頂部指針（12 點鐘方向）
 * 並加上額外圈數與少量隨機偏移（保留安全邊界避免壓在分隔線上）。
 */
export function calculateTargetRotation(
  currentRotation: number,
  winnerIndex: number,
  totalCount: number,
  minExtraTurns = 5,
  maxExtraTurns = 7
): number {
  const sliceAngle = 360 / totalCount;
  // 扇形中心在未旋轉時的順時針角度
  const sliceCenter = winnerIndex * sliceAngle + sliceAngle / 2;
  // 在扇形內隨機微調偏移（不超過扇形寬度的 ±32%），增加真實轉動感
  const jitter = (Math.random() - 0.5) * sliceAngle * 0.64;
  // 轉盤順時針旋轉 R 度後，原本位於 (360 - R % 360) 的位置會對準頂部指針
  const desiredMod = ((360 - (sliceCenter + jitter)) % 360 + 360) % 360;
  const currentMod = ((currentRotation % 360) + 360) % 360;
  const deltaToDesired = (desiredMod - currentMod + 360) % 360;
  const extraTurns =
    minExtraTurns + Math.floor(Math.random() * (maxExtraTurns - minExtraTurns + 1));

  return currentRotation + extraTurns * 360 + deltaToDesired;
}

/**
 * 依扇形數量動態調整標籤字級，避免選項太多時文字互相重疊
 */
export function getSliceFontSize(count: number): number {
  if (count <= 4) return 18;
  if (count <= 6) return 16;
  if (count <= 8) return 14.5;
  if (count <= 10) return 13;
  if (count <= 14) return 11.5;
  return 10;
}

/**
 * 截斷過長的餐廳名稱，保持轉盤版面俐落
 */
export function truncateLabel(label: string, count: number): string {
  const maxLength = count <= 6 ? 7 : count <= 10 ? 6 : 5;
  if (label.length <= maxLength) return label;
  return `${label.slice(0, maxLength - 1)}…`;
}
