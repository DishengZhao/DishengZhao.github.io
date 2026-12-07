(() => {
  const videos = document.querySelectorAll('#flight-lab video');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canObserve = 'IntersectionObserver' in window;
  const inView = new Set(canObserve ? [] : videos);

  function syncPlayback(video) {
    if (!inView.has(video) || document.hidden || reducedMotion.matches) {
      video.pause();
    } else if (!video.ended) {
      video.play().catch(() => {});
    }
  }

  if (canObserve) {
    const observer = new IntersectionObserver(entries => {
      for (const { target: video, intersectionRatio } of entries) {
        if (intersectionRatio >= .45) {
          inView.add(video);
          if (video.ended && !reducedMotion.matches) video.currentTime = 0;
        } else {
          inView.delete(video);
        }
        syncPlayback(video);
      }
    }, { threshold: .45 });
    videos.forEach(video => observer.observe(video));
  } else {
    videos.forEach(syncPlayback);
  }

  function syncVideos() {
    videos.forEach(syncPlayback);
  }

  document.addEventListener('visibilitychange', syncVideos);
  reducedMotion.addEventListener('change', syncVideos);

  const hero = document.querySelector('.night-hero');
  const pointerMotion = matchMedia('(min-width: 741px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  if (hero && pointerMotion.matches) {
    hero.addEventListener('pointermove',event => {
      if (!pointerMotion.matches) return;
      const bounds = hero.getBoundingClientRect();
      const x = ((event.clientX-bounds.left)/bounds.width-.5)*10;
      const y = ((event.clientY-bounds.top)/bounds.height-.5)*8;
      hero.style.setProperty('--hero-x',x+'px');
      hero.style.setProperty('--hero-y',y+'px');
    });
    hero.addEventListener('pointerleave',() => {
      hero.style.removeProperty('--hero-x');
      hero.style.removeProperty('--hero-y');
    });
  }
})();
