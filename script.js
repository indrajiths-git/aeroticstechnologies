const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('is-visible'));
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((item) => observer.observe(item));

document.querySelector('.menu')?.addEventListener('click', () => {
  const menu = document.querySelector('.menu');
  menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});

document.querySelector('#inquiry-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  event.currentTarget.querySelector('.form-note').textContent = 'Thanks — the production enquiry workflow will connect here.';
});

const heroFlight = document.querySelector('.hero');
if (heroFlight && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const droneVideo = heroFlight.querySelector('.drone-video');
  const sectionFlight = document.querySelector('.section-flight');
  const introSection = document.querySelector('.intro');
  const whiteWash = document.querySelector('.white-wash');
  const heroTrust = document.querySelector('.hero-trust');
  const flightMessage = heroFlight.querySelector('.flight-message');
  const flightWords = flightMessage ? [...flightMessage.querySelectorAll('.flight-word')] : [];
  const altitudeReadout = heroFlight.querySelector('[data-flight-altitude]');
  const speedReadout = heroFlight.querySelector('[data-flight-speed]');
  const rangeReadout = heroFlight.querySelector('[data-flight-range]');
  const headingReadout = heroFlight.querySelector('[data-flight-heading]');
  const linkReadout = heroFlight.querySelector('[data-flight-link]');
  let lastScrollY = window.scrollY;
  let lastScrollTime = performance.now();
  let settlePlayback;
  let settleGroundSpeed;
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smooth = (value) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const between = (from, to, amount) => from + (to - from) * amount;

  const updateHeroFlight = () => {
    const travel = Math.max(1, heroFlight.offsetHeight - window.innerHeight);
    const progress = clamp((window.scrollY - heroFlight.offsetTop) / travel);
    const width = window.innerWidth;
    const height = window.innerHeight;
    const now = performance.now();
    const velocity = Math.abs(window.scrollY - lastScrollY) / Math.max(16, now - lastScrollTime);
    const approach = Math.min(progress / 0.62, 1);
    const eased = 1 - Math.pow(1 - approach, 2.25);
    const promptStart = 0.16;
    const promptEnd = 0.58;
    const whiteTransitionStart = 0.78;
    const promptFlight = smooth(clamp((progress - promptStart) / (promptEnd - promptStart)));
    const postPromptFlight = smooth(clamp((progress - promptEnd) / (whiteTransitionStart - promptEnd)));
    const whiteTransition = smooth(clamp((progress - whiteTransitionStart) / (1 - whiteTransitionStart)));
    let heroDroneScale;
    let heroDroneX;
    let heroDroneY;

    // While the mid-flight message is on screen, keep the entire aircraft in frame
    // and fly it down the right-hand side. The close hero exit starts afterwards.
    if (progress < promptStart) {
      const prePrompt = smooth(clamp(progress / promptStart));
      heroDroneScale = between(0.35, 0.5, prePrompt);
      heroDroneX = between(width * 0.08, -width * 0.21, prePrompt);
      heroDroneY = between(-height * 0.13, -height * 0.3, prePrompt);
    } else if (progress <= promptEnd) {
      // Calibrated from Image 1: FL 61.5% / 58.0%, FR 83.9% / 58.1%.
      heroDroneScale = 0.5;
      heroDroneX = -width * 0.21;
      heroDroneY = between(-height * 0.3, 0, promptFlight);
    } else if (progress <= whiteTransitionStart) {
      heroDroneScale = between(0.5, 0.9, postPromptFlight);
      heroDroneX = between(-width * 0.21, 0, postPromptFlight);
      heroDroneY = between(0, height * 0.28, postPromptFlight);
    } else {
      // Exact all-white-section pose: this is the FR / RR anchor keyframe.
      heroDroneScale = between(0.9, 0.5, whiteTransition);
      heroDroneX = between(0, -width * 0.48, whiteTransition);
      heroDroneY = between(height * 0.28, 0, whiteTransition);
    }

    heroFlight.style.setProperty('--drone-flight-x', `${heroDroneX}px`);
    heroFlight.style.setProperty('--drone-flight-y', `${heroDroneY}px`);
    heroFlight.style.setProperty('--drone-flight-scale', `${heroDroneScale}`);
    heroFlight.style.setProperty('--copy-flight-opacity', `${Math.max(0, 1 - progress * 3.7)}`);
    heroFlight.style.setProperty('--copy-flight-y', `${-progress * 42}px`);

    if (flightMessage) {
      const messageProgress = smooth(clamp((progress - 0.16) / 0.42));
      const messageOpacity = Math.min(messageProgress, clamp((0.88 - progress) / 0.18));
      flightMessage.style.setProperty('--flight-message-opacity', `${messageOpacity}`);
      flightMessage.style.setProperty('--flight-line-progress', `${messageProgress}`);
      flightWords.forEach((word, index) => {
        word.style.setProperty('--word-flight', `${smooth(clamp((messageProgress - index * 0.075) / 0.42))}`);
      });
    }

    if (whiteWash && introSection) {
      // Resolve the white hand-off inside Our View, rather than carrying the washed state into Capabilities.
      const washOutStart = introSection.offsetTop + introSection.offsetHeight * 0.44;
      const washOut = smooth(clamp((window.scrollY - washOutStart) / Math.max(1, height * 0.16)));
      const washOpacity = whiteTransition * (1 - washOut);
      whiteWash.style.setProperty('--white-wash-opacity', `${washOpacity}`);
      whiteWash.style.setProperty('--white-wash-visibility', washOpacity > 0.01 ? 'visible' : 'hidden');
      introSection.style.setProperty('--intro-transition-opacity', `${whiteTransition}`);
      if (heroTrust) {
        const trustEnter = smooth(clamp((progress - 0.62) / 0.16));
        const trustExit = smooth(clamp((progress - 0.94) / 0.06));
        const trustOpacity = trustEnter * (1 - trustExit);
        heroTrust.style.setProperty('--hero-trust-opacity', `${trustOpacity}`);
        heroTrust.style.setProperty('--hero-trust-visibility', trustOpacity > 0.01 ? 'visible' : 'hidden');
      }
    }

    if (sectionFlight && introSection) {
      const heroExit = heroFlight.offsetTop + travel;
      const flightEnd = introSection.offsetTop + introSection.offsetHeight * 0.52;
      const sectionProgress = clamp((window.scrollY - heroExit) / Math.max(1, flightEnd - heroExit));
      // The aircraft reaches its final pose exactly as the white scene takes over.
      const landingPoint = 0.001;
      const land = smooth(clamp(sectionProgress / landingPoint));
      const isInFlight = window.scrollY <= flightEnd;
      const opacity = sectionProgress > 0.7 ? (1 - sectionProgress) / 0.3 : 1;
      const landingScroll = introSection.offsetTop;

      // One aircraft for the entire sequence: 35% upper-right → 90% hero exit → 30% Our View landing.
      const scale = window.scrollY <= heroExit ? heroDroneScale : 0.5;
      const x = window.scrollY <= heroExit ? heroDroneX : -width * 0.48;
      const y = window.scrollY <= heroExit
        ? heroDroneY
        : 0;

      sectionFlight.style.setProperty('--section-flight-opacity', isInFlight ? `${opacity}` : '0');
      sectionFlight.style.setProperty('--section-flight-visibility', isInFlight ? 'visible' : 'hidden');
      sectionFlight.style.setProperty('--section-flight-x', `${x}px`);
      sectionFlight.style.setProperty('--section-flight-y', `${y}px`);
      sectionFlight.style.setProperty('--section-flight-scale', `${scale}`);
      // The same layer is screen-held while it flies, then becomes part of Our View once it lands.
      // It therefore scrolls away with that section instead of floating into Capabilities.
      sectionFlight.style.setProperty('--section-flight-top', `${sectionProgress < landingPoint ? window.scrollY : landingScroll}px`);
    }

    if (droneVideo) {
      droneVideo.playbackRate = Math.min(4, 0.75 + velocity * 2.5);
      clearTimeout(settlePlayback);
      settlePlayback = setTimeout(() => { droneVideo.playbackRate = 0.75; }, 110);
    }
    if (altitudeReadout) altitudeReadout.textContent = Math.round(50 - progress * 38).toLocaleString('en-US');
    if (speedReadout) {
      const groundSpeed = Math.min(20, velocity * 16);
      speedReadout.textContent = `${groundSpeed.toFixed(1)} KM/H`;
      clearTimeout(settleGroundSpeed);
      settleGroundSpeed = setTimeout(() => { speedReadout.textContent = '0.0 KM/H'; }, 140);
    }
    if (rangeReadout) rangeReadout.textContent = `${(3.8 - progress * 2.6).toFixed(1)} KM`;
    if (headingReadout) headingReadout.textContent = `${String(Math.round(41 + progress * 47)).padStart(3, '0')}°`;
    if (linkReadout) linkReadout.textContent = `${Math.round(98 - progress * 11)}%`;

    lastScrollY = window.scrollY;
    lastScrollTime = now;
  };

  window.addEventListener('scroll', updateHeroFlight, { passive: true });
  window.addEventListener('resize', updateHeroFlight);
  updateHeroFlight();
}
