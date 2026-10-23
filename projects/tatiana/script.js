document.addEventListener('DOMContentLoaded', () => {
  // Reproductor de audio
  const audioElement = document.getElementById('local-audio');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const playPauseIcon = document.getElementById('play-pause-icon');
  const miniPlayBtn = document.getElementById('mini-play-btn');
  const miniPlayIcon = document.getElementById('mini-play-icon');
  const progressContainer = document.getElementById('progress-container');
  const progressFill = document.getElementById('progress-fill');
  const currentTimeEl = document.getElementById('current-time');
  const durationTimeEl = document.getElementById('duration-time');
  const miniTimeEl = document.getElementById('mini-time');
  const musicHeader = document.getElementById('music-section');
  const toggleBtn = document.getElementById('toggle-size-btn');
  const toggleIcon = document.getElementById('toggle-icon');

  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const updatePlayIcons = (isPlaying) => {
    const icon = isPlaying ? '❚❚' : '▶';
    const actionLabel = isPlaying ? 'Pausar canción' : 'Reproducir canción';

    if (playPauseIcon) playPauseIcon.textContent = icon;
    if (miniPlayIcon) miniPlayIcon.textContent = icon;
    if (playPauseBtn) playPauseBtn.setAttribute('aria-label', actionLabel);
    if (miniPlayBtn) miniPlayBtn.setAttribute('aria-label', actionLabel);

    if (musicHeader) {
      musicHeader.classList.toggle('is-playing', isPlaying);
    }
  };

  const togglePlayback = () => {
    if (!audioElement) return;
    if (audioElement.paused) {
      audioElement.play().catch(err => {
        console.warn('Reproducción bloqueada por navegador hasta interacción:', err);
      });
    } else {
      audioElement.pause();
    }
  };

  if (playPauseBtn) playPauseBtn.addEventListener('click', togglePlayback);
  if (miniPlayBtn) miniPlayBtn.addEventListener('click', togglePlayback);

  // Barra de progreso
  const seekToPosition = (clientX) => {
    if (!audioElement || !audioElement.duration || !progressContainer) return;
    const rect = progressContainer.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(clientX - rect.left, rect.width));
    if (rect.width > 0) {
      audioElement.currentTime = (clickX / rect.width) * audioElement.duration;
    }
  };

  if (audioElement) {
    audioElement.addEventListener('play', () => updatePlayIcons(true));
    audioElement.addEventListener('pause', () => updatePlayIcons(false));
    audioElement.addEventListener('ended', () => {
      updatePlayIcons(false);
      if (progressFill) progressFill.style.width = '0%';
      if (progressContainer) progressContainer.setAttribute('aria-valuenow', '0');
    });

    audioElement.addEventListener('loadedmetadata', () => {
      if (durationTimeEl) durationTimeEl.textContent = formatTime(audioElement.duration);
    });

    audioElement.addEventListener('timeupdate', () => {
      const cur = audioElement.currentTime;
      const dur = audioElement.duration;
      const formatted = formatTime(cur);

      if (currentTimeEl) currentTimeEl.textContent = formatted;
      if (miniTimeEl) miniTimeEl.textContent = formatted;

      if (dur && progressFill) {
        const percent = (cur / dur) * 100;
        progressFill.style.width = `${percent}%`;
        if (progressContainer) {
          progressContainer.setAttribute('aria-valuenow', Math.round(percent).toString());
        }
      }
    });

    if (progressContainer) {
      progressContainer.addEventListener('click', (e) => seekToPosition(e.clientX));
      progressContainer.addEventListener('keydown', (e) => {
        if (!audioElement || !audioElement.duration) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          audioElement.currentTime = Math.min(audioElement.duration, audioElement.currentTime + 5);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          audioElement.currentTime = Math.max(0, audioElement.currentTime - 5);
        }
      });
    }
  }

  // Colapsar y expandir reproductor
  const updateToggleState = (isCollapsed) => {
    if (toggleIcon) toggleIcon.textContent = isCollapsed ? '+' : '−';
    if (toggleBtn) {
      toggleBtn.setAttribute('title', isCollapsed ? 'Expandir reproductor' : 'Minimizar reproductor');
      toggleBtn.setAttribute('aria-label', isCollapsed ? 'Expandir reproductor' : 'Minimizar reproductor');
      toggleBtn.setAttribute('aria-expanded', (!isCollapsed).toString());
    }
  };

  let userManuallyToggled = false;

  if (toggleBtn && musicHeader) {
    toggleBtn.addEventListener('click', () => {
      userManuallyToggled = true;
      const isCollapsed = musicHeader.classList.toggle('collapsed');
      updateToggleState(isCollapsed);
    });
  }

  let lastScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

  const handleScrollCollapse = () => {
    if (!musicHeader) return;

    const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    const isScrollingDown = scrollY > lastScrollY;

    if (scrollY > 40 && isScrollingDown) {
      if (!userManuallyToggled && !musicHeader.classList.contains('collapsed')) {
        musicHeader.classList.add('collapsed');
        updateToggleState(true);
      }
    } else if (scrollY <= 10) {
      if (musicHeader.classList.contains('collapsed') && !userManuallyToggled) {
        musicHeader.classList.remove('collapsed');
        updateToggleState(false);
      }
      userManuallyToggled = false;
    }

    lastScrollY = Math.max(0, scrollY);
  };

  window.addEventListener('scroll', handleScrollCollapse, { passive: true });

  // Deseos de cumpleaños
  const birthdayQuotes = [
    "«¡Feliz Cumpleaños, Tatiana! Que este nuevo año de vida florezca en bendiciones, salud, risas y momentos inolvidables.»",
    "«Que la alegría que hoy sientes te acompañe los 365 días del año. Eres una persona luminosa y especial.»",
    "«Pide un gran deseo con fe: la vida siempre recompensa los corazones nobles con magia y prosperidad.»",
    "«Que cada meta que te propongas tenga el camino despejado y el viento a tu favor. ¡Muchas felicidades, Tatiana!»",
    "«Celebramos tu vida y todo lo bonito que transmites. Que nunca te falte salud, amor del bueno y razones para sonreír.»",
    "«¡Por un nuevo año lleno de viajes, melodías que emocionen y sueños cumplidos a manos llenas!»"
  ];

  const quoteElement = document.getElementById('dynamic-quote');
  const quoteBtn = document.getElementById('new-quote-btn');
  const confettiBtn = document.getElementById('confetti-btn');
  let currentQuoteIndex = 0;

  if (quoteBtn && quoteElement) {
    quoteBtn.addEventListener('click', () => {
      quoteElement.style.opacity = '0';

      setTimeout(() => {
        let nextIndex;
        do {
          nextIndex = Math.floor(Math.random() * birthdayQuotes.length);
        } while (nextIndex === currentQuoteIndex && birthdayQuotes.length > 1);

        currentQuoteIndex = nextIndex;
        quoteElement.textContent = birthdayQuotes[currentQuoteIndex];
        quoteElement.style.opacity = '1';
      }, 250);
    });
  }

  // Lluvia de confeti
  const launchConfetti = () => {
    const pastelColors = ['#ffd6e0', '#e8ddfc', '#ffe5d9', '#d8f3dc', '#d7e3fc', '#fef9c3', '#fca5a5'];
    const count = 45;

    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.backgroundColor = pastelColors[Math.floor(Math.random() * pastelColors.length)];
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.top = `-20px`;
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      piece.style.animationDuration = `${2 + Math.random() * 2}s`;
      piece.style.animationDelay = `${Math.random() * 0.4}s`;
      document.body.appendChild(piece);

      setTimeout(() => {
        piece.remove();
      }, 4200);
    }
  };

  if (confettiBtn) {
    confettiBtn.addEventListener('click', launchConfetti);
  }

  // Parallax de orbes
  const orbs = document.querySelectorAll('.pastel-orb');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && window.innerWidth > 768 && orbs.length > 0) {
    let ticking = false;

    window.addEventListener('mousemove', (e) => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const mouseX = (e.clientX / window.innerWidth - 0.5) * 30;
          const mouseY = (e.clientY / window.innerHeight - 0.5) * 30;

          orbs.forEach((orb, index) => {
            const factor = (index + 1) * 0.4;
            orb.style.transform = `translate(${mouseX * factor}px, ${mouseY * factor}px)`;
          });
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }
});
