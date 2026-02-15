# Ikhlas Convert

Aplikasi web **YouTube ke MP3 downloader** berbasis TypeScript dengan frontend React + Vite dan backend Node.js + Express. Konversi dilakukan langsung menggunakan `yt-dlp` dan `FFmpeg` dari sistem (tanpa API pihak ketiga).

## Struktur Folder

```text
ikhlas-convert/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx
│       ├── index.css
│       ├── main.tsx
│       └── components/
│           ├── Loader.tsx
│           ├── ResultCard.tsx
│           └── UrlForm.tsx
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── downloads/
│   └── src/
│       ├── index.ts
│       ├── services/
│       │   └── ytdlp.service.ts
│       ├── types/
│       │   └── api.ts
│       └── utils/
│           └── validator.ts
├── package.json
└── README.md
```

## Requirements

- Node.js >= 18
- `yt-dlp` tersedia di PATH
- `ffmpeg` tersedia di PATH

## Install dependency sistem (Linux)

```bash
sudo apt update
sudo apt install -y ffmpeg
pip install yt-dlp
```

## Menjalankan project

1. Install dependency backend:
   ```bash
   cd server && npm install
   ```
2. Install dependency frontend:
   ```bash
   cd ../client && npm install
   ```
3. Jalankan backend:
   ```bash
   cd ../server && cp .env.example .env && npm run dev
   ```
4. Jalankan frontend (terminal baru):
   ```bash
   cd ../client && npm run dev
   ```

Frontend berjalan di `http://localhost:5173` dan backend di `http://localhost:5000`.

## Build production

Backend:
```bash
cd server
npm run build
npm start
```

Frontend:
```bash
cd client
npm run build
npm run preview
```

## Contoh deploy VPS Ubuntu + PM2 + Nginx

1. Build project backend/frontend di server.
2. Jalankan backend dengan PM2:
   ```bash
   cd /var/www/ikhlas-convert/server
   pm2 start dist/index.js --name ikhlas-convert-api
   pm2 save
   ```
3. Sajikan frontend build (`client/dist`) lewat Nginx.
4. Contoh reverse proxy Nginx untuk API:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       root /var/www/ikhlas-convert/client/dist;
       index index.html;

       location / {
           try_files $uri /index.html;
       }

       location /api/ {
           proxy_pass http://127.0.0.1:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Environment backend

Gunakan file `.env` di folder `server`:

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
MAX_DURATION=1800
DOWNLOAD_PATH=./downloads
```
