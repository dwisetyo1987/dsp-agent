import { askAI } from './ai.js';
import { applyOperation } from './bridge.js';

function parseOperation(text) {
  const trimmed = text.trim();
  if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) return null;
  let value;
  try { value = JSON.parse(trimmed); } catch { return null; }
  if (value && typeof value === 'object' && ['create', 'replace'].includes(value.a)) return value;
  return null;
}

export function createAgent(config) {
  const questions = [];
  const compactLimit = Number(config.model_auto_compact_token_limit ?? 180000);

  function trimHistory() {
    // Approximation: 1 token is budgeted as 4 characters. Keep recent user questions only.
    const maxChars = Math.max(4000, compactLimit * 4);
    let total = questions.reduce((sum, item) => sum + item.length, 0);
    while (questions.length > 1 && total > maxChars) {
      total -= questions.shift().length;
    }
  }

  return {
    async send(userText) {
      questions.push(userText);
      trimHistory();

      let continuation;
      const operationLogs = [];
      for (let step = 0; step < 10; step += 1) {
        const output = await askAI({ config, questions, continuation });
        const operation = parseOperation(output);

        if (!operation) {
          const sections = [...operationLogs, output].filter(Boolean);
          return { type: operationLogs.length ? 'operation' : 'text', content: sections.join('\n\n') };
        }

        try {
          const result = applyOperation(operation);
          continuation = result;
          operationLogs.push(`[Bridge] Berhasil ${result.action}: ${result.path}\n\n${operation.c}`);
        } catch (error) {
          operationLogs.push(`[Bridge] GAGAL ${operation.a} ${operation.p}: ${error.message}. Anda dapat meminta AI menulis ulang.`);
          return { type: 'error', content: operationLogs.join('\n\n') };
        }
      }
      return { type: 'error', content: [...operationLogs, 'Batas jumlah operasi berurutan tercapai.'].join('\n\n') };
    }
  };
}