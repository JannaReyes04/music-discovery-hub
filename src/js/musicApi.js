
const API_URL = 'https://itunes.apple.com/search';

export async function searchMusic(query) {
    const params = new URLSearchParams({
        term: query,
        media: 'music',
        entity: 'song',
        limit: '24',
        country: 'PH'
    });

    const response = await fetch(`${API_URL}?${params}`);

    if (!response.ok) {
        throw new Error('Unable to retrieve music.');
    }

    const data = await response.json();
    return data.results || [];
}
