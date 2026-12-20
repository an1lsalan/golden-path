export const dynamic = 'force-dynamic';

async function apiStatus() {
  try {
    const res = await fetch(`${process.env.API_URL ?? 'http://localhost:3001'}/health`, { cache: 'no-store' });
    return res.ok ? 'ok' : `Fehler ${res.status}`;
  } catch {
    return 'nicht erreichbar';
  }
}

export default async function Home() {
  return (
    <main>
      <h1>Golden Path</h1>
      <p>API: {await apiStatus()}</p>
    </main>
  );
}
