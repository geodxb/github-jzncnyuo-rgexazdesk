import { getAssetFromKV } from '@cloudflare/kv-asset-handler';

addEventListener('fetch', event => {
  event.respondWith(handleEvent(event));
});

async function handleEvent(event) {
  try {
    return await getAssetFromKV(event, {
      mapRequestToAsset: request => {
        const url = new URL(request.url);
        // If the path doesn't have a file extension, it's likely an SPA route
        if (!url.pathname.includes('.')) {
          url.pathname = '/index.html'; // Serve index.html for SPA routes
        }
        return new Request(url.toString(), request);
      },
    });
  } catch (e) {
    // If getAssetFromKV throws an error (e.g., asset not found),
    // it means even index.html wasn't found or there was another issue.
    // In a typical SPA setup, index.html should always be found.
    // This catch block is more for unexpected errors or if index.html itself is missing.
    return new Response('Not Found', { status: 404 });
  }
}