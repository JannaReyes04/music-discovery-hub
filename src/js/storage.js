
const FAVORITES_KEY = 'musicDiscoveryFavorites';

export function getFavorites() {
    try {
        return JSON.parse(
            localStorage.getItem(FAVORITES_KEY) || '[]'
        );
    } catch {
        return [];
    }
}

export function isFavorite(trackId) {
    return getFavorites().some(
        song => song.trackId === trackId
    );
}

export function toggleFavorite(song) {
    let favorites = getFavorites();

    if (isFavorite(song.trackId)) {
        favorites = favorites.filter(
            item => item.trackId !== song.trackId
        );
    } else {
        favorites.push(song);
    }

    localStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(favorites)
    );

    return isFavorite(song.trackId);
}

const COLLECTIONS_KEY = 'musicDiscoveryCollections';

export function getCollections() {
    try {
        return JSON.parse(
            localStorage.getItem(COLLECTIONS_KEY) || '[]'
        );
    } catch {
        return [];
    }
}

function saveCollections(collections) {
    localStorage.setItem(
        COLLECTIONS_KEY,
        JSON.stringify(collections)
    );
}

export function createCollection(name) {
    const collections = getCollections();

    collections.push({
        id: crypto.randomUUID(),
        name: name.trim(),
        songs: []
    });

    saveCollections(collections);
}

export function renameCollection(id, name) {
    const collections = getCollections();
    const collection = collections.find(item => item.id === id);

    if (collection && name.trim()) {
        collection.name = name.trim();
        saveCollections(collections);
    }
}

export function deleteCollection(id) {
    saveCollections(
        getCollections().filter(item => item.id !== id)
    );
}

export function addSongToCollection(id, song) {
    const collections = getCollections();
    const collection = collections.find(item => item.id === id);

    if (!collection) return false;

    if (collection.songs.some(item => item.trackId === song.trackId)) {
        return false;
    }

    collection.songs.push(song);
    saveCollections(collections);

    return true;
}

export function removeSongFromCollection(id, trackId) {
    const collections = getCollections();
    const collection = collections.find(item => item.id === id);

    if (collection) {
        collection.songs = collection.songs.filter(
            song => song.trackId !== trackId
        );

        saveCollections(collections);
    }
}