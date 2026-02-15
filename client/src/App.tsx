import { useState } from 'react';
import Loader from './components/Loader';
import ResultCard from './components/ResultCard';
import UrlForm from './components/UrlForm';

interface ConvertSuccess {
  success: true;
  title: string;
  thumbnail: string;
  duration: number;
  downloadUrl: string;
}

interface ConvertError {
  success: false;
  error: string;
}

type ConvertResponse = ConvertSuccess | ConvertError;

const App = (): JSX.Element => {
  const [result, setResult] = useState<ConvertSuccess | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleConvert = async (url: string): Promise<void> => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/convert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url })
      });

      const data = (await response.json()) as ConvertResponse;

      if (!response.ok || !data.success) {
        throw new Error(data.success ? 'Konversi gagal' : data.error);
      }

      setResult(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-orange-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-4">
          <img
            src="https://image.alikhlas.icu/rUga/FAVICON_ORANGE_V2.svg"
            alt="Ikhlas Convert Logo"
            className="h-9 w-9"
          />
          <div>
            <h1 className="text-lg font-bold text-brand">Ikhlas Convert</h1>
            <p className="text-xs text-slate-500">YouTube to MP3 Downloader</p>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-8">
        <UrlForm onSubmit={handleConvert} loading={loading} />
        {loading && <Loader />}
        {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {result && <ResultCard result={result} />}
      </main>
    </div>
  );
};

export default App;
