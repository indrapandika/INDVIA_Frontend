import EventDetailClient from './EventDetailClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export const dynamic = 'force-dynamic';

async function getEventBySlug(slug) {
  try {
    const res = await fetch(`${API_URL}/events/${slug}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) return null;
    const json = await res.json();
    return json.data || json;
  } catch (error) {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    return {
      title: 'Acara Tidak Ditemukan',
      description: 'Halaman acara yang Anda cari tidak tersedia di EventHub.',
    };
  }

  const categoryName = event.category?.category_name || 'Acara Kampus';
  const organizerName = event.organizer?.name || 'EventHub';
  const priceText =
    Number(event.effective_price) > 0
      ? `Tiket mulai Rp ${Number(event.effective_price).toLocaleString('id-ID')}`
      : 'Gratis';

  const description = event.description
    ? event.description.slice(0, 155)
    : `Ikuti ${event.title} (${categoryName}) oleh ${organizerName} pada ${event.event_datetime}. ${priceText} — daftar sekarang di EventHub.`;

  const images =
    Array.isArray(event.images_url) && event.images_url.length > 0
      ? event.images_url.map((url) => ({ url, alt: `Poster ${event.title}` }))
      : [];

  return {
    title: event.title,
    description,
    keywords: [event.title, categoryName, organizerName, 'EventHub', 'tiket acara'],
    alternates: {
      canonical: `/events/${event.slug}`,
    },
    openGraph: {
      title: `${event.title} | EventHub`,
      description,
      type: 'article',
      url: `/events/${event.slug}`,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${event.title} | EventHub`,
      description,
      images: event.poster_url ? [event.poster_url] : [],
    },
  };
}

export default async function EventDetailPage({ params }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  const jsonLd = event
    ? {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: event.title,
        description: event.description || undefined,
        startDate: event.event_datetime?.replace(' ', 'T'),
        eventStatus:
          event.status === 'cancelled'
            ? 'https://schema.org/EventCancelled'
            : 'https://schema.org/EventScheduled',
        image:
          Array.isArray(event.images_url) && event.images_url.length > 0
            ? event.images_url
            : undefined,
        organizer: {
          '@type': 'Organization',
          name: event.organizer?.name || 'EventHub',
        },
        offers: {
          '@type': 'Offer',
          price: Number(event.effective_price) || 0,
          priceCurrency: 'IDR',
          availability: 'https://schema.org/InStock',
        },
        maximumAttendeeCapacity: Number(event.quota) || undefined,
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <EventDetailClient eventSlug={slug} initialEvent={event} />
    </>
  );
}