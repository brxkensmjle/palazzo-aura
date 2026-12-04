function getPinProgress(sectionEl) {
  const rect = sectionEl.getBoundingClientRect();
  const totalScrollable = rect.height - window.innerHeight;
  if (totalScrollable <= 0) return 0;
  const scrolled = -rect.top;
  return Math.min(Math.max(scrolled / totalScrollable, 0), 1);
}

const heroPin = document.getElementById('hero-pin');
const heroBg = document.getElementById('hero-bg');
const splitLeft = document.getElementById('split-left');
const splitRight = document.getElementById('split-right');
const heroReveal = document.getElementById('hero-reveal');
const scrollHint = document.getElementById('scroll-hint');

const horizPin = document.getElementById('dimore');
const horizTrack = document.getElementById('horizontal-track');
const parallaxImgs = document.querySelectorAll('.parallax-img');

const curtainPin = document.getElementById('esperienze');
const curtain1 = document.getElementById('curtain-1');
const curtain2 = document.getElementById('curtain-2');
const expSteps = document.querySelectorAll('.exp-step');

const progressBar = document.getElementById('scroll-progress');
const chapterNum = document.getElementById('chapter-num');

function updateScrollAnimations() {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const globalProgress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
  progressBar.style.width = `${globalProgress}%`;

  const pHero = getPinProgress(heroPin);
  const scale = 1.22 - pHero * 0.22;
  heroBg.style.transform = `scale(${scale.toFixed(3)})`;
  heroBg.style.filter = `brightness(${(0.62 - pHero * 0.25).toFixed(2)})`;

  const splitOffset = pHero * 38;
  const splitOpacity = Math.max(1 - pHero * 1.6, 0);
  splitLeft.style.transform = `translateX(-${splitOffset}vw)`;
  splitRight.style.transform = `translateX(${splitOffset}vw)`;
  splitLeft.style.opacity = splitOpacity;
  splitRight.style.opacity = splitOpacity;
  scrollHint.style.opacity = Math.max(1 - pHero * 4, 0);

  const revealProgress = Math.min(Math.max((pHero - 0.35) / 0.45, 0), 1);
  heroReveal.style.opacity = revealProgress;
  heroReveal.style.transform = `translateY(${(1 - revealProgress) * 40}px)`;

  if (window.innerWidth > 900) {
    const pHoriz = getPinProgress(horizPin);
    const maxShift = horizTrack.scrollWidth - window.innerWidth + 128;
    const currentShift = pHoriz * Math.max(maxShift, 0);
    horizTrack.style.transform = `translateX(-${currentShift}px)`;

    parallaxImgs.forEach((img) => {
      img.style.transform = `translateX(-${pHoriz * 14}%)`;
    });

    const pCurtain = getPinProgress(curtainPin);
    const c1 = Math.min(Math.max(pCurtain / 0.5, 0), 1);
    const c2 = Math.min(Math.max((pCurtain - 0.5) / 0.5, 0), 1);

    curtain1.style.clipPath = `inset(${(1 - c1) * 100}% 0 0 0)`;
    curtain2.style.clipPath = `inset(${(1 - c2) * 100}% 0 0 0)`;

    const activeIdx = pCurtain < 0.33 ? 0 : pCurtain < 0.72 ? 1 : 2;
    expSteps.forEach((step, idx) => {
      step.classList.toggle('active', idx === activeIdx);
    });
  }

  if (pHero < 0.95) chapterNum.textContent = '01';
  else if (getPinProgress(horizPin) < 0.95) chapterNum.textContent = '02';
  else if (getPinProgress(curtainPin) < 0.95) chapterNum.textContent = '03';
  else chapterNum.textContent = '04';
}

window.addEventListener('scroll', () => {
  requestAnimationFrame(updateScrollAnimations);
}, { passive: true });

updateScrollAnimations();

const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  dot.style.left = `${mouseX}px`;
  dot.style.top = `${mouseY}px`;
});

function animateCursor() {
  ringX += (mouseX - ringX) * 0.16;
  ringY += (mouseY - ringY) * 0.16;
  ring.style.left = `${ringX}px`;
  ring.style.top = `${ringY}px`;
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('[data-cursor]').forEach((el) => {
  el.addEventListener('mouseenter', () => {
    ring.classList.add('expanded');
    ring.textContent = el.dataset.cursor;
  });
  el.addEventListener('mouseleave', () => {
    ring.classList.remove('expanded');
    ring.textContent = '';
  });
});

const suiteSelect = document.getElementById('suite-select');
const nightsInput = document.getElementById('nights-input');
const stayTotal = document.getElementById('stay-total');

function calculateStay() {
  const rate = Number(suiteSelect.value);
  const nights = Math.max(1, Number(nightsInput.value) || 1);
  const total = rate * nights;
  stayTotal.textContent = `€ ${total.toLocaleString('it-IT')}`;
}

suiteSelect.addEventListener('change', calculateStay);
nightsInput.addEventListener('input', calculateStay);

document.querySelectorAll('.select-suite-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    suiteSelect.value = btn.dataset.price;
    calculateStay();
    document.getElementById('prenota').scrollIntoView({ behavior: 'smooth' });
  });
});

document.getElementById('hotel-booking-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const chosenOption = suiteSelect.options[suiteSelect.selectedIndex].dataset.name;
  const nights = nightsInput.value;
  document.getElementById('hotel-feedback').textContent =
    `Richiesta inviata per ${chosenOption} (${nights} notti). La concierge risponderà entro 2 ore.`;
});