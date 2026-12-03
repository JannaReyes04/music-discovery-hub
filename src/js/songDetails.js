const dialog = document.querySelector('#song-dialog');
const content = document.querySelector('#song-details');
const closeButton = document.querySelector('#close-song-dialog');

function formatDuration(milliseconds) {
    if (!milliseconds) return 'Unknown';

    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);

    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export function showSongDetails(song) {
    content.replaceChildren();

    const image = document.createElement('img');
    image.src = song.artworkUrl100;
    image.alt = `${song.collectionName || song.trackName} artwork`;
    image.className = 'detail-artwork';

    const title = document.createElement('h2');
    title.textContent = song.trackName;

    content.append(image, title);

    const information = [
        ['Artist', song.artistName],
        ['Album', song.collectionName],
        ['Genre', song.primaryGenreName],
        ['Release date', song.releaseDate?.slice(0, 10)],
        ['Duration', formatDuration(song.trackTimeMillis)]
    ];

    information.forEach(([label, value]) => {
        const paragraph = document.createElement('p');
        const heading = document.createElement('strong');

        heading.textContent = `${label}: `;
        paragraph.append(heading, value || 'Not available');

        content.append(paragraph);
    });

    const previewTitle = document.createElement('h3');
    previewTitle.textContent = 'Audio Preview';

    content.append(previewTitle);

    if (song.previewUrl) {
        const audio = document.createElement('audio');

        audio.controls = true;
        audio.preload = 'none';
        audio.src = song.previewUrl;
        audio.setAttribute('aria-label', `Preview of ${song.trackName}`);

        audio.addEventListener('error', () => {
            const message = document.createElement('p');
            message.textContent = 'Audio preview is currently unavailable.';
            audio.replaceWith(message);
        });

        content.append(audio);
    } else {
        const message = document.createElement('p');
        message.textContent = 'No audio preview available for this song.';
        content.append(message);
    }

    if (song.trackViewUrl) {
        const link = document.createElement('a');

        link.href = song.trackViewUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'apple-music-link';
        link.textContent = 'Listen on Apple Music';

        content.append(link);
    }

    dialog.showModal();
}

closeButton.addEventListener('click', () => {
    dialog.close();
});

dialog.addEventListener('close', () => {
    content.querySelector('audio')?.pause();
    content.replaceChildren();
});

dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
        dialog.close();
    }
});