const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('.music-card');
const videoArea = document.getElementById('video-area');
const frame = document.getElementById('youtube-frame');
const videoTitle = document.getElementById('video-title');

filters.forEach(button => {
  button.addEventListener('click', () => {
    filters.forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const category = button.dataset.filter;
    cards.forEach(card => {
      card.hidden = category !== 'todos' && card.dataset.category !== category;
    });
  });
});

document.querySelectorAll('.decade-card').forEach(link => {
  link.addEventListener('click', () => {
    const decade = link.dataset.decade;
    cards.forEach(card => {
      card.hidden = card.dataset.decade !== decade;
    });
    filters.forEach(item => item.classList.remove('active'));
    document.querySelector('.filter[data-filter="todos"]').classList.add('active');
  });
});

document.querySelectorAll('.youtube-button').forEach(button => {
  button.addEventListener('click', () => {
    const query = button.dataset.query;
    videoTitle.textContent = button.closest('.music-card').querySelector('h3').textContent;
    frame.src = `https://www.youtube-nocookie.com/embed?listType=search&list=${encodeURIComponent(query)}`;
    videoArea.hidden = false;
    videoArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});

document.getElementById('close-video').addEventListener('click', () => {
  frame.src = '';
  videoArea.hidden = true;
});

const mp3Audio = document.getElementById('mp3-audio');
const trackList = document.getElementById('track-list');
const currentTrackTitle = document.getElementById('current-track-title');
const playButton = document.getElementById('toggle-play');
const seekBar = document.getElementById('audio-seek');
const currentTimeDisplay = document.getElementById('current-time');
const durationDisplay = document.getElementById('duration-time');
const volumeControl = document.getElementById('audio-volume');

if (mp3Audio && trackList) {
  const musicFolder = 'musicas/FLASH BACK REMIX 5 - DJ WANDERSOM SOAREZ/';
  const tracks = Array.from({ length: 22 }, (_, index) => {
    const number = String(index + 1).padStart(2, '0');
    return {
      title: `FAIXA - ${number}`,
      src: `${musicFolder}FAIXA - ${number}.mp3`
    };
  });

  let currentTrack = 0;

  const formatTime = seconds => {
    if (!Number.isFinite(seconds)) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);
    return `${minutes}:${String(remaining).padStart(2, '0')}`;
  };

  function renderTracks() {
    trackList.innerHTML = '';
    tracks.forEach((track, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'track-item';
      button.setAttribute('aria-label', `Reproduzir ${track.title}`);
      button.innerHTML = `<span class="track-number">${String(index + 1).padStart(2, '0')}</span><span class="track-name">${track.title}</span><span class="track-play-icon">▶</span>`;
      button.addEventListener('click', () => playTrack(index));
      item.appendChild(button);
      trackList.appendChild(item);
    });
  }

  function updateTrackSelection() {
    trackList.querySelectorAll('.track-item').forEach((button, index) => {
      const active = index === currentTrack;
      button.classList.toggle('playing', active);
      button.querySelector('.track-play-icon').textContent = active && !mp3Audio.paused ? '♫' : '▶';
      if (active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function playTrack(index) {
    if (index < 0 || index >= tracks.length) return;
    currentTrack = index;
    mp3Audio.src = tracks[index].src;
    currentTrackTitle.textContent = tracks[index].title;
    seekBar.value = 0;
    currentTimeDisplay.textContent = '0:00';
    durationDisplay.textContent = '0:00';
    updateTrackSelection();
    mp3Audio.play().then(() => {
      playButton.textContent = 'Ⅱ';
      playButton.setAttribute('aria-label', 'Pausar');
      updateTrackSelection();
    }).catch(() => {
      playButton.textContent = '▶';
      playButton.setAttribute('aria-label', 'Reproduzir');
      currentTrackTitle.textContent = `${tracks[index].title} · Não foi possível reproduzir`;
    });
  }

  function togglePlayback() {
    if (!mp3Audio.src) {
      playTrack(currentTrack);
      return;
    }
    if (mp3Audio.paused) {
      mp3Audio.play().then(() => {
        playButton.textContent = 'Ⅱ';
        playButton.setAttribute('aria-label', 'Pausar');
        updateTrackSelection();
      }).catch(() => {});
    } else {
      mp3Audio.pause();
    }
  }

  document.getElementById('previous-track').addEventListener('click', () => {
    playTrack((currentTrack - 1 + tracks.length) % tracks.length);
  });

  document.getElementById('next-track').addEventListener('click', () => {
    playTrack((currentTrack + 1) % tracks.length);
  });

  playButton.addEventListener('click', togglePlayback);

  mp3Audio.addEventListener('play', () => {
    playButton.textContent = 'Ⅱ';
    playButton.setAttribute('aria-label', 'Pausar');
    updateTrackSelection();
  });

  mp3Audio.addEventListener('pause', () => {
    playButton.textContent = '▶';
    playButton.setAttribute('aria-label', 'Reproduzir');
    updateTrackSelection();
  });

  mp3Audio.addEventListener('loadedmetadata', () => {
    durationDisplay.textContent = formatTime(mp3Audio.duration);
  });

  mp3Audio.addEventListener('timeupdate', () => {
    if (!Number.isFinite(mp3Audio.duration) || mp3Audio.duration <= 0) return;
    seekBar.value = (mp3Audio.currentTime / mp3Audio.duration) * 100;
    currentTimeDisplay.textContent = formatTime(mp3Audio.currentTime);
  });

  seekBar.addEventListener('input', () => {
    if (Number.isFinite(mp3Audio.duration) && mp3Audio.duration > 0) {
      mp3Audio.currentTime = (Number(seekBar.value) / 100) * mp3Audio.duration;
    }
  });

  volumeControl.addEventListener('input', () => {
    mp3Audio.volume = Number(volumeControl.value);
  });
  mp3Audio.volume = 0.8;

  mp3Audio.addEventListener('ended', () => {
    if (currentTrack < tracks.length - 1) playTrack(currentTrack + 1);
    else {
      mp3Audio.currentTime = 0;
      playButton.textContent = '▶';
      playButton.setAttribute('aria-label', 'Reproduzir');
      updateTrackSelection();
    }
  });

  mp3Audio.addEventListener('error', () => {
    currentTrackTitle.textContent = `${tracks[currentTrack].title} · Erro ao carregar arquivo`;
    playButton.textContent = '▶';
  });

  renderTracks();
}

const danceAudio = document.getElementById('dance-mp3-audio');
const danceTrackList = document.getElementById('dance-track-list');

if (danceAudio && danceTrackList) {
  const danceFolder = 'musicas/CD Flash Back Dance 1/';
  const danceTracks = Array.from({ length: 25 }, (_, index) => {
    const number = String(index + 1).padStart(2, '0');
    return {
      title: `FAIXA - ${number}`,
      src: `${danceFolder}Faixa ${number}.mp3`
    };
  });

  const danceTitle = document.getElementById('dance-current-track-title');
  const dancePlayButton = document.getElementById('dance-toggle-play');
  const danceSeek = document.getElementById('dance-audio-seek');
  const danceCurrentTime = document.getElementById('dance-current-time');
  const danceDuration = document.getElementById('dance-duration-time');
  const danceVolume = document.getElementById('dance-audio-volume');
  let danceCurrentTrack = 0;

  const danceFormatTime = seconds => {
    if (!Number.isFinite(seconds)) return '0:00';
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  };

  function updateDanceSelection() {
    danceTrackList.querySelectorAll('.track-item').forEach((button, index) => {
      const active = index === danceCurrentTrack;
      button.classList.toggle('playing', active);
      button.querySelector('.track-play-icon').textContent = active && !danceAudio.paused ? '♫' : '▶';
      if (active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function playDanceTrack(index) {
    if (index < 0 || index >= danceTracks.length) return;
    danceCurrentTrack = index;
    danceAudio.src = danceTracks[index].src;
    danceTitle.textContent = danceTracks[index].title;
    danceSeek.value = 0;
    danceCurrentTime.textContent = '0:00';
    danceDuration.textContent = '0:00';
    updateDanceSelection();
    danceAudio.play().then(() => {
      dancePlayButton.textContent = 'Ⅱ';
      dancePlayButton.setAttribute('aria-label', 'Pausar');
      updateDanceSelection();
    }).catch(() => {
      dancePlayButton.textContent = '▶';
      dancePlayButton.setAttribute('aria-label', 'Reproduzir');
      danceTitle.textContent = `${danceTracks[index].title} · Não foi possível reproduzir`;
    });
  }

  danceTracks.forEach((track, index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'track-item';
    button.setAttribute('aria-label', `Reproduzir ${track.title}`);
    const number = String(index + 1).padStart(2, '0');
    button.innerHTML = `<span class="track-number">${number}</span><span class="track-name">${track.title}</span><span class="track-play-icon">▶</span>`;
    button.addEventListener('click', () => playDanceTrack(index));
    item.appendChild(button);
    danceTrackList.appendChild(item);
  });

  document.getElementById('dance-previous-track').addEventListener('click', () => {
    playDanceTrack((danceCurrentTrack - 1 + danceTracks.length) % danceTracks.length);
  });

  document.getElementById('dance-next-track').addEventListener('click', () => {
    playDanceTrack((danceCurrentTrack + 1) % danceTracks.length);
  });

  dancePlayButton.addEventListener('click', () => {
    if (!danceAudio.src) {
      playDanceTrack(danceCurrentTrack);
    } else if (danceAudio.paused) {
      danceAudio.play().catch(() => {});
    } else {
      danceAudio.pause();
    }
  });

  danceAudio.addEventListener('play', () => {
    dancePlayButton.textContent = 'Ⅱ';
    dancePlayButton.setAttribute('aria-label', 'Pausar');
    updateDanceSelection();
  });

  danceAudio.addEventListener('pause', () => {
    dancePlayButton.textContent = '▶';
    dancePlayButton.setAttribute('aria-label', 'Reproduzir');
    updateDanceSelection();
  });

  danceAudio.addEventListener('loadedmetadata', () => {
    danceDuration.textContent = danceFormatTime(danceAudio.duration);
  });

  danceAudio.addEventListener('timeupdate', () => {
    if (!Number.isFinite(danceAudio.duration) || danceAudio.duration <= 0) return;
    danceSeek.value = (danceAudio.currentTime / danceAudio.duration) * 100;
    danceCurrentTime.textContent = danceFormatTime(danceAudio.currentTime);
  });

  danceSeek.addEventListener('input', () => {
    if (Number.isFinite(danceAudio.duration) && danceAudio.duration > 0) {
      danceAudio.currentTime = (Number(danceSeek.value) / 100) * danceAudio.duration;
    }
  });

  danceVolume.addEventListener('input', () => {
    danceAudio.volume = Number(danceVolume.value);
  });
  danceAudio.volume = 0.8;

  danceAudio.addEventListener('ended', () => {
    if (danceCurrentTrack < danceTracks.length - 1) {
      playDanceTrack(danceCurrentTrack + 1);
    } else {
      danceAudio.currentTime = 0;
      dancePlayButton.textContent = '▶';
      dancePlayButton.setAttribute('aria-label', 'Reproduzir');
      updateDanceSelection();
    }
  });

  danceAudio.addEventListener('error', () => {
    danceTitle.textContent = `${danceTracks[danceCurrentTrack].title} · Erro ao carregar arquivo`;
    dancePlayButton.textContent = '▶';
  });
}

document.getElementById('year').textContent = new Date().getFullYear();
