export const dynamic = 'force-dynamic';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

function safeDate(value) {
  if (!value) return new Date();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default async function sitemap() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

  let eventEntries = [];

  try {
    const res = await fetch(`${API_URL}/events`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });

    if (res.ok) {
      const json = await res.json();
      const events = Array.isArray(json) ? json : json.data || [];

      eventEntries = events
        .filter((event) => event && (event.slug || event.event_id))
        .map((event) => ({
          url: `${baseUrl}/events/${encodeURIComponent(event.slug || event.event_id)}`,
          lastModified: safeDate(event.updated_at),
          changeFrequency: 'daily',
          priority: 0.8,
        }));
    }
  } catch (error) {
    eventEntries = [];
  }

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...eventEntries,
  ];
}