import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(here, '..');
export const PROJECT_DIR = path.join(ROOT_DIR, 'project');

export function loadConfig() {
  const configPath = path.join(ROOT_DIR, 'config.json');
  if (!fs.existsSync(configPath)) {
    throw new Error('config.json belum tersedia. Salin config.example.json menjadi config.json lalu atur model dan provider.');
  }

  let config;
  try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (error) {
    throw new Error(`config.json tidak valid: ${error.message}`);
  }

  const providerName = config.model_provider;
  const provider = config.model_providers?.[providerName];
  if (!provider) throw new Error(`Provider "${providerName}" tidak ditemukan di config.json.`);
  if (provider.wire_api !== 'responses') {
    throw new Error(`Provider "${providerName}" harus menggunakan wire_api "responses".`);
  }
  if (!config.model) throw new Error('Nama model belum diatur di config.json.');
  if (!provider.base_url) throw new Error(`base_url provider "${providerName}" belum diatur.`);
  if (!provider.env_key) throw new Error(`env_key provider "${providerName}" belum diatur.`);

  const apiKey = process.env[provider.env_key];
  if (!apiKey) throw new Error(`API key belum tersedia. Atur environment variable ${provider.env_key}.`);

  return { ...config, activeProvider: provider, apiKey };
}