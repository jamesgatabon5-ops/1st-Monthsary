// ---------- Starfield ----------
const starContainer = document.getElementById('stars');
const starCount = 60;

for (let i = 0; i < starCount; i++) {
  const star = document.createElement('span');
  star.className = 'star';
  star.style.left = Math.random() * 100 + 'vw';
  star.style.top = Math.random() * 100 + 'vh';
  star.style.animationDuration = (2 + Math.random() * 4) + 's';
  star.style.animationDelay = (Math.random() * 4) + 's';
  starContainer.appendChild(star);
}

// ---------- Set the mood: fade-in music, then reveal envelope ----------
const moodGate = document.getElementById('mood-gate');
const moodBtn = document.getElementById('mood-btn');
const envelopeReveal = document.getElementById('envelope-reveal');
const bgm = document.getElementById('bgm');

const MUSIC_TARGET_VOLUME = 0.55;
const MUSIC_FADE_MS = 2500;

function fadeInMusic() {
  bgm.volume = 0;
  const playPromise = bgm.play();
  if (playPromise && playPromise.catch) {
    playPromise.catch(() => {
      // Autoplay was blocked or the file is missing — fail silently,
      // the reveal still proceeds either way.
    });
  }

  const steps = 30;
  const stepTime = MUSIC_FADE_MS / steps;
  let current = 0;
  const fade = setInterval(() => {
    current++;
    bgm.volume = Math.min(MUSIC_TARGET_VOLUME, (MUSIC_TARGET_VOLUME * current) / steps);
    if (current >= steps) clearInterval(fade);
  }, stepTime);
}

moodBtn.addEventListener('click', () => {
  fadeInMusic();
  moodGate.classList.add('leaving');
  envelopeReveal.classList.add('visible');
});

// ---------- Scene flow ----------
const envelope = document.getElementById('envelope');
const sceneLetter = document.getElementById('scene-letter');
const continueBtn = document.getElementById('continue-btn');
const sceneMilestones = document.getElementById('scene-milestones');

envelope.addEventListener('click', () => {
  envelope.classList.add('opened');
  setTimeout(() => {
    sceneLetter.classList.add('visible');
    sceneLetter.scrollIntoView({ behavior: 'smooth' });
  }, 550);
});

continueBtn.addEventListener('click', () => {
  sceneMilestones.classList.add('visible');
  sceneMilestones.scrollIntoView({ behavior: 'smooth' });
});

// ---------- Milestone flip cards ----------
const cards = document.querySelectorAll('.card');
const footerNote = document.querySelector('.footer-note');
let flippedCount = 0;

cards.forEach((card) => {
  card.addEventListener('click', () => {
    if (!card.classList.contains('flipped')) {
      card.classList.add('flipped');
      flippedCount++;
      if (flippedCount === cards.length) {
        footerNote.classList.add('visible');
      }
    }
  });
});