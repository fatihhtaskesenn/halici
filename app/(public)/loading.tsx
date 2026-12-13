export default function PublicLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Sayfa yükleniyor"
      className="mx-auto max-w-7xl animate-pulse px-4 pt-32 pb-20 sm:px-6 lg:px-8"
    >
      <div className="h-3 w-32 bg-white/10" />
      <div className="mt-4 h-10 w-80 max-w-full bg-white/10" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="aspect-[3/4] border border-white/10 bg-white/[0.03]" />
        <div className="aspect-[3/4] border border-white/10 bg-white/[0.03]" />
        <div className="aspect-[3/4] border border-white/10 bg-white/[0.03]" />
        <div className="aspect-[3/4] border border-white/10 bg-white/[0.03]" />
      </div>
    </div>
  );
}
