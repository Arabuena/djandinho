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

const pad = number => String(number).padStart(2, '0');

const formatTime = seconds => {
  if (!Number.isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);
  return `${minutes}:${String(remaining).padStart(2, '0')}`;
};

// Links de cada playlist centralizados aqui: pasta, quantidade de faixas e padrão dos arquivos.
const playlists = [
  {
    folder: 'musicas/FLASH BACK REMIX 5 - DJ WANDERSOM SOAREZ/',
    total: 22,
    file: number => `FAIXA - ${number}.mp3`,
    ids: {
      audio: 'mp3-audio',
      list: 'track-list',
      title: 'current-track-title',
      play: 'toggle-play',
      prev: 'previous-track',
      next: 'next-track',
      seek: 'audio-seek',
      currentTime: 'current-time',
      duration: 'duration-time',
      volume: 'audio-volume'
    }
  },
  {
    folder: 'musicas/CD Flash Back Dance 1/',
    total: 25,
    file: number => `Faixa ${number}.mp3`,
    ids: {
      audio: 'dance-mp3-audio',
      list: 'dance-track-list',
      title: 'dance-current-track-title',
      play: 'dance-toggle-play',
      prev: 'dance-previous-track',
      next: 'dance-next-track',
      seek: 'dance-audio-seek',
      currentTime: 'dance-current-time',
      duration: 'dance-duration-time',
      volume: 'dance-audio-volume'
    }
  },
  {
    folder: 'musicas/Flash Back Dance Remeke 4 - 2025/',
    total: 20,
    file: number => `Faixa - ${number}.mp3`,
    ids: {
      audio: 'remeke-mp3-audio',
      list: 'remeke-track-list',
      title: 'remeke-current-track-title',
      play: 'remeke-toggle-play',
      prev: 'remeke-previous-track',
      next: 'remeke-next-track',
      seek: 'remeke-audio-seek',
      currentTime: 'remeke-current-time',
      duration: 'remeke-duration-time',
      volume: 'remeke-audio-volume'
    }
  }
];

function initPlaylist(config) {
  const el = id => document.getElementById(id);
  const audio = el(config.ids.audio);
  const list = el(config.ids.list);
  if (!audio || !list) return;

  const tracks = Array.from({ length: config.total }, (_, index) => {
    const number = pad(index + 1);
    return {
      title: `FAIXA - ${number}`,
      src: `${config.folder}${config.file(number)}`
    };
  });

  const titleEl = el(config.ids.title);
  const playBtn = el(config.ids.play);
  const seek = el(config.ids.seek);
  const currentTimeDisplay = el(config.ids.currentTime);
  const durationDisplay = el(config.ids.duration);
  const volumeControl = el(config.ids.volume);
  let current = 0;

  function updateSelection() {
    list.querySelectorAll('.track-item').forEach((button, index) => {
      const active = index === current;
      button.classList.toggle('playing', active);
      button.querySelector('.track-play-icon').textContent = active && !audio.paused ? '♫' : '▶';
      if (active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function playTrack(index) {
    if (index < 0 || index >= tracks.length) return;
    current = index;
    audio.src = tracks[index].src;
    titleEl.textContent = tracks[index].title;
    seek.value = 0;
    currentTimeDisplay.textContent = '0:00';
    durationDisplay.textContent = '0:00';
    updateSelection();
    audio.play().then(() => {
      playBtn.textContent = 'Ⅱ';
      playBtn.setAttribute('aria-label', 'Pausar');
      updateSelection();
    }).catch(() => {
      playBtn.textContent = '▶';
      playBtn.setAttribute('aria-label', 'Reproduzir');
      titleEl.textContent = `${tracks[index].title} · Não foi possível reproduzir`;
    });
  }

  tracks.forEach((track, index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'track-item';
    button.setAttribute('aria-label', `Reproduzir ${track.title}`);
    button.innerHTML = `<span class="track-number">${pad(index + 1)}</span><span class="track-name">${track.title}</span><span class="track-play-icon">▶</span>`;
    button.addEventListener('click', () => playTrack(index));
    item.appendChild(button);
    list.appendChild(item);
  });

  el(config.ids.prev).addEventListener('click', () => {
    playTrack((current - 1 + tracks.length) % tracks.length);
  });

  el(config.ids.next).addEventListener('click', () => {
    playTrack((current + 1) % tracks.length);
  });

  playBtn.addEventListener('click', () => {
    if (!audio.src) {
      playTrack(current);
    } else if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  });

  audio.addEventListener('play', () => {
    playBtn.textContent = 'Ⅱ';
    playBtn.setAttribute('aria-label', 'Pausar');
    updateSelection();
  });

  audio.addEventListener('pause', () => {
    playBtn.textContent = '▶';
    playBtn.setAttribute('aria-label', 'Reproduzir');
    updateSelection();
  });

  audio.addEventListener('loadedmetadata', () => {
    durationDisplay.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('timeupdate', () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    seek.value = (audio.currentTime / audio.duration) * 100;
    currentTimeDisplay.textContent = formatTime(audio.currentTime);
  });

  seek.addEventListener('input', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(seek.value) / 100) * audio.duration;
    }
  });

  volumeControl.addEventListener('input', () => {
    audio.volume = Number(volumeControl.value);
  });
  audio.volume = 0.8;

  audio.addEventListener('ended', () => {
    if (current < tracks.length - 1) {
      playTrack(current + 1);
    } else {
      audio.currentTime = 0;
      playBtn.textContent = '▶';
      playBtn.setAttribute('aria-label', 'Reproduzir');
      updateSelection();
    }
  });

  audio.addEventListener('error', () => {
    titleEl.textContent = `${tracks[current].title} · Erro ao carregar arquivo`;
    playBtn.textContent = '▶';
  });
}

playlists.forEach(initPlaylist);

// Compartilhamento individual com acesso direto à playlist selecionada.
document.querySelectorAll('.playlist-share-button').forEach(button => {
  button.addEventListener('click', async () => {
    const playlistId = button.dataset.sharePlaylist;
    const playlist = document.getElementById(playlistId);
    if (!playlist) return;

    const title = playlist.querySelector('.playlist-cover h3')?.textContent.trim() || 'Flashback Music';
    const url = new URL(window.location.href);
    url.hash = playlistId;

    const shareData = {
      title: `${title} | DJ Wanderson Soares`,
      text: `🎵 Confira esta coleção especial de Flashback do DJ Wanderson Soares! Acesse diretamente a playlist e aproveite as músicas.`,
      url: url.href
    };

    const originalText = button.innerHTML;

    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
        await navigator.share(shareData);
      } else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url.href);
        button.innerHTML = '✓ LINK COPIADO!';
      } else {
        const temporaryInput = document.createElement('textarea');
        temporaryInput.value = url.href;
        temporaryInput.style.position = 'fixed';
        temporaryInput.style.opacity = '0';
        document.body.appendChild(temporaryInput);
        temporaryInput.select();
        const copied = document.execCommand('copy');
        temporaryInput.remove();
        button.innerHTML = copied ? '✓ LINK COPIADO!' : 'LINK INDISPONÍVEL';
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        button.innerHTML = 'NÃO FOI POSSÍVEL COMPARTILHAR';
      }
    }

    if (button.innerHTML !== originalText) {
      setTimeout(() => {
        button.innerHTML = originalText;
      }, 2500);
    }
  });
});

// Curtidas independentes para cada playlist, persistidas neste navegador.
const LOVE_INITIAL_COUNT = 71001;
const LOVE_STORAGE_PREFIX = 'dj-wanderson-love-';

function initPlaylistLove() {
  document.querySelectorAll('.love-button').forEach(button => {
    const playlistId = button.dataset.lovePlaylist;
    const countDisplay = document.querySelector(`[data-love-count="${playlistId}"]`);
    if (!playlistId || !countDisplay) return;

    const storageKey = LOVE_STORAGE_PREFIX + playlistId;
    let state = { count: 0, liked: false };

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && Number.isSafeInteger(saved.count) && saved.count >= 0 && typeof saved.liked === 'boolean') {
        state = saved;
      }
    } catch (error) {
      console.warn('Não foi possível recuperar as curtidas desta playlist.');
    }

    function render() {
      countDisplay.textContent = `${(LOVE_INITIAL_COUNT + state.count).toLocaleString('pt-BR')} avaliações`;
      button.classList.toggle('is-loved', state.liked);
      button.setAttribute('aria-pressed', String(state.liked));
      button.setAttribute('aria-label', state.liked ? 'Você amou esta playlist. Clique para desfazer.' : 'Amei esta playlist');
    }

    button.addEventListener('click', () => {
      state.liked = !state.liked;
      state.count = Math.max(0, state.count + (state.liked ? 1 : -1));

      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
        render();
      } catch (error) {
        state.liked = !state.liked;
        state.count = Math.max(0, state.count + (state.liked ? 1 : -1));
        render();
        countDisplay.textContent = 'Não foi possível salvar a avaliação';
      }
    });

    render();
  });
}

initPlaylistLove();

document.getElementById('year').textContent = new Date().getFullYear();

// Instalação PWA: o navegador controla a confirmação do usuário.
const installButton = document.getElementById('pwa-install-button');
let deferredInstallPrompt = null;

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(error => {
      console.warn('Não foi possível ativar o suporte offline:', error);
    });
  });
}

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installButton) installButton.hidden = false;
});

if (installButton) {
  installButton.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const result = await deferredInstallPrompt.userChoice;
      if (result.outcome === 'accepted') {
        installButton.textContent = '✓ APLICATIVO INSTALADO';
        installButton.hidden = true;
      }
      deferredInstallPrompt = null;
      return;
    }

    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isIOS) {
      alert('Para instalar: toque em Compartilhar no Safari e escolha Adicionar à Tela de Início.');
    } else if (window.matchMedia('(display-mode: standalone)').matches) {
      alert('O aplicativo já está instalado!');
    } else {
      alert('A instalação poderá aparecer no menu do navegador quando os requisitos do PWA forem atendidos.');
    }
  });
}

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (installButton) installButton.hidden = true;
});
