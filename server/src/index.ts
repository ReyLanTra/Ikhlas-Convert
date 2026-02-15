import cors from 'cors';
import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import fs from 'fs/promises';
import helmet from 'helmet';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { convertToMp3, ensureDownloadPath, fetchMetadata } from './services/ytdlp.service';
import { ConvertRequest, ConvertResponse, ErrorResponse } from './types/api';
import { isValidYoutubeUrl } from './utils/validator';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const MAX_DURATION = Number(process.env.MAX_DURATION || 1800);
const DOWNLOAD_PATH = path.resolve(process.cwd(), process.env.DOWNLOAD_PATH || './downloads');

const downloadMap = new Map<string, string>();

app.use(helmet());
app.use(
  cors({
    origin: FRONTEND_URL
  })
);
app.use(express.json());
app.use(
  '/api',
  rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Terlalu banyak request, coba lagi nanti.' }
  })
);

app.post('/api/convert', async (req: Request<unknown, unknown, ConvertRequest>, res: Response<ConvertResponse>) => {
  try {
    const { url } = req.body;

    if (!url || !isValidYoutubeUrl(url)) {
      res.status(400).json({ success: false, error: 'URL YouTube tidak valid.' });
      return;
    }

    await ensureDownloadPath(DOWNLOAD_PATH);

    const metadata = await fetchMetadata(url);

    if (metadata.duration > MAX_DURATION) {
      res.status(400).json({ success: false, error: 'Durasi video melebihi batas 30 menit.' });
      return;
    }

    const fileId = uuidv4();
    const outputPath = await convertToMp3(url, DOWNLOAD_PATH, fileId);
    downloadMap.set(fileId, outputPath);

    res.json({
      success: true,
      title: metadata.title,
      thumbnail: metadata.thumbnail,
      duration: metadata.duration,
      downloadUrl: `/api/download/${fileId}`
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Konversi gagal.';
    const lower = message.toLowerCase();
    let friendly = 'Konversi gagal.';

    if (lower.includes('ffmpeg')) {
      friendly = 'FFmpeg tidak tersedia di server.';
    } else if (lower.includes('not available') || lower.includes('tidak tersedia')) {
      friendly = 'yt-dlp tidak tersedia di server.';
    } else if (lower.includes('unable to download') || lower.includes('video unavailable')) {
      friendly = 'Video tidak ditemukan atau tidak bisa diakses.';
    }

    res.status(500).json({ success: false, error: friendly });
  }
});

app.get('/api/download/:id', async (req: Request<{ id: string }>, res: Response<ErrorResponse | void>) => {
  const { id } = req.params;
  const filePath = downloadMap.get(id);

  if (!filePath) {
    res.status(404).json({ success: false, error: 'File tidak ditemukan atau sudah kadaluarsa.' });
    return;
  }

  try {
    await fs.access(filePath);

    res.download(filePath, `${id}.mp3`, async (err: Error | undefined) => {
      downloadMap.delete(id);
      setTimeout(async () => {
        try {
          await fs.unlink(filePath);
        } catch {
          // Ignore cleanup errors
        }
      }, 5000);

      if (err && !res.headersSent) {
        res.status(500).json({ success: false, error: 'Gagal mengirim file.' });
      }
    });
  } catch {
    downloadMap.delete(id);
    res.status(404).json({ success: false, error: 'File MP3 tidak ditemukan.' });
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Ikhlas Convert backend berjalan di http://localhost:${PORT}`);
});
