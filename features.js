(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const pad = number => String(number).padStart(2, '0');
  const choose = (vi, en) => lang === 'vi' ? vi : en;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 800px)');
  const menu = $('#menu');
  const navigation = $('#navigation');
  const stage = $('#stage');
  const controls = $('#controls');
  const strip = $('.mode-list');
  const panel = $('#panel');
  let lang = 'vi';
  try { if (localStorage.getItem('daa-lang') === 'en') lang = 'en'; } catch { /* Storage may be unavailable. */ }

  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
  }
  menu.addEventListener('click', () => {
    const open = navigation.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    if (open) navigation.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && !navigation.contains(event.target)) closeMenu();
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target) && !navigation.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      closeMenu();
      menu.focus();
    }
  });

  // A shallow dolly move is confined to the header illustration. The tools never move under the pointer.
  const space = $('.space');
  const rig = $('#heroRig');
  let pointerX = 0, pointerY = 0, pending = false;
  function positionRig() {
    pending = false;
    if (reduce.matches) {
      rig.removeAttribute('style');
      return;
    }
    const bounds = space.getBoundingClientRect();
    const depth = Math.min(1, Math.max(0, (100 - bounds.top) / bounds.height));
    rig.style.setProperty('--rx', (pointerY * -5 + depth * 6) + 'deg');
    rig.style.setProperty('--ry', (pointerX * 8 + depth * -9) + 'deg');
    rig.style.setProperty('--z', (depth * 44) + 'px');
    rig.style.setProperty('--dy', (depth * 30) + 'px');
  }
  function queueRig() {
    if (!pending) { requestAnimationFrame(positionRig); pending = true; }
  }
  space.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduce.matches) return;
    const rect = space.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) / rect.width - 0.5;
    pointerY = (event.clientY - rect.top) / rect.height - 0.5;
    queueRig();
  });
  space.addEventListener('pointerleave', () => { pointerX = pointerY = 0; queueRig(); });
  window.addEventListener('scroll', queueRig, {passive: true});
  window.addEventListener('resize', queueRig);
  reduce.addEventListener('change', queueRig);
  queueRig();

  const demos = {
    remote: {
      name: ['Xem từ xa', 'Remote preview'],
      title: ['Xem trước trên điện thoại', 'Preview on your phone'],
      help: ['Thử kết nối, rồi kéo thanh phát trên máy tính. Điện thoại sẽ hiển thị đúng khung bạn chọn.', 'Connect, then scrub the computer timeline. The phone mirrors the frame you select.'],
      icon: 'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2Zm3 16h2M9 10q3-3 6 0m-4 2q1-1 2 0'
    },
    android: {
      name: ['Camera Android', 'Android camera'],
      title: ['Dùng Android làm máy ảnh', 'Shoot with an Android phone'],
      help: ['Kết nối, dịch mô hình rồi chụp. Ảnh đi từ điện thoại vào Take trên máy tính. Chụp hai lần để phát lại.', 'Connect, move the model and shoot. Each image goes from the phone into your Take. Capture two frames for playback.'],
      icon: 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2Zm2 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm2 11h2'
    },
    camera: {
      name: ['Máy ảnh', 'Cameras'],
      title: ['Chụp từ máy ảnh', 'Capture from a camera'],
      help: ['Chọn hãng rồi chụp thử vào Take. Kết nối, Live View và điều khiển phụ thuộc vào mẫu máy và hệ điều hành.', 'Select a brand, then capture a test frame. Connectivity, Live View and controls depend on the model and operating system.'],
      icon: 'M3 7h4l2-3h6l2 3h4q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2Zm5 6a4 4 0 1 0 8 0 4 4 0 1 0-8 0Z'
    },
    folders: {
      name: ['Quản lý file', 'File management'],
      title: ['Từ Production đến Take', 'From Production to Take'],
      help: ['Mở dự án, chọn một cảnh rồi mở lần quay. Mỗi Take lưu riêng các khung hình để bạn dễ tìm lại.', 'Open a production, then a scene, then a take. Each take keeps its own frames together.'],
      icon: 'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Zm1 4h18'
    },
    onion: {
      name: ['Onion Skin', 'Onion Skin'],
      title: ['So hai khung hình', 'Compare two poses'],
      help: ['Kéo thanh trượt để làm mờ hoặc hiện rõ khung trước. So hai mũi máy bay để canh bước dịch tiếp theo.', 'Fade the previous frame in or out. Compare the two plane noses to plan the next move.'],
      icon: 'M12 3 2 8l10 5 10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5'
    },
    guide: {
      name: ['Motion Guide', 'Motion Guide'],
      title: ['Căn nhịp theo đường bay', 'Plan the flight path'],
      help: ['Đổi nhịp rồi bấm phát. Mỗi chấm là một vị trí cần chụp. Các chấm càng gần nhau, máy bay di chuyển càng chậm.', 'Switch timing and play. Each dot marks a pose to capture. Closer dots mean slower movement.'],
      icon: 'M6 19h9a4 4 0 0 0 0-8H8a3 3 0 0 1 0-6h10m-3-3 3 3-3 3M2 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0'
    },
    xsheet: {
      name: ['X-Sheet', 'X-Sheet'],
      title: ['Giữ một dáng lâu hơn', 'Hold a pose for longer'],
      help: ['Thử giữ mỗi dáng trong 1, 2 hoặc 3 khung rồi phát lại. Cùng số dáng, thời gian giữ càng lâu thì cảnh càng dài.', 'Hold each pose for 1, 2 or 3 frames and play. Longer holds stretch the shot without adding poses.'],
      icon: 'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm4 0v18M3 9h18M3 15h18'
    },
    chroma: {
      name: ['Tách nền xanh', 'Chroma Key'],
      title: ['Tách nền xanh (Chroma Key)', 'Remove the green screen'],
      help: ['So ảnh gốc và kết quả. Kéo ngưỡng tách nền, rồi thử nền trong suốt hoặc đổi sang nền mẫu.', 'Compare the source and result. Adjust the key strength, then try transparency or switch to a sample backdrop.'],
      icon: 'M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6m-4-8h.01'
    },
    preview: {
      name: ['Xem trước & xuất', 'Preview & export'],
      title: ['Chọn khung trước khi xuất', 'Frame your final cut'],
      help: ['Kéo đầu phát, chọn khung ngang hoặc dọc rồi bấm xem thử. Mô phỏng chỉ cho thấy vùng ảnh sẽ giữ lại, không tạo tệp.', 'Scrub, choose a landscape or portrait frame and preview the crop. This simulation shows the framing without writing a file.'],
      icon: 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm6 4 6 4-6 4Z'
    }
  };

  const keys = Object.keys(demos);
  const frames = 12;
  const limit = 12;
  const poses = 6;
  const tabs = keys.map(key => {
    const tab = document.createElement('button');
    tab.className = 'mode';
    tab.id = 'mode-' + key;
    tab.dataset.mode = key;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'panel');
    tab.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + demos[key].icon + '"/></svg><span></span>';
    strip.appendChild(tab);
    return tab;
  });

  let mode = 'remote', state, timer;
  function fresh() {
    return {
      frame: mode === 'preview' ? 5 : 0, connected: false, images: [], brand: 'Sony', depth: 0, opacity: 45,
      ease: false, hold: 1, format: '16:9', crop: false, playing: false, paused: false,
      // The capture source and playback cursor are independent.
      pose: 0, keyEnabled: true, keyStrength: 62, replacement: 'clear'
    };
  }

  // Only fixed internal labels are used in templates. No markup is generated from URL or storage values.
  const svg = (content, box = '0 0 800 320') =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + box + '" focusable="false">' + content + '</svg>';
  const badge = (x, y, title, size = 20, color = '#dbeafe') =>
    '<text x="' + x + '" y="' + y + '" fill="' + color + '" font-size="' + size + '" font-weight="700" text-anchor="middle">' + title + '</text>';
  const at = fraction => ({
    x: 86 + 474 * fraction,
    y: 189 - 70 * Math.sin(Math.PI * fraction),
    tilt: -20 * Math.cos(Math.PI * fraction)
  });
  function plane(fraction, opacity = 1) {
    const point = at(fraction);
    return '<use href="#glider" opacity="' + opacity + '" transform="translate(' + point.x + ' ' + point.y + ') rotate(' + point.tilt + ')"/>';
  }
  function scene(fraction, decor = '', portrait = false) {
    return '<svg viewBox="' + (portrait ? '219 0 202 360' : '0 0 640 360') + '" width="100%" height="100%" overflow="hidden">' +
      '<use href="#set"/>' + decor + plane(fraction) + '</svg>';
  }
  const shot = (x, y, width, height, fraction) =>
    '<svg x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '">' + scene(fraction) + '</svg>';
  function monitor(fraction, title) {
    const image = fraction == null
      ? '<rect x="40" y="27" width="416" height="234" rx="4" fill="#233866"/>' + badge(248, 150, choose('Chờ ảnh đầu tiên', 'Waiting for a frame'), 24)
      : shot(40, 27, 416, 234, fraction);
    return '<rect x="27" y="12" width="442" height="281" rx="17" fill="#15234a"/>' + image +
      '<rect x="4" y="292" width="489" height="12" rx="6" fill="#7791bb"/>' + badge(248, 284, title, 19);
  }
  function phone(fraction, title) {
    return '<rect x="610" y="8" width="164" height="304" rx="26" fill="#132348" stroke="#7493bb" stroke-width="3"/>' +
      '<rect x="664" y="26" width="56" height="6" rx="3" fill="#4e638c"/>' + badge(692, 79, title, 19) +
      (fraction == null ? badge(692, 158, choose('Chờ kết nối', 'Offline'), 20, '#a1b5d8') : shot(617, 105, 150, 84.375, fraction)) +
      '<circle cx="692" cy="246" r="22" fill="none" stroke="#a9c6fa" stroke-width="2"/>' +
      (mode === 'android' ? '<circle cx="692" cy="246" r="15" fill="#f25060"/>' : '<path d="M686 236v20l17-10Z" fill="white"/>');
  }
  function camera() {
    return '<rect x="595" y="66" width="166" height="41" rx="9" fill="#405277"/>' +
      '<rect x="564" y="84" width="225" height="157" rx="17" fill="#15234a"/>' +
      '<rect x="574" y="117" width="174" height="99" rx="5" fill="#111932"/>' + shot(574, 117, 174, 98, state.pose / 11) +
      '<circle cx="767" cy="131" r="8" fill="#ea3d53"/><circle cx="767" cy="189" r="12" stroke="#7c9ed2" stroke-width="3" fill="none"/>' +
      badge(672, 108, state.brand, 21);
  }
  function transfer(toPhone, ready) {
    const x = mode === 'camera' ? 515 : 540;
    return '<g transform="translate(' + x + ' 154) scale(' + (toPhone ? 1 : -1) + ' 1)" fill="none" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" stroke="' +
      (ready ? '#2667dd' : '#97a9c4') + '"><path d="M-28 0h56M11-17l17 17-17 17"/></g>';
  }
  function devices() {
    if (mode === 'remote') {
      const position = state.frame / (frames - 1);
      const number = pad(state.frame + 1);
      return svg(monitor(position, 'Preview  /  ' + number) + transfer(true, state.connected) +
        phone(state.connected ? position : null, state.connected ? 'Remote ' + number : 'Remote'));
    }
    const size = state.images.length;
    const view = size ? state.images[state.frame] / (frames - 1) : null;
    return svg(monitor(view, 'Take 01  /  ' + pad(size ? state.frame + 1 : 0)) +
      transfer(false, mode === 'camera' || state.connected) +
      (mode === 'camera' ? camera() : phone(state.connected ? state.pose / (frames - 1) : null, 'Android')));
  }
  const names = () => [choose('Buổi sáng', 'Morning'), choose('Mở cửa', 'Opening the door'), 'Take 01'];
  function tree() {
    const folders = names().map((name, i) => {
      const x = i * 244 + 77;
      return '<g opacity="' + (state.depth >= i ? 1 : 0.26) + '">' +
        '<use href="#folder" x="' + x + '" y="72"/>' + badge(x + 70, 146, ['Production','Scene','Take'][i], 22, '#102353') +
        badge(x + 70, 208, state.depth > i ? name : '···', 21, '#1b3872') +
        (i < 2 ? '<path d="M' + (x+163) + ' 125h56m-13-13 13 13-13 13" fill="none" stroke="#5b86ca" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' : '') +
        '</g>';
    });
    const photos = state.depth === 3 ? Array.from({length: 6}, (_, i) => shot(150 + i * 85, 239, 80, 45, i / 5)).join('') : '';
    return svg(folders.join('') + photos);
  }

  const distance = u => state.ease ? 1 - (1 - u) ** 2 : u;
  function playbackLength() {
    if (mode === 'android' || mode === 'camera') return state.images.length;
    if (mode === 'xsheet') return poses * state.hold;
    return frames;
  }
  // A fixed synthetic sample. The browser keys actual pixel colors; it does not read user files.
  let greenSample;
  function getGreenSample() {
    if (greenSample) return greenSample;
    const c = document.createElement('canvas');
    c.width = 480; c.height = 270;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0,0,460,275);
    g.addColorStop(0, '#4daf52');
    g.addColorStop(.43, '#21cd46');
    g.addColorStop(1, '#218837');
    ctx.fillStyle = g; ctx.fillRect(0,0,c.width,c.height);
    const l = ctx.createRadialGradient(244,82,3,244,104,195);
    l.addColorStop(0,'#7bf17544'); l.addColorStop(1,'#42c64c00');
    ctx.fillStyle=l; ctx.fillRect(0,0,c.width,c.height);
    ctx.save(); ctx.translate(242,202); ctx.scale(1,.22);
    const shadow = ctx.createRadialGradient(0,0,10,0,0,152);
    shadow.addColorStop(0,'#16452b36'); shadow.addColorStop(1,'#16452b00');
    ctx.fillStyle=shadow; ctx.fillRect(-155,-155,310,310); ctx.restore();
    const poly=(xy,color)=>{ctx.beginPath();xy.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();};
    poly([[352,64],[105,123],[163,145],[219,207]],'#f8d9a9');
    poly([[352,64],[163,145],[209,165],[219,207]],'#cd4c36');
    poly([[352,64],[209,165],[292,190]],'#fa8561');
    poly([[352,64],[105,123],[163,145],[257,103]],'#fff0cc');
    // A mint paper detail preserves color at a practical setting, but degrades under excessive keying.
    poly([[191,156],[231,140],[240,144],[200,161]],'#7fb5a2');
    poly([[220,167],[257,154],[272,157],[231,171]],'#3058a5');
    greenSample={canvas:c,pixels:ctx.getImageData(0,0,c.width,c.height)};
    return greenSample;
  }
  function keyView() {
    const frame=(id,text,extra='')=>'<figure class="key-frame"><div class="key-screen '+extra+'"><canvas id="'+id+'" width="480" height="270"></canvas></div><figcaption>'+text+'</figcaption></figure>';
    return '<div class="key-comparison">'+
      frame('keySource',choose('01 · ẢNH GỐC','01 · SOURCE'))+
      frame('keyResult',choose('02 · KẾT QUẢ','02 · RESULT'),'key-'+state.replacement)+'</div>';
  }
  function renderKey() {
    const sample=getGreenSample(), a=$('#keySource'), b=$('#keyResult');
    a.getContext('2d').drawImage(sample.canvas,0,0);
    const ctx=b.getContext('2d');
    if (!state.keyEnabled) {ctx.drawImage(sample.canvas,0,0);return;}
    const copy=ctx.createImageData(b.width,b.height);
    copy.data.set(sample.pixels.data);
    const rgba=copy.data, cutoff=126-state.keyStrength*1.24;
    for(let i=0;i<rgba.length;i+=4){
      const r=rgba[i],g=rgba[i+1],b=rgba[i+2];
      const k=Math.max(0,Math.min(1,(g-Math.max(r,b)-cutoff)/18));
      rgba[i+3]=Math.round(255*(1-k*k*(3-2*k)));
    }
    ctx.putImageData(copy,0,0);
  }

  function frameView() {
    if (mode === 'chroma') return keyView();
    if (['remote','android','camera'].includes(mode)) return devices();
    if (mode === 'folders') return tree();
    let u = state.frame / (frames - 1);
    let effect = '', bars = '';
    if (mode === 'onion') {
      u = .6;
      effect = plane(.4, state.opacity / 100);
    } else if (mode === 'guide') {
      u = distance(u);
      effect = Array.from({length: frames}, (_, i) => {
        const {x, y} = at(distance(i / (frames - 1)));
        return '<circle cx="' + x + '" cy="' + y + '" r="6" stroke="white" stroke-width="2" fill="#153877"/>';
      }).join('');
    } else if (mode === 'xsheet') {
      u = Math.floor(state.frame / state.hold) / (poses - 1);
      const boxes = Array.from({length: playbackLength()}, (_, i) => {
        const x = 320 - playbackLength() * 15 + i * 30;
        const name = 'ABCDEF'[Math.floor(i / state.hold)];
        return '<rect x="' + x + '" y="308" width="27" height="34" rx="5" fill="' + (i === state.frame ? '#d42238' : '#152b55') + '"/>' + badge(x + 13.5, 331, name, 17, '#fff');
      });
      effect = boxes.join('');
    } else if (mode === 'preview' && state.format === '9:16' && !state.crop) {
      effect = '<path d="M0 0h219v360H0zm421 0h219v360H421z" fill="#10182e" opacity=".72"/><path d="M219 0v360M421 0v360" stroke="#fff" stroke-width="2"/>';
    } else if (mode === 'preview' && !state.crop) {
      effect = '<g fill="none" stroke="#fff"><path d="M213 0v360M427 0v360M0 120h640M0 240h640" stroke-opacity=".46"/>' +
        '<path d="M16 44V16h28m552 0h28v28M16 316v28h28m552 0h28v-28" stroke-width="4"/></g>';
    }
    if (mode === 'preview' && state.format === '9:16' && state.crop) {
      return '<div class="film vertical">' + scene(u,'',true) + '</div>';
    }
    // Draw crop guides above, not behind, the animated subject.
    if (mode === 'preview') { bars = effect; effect = ''; }
    return '<div class="film">' + svg('<use href="#set"/>' + effect + plane(u) + bars, '0 0 640 360') + '</div>';
  }

  const action = (key, label, primary = false, value = '') => '<button data-action="' + key + '"' +
    (value ? ' data-value="' + value + '"' : '') + (primary ? ' class="primary"' : '') + '>' + label + '</button>';
  const range = (name, title, min, max, value) =>
    '<label class="scrub">' + title + '<input id="' + name + '" type="range" min="' + min + '" max="' + max +
    '" value="' + value + '"><output aria-live="off" for="' + name + '"></output></label>';

  function buildControls() {
    const connect = action('connect', '', true);
    const play = action('play', '');
    const capture = action('capture', choose('Chụp thử', 'Capture'), true);
    const scrub = range('playhead', choose('Khung', 'Frame'), 1, frames, state.frame + 1);
    const options = (name, values) => values.map(v => action(name, v, false, v)).join('');
    switch (mode) {
      case 'remote':
        return connect + play + action('next', choose('Khung tiếp', 'Next frame')) + scrub;
      case 'android':
        return connect + action('move', choose('Dịch mô hình', 'Move model')) + capture + play;
      case 'camera':
        return options('brand', ['Sony', 'Canon', 'Nikon']) + capture + play;
      case 'folders':
        return action('production', '1. Production') + action('scene', '2. Scene') + action('take', '3. Take');
      case 'onion':
        return range('amount', choose('Độ hiện khung trước', 'Previous frame opacity'), 0, 100, state.opacity);
      case 'guide':
        return action('linear', choose('Đều', 'Even')) + action('ease', choose('Chậm dần', 'Ease out')) + play + scrub;
      case 'xsheet':
        return action('hold', '', true) + play + action('next', choose('Khung tiếp', 'Next frame'));
      case 'chroma':
        return action('key-toggle','',true) + range('key-strength',choose('Ngưỡng tách nền','Key strength'),0,100,state.keyStrength) +
          '<div class="key-backdrops" role="group" aria-label="'+choose('Nền thay thế','Replacement backdrop')+'">'+
          action('key-bg',choose('Trong suốt','Transparent'),false,'clear')+
          action('key-bg',choose('Trời xanh','Blue sky'),false,'blue')+
          action('key-bg',choose('Hoàng hôn','Sunset'),false,'sunset')+'</div>';
      case 'preview':
        return options('format', ['16:9','9:16']) + action('preview', '', true) + play + scrub;
    }
  }
  const control = key => controls.querySelector('[data-action="' + key + '"]');
  const words = n => choose(n + ' khung', n + (n === 1 ? ' frame' : ' frames'));
  const needsMove = () => mode === 'android' && state.connected && !state.playing &&
    state.images.length < limit && state.pose === state.images[state.images.length - 1];
  const playing = () => state.playing ? choose('Đang phát. ', 'Playing. ') : state.paused ? choose('Tạm dừng. ', 'Paused. ') : '';
  function feedback() {
    const number = pad(state.frame + 1);
    const linked = state.connected ? choose('Đã kết nối', 'Connected') : choose('Chưa kết nối', 'Not connected');
    switch (mode) {
      case 'remote':
        if (state.playing) return playing() + linked + (state.connected ? choose(' · Máy tính → Điện thoại', ' · Computer → Phone') : '');
        return playing() + linked + ' · ' + choose('Máy tính', 'Computer') + ' ' + number +
          (state.connected ? ' → ' + choose('Điện thoại', 'Phone') + ' ' + number : '');
      case 'android':
      case 'camera':
        return playing() + (mode === 'android' ? linked : state.brand) + ' · ' +
          (mode === 'android' && state.connected ? choose('Vị trí ', 'Pose ') + pad(state.pose + 1) + ' · ' : '') +
          'Take 01: ' + words(state.images.length) +
          (needsMove() ? choose('. Dịch mô hình trước khi chụp tiếp.', '. Move the model before the next shot.') : '') +
          (state.images.length === limit ? choose('. Đã đủ 12 khung mẫu. Chọn Làm lại để bắt đầu Take mới.', '. All 12 demo frames captured. Reset to start over.') : '');
      case 'folders':
        return state.depth ? names().slice(0, state.depth).join(' › ') +
          (state.depth === 3 ? ' › Frames · ' + words(6) : '') : choose('Bắt đầu từ thư mục Production.', 'Start with the Production folder.');
      case 'onion':
        return choose('Khung trước: ', 'Previous frame: ') + state.opacity + choose('%. Khung hiện tại: 100%.', '%. Current frame: 100%.');
      case 'guide':
        return playing() + (state.ease ? choose('Chậm dần', 'Ease out') : choose('Đều', 'Even')) +
          (state.playing ? '' : ' · ' + choose('Vị trí ', 'Pose ') + number + ' / ' + frames);
      case 'xsheet':
        return playing() + choose('Mỗi dáng: ', 'Each pose: ') + words(state.hold) + ' · ' + choose('Tổng: ', 'Total: ') + words(playbackLength()) +
          (state.playing ? '' : ' · ' + choose('Dáng ', 'Pose ') + 'ABCDEF'[Math.floor(state.frame / state.hold)] + ' / ' + number);
      case 'chroma':
        if (!state.keyEnabled) return choose('Tách nền đang tắt. Bật lại để thấy nền xanh biến mất.', 'Keying is off. Turn it on to remove the green.');
        if (state.keyStrength < 49) return choose('Ngưỡng thấp: vẫn còn mảng xanh. Thử tăng từ từ.', 'Low strength: some green remains. Raise it slowly.');
        if (state.keyStrength > 87) return choose('Ngưỡng cao: chi tiết gần màu xanh có thể mất theo. Thử giảm xuống.', 'High strength: similar-colored details can disappear. Try lowering it.');
        return choose('Nền đã được tách. Thử đổi nền hoặc giảm ngưỡng để so sánh.', 'The green has been keyed out. Swap the backdrop or lower the strength to compare.');
      case 'preview':
        return playing() + (state.crop ? choose('Bản xem thử', 'Output preview') : choose('Vùng xuất', 'Frame guide')) +
          ' · ' + state.format + (state.playing ? '' : ' · ' + choose('Khung ', 'Frame ') + number + ' / ' + frames);
    }
  }

  function refresh(tick = false) {
    stage.innerHTML = frameView();
    if (mode === 'chroma') {
      renderKey();
      const toggle=control('key-toggle'), slider=$('#key-strength');
      toggle.textContent=state.keyEnabled ? choose('Tách nền: Bật','Keying: On') : choose('Tách nền: Tắt','Keying: Off');
      toggle.setAttribute('aria-pressed',String(state.keyEnabled));
      slider.value=state.keyStrength;
      controls.querySelector('output[for="key-strength"]').textContent=state.keyStrength+'%';
      controls.querySelectorAll('[data-action="key-bg"]').forEach(button=>
        button.setAttribute('aria-pressed',String(button.dataset.value===state.replacement)));
    }
    const size = state.images.length;
    if ($('#playhead')) {
      $('#playhead').value = state.frame + 1;
      $('output').textContent = pad(state.frame + 1) + ' / ' + frames;
    }
    if (tick) return; // Never announce every frame to a screen reader.
    if (control('play')) {
      control('play').textContent = state.playing ? choose('Tạm dừng', 'Pause') : choose('Phát', 'Play');
      control('play').disabled = (mode === 'android' || mode === 'camera') && size < 2;
    }
    if (control('connect')) {
      control('connect').textContent = state.connected ? choose('Ngắt kết nối', 'Disconnect') : choose('Thử kết nối', 'Connect');
      control('connect').classList.toggle('primary', !state.connected);
    }
    if (control('capture')) control('capture').disabled = (mode === 'android' && !state.connected) || size === limit;
    if (mode === 'android') {
      control('move').disabled = !state.connected || size === limit;
      control('move').classList.toggle('primary', needsMove());
      control('capture').classList.toggle('primary', !needsMove());
    }
    if (mode === 'camera' || mode === 'preview') {
      controls.querySelectorAll('[data-value]').forEach(button => button.setAttribute('aria-pressed', String(state[button.dataset.action] === button.dataset.value)));
    }
    if (mode === 'folders') {
      ['production','scene','take'].forEach((id, i) => {
        control(id).disabled = state.depth < i;
        control(id).classList.toggle('primary', state.depth === i);
        control(id).setAttribute('aria-pressed', String(state.depth > i));
      });
    }
    if (mode === 'onion') $('output').textContent = state.opacity + '%';
    if (mode === 'guide') {
      control('linear').setAttribute('aria-pressed', String(!state.ease));
      control('ease').setAttribute('aria-pressed', String(state.ease));
    }
    if (mode === 'xsheet') control('hold').textContent = choose('Giữ ', 'Hold ') + words(state.hold % 3 + 1);
    if (mode === 'preview') control('preview').textContent = state.crop ? choose('Xem vùng cắt', 'Show guide') : choose('Xem thử', 'Preview');
    $('#note').textContent = feedback();
  }

  function stop() {
    clearInterval(timer);
    if (state.playing) state.paused = true;
    state.playing = false;
  }
  function next() { state.frame = (state.frame + 1) % playbackLength(); }
  function play() {
    state.playing = true;
    state.paused = false;
    timer = setInterval(() => { next(); refresh(true); }, 170);
  }
  // Hide stale movement and avoid needless work when switching tabs or leaving the desk.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.playing) { stop(); refresh(); }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting && state.playing) { stop(); refresh(); }
    }).observe(panel);
  }

  controls.addEventListener('input', event => {
    stop();
    if (event.target.id === 'playhead') state.frame = Number(event.target.value) - 1;
    if (event.target.id === 'amount') state.opacity = Number(event.target.value);
    if (event.target.id === 'key-strength') state.keyStrength = Number(event.target.value);
    refresh();
  });
  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    const resume = state.playing;
    const { action: id, value } = button.dataset;
    stop();
    switch (id) {
      case 'play': if (!resume) play(); break;
      case 'next': next(); break;
      case 'connect': state.connected = !state.connected; break;
      case 'move': state.pose = (state.pose + 1) % frames; break;
      case 'capture':
        if (state.images.length >= limit) return;
        state.images.push(state.pose);
        state.frame = state.images.length - 1;
        if (mode === 'camera') state.pose = (state.pose + 1) % frames;
        break;
      case 'brand': state.brand = value; break;
      case 'production': state.depth = 1; break;
      case 'scene': state.depth = 2; break;
      case 'take': state.depth = 3; break;
      case 'ease': case 'linear': state.ease = id === 'ease'; if (resume) play(); break;
      case 'hold':
        state.frame = Math.floor(state.frame / state.hold);
        state.hold = state.hold % 3 + 1;
        state.frame *= state.hold;
        if (resume) play();
        break;
      case 'key-toggle': state.keyEnabled = !state.keyEnabled; break;
      case 'key-bg': state.replacement = value; state.keyEnabled = true; break;
      case 'format': state.format = value; state.crop = false; break;
      case 'preview': state.crop = !state.crop; break;
    }
    refresh();
    if (!reduce.matches && (id === 'capture' || id === 'connect' && state.connected)) {
      const flash = document.createElement('i');
      flash.className = 'send' + (mode === 'remote' ? ' reverse' : '');
      stage.appendChild(flash);
      flash.addEventListener('animationend', () => flash.remove(), {once: true});
    }
  });


  // Only include feature-specific clips grounded in the actual application.
  const promoModes = new Set(['remote', 'android', 'camera', 'folders', 'onion', 'guide', 'xsheet', 'preview']);
  const clipVersion = new Set(['remote', 'folders', 'onion', 'guide', 'xsheet', 'preview']);
  const intro = $('#featureIntro'), screen = $('#introScreen'), watch = $('#introWatch');
  const playedIntros = new Set();
  let clip = null, clipFailure = false, initialPending = true, manualIntro = false;
  let pendingPlay = null;
  function introUI() {
    const visible = clip !== null;
    intro.hidden = !visible;
    for (const el of [stage, controls, $('#note'), $('#reset')]) el.hidden = visible;
    watch.hidden = visible || !promoModes.has(mode);
    watch.querySelector('span').textContent = playedIntros.has(mode)
      ? choose('Xem lại clip', 'Replay clip') : choose('Xem clip minh họa', 'Watch feature clip');
    const text = choose(...demos[mode].help);
    $('#instructions').textContent = visible
      ? choose('Xem clip ngắn hoặc chọn Thử ngay để vào bàn quay.', 'Watch the short clip or choose Try it now to open the desk.')
      : clipFailure ? choose('Không tải được clip. ', 'The clip could not be loaded. ') + text : text;
    if (clip) {
      const label = mode === 'remote'
        ? choose('Xem từ xa · Live View & 5 khung gần nhất', 'Remote view · Live View & recent 5 frames')
        : choose(...demos[mode].name);
      clip.setAttribute('aria-label', choose('Clip minh họa: ', 'Feature clip: ') + label);
      $('.intro-tag').textContent = label;
    }
  }
  function closeIntro(focus = false) {
    if (clip) {
      const old = clip;
      clip = null; // Ignore events/pending playback from the old selection.
      pendingPlay = null;
      manualIntro = false;
      old.pause();
      old.removeAttribute('src');
      old.load();
      old.remove();
    }
    introUI();
    if (focus) (controls.querySelector('button:not(:disabled), input') || panel).focus({preventScroll:true});
  }
  function openIntro(fromWatch = false) {
    if (!promoModes.has(mode)) return;
    closeIntro();
    if (state.playing) { stop(); refresh(); }
    clipFailure = false;
    initialPending = false;
    manualIntro = fromWatch;
    const video = document.createElement('video');
    clip = video;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.controls = false;
    video.tabIndex = -1;
    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;
    video.setAttribute('controlslist', 'nodownload nofullscreen noremoteplayback');
    video.preload = 'metadata';
    const query = clipVersion.has(mode) ? '?v=2' : '';
    video.poster = 'assets/videos/features/' + mode + '.jpg' + query;
    video.src = 'assets/videos/features/' + mode + '.mp4' + query;
    const finish = (failed = false) => {
      if (clip !== video) return;
      clipFailure = failed;
      closeIntro(intro.contains(document.activeElement));
    };
    video.addEventListener('ended', () => finish(), {once:true});
    video.addEventListener('error', () => finish(true), {once:true});
    screen.append(video);
    playedIntros.add(mode);
    introUI();
    if (fromWatch) $('#introSkip').focus({preventScroll:true});
    syncClipPlayback();
  }
  // Keep the video as a clean visual, not an embedded media toolbar.
  screen.addEventListener('contextmenu', event => event.preventDefault());
  function clipOnScreen() {
    const b = screen.getBoundingClientRect();
    const shown = Math.min(b.bottom, innerHeight) - Math.max(b.top, 0);
    return b.height > 0 && shown >= Math.min(b.height * .25, 100);
  }
  function syncClipPlayback() {
    const video = clip;
    if (!video) return;
    if (document.hidden || !clipOnScreen() || (reduce.matches && !manualIntro)) {
      video.pause();
      return;
    }
    if (!video.paused || video.ended || pendingPlay === video) return;
    pendingPlay = video;
    video.play().catch(error => {
      if (clip !== video || error.name === 'AbortError') return;
      // If autoplay is blocked, return to the simulator and leave Replay available.
      clipFailure = error.name !== 'NotAllowedError';
      closeIntro(intro.contains(document.activeElement));
    }).finally(() => {
      if (pendingPlay === video) pendingPlay = null;
    });
  }
  function startInitialIntro() {
    if (!initialPending || document.hidden || reduce.matches) return;
    const b = panel.getBoundingClientRect();
    if (b.bottom > 0 && b.top + 100 < innerHeight) {
      initialPending = false;
      openIntro();
    }
  }
  if ('IntersectionObserver' in window) {
    const viewObserver = new IntersectionObserver(() => {
      startInitialIntro();
      syncClipPlayback();
    }, {threshold:[0,.15,.25,.5]});
    viewObserver.observe(panel);
    viewObserver.observe(screen);
  } else {
    addEventListener('scroll', () => { startInitialIntro(); syncClipPlayback(); }, {passive:true});
    addEventListener('resize', syncClipPlayback, {passive:true});
  }
  $('#introSkip').addEventListener('click', () => closeIntro(true));
  watch.addEventListener('click', () => openIntro(true));
  document.addEventListener('visibilitychange', () => { startInitialIntro(); syncClipPlayback(); });
  reduce.addEventListener('change', () => {
    if (reduce.matches && clip && !manualIntro) closeIntro();
    else { startInitialIntro(); syncClipPlayback(); }
  });

  function orient() { strip.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical'); }
  orient();
  narrow.addEventListener('change', orient);
  function renderMode() {
    const current = keys.indexOf(mode);
    const demo = demos[mode];
    $('#index').textContent = pad(current + 1) + ' / ' + pad(keys.length);
    $('#topic').textContent = choose(...demo.title);
    introUI();
    $('#forward span').textContent = choose(...demos[keys[(current + 1) % keys.length]].name);
    panel.setAttribute('aria-labelledby', tabs[current].id);
    panel.dataset.demo = mode;
    stage.classList.toggle('key-stage', mode === 'chroma');
    stage.classList.toggle('cinema', ['onion', 'guide', 'xsheet', 'preview'].includes(mode));
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === current));
      tab.tabIndex = i === current ? 0 : -1;
    });
    controls.innerHTML = buildControls();
    refresh();
  }
  function select(index, focus = false, showClip = true) {
    initialPending = false;
    closeIntro();
    clipFailure = false;
    const i = (index + keys.length) % keys.length;
    stop();
    mode = keys[i];
    state = fresh();
    renderMode();
    if (showClip && !reduce.matches) openIntro();
    if (focus) tabs[i].focus({preventScroll: true});
    if (narrow.matches) {
      const stripBox = strip.getBoundingClientRect();
      const tabBox = tabs[i].getBoundingClientRect();
      strip.scrollBy({left: tabBox.left - stripBox.left - (stripBox.width - tabBox.width) / 2, behavior: reduce.matches ? 'instant' : 'smooth'});
    }
  }
  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    if (mode !== keys[i]) select(i);
    else if (!reduce.matches && !clip) openIntro();
  }));
  strip.addEventListener('keydown', event => {
    const steps = narrow.matches ? ['ArrowLeft','ArrowRight'] : ['ArrowUp','ArrowDown'];
    const i = keys.indexOf(mode);
    if (event.key === 'Home') select(0, true);
    else if (event.key === 'End') select(keys.length - 1, true);
    else if (event.key === steps[0]) select(i - 1, true);
    else if (event.key === steps[1]) select(i + 1, true);
    else return;
    event.preventDefault();
  });
  $('#reset').addEventListener('click', () => select(keys.indexOf(mode), false, false));
  function step(by) {
    select(keys.indexOf(mode) + by);
    panel.focus({preventScroll: true});
    if ($('#lab').getBoundingClientRect().top < 45) $('#lab').scrollIntoView({behavior: reduce.matches ? 'instant' : 'smooth'});
  }
  $('#back').addEventListener('click', () => step(-1));
  $('#forward').addEventListener('click', () => step(1));

  // Cache the real Vietnamese fallback once, so both directions work without a page reload.
  const localize = [];
  for (const [suffix, field] of [['', 'textContent'], ['-label','aria-label'], ['-alt','alt']]) {
    all('[data-en' + suffix + ']').forEach(el => {
      const text = field === 'textContent';
      const vi = text ? el.textContent : el.getAttribute(field);
      const en = el.getAttribute('data-en' + suffix);
      localize.push(() => {
        if (text) el.textContent = choose(vi, en);
        else el.setAttribute(field, choose(vi, en));
      });
    });
  }
  const description = $('meta[name="description"]');
  const descriptionVi = description.content;
  function setLanguage() {
    document.documentElement.lang = lang;
    document.title = choose('Tính năng', 'Features') + ' | KILN StopMotion';
    description.content = choose(descriptionVi, 'Try nine KILN StopMotion features in your browser, including Android capture, Chroma Key and export preview.');
    localize.forEach(fn => fn());
    $('#reset').title = $('#reset').getAttribute('aria-label');
    all('[data-lang]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang)));
    tabs.forEach((tab, i) => { tab.querySelector('span').textContent = choose(...demos[keys[i]].name); });
    renderMode();
  }
  all('[data-lang]').forEach(button => button.addEventListener('click', () => {
    lang = button.dataset.lang;
    try { localStorage.setItem('daa-lang', lang); } catch { /* This visit still has the selected language. */ }
    setLanguage();
  }));
  state = fresh();
  setLanguage();
  $('.desk').hidden = false;
  if (new URLSearchParams(location.search).get('demo') === 'chroma') select(keys.indexOf('chroma'), false, false);
  else startInitialIntro();
})();
