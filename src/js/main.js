
import { showSongDetails } from './songDetails.js';
import { searchMusic } from './musicApi.js';
import { searchArtist, getArtistAlbums } from './artistApi.js';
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

    const artist = document.createElement('button');
    artist.className = 'artist-link';
    artist.type = 'button';
    artist.textContent = song.artistName;

    artist.addEventListener('click', () => {
        loadArtist(song.artistName);
    });

    const genre = document.createElement('p');
    genre.textContent = song.primaryGenreName || 'Unknown genre';

    card.append(image, title, artist, genre);
    const detailsButton = document.createElement('button');

    detailsButton.type = 'button';
    detailsButton.className = 'details-button';
    detailsButton.textContent = 'View Details';

    detailsButton.addEventListener('click', () => {
        showSongDetails(song);
    });

    card.append(detailsButton);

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


let artistRequest = 0;

async function loadArtist(name) {
    const request = ++artistRequest;
    const section = document.querySelector('#artist-explorer');
    const artistStatus = document.querySelector('#artist-status');
    const details = document.querySelector('#artist-details');
    const albums = document.querySelector('#artist-albums');

    section.hidden = false;
    details.replaceChildren();
    albums.replaceChildren();

    artistStatus.textContent = `Searching for ${name}...`;

    section.scrollIntoView({ behavior: 'smooth' });

    try {
        const artists = await searchArtist(name);

        if (request !== artistRequest) return;

        if (artists.length === 0) {
            artistStatus.textContent = 'Artist not found.';
            return;
        }

        const artist = artists.find(
            item => item.name.toLowerCase() === name.toLowerCase()
        ) || artists[0];

        const information = [
            ['Artist', artist.name],
            ['Type', artist.type || 'Unknown'],
            ['Country', artist.country || 'Unknown'],
            ['Origin', artist.area?.name || 'Unknown'],
            [
                artist.type === 'Person' ? 'Birth date' : 'Founded',
                artist['life-span']?.begin || 'Unknown'
            ],
            ['Description', artist.disambiguation || 'Not available']
        ];

        information.forEach(([label, value]) => {
            const paragraph = document.createElement('p');
            const heading = document.createElement('strong');

            heading.textContent = `${label}: `;
            paragraph.append(heading, value);
            details.append(paragraph);
        });

        artistStatus.textContent = `Artist information for ${artist.name}. Loading albums...`;


        if (request !== artistRequest) return;

        const releases = await getArtistAlbums(artist.id);

        if (request !== artistRequest) return;

        releases.forEach(release => {
            const card = document.createElement('article');
            card.className = 'album-card';

            const title = document.createElement('h4');
            title.textContent = release.title;

            const date = document.createElement('p');
            date.textContent =
                release['first-release-date'] || 'Unknown release date';

            card.append(title, date);
            albums.append(card);
        });

        artistStatus.textContent =
            `${artist.name} — ${releases.length} albums found.`;

    } catch {
        if (request !== artistRequest) return;

        artistStatus.textContent =
            'Unable to load artist information or albums. Please try again.';
    }
}
