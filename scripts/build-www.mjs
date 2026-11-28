// Monta a pasta www/ que vai dentro do APK.
// O app continua sendo o mesmo index.html do PWA; aqui só copiamos os arquivos
// e incluímos o capacitor.js (ponte com o Android: notificações e botão voltar).
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(root, 'www');
rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });

for (const f of ['manifest.json', 'icon-192.png', 'icon-512.png']) {
  copyFileSync(join(root, f), join(www, f));
}

const core = join(root, 'node_modules/@capacitor/core/dist/capacitor.js');
if (!existsSync(core)) {
  console.error('Rode "npm install" antes do build.');
  process.exit(1);
}
copyFileSync(core, join(www, 'capacitor.js'));

let html = readFileSync(join(root, 'index.html'), 'utf8');
if (!html.includes('<script>')) throw new Error('index.html sem <script> inline');
html = html.replace('<script>', '<script src="capacitor.js"></script>\n<script>');
writeFileSync(join(www, 'index.html'), html);
console.log('www/ pronto');
