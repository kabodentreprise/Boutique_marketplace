import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        host: '0.0.0.0',
        port: 3003,
        strictPort: true,
        open: true,
        cors: true,
        hmr: {
            overlay: true
        }
    },
    esbuild: {
        drop: ['console', 'debugger'],
    },
    build: {
        outDir: 'dist',
        sourcemap: false,
    },
    resolve: {
        alias: {
            '@': '/src'
        }
    }
})