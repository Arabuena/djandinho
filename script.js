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
    const videoUrl = button.dataset.video;
    if (!videoUrl) return;
    videoTitle.textContent = button.closest('.music-card').querySelector('h3').textContent;
    frame.src = videoUrl;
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
  let shouldPlay = false; // intenção do usuário: mantém a reprodução viva quando a tela apaga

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
    shouldPlay = true;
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
      shouldPlay = true;
      audio.play().catch(() => {});
    } else {
      shouldPlay = false;
      audio.pause();
    }
  });

  audio.addEventListener('play', () => {
    shouldPlay = true;
    playBtn.textContent = 'Ⅱ';
    playBtn.setAttribute('aria-label', 'Pausar');
    updateSelection();
  });

  // Só tratamos como pausa do usuário quando não há intenção de continuar.
  // Pausas disparadas pelo sistema ao bloquear a tela não mudam o botão.
  audio.addEventListener('pause', () => {
    if (!shouldPlay) {
      playBtn.textContent = '▶';
      playBtn.setAttribute('aria-label', 'Reproduzir');
    }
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
      shouldPlay = false;
      audio.currentTime = 0;
      playBtn.textContent = '▶';
      playBtn.setAttribute('aria-label', 'Reproduzir');
      updateSelection();
    }
  });

  // Media Session API: permite controle na tela de bloqueio e evita que o sistema
  // interrompa o áudio quando a tela apaga (especialmente em Android/iOS).
  if ('mediaSession' in navigator) {
    const setMediaSession = () => {
      const track = tracks[current];
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: 'DJ Wanderson Soares',
        album: 'Flashback Music',
        artwork: [
          { src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      });
      navigator.mediaSession.setActionHandler('play', () => {
        shouldPlay = true;
        if (audio.paused) audio.play().catch(() => {});
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        shouldPlay = false;
        if (!audio.paused) audio.pause();
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        playTrack((current - 1 + tracks.length) % tracks.length);
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        playTrack((current + 1) % tracks.length);
      });
    };
    setMediaSession();
    audio.addEventListener('play', () => {
      setMediaSession();
      if ('setPositionState' in navigator.mediaSession && Number.isFinite(audio.duration)) {
        try {
          navigator.mediaSession.setPositionState({
            duration: audio.duration,
            playbackRate: audio.playbackRate || 1,
            position: Math.min(audio.currentTime, audio.duration)
          });
        } catch { /* posição não suportada */ }
      }
    });
    audio.addEventListener('loadedmetadata', setMediaSession);
  }

  // O Android/iOS pode pausar o áudio quando a tela apaga. Mantemos a intenção
  // de reprodução e retomamos em vários eventos para cobrir ambos os sistemas.
  function resumeIfWanted() {
    if (shouldPlay && audio.paused && audio.src && !audio.ended) {
      audio.play().catch(() => {});
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) resumeIfWanted();
  });
  window.addEventListener('pageshow', resumeIfWanted);
  window.addEventListener('focus', resumeIfWanted);

  // iOS: evita que o áudio seja interrompido ao bloquear a tela.
  audio.setAttribute('playsinline', '');
  audio.setAttribute('webkit-playsinline', '');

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

// Curtidas das playlists.
// Com Supabase configurado: contagem global + atualiza\u00E7\u00E3o em tempo real.
// Sem Supabase: fallback local (apenas neste navegador).
const LOVE_INITIAL_COUNT = 71001;
const LOVE_STORAGE_PREFIX = 'dj-wanderson-love-';
const LOVE_TABLE = 'playlist_loves';

async function initPlaylistLove() {
  const buttons = [...document.querySelectorAll('.love-button')];
  if (!buttons.length) return;

  const playlistIds = [...new Set(buttons.map(btn => btn.dataset.lovePlaylist).filter(Boolean))];
  const supabaseUrl = (window.SUPABASE_URL || '').trim();
  const supabaseKey = (window.SUPABASE_ANON_KEY || '').trim();
  const supabase = supabaseUrl && supabaseKey && window.supabase?.createClient
    ? window.supabase.createClient(supabaseUrl, supabaseKey)
    : null;

  const counts = Object.fromEntries(playlistIds.map(id => [id, 0]));
  const items = [];

  function readLocalLiked(playlistId) {
    try {
      const saved = JSON.parse(localStorage.getItem(LOVE_STORAGE_PREFIX + playlistId));
      return !!saved?.liked;
    } catch {
      return false;
    }
  }

  function writeLocal(playlistId, count, liked) {
    try {
      localStorage.setItem(LOVE_STORAGE_PREFIX + playlistId, JSON.stringify({ count, liked }));
    } catch { /* armazenamento indispon\u00EDvel */ }
  }

  function readLocalCount(playlistId) {
    try {
      const saved = JSON.parse(localStorage.getItem(LOVE_STORAGE_PREFIX + playlistId));
      return saved && Number.isSafeInteger(saved.count) && saved.count >= 0 ? saved.count : 0;
    } catch {
      return 0;
    }
  }

  function renderItem(item) {
    item.countDisplay.textContent = `${(LOVE_INITIAL_COUNT + (counts[item.playlistId] || 0)).toLocaleString('pt-BR')} avalia\u00E7\u00F5es`;
    item.button.classList.toggle('is-loved', item.liked);
    item.button.setAttribute('aria-pressed', String(item.liked));
    item.button.setAttribute('aria-label', item.liked ? 'Voc\u00EA amou esta playlist. Clique para desfazer.' : 'Amei esta playlist');
  }

  buttons.forEach(button => {
    const playlistId = button.dataset.lovePlaylist;
    const countDisplay = document.querySelector(`[data-love-count="${playlistId}"]`);
    if (!playlistId || !countDisplay) return;
    const item = { button, playlistId, countDisplay, liked: readLocalLiked(playlistId) };
    items.push(item);
    renderItem(item);
  });

  if (supabase) {
    const { data, error } = await supabase.from(LOVE_TABLE).select('playlist_id,count').in('playlist_id', playlistIds);
    if (error) {
      console.warn('Supabase: n\u00E3o foi poss\u00EDvel carregar as curtidas. Usando contagem local.', error.message);
      playlistIds.forEach(id => { counts[id] = readLocalCount(id); });
    } else {
      (data || []).forEach(row => {
        if (row && row.playlist_id in counts) counts[row.playlist_id] = Math.max(0, Number(row.count) || 0);
      });
      // garante que todas as playlists existam na tabela
      const missing = playlistIds.filter(id => !(data || []).some(row => row.playlist_id === id));
      if (missing.length) {
        const { error: insertError } = await supabase.from(LOVE_TABLE).insert(missing.map(id => ({ playlist_id: id, count: 0 })));
        if (insertError) console.warn('Supabase: n\u00E3o foi poss\u00EDvel criar registros iniciais.', insertError.message);
      }
    }

    items.forEach(renderItem);

    supabase
      .channel('playlist-loves-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: LOVE_TABLE }, payload => {
        const row = payload.new;
        if (!row || !(row.playlist_id in counts)) return;
        counts[row.playlist_id] = Math.max(0, Number(row.count) || 0);
        items.filter(item => item.playlist_id === row.playlist_id).forEach(renderItem);
      })
      .subscribe(status => {
        if (status === 'CHANNEL_ERROR') console.warn('Supabase Realtime: erro no canal de curtidas.');
      });
  } else {
    // fallback local
    playlistIds.forEach(id => { counts[id] = readLocalCount(id); });
    items.forEach(renderItem);
  }

  items.forEach(item => {
    item.button.addEventListener('click', async () => {
      const delta = item.liked ? -1 : 1;

      if (!supabase) {
        item.liked = !item.liked;
        counts[item.playlistId] = Math.max(0, (counts[item.playlistId] || 0) + delta);
        writeLocal(item.playlistId, counts[item.playlistId], item.liked);
        renderItem(item);
        return;
      }

      item.button.disabled = true;
      const { data, error } = await supabase.rpc('increment_playlist_love', {
        p_playlist_id: item.playlistId,
        p_delta: delta
      });

      if (error) {
        item.button.disabled = false;
        console.warn('Supabase: n\u00E3o foi poss\u00EDvel salvar a avalia\u00E7\u00E3o.', error.message);
        const previous = item.countDisplay.textContent;
        item.countDisplay.textContent = 'N\u00E3o foi poss\u00EDvel salvar a avalia\u00E7\u00E3o';
        setTimeout(() => { item.countDisplay.textContent = previous; }, 2500);
        return;
      }

      item.liked = !item.liked;
      writeLocal(item.playlistId, 0, item.liked); // s\u00F3 persiste o estado \"liked\" localmente
      const row = Array.isArray(data) ? data[0] : data;
      if (row && typeof row.count !== 'undefined') {
        counts[item.playlistId] = Math.max(0, Number(row.count) || 0);
      } else {
        counts[item.playlistId] = Math.max(0, (counts[item.playlistId] || 0) + delta);
      }
      items.filter(i => i.playlistId === item.playlistId).forEach(renderItem);
      item.button.disabled = false;
    });
  });
}

initPlaylistLove().catch(error => console.warn('N\u00E3o foi poss\u00EDvel iniciar as curtidas.', error));

document.getElementById('year').textContent = new Date().getFullYear();

// Inicialização de instalação PWA e botão voltar ao topo.
// Executada após o DOM estar pronto, pois os botões #pwa-install-button e #back-to-top
// aparecem no HTML DEPOIS de <script src="script.js">.
function initInstallAndBackToTop() {
  const installButton = document.getElementById('pwa-install-button');
  const backToTopButton = document.getElementById('back-to-top');
  let deferredInstallPrompt = null;

  // Mant?m o bot?o vis?vel; o navegador decide quando permite instalar.
  if (installButton) installButton.hidden = false;

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(error => {
        console.warn('N?o foi poss?vel ativar o suporte offline:', error);
      });
    });
  }

  function isStandaloneApp() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installButton) installButton.hidden = false;
  });

  if (installButton) {
    installButton.addEventListener('click', async () => {
      if (isStandaloneApp()) {
        alert('O aplicativo j? est? instalado!');
        installButton.hidden = true;
        return;
      }

      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        try {
          const result = await deferredInstallPrompt.userChoice;
          if (result.outcome === 'accepted') {
            installButton.textContent = '? APLICATIVO INSTALADO';
            installButton.hidden = true;
          }
        } finally {
          deferredInstallPrompt = null;
        }
        return;
      }

      const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
      if (isIOS) {
        alert('No iPhone/iPad: toque em Compartilhar e depois em "Adicionar ? Tela de In?cio".');
      } else {
        alert('Para instalar: use o menu do navegador (?) e toque em "Instalar app" / "Adicionar ? tela inicial". Se a op??o n?o aparecer, abra o site publicado em HTTPS e aguarde alguns segundos.');
      }
    });
  }

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installButton) {
      installButton.textContent = '? APLICATIVO INSTALADO';
      installButton.hidden = true;
    }
  });

// Botão voltar ao topo: aparece após rolar a página e rola suavemente ao topo ao clicar.
  if (backToTopButton) {
    const toggleBackToTop = () => {
      const show = window.scrollY > 400;
      backToTopButton.hidden = !show;
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();
    backToTopButton.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initInstallAndBackToTop);
} else {
  initInstallAndBackToTop();
}
