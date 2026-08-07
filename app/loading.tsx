export default function Loading() {
  return (
    <main className="app-container py-16" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando o CiviSense Joinville.</span>
      <div className="skeleton h-12 w-64 rounded-xl" />
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="skeleton h-28 rounded-2xl" />
        ))}
      </div>
      <div className="skeleton mt-8 h-[32rem] rounded-3xl" />
    </main>
  );
}
