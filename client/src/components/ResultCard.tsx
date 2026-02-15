interface ResultCardProps {
  result: {
    title: string;
    thumbnail: string;
    duration: number;
    downloadUrl: string;
  };
}

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const ResultCard = ({ result }: ResultCardProps): JSX.Element => (
  <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-orange-100">
    <img src={result.thumbnail} alt={result.title} className="h-44 w-full rounded-lg object-cover" />
    <h2 className="mt-3 text-base font-semibold text-slate-800">{result.title}</h2>
    <p className="mt-1 text-sm text-slate-500">Durasi: {formatDuration(result.duration)}</p>
    <a
      href={result.downloadUrl}
      className="mt-4 inline-block rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white"
    >
      Download MP3
    </a>
  </section>
);

export default ResultCard;
