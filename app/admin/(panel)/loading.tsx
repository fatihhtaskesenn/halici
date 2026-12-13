export default function AdminPanelLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-14 w-72 bg-white/[0.05]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-24 border border-white/10 bg-[#1b2028]" />
        <div className="h-24 border border-white/10 bg-[#1b2028]" />
        <div className="h-24 border border-white/10 bg-[#1b2028]" />
        <div className="h-24 border border-white/10 bg-[#1b2028]" />
      </div>
      <div className="h-72 border border-white/10 bg-[#1b2028]" />
    </div>
  );
}
