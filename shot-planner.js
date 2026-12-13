/* A shot planner, not a camera connection. Counts are rounded up, never down. */
(() => {
  'use strict';
  const mount = document.getElementById('shot-planner');
  if (!mount || mount.querySelector('.ksp')) return;

  const words = {
    vi: {
      title: 'Cần chụp bao nhiêu ảnh?',
      duration: 'Thời lượng (giây)', fps: 'Tốc độ phát', hold: 'Số khung hình cho mỗi ảnh',
      remember: 'Nhớ lựa chọn trên máy này', unavailable: 'Trình duyệt không cho phép lưu lựa chọn.',
      copy: 'Sao chép kế hoạch', copied: 'Đã sao chép', manual: 'Hãy sao chép phần chữ đã chọn bên dưới.',
      error: 'Nhập từ 0,01 đến 3.600 giây, tối đa 2 chữ số thập phân.',
      photos: 'Ảnh cần chụp', frames: 'Khung hình xuất', first: 'Giây đầu tiên',
      scrub: 'Kéo để xem từng khung hình', photo: 'Ảnh', frame: 'Khung', last: 'Ảnh cuối',
      one: '1 ảnh', seconds: 'giây', unit: 'khung hình'
    },
    en: {
      title: 'How many photos do you need?',
      duration: 'Duration (sec)', fps: 'Playback rate', hold: 'Frames per photo',
      remember: 'Remember on this device', unavailable: 'Your browser could not save these settings.',
      copy: 'Copy shot plan', copied: 'Copied', manual: 'Copy the selected text below.',
      error: 'Enter 0.01 to 3,600 seconds, with up to 2 decimal places.',
      photos: 'Photos to take', frames: 'Output frames', first: 'First second',
      scrub: 'Drag to preview each frame', photo: 'Photo', frame: 'Frame', last: 'Last photo',
      one: '1 photo', seconds: 'seconds', unit: 'frames'
    }
  };
  const rates = [8, 10, 12, 15, 20, 24, 25, 30, 48, 50, 60];
  const key = 'kiln.shot-planner.v1';
  mount.innerHTML = `
    <section class="ksp" aria-labelledby="ksp-title">
      <div class="container ksp-layout">
        <div class="ksp-settings">
          <span class="ksp-kicker" lang="en">KILN / Shot planner</span>
          <h2 id="ksp-title" data-ksp="title"></h2>
          <div class="ksp-fields">
            <label><span data-ksp="duration"></span>
              <input id="ksp-duration" type="text" inputmode="decimal" value="5" autocomplete="off" aria-describedby="ksp-error">
            </label>
            <label><span data-ksp="fps"></span>
              <select id="ksp-fps">${rates.map(n => `<option value="${n}" ${n === 24 ? 'selected' : ''}>${n} fps</option>`).join('')}</select>
            </label>
          </div>
          <p id="ksp-error" role="alert"></p>
          <fieldset>
            <legend data-ksp="hold"></legend>
            <div class="ksp-holds">
              ${[1, 2, 3].map(n => `<label><input type="radio" name="ksp-hold" value="${n}" ${n === 2 ? 'checked' : ''}><span lang="en">On ${n}s</span></label>`).join('')}
            </div>
          </fieldset>
          <label class="ksp-save"><input type="checkbox" id="ksp-remember"><span data-ksp="remember"></span></label>
          <p role="status" class="ksp-warning"></p>
        </div>
        <div class="ksp-result">
          <dl class="ksp-counts" aria-live="polite" aria-atomic="true">
            <div><dt data-ksp="photos"></dt><dd id="ksp-poses"></dd></div>
            <div><dt data-ksp="frames"></dt><dd id="ksp-frames"></dd></div>
          </dl>
          <p class="ksp-tail" aria-live="polite"></p>
          <div class="ksp-timing">
            <div class="ksp-caption"><span data-ksp="first"></span><span class="ksp-readout"></span></div>
            <div class="ksp-arc" aria-hidden="true"></div>
            <div class="ksp-axis">
              <div class="ksp-strip" aria-hidden="true"></div>
              <input id="ksp-scrub" type="range" min="1" value="7" step="1" aria-labelledby="ksp-scrub-label">
            </div>
            <label id="ksp-scrub-label" for="ksp-scrub" data-ksp="scrub"></label>
          </div>
          <button type="button" class="ksp-copy">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a3 3 0 0 0-3-2H6a3 3 0 0 0-3 3v6a3 3 0 0 0 2 3"/>
            </svg><span data-ksp="copy"></span>
          </button>
          <span class="ksp-feedback" role="status"></span>
          <textarea hidden readonly rows="4" aria-labelledby="ksp-title"></textarea>
        </div>
      </div>
    </section>`;

  const $ = selector => mount.querySelector(selector);
  const duration = $('#ksp-duration');
  const fps = $('#ksp-fps');
  const remember = $('#ksp-remember');
  const scrub = $('#ksp-scrub');
  const copy = $('.ksp-copy');
  const fallback = $('textarea');
  const strip = $('.ksp-strip');
  const arc = $('.ksp-arc');
  const feedback = $('.ksp-feedback');
  let t, format, summary, hold;
  let storageFailed = false;

  function readDuration(text) {
    // Accept both decimal separators, including on a Vietnamese mobile keyboard.
    const value = text.trim().replace(',', '.');
    if (!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(value)) return 0;
    const hundredths = Math.round(Number(value) * 100);
    return hundredths > 0 && hundredths <= 360000 ? hundredths : 0;
  }

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved.seconds === 'string' && readDuration(saved.seconds) &&
        rates.includes(saved.fps) && [1, 2, 3].includes(saved.hold)) {
      duration.value = saved.seconds;
      fps.value = saved.fps;
      $('input[name="ksp-hold"][value="' + saved.hold + '"]').checked = true;
      remember.checked = true;
    }
  } catch (_) { /* Storage is optional. Keep the default plan. */ }

  function save() {
    try {
      if (!remember.checked) localStorage.removeItem(key);
      else if (readDuration(duration.value)) {
        localStorage.setItem(key, JSON.stringify({ seconds: duration.value, fps: +fps.value, hold }));
      }
      storageFailed = false;
    } catch (_) {
      remember.checked = false;
      storageFailed = true;
    }
    $('.ksp-warning').textContent = storageFailed ? t.unavailable : '';
  }

  function seek() {
    const frame = +scrub.value;
    const photo = Math.ceil(frame / hold);
    const label = t.frame + ' ' + frame + ' · ' + t.photo + ' ' + photo;
    scrub.setAttribute('aria-valuetext', label);
    $('.ksp-readout').textContent = label;
    arc.querySelector('.is-current')?.classList.remove('is-current');
    strip.querySelector('.is-current')?.classList.remove('is-current');
    arc.children[photo - 1]?.classList.add('is-current');
    strip.children[frame - 1]?.classList.add('is-current');
  }

  function draw(rate, total) {
    const active = Math.min(rate, total);
    const groups = Math.ceil(active / hold);
    scrub.max = Math.max(1, active);
    scrub.disabled = active < 2;
    if (!active) {
      arc.replaceChildren();
      strip.replaceChildren();
      $('.ksp-readout').textContent = '—';
      scrub.removeAttribute('aria-valuetext');
      return;
    }
    // The scrubber spans only valid frames; grey cells show unused time.
    scrub.style.width = (100 * active / rate) + '%';
    strip.replaceChildren();
    arc.replaceChildren();
    for (let i = 0; i < rate; i++) {
      const cell = document.createElement('span');
      if (i >= active) cell.className = 'is-empty';
      else if (Math.floor(i / hold) % 2) cell.className = 'is-alt';
      strip.append(cell);
    }
    for (let i = 0; i < groups; i++) {
      const dot = document.createElement('span');
      const start = i * hold;
      const center = (start + Math.min(hold, active - start) / 2) / rate;
      dot.style.left = (100 * center) + '%';
      dot.style.bottom = (4 * center * (1 - center) * 92) + '%';
      arc.append(dot);
    }
    seek();
  }

  function update() {
    const time = readDuration(duration.value);
    const rate = +fps.value;
    hold = +$('input[name="ksp-hold"]:checked').value;
    // Integer hundredths prevent phantom frames (e.g. 1.1 × 50).
    const frames = Math.ceil(time * rate / 100);
    const photos = Math.ceil(frames / hold);
    const remainder = frames % hold;
    const unit = n => t === words.en && n === 1 ? 'frame' : t.unit;
    const tail = remainder ? t.last + ': ' + remainder + ' ' + unit(remainder) : '';
    const seconds = t === words.en && time === 100 ? 'second' : t.seconds;

    duration.setAttribute('aria-invalid', String(!time));
    $('#ksp-error').textContent = time ? '' : t.error;
    $('#ksp-frames').textContent = time ? format.format(frames) : '—';
    $('#ksp-poses').textContent = time ? format.format(photos) : '—';
    $('.ksp-tail').textContent = time ? tail || t.one + ' = ' + hold + ' ' + unit(hold) : '';
    draw(rate, frames);
    copy.disabled = !time;
    feedback.textContent = '';
    fallback.hidden = true;
    fallback.value = '';
    summary = [
      'KILN StopMotion · ' + format.format(time / 100) + ' ' + seconds + ' · ' + rate + ' fps · On ' + hold + 's',
      t.photos + ': ' + format.format(photos),
      t.frames + ': ' + format.format(frames),
      tail
    ].filter(Boolean).join('\n');
  }

  async function copyPlan() {
    const text = summary;
    try {
      await navigator.clipboard.writeText(text);
      if (text !== summary) return;
      fallback.hidden = true;
      feedback.textContent = t.copied;
    } catch (_) {
      if (text !== summary) return;
      feedback.textContent = t.manual;
      fallback.value = text;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
    }
  }

  function translate() {
    const english = /^en\b/i.test(document.documentElement.lang);
    t = english ? words.en : words.vi;
    format = new Intl.NumberFormat(english ? 'en-US' : 'vi-VN');
    mount.querySelectorAll('[data-ksp]').forEach(el => { el.textContent = t[el.dataset.ksp]; });
    $('.ksp-warning').textContent = storageFailed ? t.unavailable : '';
    update();
  }

  $('.ksp-settings').addEventListener('input', event => {
    if (event.target !== remember) update();
    if (event.target === remember || remember.checked) save();
  });
  scrub.addEventListener('input', seek);
  copy.addEventListener('click', copyPlan);
  translate();
  new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
