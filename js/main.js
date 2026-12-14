import { readStep, stopReading, localVoice } from './voice.js';
import { CubeView } from './cube-renderer.js';
import { Sequencer } from './cube-animation.js';
import { $, toast, showMenu, navigation, close, routeList, btn } from './ui.js';
import { prefs, data, save } from './storage.js';
import { sound, unlock } from './audio.js';
import { home } from './home.js';
const view = new CubeView(),
  queue = new Sequencer(view);
const pages = {
  solver: () => import('./color-editor.js'),
  simulasi: () => import('./play.js'),
  belajar: () => import('./learning.js'),
  tantangan: () => import('./challenge.js'),
  timer: () => import('./timer.js'),
  statistik: () => import('./statistics.js'),
  pengaturan: () => import('./settings.js'),
};
let current = {},
  route,
  epoch = 0,
  start = 0,
  installEvent,
  waitingWorker;
function applyTheme() {
  document.documentElement.dataset.theme = prefs.theme;
  document.documentElement.dataset.motion = prefs.motion ? 'on' : 'off';
  $('meta[name="theme-color"]').content = prefs.theme === 'dark' ? '#080e1e' : '#f4f7fd';
}
function track() {
  if (start) {
    data.practice += Math.round(performance.now() - start);
    save();
  }
  start =
    !document.hidden &&
    ['simulasi', 'belajar', 'timer', 'tantangan', 'solver'].includes(route) &&
    ($('#viewport') || $('#pad'))
      ? performance.now()
      : 0;
}
function error(e) {
  console.error(e);
  toast(e.message || 'Terjadi kendala. Muat ulang untuk mencoba lagi.', 5100);
}
queue.onError = error;
document.addEventListener('fullscreenchange', () => {
  const button = $('[data-act=expand]');
  if (button) button.title = document.fullscreenElement ? 'Keluar dari layar penuh' : 'Layar penuh';
});
function expand() {
  const stage = $('.stage');
  if (!stage) return;
  if (document.fullscreenElement) {
    document.exitFullscreen();
    return;
  }
  if (stage.classList.contains('expanded')) stage.classList.remove('expanded');
  else if (stage.requestFullscreen)
    stage.requestFullscreen().catch(() => stage.classList.add('expanded'));
  else stage.classList.add('expanded');
}
async function navigate() {
  const seq = ++epoch;
  track();
  start = 0;
  stopReading();
  current.destroy?.();
  current = {};
  queue.cancel();
  view.mount(null, 'none', prefs);
  view.onPaint = null;
  view.onTurn = null;
  close();
  toast('');
  window.scrollTo(0, 0);
  let [to, arg] = location.hash.slice(1).split('/');
  route = Object.hasOwn(pages, to) ? to : 'beranda';
  applyTheme();
  navigation(route);
  const title = routeList.find(([r]) => r === route)?.[1] || 'Pengaturan';
  document.title = route === 'beranda' ? 'RubikPro 3D' : title + ' · RubikPro 3D';
  const app = {
    view,
    queue,
    navigate,
    live: () => seq === epoch,
    install: () => installEvent,
    worker: () => waitingWorker,
    refresh: applyTheme,
  };
  if (route === 'beranda') current = home(app);
  else {
    const mod = await pages[route]();
    if (seq !== epoch) return;
    current = mod.page(app, arg) || {};
  }
  $('#splash')?.remove();
  track();
  if ($('.work') && matchMedia('(orientation:landscape) and (max-height:550px)').matches)
    requestAnimationFrame(() => {
      if (seq === epoch) $('.work')?.scrollIntoView({ block: 'start' });
    });
}
document.addEventListener('click', async (e) => {
  const target = e.target.closest('[data-act],a');
  if (!target || target.disabled) return;
  const act = target.dataset.act;
  if (act !== 'turn' && act !== 'tap') sound('click');
  if (target.tagName === 'A') {
    if (target.hash === location.hash) close();
    return;
  }
  try {
    if (act !== 'speak') stopReading();
    switch (act) {
      case 'speak': {
        const cue = target.closest('.simpleCue');
        if (prefs.sound)
          readStep(cue.querySelector('h2').innerText, prefs.volume, () =>
            toast('Suara belum tersedia. Ikuti tanda panah pada Rubik.'),
          );
        break;
      }
      case 'sound':
        prefs.sound = !prefs.sound;
        save();
        if ($('[data-pref=sound]')) $('[data-pref=sound]').checked = prefs.sound;
        navigation(route);
        if (prefs.sound) sound('turn');
        const listen = $('.simpleCue .listen');
        if (listen) listen.hidden = !prefs.sound;
        break;
      case 'theme':
        prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
        applyTheme();
        navigation(route);
        save();
        current.theme?.();
        break;
      case 'menu':
        showMenu();
        break;
      case 'close':
        close();
        break;
      case 'cameraReset':
        view.reset();
        break;
      case 'expand':
        expand();
        break;
      case 'reload-page':
        current.hide?.();
        location.reload();
        break;
      case 'apply-update':
        if (waitingWorker) {
          current.hide?.();
          waitingWorker.postMessage('activate');
          target.disabled = true;
          target.textContent = 'Memperbarui…';
          setTimeout(() => {
            if (!target.isConnected) return;
            target.disabled = false;
            target.dataset.act = 'reload-page';
            target.textContent = 'Muat ulang';
          }, 5000);
        }
        break;
      default:
        await current.action?.(act, target);
    }
  } catch (e) {
    error(e);
  }
});
document.addEventListener('change', (e) => {
  const target = e.target;
  if (target.id === 'speed') {
    prefs.speed = Number(target.value);
    save();
  }
  if (target.dataset.pref) {
    prefs[target.dataset.pref] =
      target.type === 'checkbox'
        ? target.checked
        : target.type === 'range'
          ? Number(target.value)
          : target.value;
    save();
    applyTheme();
    navigation(route);
  }
  current.change?.(target);
});
document.addEventListener('pointerdown', unlock, { passive: true });
document.addEventListener('keydown', (e) => {
  if (
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    e.target.matches('input,select,textarea,[contenteditable]') ||
    $('#sheet').open
  )
    return;
  unlock();
  if (e.key === 'Escape') $('.stage')?.classList.remove('expanded');
  else if (e.repeat && e.code === 'Space') e.preventDefault();
  else if (!e.repeat) current.key?.(e);
});
document.addEventListener('storagefail', () =>
  toast('Penyimpanan tidak tersedia. Ekspor progres dari Pengaturan.', 6000),
);
document.addEventListener('visibilitychange', () => {
  track();
  if (document.hidden) {
    stopReading();
    current.hide?.();
  }
});
window.addEventListener('pagehide', (e) => {
  track();
  start = 0;
  current.hide?.();
  if (!e.persisted) view.dispose();
});
window.addEventListener('hashchange', () => navigate().catch(error));
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvent = e;
});
window.addEventListener('appinstalled', () => {
  installEvent = null;
  toast('Aplikasi terpasang.');
});
setInterval(track, 30000);
if ('serviceWorker' in navigator) {
  let reload = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reload) location.reload();
  });
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then((reg) => {
      function check() {
        if (
          !reg.waiting ||
          !reg.active ||
          reg.active.scriptURL !== navigator.serviceWorker.controller?.scriptURL
        )
          return;
        waitingWorker = reg.waiting;
        const el = $('#update');
        el.hidden = false;
        el.innerHTML =
          '<div class="row">Versi baru tersedia.' +
          btn('apply-update', 'Perbarui', 'RefreshCw', 'primary') +
          btn('later', 'Nanti') +
          '</div>';
        el.onclick = (e) => {
          if (e.target.closest('[data-act=apply-update]')) reload = true;
          if (e.target.closest('[data-act=later]')) el.hidden = true;
        };
      }
      check();
      reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', check));
    })
    .catch(() => toast('Mode offline belum siap. Periksa koneksi lalu muat ulang.'));
}
localVoice(globalThis.speechSynthesis);
navigate().catch(error);
