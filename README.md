# dspAgent

Minimal terminal AI coding agent berbasis Node.js dan OpenAI Responses API.

## Persiapan

1. Gunakan Node.js 20 atau lebih baru.
2. Salin `config.example.json` menjadi `config.json`.
3. Isi `model` dengan ID model API yang tersedia pada provider pilihan.
4. Atur `model_provider` dan `base_url` sesuai provider.
5. Atur API key sebagai environment variable sesuai nilai `env_key`.

Contoh Linux:

```bash
cp config.example.json config.json
export OPENAI_API_KEY="API_KEY_ANDA"
npm start
```

## Catatan versi awal

- Satu sesi aktif; riwayat yang dikirim hanya berisi pertanyaan pengguna.
- Riwayat tidak disimpan setelah aplikasi ditutup.
- File proyek berada di `project/` dan path operasi relatif terhadap direktori tersebut.
- Bridge mendukung `create` dan `replace`.
- `replace` menghapus file lama lalu menulis isi baru, sesuai keputusan desain.
- Gunakan hanya provider yang benar-benar mendukung Responses API.
