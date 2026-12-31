function extractOutputText(response) {
  const chunks = [];
  for (const item of response.output ?? []) {
    if (item.type !== 'message') continue;
    for (const content of item.content ?? []) {
      if (content.type === 'output_text' && typeof content.text === 'string') {
        chunks.push(content.text);
      }
    }
  }
  return chunks.join('\n').trim();
}

export async function askAI({ config, questions, continuation }) {
  const system = [
    'Anda adalah AI coding agent untuk dspAgent.',
    'Gunakan bahasa yang sama dengan pengguna.',
    'Untuk percakapan, analisis, atau pertanyaan: jawab dengan teks biasa.',
    'Untuk operasi file yang diminta langsung oleh pengguna: keluarkan tepat satu objek JSON tanpa markdown atau teks tambahan.',
    'Format operasi: {"a":"create|replace","p":"path-relatif-dari-project","c":"isi-lengkap-file"}.',
    'Gunakan create untuk file fungsi baru dan replace untuk mengganti seluruh isi file yang sudah ada, termasuk mapping.json.',
    'Path harus relatif terhadap direktori project/. Jangan gunakan path absolut atau segmen .. .',
    'Satu file berisi satu fungsi utama. Jangan membaca atau meminta Bridge membaca isi file lokal.',
    'Jika informasi tidak cukup, tanyakan kepada pengguna dan jangan menebak.',
    'Jika perubahan hanya berupa usulan Anda dan belum diminta pengguna, minta persetujuan terlebih dahulu; jangan keluarkan operasi file.',
    'Jika operasi sebelumnya berhasil dan masih diperlukan operasi lanjutan, keluarkan operasi berikutnya sebagai satu objek JSON. Jika sudah selesai, jawab dengan teks biasa.'
  ].join('\n');

  const input = [
    { role: 'system', content: system },
    ...questions.map((text) => ({ role: 'user', content: text }))
  ];
  if (continuation) {
    input.push({ role: 'user', content: `[STATUS INTERNAL BRIDGE] Operasi ${continuation.action} pada ${continuation.path} berhasil. Lanjutkan hanya jika masih ada operasi yang diperlukan untuk memenuhi permintaan pengguna. Jangan ulangi operasi yang sudah berhasil.` });
  }

  const base = config.activeProvider.base_url.replace(/\/+$/, '');
  const response = await fetch(`${base}/responses`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ model: config.model, input })
  });

  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { data = null; }
  if (!response.ok) {
    const message = data?.error?.message ?? raw ?? `HTTP ${response.status}`;
    throw new Error(`API ${config.model_provider} gagal (${response.status}): ${message}`);
  }
  if (!data) throw new Error('Respons API bukan JSON yang valid.');

  const text = extractOutputText(data);
  if (!text) throw new Error('AI mengembalikan respons kosong atau format output tidak dikenali.');
  return text;
}