// Test spawn WhatsApp MCP server
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const whatsappServerPath = path.resolve(
  __dirname,
  '../whatsapp-gateway/dist/index.js'
);

console.log('Spawning WhatsApp MCP server...');
console.log('Path:', whatsappServerPath);
console.log('');

const child = spawn('node', [whatsappServerPath], {
  stdio: ['pipe', 'pipe', 'pipe']
});

child.stdout.on('data', (data) => {
  console.log('[STDOUT]', data.toString());
});

child.stderr.on('data', (data) => {
  console.log('[STDERR]', data.toString());
});

child.on('error', (error) => {
  console.error('[ERROR]', error);
});

child.on('exit', (code) => {
  console.log('[EXIT]', code);
});

console.log('Waiting for output...');
console.log('Press Ctrl+C to stop');

// Keep running
setTimeout(() => {}, 300000);
