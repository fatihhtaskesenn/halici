export default function PublicTemplate({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Her sayfa geçişinde içerik yumuşakça belirir.
  return <div className="page-enter">{children}</div>;
}
