#!/usr/bin/env node
/**
 * Zero-dependency bundler for Math Island 3D.
 * Concatenates modular src/ files back into single-file index.html and
 * web-prototype/index.html for instant offline play and GitHub Pages.
 *
 * Usage:
 *   node tools/build.mjs          # rebuild index.html & web-prototype/index.html
 *   node tools/build.mjs --check  # exit 1 if outputs are out of sync with src/
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');

const JS_ORDER = [
  'save-i18n.js',
  'firebase-sync.js',
  'audio.js',
  'dialogue.js',
  'math.js',
  'engine.js',
  'worlds.js',
  'terrain.js',
  'ui.js',
  'input.js',
  'update.js',
  'render.js',
];

const OUTPUTS = [
  path.join(ROOT, 'index.html'),
  path.join(ROOT, 'web-prototype', 'index.html'),
];

function stripTrailingNewline(text) {
  return text.endsWith('\n') ? text.slice(0, -1) : text;
}

function buildHtml() {
  const template = fs.readFileSync(path.join(SRC, 'template.html'), 'utf8');
  const css = stripTrailingNewline(fs.readFileSync(path.join(SRC, 'styles.css'), 'utf8'));
  const js = JS_ORDER.map((file) =>
    stripTrailingNewline(fs.readFileSync(path.join(SRC, file), 'utf8'))
  ).join('\n');

  if (!template.includes('/* __CSS__ */') || !template.includes('/* __JS__ */')) {
    throw new Error('src/template.html is missing /* __CSS__ */ or /* __JS__ */ placeholders.');
  }

  return template
    .replace('/* __CSS__ */', () => css)
    .replace('/* __JS__ */', () => js);
}

const checkOnly = process.argv.includes('--check');
const built = buildHtml();

if (checkOnly) {
  let stale = false;
  for (const out of OUTPUTS) {
    const existing = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : null;
    if (existing !== built) {
      console.error(`OUT OF SYNC: ${path.relative(ROOT, out)} — run "node tools/build.mjs"`);
      stale = true;
    }
  }
  if (stale) process.exit(1);
  console.log('OK: index.html and web-prototype/index.html match src/.');
} else {
  for (const out of OUTPUTS) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, built, 'utf8');
    console.log(`BUILT: ${path.relative(ROOT, out)} (${Buffer.byteLength(built, 'utf8')} bytes)`);
  }
}
