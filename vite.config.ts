import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/Dragonpass-Client-Portal/',
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // Four entries, all sharing every component so none can drift from the
  // others: the prototype, the build a usability-test participant opens
  // (usertest.html → src/usertest/), and the printable deck of a Dev Docs tab
  // (deck.html?tab=<id> → src/deck/), which renders each frame at its true
  // 1440x900 instead of scaling it to fit a viewport, and theme-check.html,
  // a dev-only harness showing each themed Ant component beside the Tailwind
  // one it will replace.
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        usertest: path.resolve(__dirname, 'usertest.html'),
        deck: path.resolve(__dirname, 'deck.html'),
        themeCheck: path.resolve(__dirname, 'theme-check.html'),
      },
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
