const Loader = (): JSX.Element => (
  <div className="rounded-xl bg-white p-6 text-center shadow-sm ring-1 ring-orange-100">
    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-brand" />
    <p className="mt-3 text-sm text-slate-600">Sedang memproses video...</p>
  </div>
);

export default Loader;
