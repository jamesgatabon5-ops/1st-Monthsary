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

const MUSIC_TARGET_VOLUME = 0.40;
const MUSIC_FADE_MS = 7500;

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

// ---------- Letter slide sequence (FLIP animation) ----------
// Letter 1 is visible from the start. Each "next letter" button reveals
// the next card: the letters already on stage slide left to make room,
// and the new one slides in from the right, and the whole row stays
// centered throughout because the stage is a centered flexbox.
const lettersStage = document.getElementById('letters-stage');
const letterEls = [
  document.getElementById('letter-1'),
  document.getElementById('letter-2'),
  document.getElementById('letter-3'),
];
const nextButtons = [
  document.getElementById('next-1'),
  document.getElementById('next-2'),
];

function revealLetter(index) {
  const target = letterEls[index];
  if (!target || !target.hidden) return;

  // FIRST: record current on-screen position of every letter already visible
  const visibleBefore = letterEls.filter((l) => !l.hidden);
  const firstRects = new Map();
  visibleBefore.forEach((l) => firstRects.set(l, l.getBoundingClientRect()));

  // Reveal the new letter and let layout settle (this is the "LAST" step).
  // Every letter stays the same size as letter 1 — only positions move.
  target.hidden = false;

  const visibleAfter = letterEls.filter((l) => !l.hidden);

  // INVERT: instantly offset every card back to where it used to be
  // (both axes, in case a card wraps to a new row on a narrow screen),
  // and start the incoming card off to the right and invisible
  visibleAfter.forEach((l) => {
    l.classList.remove('animating');
    if (firstRects.has(l)) {
      const first = firstRects.get(l);
      const last = l.getBoundingClientRect();
      const dx = first.left - last.left;
      const dy = first.top - last.top;
      l.style.transform = `translate(${dx}px, ${dy}px)`;
      l.style.opacity = '1';
    } else {
      l.style.transform = 'translate(60px, 0)';
      l.style.opacity = '0';
    }
  });

  // Force a reflow so the instant offset above is committed before we
  // animate away from it
  void lettersStage.offsetWidth;

  // PLAY: animate every visible card to its natural, centered position
  requestAnimationFrame(() => {
    visibleAfter.forEach((l) => {
      l.classList.add('animating');
      l.style.transform = 'translate(0, 0)';
      l.style.opacity = '1';
    });
  });

  setTimeout(() => {
    visibleAfter.forEach((l) => l.classList.remove('animating'));
  }, 800);
}

nextButtons[0].addEventListener('click', () => {
  revealLetter(1);
  nextButtons[0].classList.add('used');
});

nextButtons[1].addEventListener('click', () => {
  revealLetter(2);
  nextButtons[1].classList.add('used');
  continueBtn.classList.add('visible');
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