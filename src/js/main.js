
import { searchMusic } from './musicApi.js';
import moods from '../data/moods.json';

const searchForm = document.querySelector('#search');
const searchInput = document.querySelector('#search-input');
const results = document.querySelector('#music-results');
const status = document.querySelector('#status');
const resultsTitle = document.querySelector('#results-title');

function createMusicCard(song) {
    const card = document.createElement('article');
    card.className = 'music-card';

    const image = document.createElement('img');
    image.src = song.artworkUrl100;
    image.alt = `${song.collectionName || song.trackName} artwork`;
    image.loading = 'lazy';

    const title = document.createElement('h3');
    title.textContent = song.trackName;

    const artist = document.createElement('p');
    artist.textContent = song.artistName;

    const genre = document.createElement('p');
    genre.textContent = song.primaryGenreName || 'Unknown genre';

    card.append(image, title, artist, genre);

    if (song.trackViewUrl) {
        const link = document.createElement('a');
        link.href = song.trackViewUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'View on Apple Music';
        card.append(link);
    }

    return card;
}

async function loadMusic(query, heading) {
    results.replaceChildren();
    resultsTitle.textContent = heading;
    status.textContent = 'Finding music...';

    try {
        const songs = await searchMusic(query);

        if (songs.length === 0) {
            status.textContent = 'No songs found. Try another search.';
            return;
        }

        songs.forEach((song) => {
            results.appendChild(createMusicCard(song));
        });

        status.textContent = `${songs.length} songs found.`;

    } catch (error) {
        status.textContent = 'Unable to load music. Please try again.';
        console.error(error);
    }
}

searchForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const query = searchInput.value.trim();

    if (query) {
        loadMusic(query, `Search results for "${query}"`);
    }
});

document.querySelectorAll('[data-mood]').forEach((button) => {
    button.addEventListener('click', () => {
        const mood = button.dataset.mood;
        loadMusic(moods[mood], `${mood} Music`);
    });
});

// Load an initial selection of music.
loadMusic('popular pop', 'Discover Music');
