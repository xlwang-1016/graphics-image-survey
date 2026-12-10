import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 项目站点需要使用 /仓库名/ 作为资源前缀。
// GitHub Actions 会自动提供 GITHUB_REPOSITORY；本地开发时使用根路径。
const repository = process.env.GITHUB_REPOSITORY;
const base = repository ? `/${repository.split('/')[1]}/` : '/';

export default defineConfig({
  plugins: [react()],
  base,
});
