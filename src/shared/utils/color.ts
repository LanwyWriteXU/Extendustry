// 调整十六进制颜色亮度
export const adjustColor = (hex: string, amount: number): string => {
  const normalized = String(hex || '').replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return hex;

  const num = parseInt(normalized, 16);
  const channels = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  const shifted = channels.map((value) => Math.min(255, Math.max(0, value + amount)));

  return `#${shifted.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
};
