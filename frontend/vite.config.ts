import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
const headers = { 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "frame-ancestors 'none'" }
export default defineConfig({ plugins: [vue()], server: { headers }, preview: { headers } })
