import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2021',
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'glass-cards.js',
    },
    // Um único arquivo, com o Lit incluído.
    rolldownOptions: {
      output: { codeSplitting: false },
    },
    emptyOutDir: true,
  },
  test: {
    environment: 'happy-dom',
    include: ['test/**/*.test.ts'],
  },
});
