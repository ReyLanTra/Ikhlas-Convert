import { FormEvent, useMemo, useState } from 'react';

const YOUTUBE_REGEX = /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\/)[\w-]{11}([&?].*)?$/i;

interface UrlFormProps {
  onSubmit: (url: string) => Promise<void>;
  loading: boolean;
}

const UrlForm = ({ onSubmit, loading }: UrlFormProps): JSX.Element => {
  const [url, setUrl] = useState('');
  const [localError, setLocalError] = useState('');

  const disabled = useMemo(() => loading || url.trim().length === 0, [loading, url]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    if (!YOUTUBE_REGEX.test(url.trim())) {
      setLocalError('Masukkan URL YouTube yang valid.');
      return;
    }

    setLocalError('');
    await onSubmit(url.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-orange-100">
      <label htmlFor="youtube-url" className="mb-2 block text-sm font-medium text-slate-700">
        URL YouTube
      </label>
      <input
        id="youtube-url"
        type="url"
        placeholder="https://www.youtube.com/watch?v=..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="w-full rounded-lg border border-orange-200 px-3 py-2 text-sm outline-none transition focus:border-brand"
      />
      {localError && <p className="mt-2 text-xs text-red-600">{localError}</p>}
      <button
        type="submit"
        disabled={disabled}
        className="mt-4 w-full rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:bg-orange-300"
      >
        Convert to MP3
      </button>
    </form>
  );
};

export default UrlForm;
