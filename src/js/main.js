
import {
    getFavorites,
    isFavorite,
    toggleFavorite,
    getCollections,
    createCollection,
    renameCollection,
    deleteCollection,
    addSongToCollection,
    removeSongFromCollection
} from './storage.js';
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
    const favoriteButton = document.createElement('button');

    favoriteButton.type = 'button';
    favoriteButton.className = 'favorite-button';
    favoriteButton.dataset.trackId = song.trackId;

    favoriteButton.textContent = isFavorite(song.trackId)
        ? '♥ Remove Favorite'
        : '♡ Add to Favorites';

    favoriteButton.setAttribute(
        'aria-pressed',
        String(isFavorite(song.trackId))
    );

    favoriteButton.addEventListener('click', () => {
        const saved = toggleFavorite(song);

        document.querySelectorAll('.favorite-button')
            .forEach(button => {
                if (button.dataset.trackId === String(song.trackId)) {
                    button.textContent = saved
                        ? '♥ Remove Favorite'
                        : '♡ Add to Favorites';

                    button.setAttribute('aria-pressed', String(saved));
                }
            });

        renderFavorites();
    });

    card.append(favoriteButton);
    const collectionButton = document.createElement('button');

    collectionButton.type = 'button';
    collectionButton.className = 'collection-button';
    collectionButton.textContent = '+ Add to Collection';

    collectionButton.addEventListener('click', () => {
        selectCollection(song);
    });

    card.append(collectionButton);
    const similarButton = document.createElement('button');

    similarButton.type = 'button';
    similarButton.className = 'similar-button';
    similarButton.textContent = 'Find Similar Music';

    similarButton.addEventListener('click', () => {
        loadSimilarMusic(song);
    });

    card.append(similarButton);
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

// Genre Discovery

const genreQueries = {
    Pop: 'pop music',
    Rock: 'rock music',
    Jazz: 'jazz music',
    Classical: 'classical music',
    'R&B': 'rhythm and blues',
    OPM: 'original pilipino music',
    'Hip-Hop': 'hip hop rap',
    Electronic: 'electronic dance music',
    Country: 'country music'
};

const genreButtons = document.querySelectorAll('[data-genre]');

function clearGenreSelection() {
    genreButtons.forEach(button => {
        button.setAttribute('aria-pressed', 'false');
    });
}

genreButtons.forEach(button => {
    button.setAttribute('aria-pressed', 'false');

    button.addEventListener('click', () => {
        const genre = button.dataset.genre;

        clearGenreSelection();
        button.setAttribute('aria-pressed', 'true');

        loadMusic(genreQueries[genre], `${genre} Music`);
    });
});

searchForm.addEventListener('submit', clearGenreSelection);

document.querySelectorAll('[data-mood]').forEach(button => {
    button.addEventListener('click', clearGenreSelection);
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

function renderFavorites() {
    const container = document.querySelector('#favorites');
    const favorites = getFavorites();

    container.replaceChildren();

    if (favorites.length === 0) {
        const message = document.createElement('p');
        message.textContent = 'Your favorite songs will appear here.';
        container.append(message);
        return;
    }

    favorites.forEach(song => {
        container.append(createMusicCard(song));
    });
}

renderFavorites();

const collectionStatus = document.querySelector('#collection-status');

function selectCollection(song) {
    const collections = getCollections();

    if (collections.length === 0) {
        const name = prompt('Enter a name for your new collection:');

        if (!name || !name.trim()) return;

        createCollection(name);

        const updated = getCollections();
        addSongToCollection(updated[updated.length - 1].id, song);

        renderCollections();
        collectionStatus.textContent = 'Collection created and song added.';
        return;
    }

    const options = collections.map(
        (collection, index) => `${index + 1}. ${collection.name}`
    ).join('\n');

    const choice = prompt(
        `Choose a collection by number:\n\n${options}`
    );

    if (choice === null) return;

    const index = Number(choice) - 1;

    if (!Number.isInteger(index) || !collections[index]) {
        alert('Please select a valid collection.');
        return;
    }

    const added = addSongToCollection(collections[index].id, song);

    renderCollections();

    collectionStatus.textContent = added
        ? 'Song added to collection.'
        : 'This song is already in the collection.';

    alert(collectionStatus.textContent);
}

function renderCollections() {
    const container = document.querySelector('#collections');
    const collections = getCollections();

    container.replaceChildren();

    if (collections.length === 0) {
        const message = document.createElement('p');
        message.textContent = 'Create your first music collection.';
        container.append(message);
        return;
    }

    collections.forEach(collection => {
        const section = document.createElement('section');
        section.className = 'collection-card';

        const title = document.createElement('h3');
        title.textContent = collection.name;

        const count = document.createElement('p');
        count.textContent = `${collection.songs.length} songs`;

        const actions = document.createElement('div');
        actions.className = 'collection-actions';

        const renameButton = document.createElement('button');
        renameButton.type = 'button';
        renameButton.textContent = 'Rename';

        renameButton.addEventListener('click', () => {
            const name = prompt(
                'Enter a new collection name:',
                collection.name
            );

            if (name && name.trim()) {
                renameCollection(collection.id, name);
                renderCollections();
            }
        });

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'Delete';

        deleteButton.addEventListener('click', () => {
            if (confirm(`Delete "${collection.name}"?`)) {
                deleteCollection(collection.id);
                renderCollections();
            }
        });

        actions.append(renameButton, deleteButton);

        const songs = document.createElement('div');
        songs.className = 'music-grid';

        collection.songs.forEach(song => {
            const card = createMusicCard(song);

            const removeButton = document.createElement('button');
            removeButton.type = 'button';
            removeButton.className = 'collection-button';
            removeButton.textContent = 'Remove from Collection';

            removeButton.addEventListener('click', () => {
                removeSongFromCollection(
                    collection.id,
                    song.trackId
                );

                renderCollections();
            });

            card.append(removeButton);
            songs.append(card);
        });

        section.append(title, count, actions, songs);
        container.append(section);
    });
}

document.querySelector('#create-collection')
    .addEventListener('click', () => {
        const name = prompt('Enter your collection name:');

        if (name && name.trim()) {
            createCollection(name);
            renderCollections();
        }
    });

renderCollections();

async function loadSimilarMusic(song) {
    results.replaceChildren();

    resultsTitle.textContent =
        `Music similar to "${song.trackName}"`;

    status.textContent = 'Finding similar music...';

    resultsTitle.scrollIntoView({
        behavior: 'smooth'
    });

    try {
        const query =
            song.primaryGenreName || song.artistName;

        const songs = await searchMusic(query);

        const similarSongs = songs.filter(item =>
            item.trackId !== song.trackId &&
            item.primaryGenreName === song.primaryGenreName
        );

        if (similarSongs.length === 0) {
            status.textContent = 'No similar songs found.';
            return;
        }

        similarSongs.forEach(item => {
            results.append(createMusicCard(item));
        });

        status.textContent =
            `${similarSongs.length} similar songs found.`;

    } catch {
        status.textContent =
            'Unable to load similar music. Please try again.';
    }
}