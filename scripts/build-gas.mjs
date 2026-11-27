import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const gasDir = path.join(rootDir, 'gas');
const outDir = path.join(rootDir, 'dist-gas');

const distHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(distHtmlPath)) {
  console.error('Erro: dist/index.html não encontrado. Execute "vite build" primeiro.');
  process.exit(1);
}

const htmlContent = fs.readFileSync(distHtmlPath, 'utf8');
if (/(?:src|href)=["']\/?assets\//i.test(htmlContent)) {
  console.error(
    'Erro: dist/index.html ainda contém referências externas para /assets/. Verifique vite-plugin-singlefile.'
  );
  process.exit(1);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

fs.copyFileSync(distHtmlPath, path.join(outDir, 'index.html'));

if (!fs.existsSync(gasDir)) {
  console.error('Erro: pasta gas/ não encontrada.');
  process.exit(1);
}

const gasFiles = fs.readdirSync(gasDir).filter((file) => {
  return file === 'appsscript.json' || file.endsWith('.gs');
});

for (const file of gasFiles) {
  fs.copyFileSync(path.join(gasDir, file), path.join(outDir, file));
}

console.log('Build GAS concluído em dist-gas/:');
for (const file of fs.readdirSync(outDir)) {
  const stats = fs.statSync(path.join(outDir, file));
  console.log(`  - ${file} (${(stats.size / 1024).toFixed(1)} KB)`);
}
