'use strict';

// State
const state = {
  dir: 'up',
  width: 100,
  height: 100,
  color: '#ff6b6b'
};

// DOM Elements
const $ = id => document.getElementById(id);
const triangle = $('triangle');
const code = $('code');
const copyBtn = $('copy');
const toast = $('toast');
const themeToggle = $('theme-toggle');
const dirButtons = document.querySelectorAll('.d-btn');

// Slider/Number inputs
const widthSlider = $('w');
const widthNumber = $('wn');
const heightSlider = $('h');
const heightNumber = $('hn');
const colorPicker = $('c');
const colorHex = $('ch');

// Toast notification
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}

// Update triangle and code
function update() {
  const { dir, width, height, color } = state;
  let borderWidth, borderColor;
  
  switch (dir) {
    case 'up':
      borderWidth = `0 ${width / 2}px ${height}px ${width / 2}px`;
      borderColor = `transparent transparent ${color} transparent`;
      break;
    case 'right':
      borderWidth = `${height / 2}px 0 ${height / 2}px ${width}px`;
      borderColor = `transparent transparent transparent ${color}`;
      break;
    case 'down':
      borderWidth = `${height}px ${width / 2}px 0 ${width / 2}px`;
      borderColor = `${color} transparent transparent transparent`;
      break;
    case 'left':
      borderWidth = `${height / 2}px ${width}px ${height / 2}px 0`;
      borderColor = `transparent ${color} transparent transparent`;
      break;
  }
  
  triangle.style.borderWidth = borderWidth;
  triangle.style.borderColor = borderColor;
  
  const cssCode = `.triangle {
  width: 0;
  height: 0;
  border-style: solid;
  border-width: ${borderWidth};
  border-color: ${borderColor};
}`;
  code.value = cssCode;
}

// Sync slider and number inputs
function syncSliderNumber(slider, number) {
  const value = parseInt(slider.value, 10);
  number.value = value;
  return value;
}

// Direction buttons
dirButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    dirButtons.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    state.dir = btn.dataset.dir;
    update();
  });
});

// Width inputs
[widthSlider, widthNumber].forEach(input => {
  input.addEventListener('input', () => {
    const value = input === widthSlider 
      ? syncSliderNumber(widthSlider, widthNumber)
      : syncSliderNumber(widthNumber, widthSlider);
    state.width = value;
    update();
  });
});

// Height inputs
[heightSlider, heightNumber].forEach(input => {
  input.addEventListener('input', () => {
    const value = input === heightSlider 
      ? syncSliderNumber(heightSlider, heightNumber)
      : syncSliderNumber(heightNumber, heightSlider);
    state.height = value;
    update();
  });
});

// Color picker
colorPicker.addEventListener('input', () => {
  state.color = colorPicker.value;
  colorHex.value = colorPicker.value;
  update();
});

// Color hex input
colorHex.addEventListener('input', () => {
  const value = colorHex.value;
  if (/^#[0-9a-f]{6}$/i.test(value)) {
    state.color = value;
    colorPicker.value = value;
    update();
  }
});

// Copy button
copyBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(code.value)
    .then(() => showToast('✅ コピーしました'))
    .catch(() => {
      code.select();
      document.execCommand('copy');
      showToast('✅ コピーしました');
    });
});

// Theme toggle
function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
}

function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    setTheme(savedTheme);
  } else {
    setTheme(getSystemTheme());
  }
}

themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  setTheme(newTheme);
});

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
  if (!localStorage.getItem('theme')) {
    setTheme(e.matches ? 'light' : 'dark');
  }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  update();
  
  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('service-worker.js')
        .catch(() => {});
    });
  }
});