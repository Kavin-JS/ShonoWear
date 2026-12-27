import { defineConfig } from 'vitest/config';
export default defineConfig({ esbuild: { jsx: 'automatic' }, test: { include: ['tests/**/*.test.js'], environment: 'node', env: { VITE_SELL_OWN: '1' }, pool: 'forks' } });
