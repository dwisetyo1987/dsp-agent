import readline from 'node:readline';
import { loadConfig } from './config.js';
import { createAgent } from './agent.js';

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error(`Konfigurasi: ${error.message}`);
  process.exit(1);
}

const agent = createAgent(config);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: 'dspAgent> ' });

console.log(`dspAgent aktif | provider: ${config.model_provider} | model: ${config.model}`);
console.log('Ketik /exit untuk keluar.');
rl.prompt();

rl.on('line', async (line) => {
  const message = line.trim();
  if (!message) return rl.prompt();
  if (message === '/exit') {
    rl.close();
    return;
  }

  try {
    const result = await agent.send(message);
    console.log(result.content);
  } catch (error) {
    console.error(`Kesalahan: ${error.message}`);
  }
  rl.prompt();
});

rl.on('close', () => {
  console.log('Sesi dspAgent berakhir.');
  process.exit(0);
});