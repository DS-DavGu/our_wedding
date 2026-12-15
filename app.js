// @ts-check

/**
 * 미정 정보를 이곳에 입력하면 해당 안내가 활성화됩니다.
 * GitHub Pages에는 서버가 없으므로 참석 응답은 외부 폼에서 수집합니다.
 * @type {{rsvpUrl: string, accounts: Array<{side: string, bank: string, holder: string, number: string}>, groomStory: string, brideStory: string}}
 */
const wedding = {
  rsvpUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfNRnq7P_UMV5d1HPYk2lAiYqgANuxuf_Uzgboj37nauYAdqA/viewform?usp=header',
  accounts: [
    {side: '신랑측 · 예시', bank: '은행명', holder: '구다빈', number: ''},
    {side: '신부측 · 예시', bank: '은행명', holder: '김보경', number: ''},
  ],
  groomStory: '원주에서 태어나 성인이 되기 전까지 쭉 원주토박이로 살았어요',
  brideStory: '원주에서 태어나 잠시 아산에 다녀온 후 계속 원주에 있었어요',
};

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const status = /** @type {HTMLElement} */ (document.getElementById('status'));
  let statusTimer = 0;

  /** @param {string} message */
  const announce = (message) => {
    window.clearTimeout(statusTimer);
    status.textContent = message;
    statusTimer = window.setTimeout(() => { status.textContent = ''; }, 5000);
  };

  /** @param {string} value */
  const copy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      announce('복사했습니다.');
    } catch {
      announce('복사하지 못했습니다. 화면의 내용을 길게 눌러 복사해 주세요.');
    }
  };

  // Mark the section at the reading edge, including direct links and manual scrolling.
  (() => {
    const header = document.querySelector('.header');
    if (!header) return;
    const links = Array.from(header.querySelectorAll('a')).filter(link => link.closest('nav'));
    const sections = links.map(link => document.querySelector(link.hash));
    let frame = 0;
    let selected = -1;
    const sync = () => {
      frame = 0;
      const edge = header.getBoundingClientRect().bottom + 20;
      let active = 0;
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top <= edge) active = index;
      });
      if (active === selected) return;
      links[selected]?.removeAttribute('aria-current');
      links[active].setAttribute('aria-current', 'location');
      selected = active;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    sync();
  })();

  // Fade on entry from either scroll direction; horizontal gallery movement is excluded.
  // No pending/hidden state: script failure and reduced motion keep all content readable.
  (() => {
    if (!('IntersectionObserver' in window)) return;
    const items = document.querySelectorAll(
      '.hero-names, .hero-promise, .hero-date, .hero-photo, ' +
      '.invitation-photo, .invitation-letter > h2, .parents, .invitation blockquote, ' +
      '.invitation-copy > p, .information-heading > *, .wedding-date, .venue > *, ' +
      '.account-details, .attendance, .story-heading > *, .separate-stories > div, ' +
      '.branch-lines, .timeline-lines, .joining-lines, .timeline-dot, ' +
      '.story-origin, .growing-up img, .meeting-photo, .together img, ' +
      '.shared-story > time, .shared-story > h3, .shared-story > p, .story-photo, ' +
      '.gallery-heading, .gallery-track, .gallery-hint, .footer > *'
    );
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || reducedMotion.matches || entry.target.contains(document.activeElement)) {
          entry.target.classList.remove('fade-in');
        } else {
          entry.target.classList.add('fade-in');
        }
      }
    }, {threshold: 0});
    items.forEach((item) => {
      observer.observe(item);
      item.addEventListener('animationend', () => item.classList.remove('fade-in'));
      // Keyboard navigation must never wait for an entrance to finish.
      item.addEventListener('focusin', () => item.classList.remove('fade-in'));
    });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) items.forEach((item) => item.classList.remove('fade-in'));
    });
  })();

  document.getElementById('copy-address')?.addEventListener('click', () => {
    void copy(document.getElementById('venue-address')?.textContent?.trim() ?? '');
  });

  for (const photo of document.querySelectorAll('.timeline img')) {
    if (photo instanceof HTMLImageElement) {
      photo.style.setProperty('--tilt', `${5 + Math.random() * 4}deg`);
    }
  }

  for (const [id, story] of [['groom-story', wedding.groomStory], ['bride-story', wedding.brideStory]]) {
    if (story.trim()) {
      const element = document.getElementById(id);
      if (element) element.textContent = story;
    }
  }

  const accounts = document.getElementById('accounts');
  if (accounts && wedding.accounts.length) {
    accounts.replaceChildren();
    for (const account of wedding.accounts) {
      const row = document.createElement('div');
      row.className = 'account';
      const label = document.createElement('p');
      label.textContent = `${account.side} · ${account.holder}`;
      const number = document.createElement('p');
      number.textContent = `${account.bank} ${account.number || '000-0000-0000 (예시)'}`;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button secondary';
      button.textContent = account.number ? '계좌번호 복사' : '계좌 정보 준비 중';
      button.disabled = !account.number.trim();
      button.setAttribute('aria-label', `${account.holder} 계좌번호 복사`);
      button.addEventListener('click', () => { void copy(account.number); });
      row.append(label, number, button);
      accounts.append(row);
    }
  }

  const rsvpButton = /** @type {HTMLButtonElement} */ (document.getElementById('rsvp-button'));
  const rsvpLink = /** @type {HTMLAnchorElement} */ (document.getElementById('rsvp-link'));
  const rsvpNotice = /** @type {HTMLElement} */ (document.getElementById('rsvp-notice'));
  if (wedding.rsvpUrl.trim()) {
    try {
      const url = new URL(wedding.rsvpUrl);
      if (url.protocol !== 'https:') throw new Error('HTTPS form URL required');
      rsvpLink.href = url.href;
      rsvpLink.hidden = false;
      rsvpButton.hidden = true;
    } catch {
      // 잘못된 URL에서도 기존의 미정 안내를 유지합니다.
      console.warn('참석 폼 주소는 유효한 https:// 주소여야 합니다.');
    }
  }
  rsvpButton.addEventListener('click', () => {
    const expanded = rsvpButton.getAttribute('aria-expanded') === 'true';
    rsvpButton.setAttribute('aria-expanded', String(!expanded));
    rsvpNotice.hidden = expanded;
  });

  const track = /** @type {HTMLElement} */ (document.getElementById('gallery-track'));
  const photos = Array.from(track.querySelectorAll('a'));
  const previous = /** @type {HTMLButtonElement} */ (document.getElementById('gallery-prev'));
  const next = /** @type {HTMLButtonElement} */ (document.getElementById('gallery-next'));
  const count = /** @type {HTMLElement} */ (document.getElementById('gallery-count'));
  const scrollbar = /** @type {HTMLInputElement} */ (document.getElementById('gallery-scrollbar'));
  scrollbar.hidden = false;
  track.classList.add('has-scrollbar');
  let current = 0;
  let scrollFrame = 0;

  const updateGallery = () => {
    const position = track.getBoundingClientRect().left;
    current = photos.reduce((nearest, photo, index) =>
      Math.abs(photo.getBoundingClientRect().left - position) < Math.abs(photos[nearest].getBoundingClientRect().left - position) ? index : nearest, 0);
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = atEnd;
    count.textContent = `${atEnd ? photos.length : current + 1} / ${photos.length}`;
    const scrollableWidth = track.scrollWidth - track.clientWidth;
    scrollbar.disabled = scrollableWidth <= 0;
    scrollbar.value = String(scrollableWidth > 0 ? Math.round(track.scrollLeft / scrollableWidth * 1000) : 0);
    scrollbar.setAttribute('aria-valuetext', count.textContent);
  };
  /** @param {number} direction */
  const moveGallery = (direction) => {
    const width = photos[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({left: direction * width, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
  };
  // The range, arrow buttons, touch gestures and keyboard share the same scroll state.
  scrollbar.addEventListener('input', () => {
    track.scrollLeft = Number(scrollbar.value) / 1000 * (track.scrollWidth - track.clientWidth);
    updateGallery();
  });
  scrollbar.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveGallery(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  previous.addEventListener('click', () => moveGallery(-1));
  next.addEventListener('click', () => moveGallery(1));
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(updateGallery);
  }, {passive: true});
  window.addEventListener('resize', updateGallery);
  track.addEventListener('keydown', (event) => {
    if (event.target !== track) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      moveGallery(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  updateGallery();

  const lightbox = /** @type {HTMLDialogElement} */ (document.getElementById('lightbox'));
  const lightboxImage = /** @type {HTMLImageElement} */ (document.getElementById('lightbox-image'));
  const lightboxCount = /** @type {HTMLElement} */ (document.getElementById('lightbox-count'));
  const lightboxStatus = /** @type {HTMLElement} */ (document.getElementById('lightbox-status'));
  const lightboxPrevious = /** @type {HTMLButtonElement} */ (document.getElementById('lightbox-prev'));
  const lightboxNext = /** @type {HTMLButtonElement} */ (document.getElementById('lightbox-next'));
  let activePhoto = 0;
  /** @type {HTMLAnchorElement | null} */
  let trigger = null;
  /** @param {number} index */
  const showPhoto = (index) => {
    activePhoto = Math.max(0, Math.min(photos.length - 1, index));
    const photo = photos[activePhoto];
    lightboxStatus.textContent = '사진을 불러오고 있습니다.';
    lightboxImage.alt = photo.querySelector('img')?.alt ?? '웨딩 사진';
    lightboxImage.src = photo.href;
    lightboxCount.textContent = `${activePhoto + 1} / ${photos.length}`;
    lightboxPrevious.disabled = activePhoto === 0;
    lightboxNext.disabled = activePhoto === photos.length - 1;
  };
  lightboxImage.addEventListener('load', () => { lightboxStatus.textContent = ''; });
  lightboxImage.addEventListener('error', () => { lightboxStatus.textContent = '사진을 불러오지 못했습니다. 다음 사진을 보거나 잠시 후 다시 열어 주세요.'; });
  photos.forEach((photo, index) => photo.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = photo;
    showPhoto(index);
    lightbox.showModal();
  }));
  document.getElementById('lightbox-close')?.addEventListener('click', () => lightbox.close());
  lightboxPrevious.addEventListener('click', () => showPhoto(activePhoto - 1));
  lightboxNext.addEventListener('click', () => showPhoto(activePhoto + 1));
  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      showPhoto(activePhoto + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  lightbox.addEventListener('click', (event) => {
    const bounds = lightbox.getBoundingClientRect();
    if (event.target === lightbox && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) lightbox.close();
  });
  lightbox.addEventListener('close', () => { trigger?.focus({preventScroll: true}); });
})();
