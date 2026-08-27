import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Chemins relatifs : l'appli fonctionne aussi bien à la racine d'un domaine
  // que dans un sous-dossier, ou ouverte directement depuis le disque.
  base: './',
  build: {
    outDir: 'dist',
    // Les polices .woff2 restent des fichiers séparés (pas d'inlining en base64).
    assetsInlineLimit: 0,
  },
});
