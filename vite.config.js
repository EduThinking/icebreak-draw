import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import os from 'node:os';

// 같은 와이파이의 휴대폰이 접속할 수 있도록 이 컴퓨터의 내부 IP를 찾아 둡니다.
function lanIp() {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list || []) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return 'localhost';
}

const PORT = 5173;

export default defineConfig({
  server: { port: PORT, host: true },
  preview: { port: 4173, host: true },
  define: {
    __LAN_ORIGIN__: JSON.stringify(`http://${lanIp()}:${PORT}`),
  },
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        draw: resolve(import.meta.dirname, 'draw.html'),
        screen: resolve(import.meta.dirname, 'screen.html'),
        preview: resolve(import.meta.dirname, 'preview.html'),
      },
    },
  },
});
