import { defineConfig } from 'vite';
import checker from 'vite-plugin-checker';
import sourcemaps from 'rollup-plugin-sourcemaps';

export default defineConfig({
    build: {
        outDir: 'Website/dist',
        sourcemap: true,
        minify: false
    },
    plugins: [
        checker({ typescript: true }),
        sourcemaps()
    ]
});
