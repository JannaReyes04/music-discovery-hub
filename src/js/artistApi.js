
const API_URL = 'https://musicbrainz.org/ws/2';
const REQUEST_INTERVAL = 1200;
const cache = new Map();

let lastRequest = 0;
let requestQueue = Promise.resolve();

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Queue requests to respect MusicBrainz rate limits.
function request(url) {
    if (cache.has(url)) {
        return cache.get(url);
    }

    const task = requestQueue.then(async () => {
        for (let attempt = 0; attempt < 3; attempt++) {
            const elapsed = Date.now() - lastRequest;

            await delay(Math.max(0, REQUEST_INTERVAL - elapsed));

            lastRequest = Date.now();

            try {
                const response = await fetch(url);

                if (response.ok) {
                    return await response.json();
                }

                const retryable = [429, 502, 503, 504]
                    .includes(response.status);

                if (!retryable || attempt === 2) {
                    throw new Error(
                        `MusicBrainz error: ${response.status}`
                    );
                }

            } catch (error) {
                if (attempt === 2 ||
                    error.message.startsWith('MusicBrainz error:')) {
                    throw error;
                }
            }

            // Wait longer before each retry.
            await delay(2000 * (attempt + 1));
        }
    });

    requestQueue = task.catch(() => { });

    cache.set(url, task);

    task.catch(() => {
        cache.delete(url);
    });

    return task;
}

// Search for an artist.
export async function searchArtist(name) {
    const safeName = name.replace(/["\\]/g, ' ');

    const params = new URLSearchParams({
        query: `artist:"${safeName}"`,
        fmt: 'json',
        limit: '5'
    });

    const data = await request(
        `${API_URL}/artist?${params}`
    );

    return data.artists || [];
}

// Retrieve artist albums.
export async function getArtistAlbums(artistId) {
    const params = new URLSearchParams({
        artist: artistId,
        type: 'album',
        fmt: 'json',
        limit: '20'
    });

    const data = await request(
        `${API_URL}/release-group?${params}`
    );

    return (data['release-groups'] || [])
        .sort((a, b) =>
            (b['first-release-date'] || '')
                .localeCompare(a['first-release-date'] || '')
        );
}
