export function loadMidtransSnap() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Midtrans Snap hanya dapat dijalankan di browser.'));
      return;
    }

    if (window.snap) {
      resolve(window.snap);
      return;
    }

    const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
    const snapUrl =
      process.env.NEXT_PUBLIC_MIDTRANS_SNAP_URL ||
      'https://app.sandbox.midtrans.com/snap/snap.js';

    if (!clientKey) {
      reject(new Error('NEXT_PUBLIC_MIDTRANS_CLIENT_KEY belum diatur di .env.local'));
      return;
    }

    const existingScript = document.getElementById('midtrans-snap-script');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.snap));
      existingScript.addEventListener('error', () =>
        reject(new Error('Gagal memuat skrip Midtrans Snap.'))
      );
      return;
    }

    const script = document.createElement('script');
    script.id = 'midtrans-snap-script';
    script.src = snapUrl;
    script.setAttribute('data-client-key', clientKey);
    script.async = true;
    script.onload = () => resolve(window.snap);
    script.onerror = () => reject(new Error('Gagal memuat skrip Midtrans Snap.'));
    document.body.appendChild(script);
  });
}