import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 使用相對路徑 './'，確保部署到 GitHub Pages 子路徑（如 https://<user>.github.io/<repo>/）
// 或本機靜態預覽時，所有資源都能正確載入。
export default defineConfig({
  base: './',
  plugins: [react()],
});
