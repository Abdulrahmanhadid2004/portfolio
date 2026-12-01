import Portfolio from '@/components/site/Portfolio';
import { getLang, getPortfolio } from '@/lib/server-api';

// Allow time for a sleeping free-tier API to wake up on the very first request.
export const maxDuration = 60;

export default async function HomePage() {
  const [data, lang] = await Promise.all([getPortfolio(), getLang()]);
  if (!data) {
    return (
      <main className="archive">
        <h1>Portfolio is offline</h1>
        <p className="muted">Could not reach the Laravel API. Make sure the backend is running.</p>
      </main>
    );
  }
  return <Portfolio data={data} lang={lang} />;
}
