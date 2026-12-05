import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {enableTailwind} from '@remotion/tailwind-v4';
import path from 'node:path';
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride: enableTailwind, enableCaching: false, publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: 'MotionNL', chromiumOptions: {gl: 'swangle'}});
for (const f of frames) {
  await renderStill({composition, serveUrl, frame: f, output: `out/motion/still-${String(f).padStart(3,'0')}.jpg`, imageFormat: 'jpeg', scale: 0.5, chromiumOptions: {gl: 'swangle'}});
  console.log('ok', f);
}
