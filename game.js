const $ = s => document.querySelector(s);
const page = document.body.dataset.page;
const total = 5;
const getDone = () => Number(localStorage.getItem('ciq_done') || 0);
const setDone = n => localStorage.setItem('ciq_done', String(n));

function progress() {
  const done = getDone(), current = Number(page) || 0;
  const fill = $('#progressFill'), label = $('#progressLabel'), count = $('#progressCount');
  if (fill) fill.style.width = (done / total * 100) + '%';
  if (label) label.textContent = `DÉFI ${current} / 5`;
  if (count) count.textContent = `${done} / 5 réussis`;
}

function addLeaves() {
  const decorations = ['✨', '❄️', '🌴'];
  for (let i = 0; i < 12; i++) {
    const e = document.createElement('span');
    e.className = 'falling';
    e.textContent = decorations[Math.floor(Math.random() * decorations.length)];
    e.style.left = (Math.random() * 100) + '%';
    e.style.animationDuration = (9 + Math.random() * 10) + 's';
    e.style.animationDelay = (-Math.random() * 15) + 's';
    e.style.fontSize = (13 + Math.random() * 13) + 'px';
    document.body.append(e);
  }
}

let soundOn = localStorage.getItem('ciq_sound') !== 'off';
let audioCtx = null;
let bgTimer = null;
let bgStep = 0;

function getAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function tone(freq = 620, duration = 0.09, type = 'sine') {
  if (!soundOn) return;
  try {
    const ctx = getAudio();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + duration);
  } catch (e) {}
}

const christmasNotes = [659, 784, 880, 784, 659, 587, 523, 587, 659, 784, 659, 587, 523, 587, 659, 523];

function playBackgroundNote() {
  if (!soundOn) {
    bgTimer = null;
    return;
  }
  try {
    const ctx = getAudio();
    const freq = christmasNotes[bgStep % christmasNotes.length];
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.55);
  } catch (e) {}
  bgStep++;
  bgTimer = setTimeout(playBackgroundNote, 520);
}

function startBackgroundMusic() {
  if (!soundOn || bgTimer !== null) return;
  bgStep = 0;
  playBackgroundNote();
}

function stopBackgroundMusic() {
  if (bgTimer !== null) {
    clearTimeout(bgTimer);
    bgTimer = null;
  }
}

function setupSound() {
  const b = $('#soundToggle');
  if (!b) return;
  const draw = () => { b.textContent = soundOn ? '♫ MUSIC ON' : '♫ MUSIC OFF'; };
  draw();
  
  b.addEventListener('click', () => {
    getAudio();
    if (!soundOn) {
      soundOn = true;
      localStorage.setItem('ciq_sound', 'on');
      draw();
      startBackgroundMusic();
    } else {
      soundOn = false;
      localStorage.setItem('ciq_sound', 'off');
      stopBackgroundMusic();
      draw();
    }
  });

  const startOnInteraction = () => {
    if (soundOn && bgTimer === null) {
      getAudio();
      startBackgroundMusic();
    }
    document.removeEventListener('pointerdown', startOnInteraction);
    document.removeEventListener('touchstart', startOnInteraction);
    document.removeEventListener('keydown', startOnInteraction);
  };
  
  document.addEventListener('pointerdown', startOnInteraction, { once: true });
  document.addEventListener('touchstart', startOnInteraction, { once: true });
  document.addEventListener('keydown', startOnInteraction, { once: true });
}

function unlockNext() {
  const n = Number(page);
  if (n > getDone()) setDone(n);
  progress();
  const box = $('#successBox');
  if (box) box.classList.add('show');
  const next = $('#nextBtn');
  if (next) next.hidden = false;
  tone(784, 0.15);
  setTimeout(() => tone(988, 0.22), 130);
}

function setupCommon() {
  addLeaves();
  setupSound();
  progress();
  const hint = $('#hintBtn'), hintBox = $('#hintBox');
  if (hint && hintBox) {
    hint.addEventListener('click', () => {
      hintBox.classList.toggle('show');
      tone(440);
    });
  }
  const next = $('#nextBtn');
  if (next) {
    next.addEventListener('click', () => {
      document.body.classList.add('leaving');
      tone(660);
      setTimeout(() => location.href = next.dataset.href, 260);
    });
  }
}

function feedback(msg, good = false) {
  const f = $('#feedback');
  if (f) {
    f.textContent = msg;
    f.className = 'feedback ' + (good ? 'good' : 'bad');
  }
}

function start() {
  const b = $('#startBtn');
  if (b) b.addEventListener('click', () => {
    localStorage.setItem('ciq_done', '0');
    location.href = 'challenge-1.html';
  });
  const again = $('#againBtn');
  if (again) again.addEventListener('click', () => {
    localStorage.setItem('ciq_done', '0');
    location.href = 'index.html';
  });
}

function stars() {
  const grid = $('#starGrid'), count = $('#starCount');
  let found = 0;
  const items = ['🎁', '🔔', '⭐', '🎄', '🟢', '🕯️', '⭐', '🧦', '🎀', '⭐', '🍬', '🟡', '⭐', '🎅', '🛎️', '⭐', '🧸', '🎄', '🎁', '🔴'];
  items.sort(() => Math.random() - 0.5);
  items.forEach((v, i) => {
    const b = document.createElement('button');
    b.className = 'tile';
    b.textContent = v;
    b.setAttribute('aria-label', 'Décoration');
    b.addEventListener('click', () => {
      if (b.disabled) return;
      if (v === '⭐') {
        b.classList.add('found');
        b.textContent = '✨';
        b.disabled = true;
        found++;
        count.textContent = found;
        if (found === 5) {
          feedback('Bravo ! Les cinq étoiles sont retrouvées !', true);
          unlockNext();
        } else {
          feedback('Bien joué ! Continue ta recherche.', true);
        }
        tone(720);
      } else {
        b.animate([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], { duration: 180 });
        feedback('Pas celle-ci ! Essaie une autre décoration.');
        tone(220);
      }
    });
    grid.append(b);
  });
}

function gifts() {
  const colors = [['Bleu', '#3b8fca'], ['Vert', '#2b9b68'], ['Rouge', '#d93636'], ['Or', '#e5b12d']];
  const grid = $('#giftGrid');
  colors.forEach(([name, color], i) => {
    const b = document.createElement('button');
    b.className = 'gift-choice';
    b.innerHTML = `<span class="gift-box">🎁<i class="ribbon" style="background:${color}"></i></span><span>Cadeau ${i + 1}</span>`;
    b.addEventListener('click', () => {
      if (i === 2) {
        feedback('Exactement ! Tu as trouvé le ruban rouge !', true);
        unlockNext();
      } else {
        feedback('Pas encore ! Observe bien la couleur du ruban.');
        tone(220);
      }
    });
    grid.append(b);
  });
}

function animals() {
  const data = [['🦎', 'Le gecko'], ['🐢', 'La tortue'], ['🦜', 'Le perroquet'], ['🦀', 'Le crabe'], ['🐒', 'Le petit singe'], ['🦔', 'Le hérisson']];
  const grid = $('#animalGrid');
  data.forEach(([emoji, name], i) => {
    const b = document.createElement('button');
    b.className = 'animal-choice';
    b.innerHTML = `<span class="animal">${emoji}${i === 4 ? '<span class="sunglasses">🕶️</span>' : ''}</span><span>${name}</span>`;
    b.addEventListener('click', () => {
      if (i === 4) {
        feedback('Bien observé ! Cet animal profite du soleil avec ses lunettes.', true);
        unlockNext();
      } else {
        feedback('Ce n’est pas lui ! Cherche celui qui a des lunettes.');
        tone(220);
      }
    });
    grid.append(b);
  });
}

function hiddenObject() {
  const target = $('#hiddenTarget');
  if (!target) return;
  target.style.left = '24%';
  target.style.top = '59%';
  target.style.width = '48px';
  target.style.height = '48px';
  target.addEventListener('click', () => {
    feedback('Trouvé ! La petite clochette était bien cachée.', true);
    target.style.background = '#ffffff88';
    target.textContent = '🔔';
    unlockNext();
  });
}

function symbols() {
  const data = [['🎄', 'Sapin'], ['🎁', 'Cadeau'], ['🎆', 'Feu d’artifice'], ['🔔', 'Clochette'], ['⭐', 'Étoile'], ['🕯️', 'Bougie'], ['🎀', 'Ruban'], ['🧦', 'Chaussette']];
  const grid = $('#symbolGrid');
  data.forEach(([emoji, name], i) => {
    const b = document.createElement('button');
    b.className = 'symbol-choice';
    b.innerHTML = `<span>${emoji}</span><span>${name}</span>`;
    b.addEventListener('click', () => {
      if (i === 2) {
        feedback('Mission accomplie ! Tu as retrouvé le feu d’artifice secret !', true);
        unlockNext();
        setTimeout(() => location.href = 'final.html', 1400);
      } else {
        feedback('Pas encore ! Cherche le symbole qui éclate dans le ciel.');
        tone(220);
      }
    });
    grid.append(b);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupCommon();
  start();
  if (page === '1') stars();
  if (page === '2') gifts();
  if (page === '3') animals();
  if (page === '4') hiddenObject();
  if (page === '5') symbols();
  
  const n = Number(page);
  if (n && getDone() < n - 1) {
    const game = $('#gameContent');
    if (game) {
      game.innerHTML = '<div class="locked"><div class="lock">🔒</div><h2>Défi verrouillé</h2><p>Réussis le défi précédent pour continuer ton aventure.</p><a class="btn" href="' + (n === 1 ? 'index.html' : `challenge-${n - 1}.html`) + '">GO BACK</a></div>';
    }
  }
  if (page === 'final' && getDone() < 5) {
    location.replace('challenge-5.html');
  }
});
