import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_DIR } from './config.js';

export function applyOperation(operation) {
  if (!operation || typeof operation !== 'object' || Array.isArray(operation)) {
    throw new Error('Instruksi operasi harus berupa satu objek JSON.');
  }

  const { a, p, c } = operation;
  if (!['create', 'replace'].includes(a)) throw new Error(`Operasi tidak dikenal: ${a}`);
  if (typeof p !== 'string' || !p.trim()) throw new Error('Path file tidak valid.');
  if (typeof c !== 'string') throw new Error('Isi file (c) harus berupa teks.');

  const normalized = path.normalize(p);
  if (path.isAbsolute(normalized) || normalized === '..' || normalized.startsWith(`..${path.sep}`)) {
    throw new Error('Path harus relatif dan tidak boleh keluar dari direktori project/.');
  }

  const target = path.resolve(PROJECT_DIR, normalized);
  if (target !== PROJECT_DIR && !target.startsWith(PROJECT_DIR + path.sep)) {
    throw new Error('Path berada di luar direktori project/.');
  }

  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (a === 'create' && fs.existsSync(target)) {
    throw new Error(`File sudah ada, operasi create dibatalkan: ${p}`);
  }

  if (a === 'replace' && fs.existsSync(target)) fs.unlinkSync(target);
  fs.writeFileSync(target, c, 'utf8');
  return { action: a, path: p };
}