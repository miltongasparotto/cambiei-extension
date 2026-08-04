import * as esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['src/content.jsx'],
  bundle: true,
  outfile: 'dist/content.js',
  format: 'iife',
  target: ['chrome110'],
  jsx: 'automatic',
  loader: { '.jsx': 'jsx' },
  minify: true,
  logLevel: 'info',
});

// Standalone bundle used only by popup.html, for quickly previewing the
// design without needing to open a real webpage (mounts App full-screen,
// not through the floating widget/shadow DOM flow).
await esbuild.build({
  entryPoints: ['src/preview.jsx'],
  bundle: true,
  outfile: 'dist/preview.js',
  format: 'iife',
  target: ['chrome110'],
  jsx: 'automatic',
  loader: { '.jsx': 'jsx' },
  minify: true,
  logLevel: 'info',
});

console.log('build ok');
