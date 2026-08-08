import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const compiledServerPath = path.join(__dirname, 'dist', 'server.cjs');

if (fs.existsSync(compiledServerPath)) {
  console.log('🚀 Démarrage du serveur de production depuis dist/server.cjs...');
  await import('./dist/server.cjs');
} else {
  console.log('⚠️ dist/server.cjs non trouvé. Démarrage via tsx server.ts...');
  const { execSync } = await import('child_process');
  execSync('npx tsx server.ts', { stdio: 'inherit' });
}
