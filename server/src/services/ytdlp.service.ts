import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { VideoMetadata } from '../types/api';

const runProcess = (command: string, args: string[]): Promise<string> =>
  new Promise((resolve, reject) => {
    const process = spawn(command, args);
    let stdout = '';
    let stderr = '';

    process.stdout.on('data', (data: Buffer) => {
      stdout += data.toString();
    });

    process.stderr.on('data', (data: Buffer) => {
      stderr += data.toString();
    });

    process.on('error', (err: Error) => {
      reject(new Error(`${command} tidak tersedia: ${err.message}`));
    });

    process.on('close', (code: number | null) => {
      if (code === 0) {
        resolve(stdout);
        return;
      }

      reject(new Error(stderr || `${command} gagal dengan code ${code}`));
    });
  });

export const ensureDownloadPath = async (downloadPath: string): Promise<void> => {
  await fs.mkdir(downloadPath, { recursive: true });
};

export const fetchMetadata = async (url: string): Promise<VideoMetadata> => {
  const output = await runProcess('yt-dlp', ['--dump-single-json', '--no-playlist', url]);
  const parsed = JSON.parse(output) as {
    id?: string;
    title?: string;
    thumbnail?: string;
    duration?: number;
  };

  if (!parsed.id || !parsed.title || !parsed.thumbnail || typeof parsed.duration !== 'number') {
    throw new Error('Metadata video tidak lengkap');
  }

  return {
    id: parsed.id,
    title: parsed.title,
    thumbnail: parsed.thumbnail,
    duration: parsed.duration
  };
};

export const convertToMp3 = async (url: string, downloadPath: string, fileId: string): Promise<string> => {
  const outputTemplate = path.join(downloadPath, `${fileId}.%(ext)s`);

  await runProcess('yt-dlp', [
    '-f',
    'bestaudio',
    '--extract-audio',
    '--audio-format',
    'mp3',
    '--audio-quality',
    '0',
    '--no-playlist',
    '-o',
    outputTemplate,
    url
  ]);

  return path.join(downloadPath, `${fileId}.mp3`);
};
