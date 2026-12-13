Object.assign(I18N.vi, {"downloadNoteTitle": "Lưu ý khi tải và cài đặt", "downloadNoteIntro": "Nếu Windows hoặc phần mềm bảo vệ báo cảnh báo khi mở bộ cài, hãy dừng lại và giữ nguyên các tính năng bảo vệ.", "downloadNoteStep1": "Chỉ tải bộ cài từ trang GitHub Releases chính thức của KILN.", "downloadNoteStep2": "So sánh mã SHA-256 của file đã tải với mã công bố trong bản phát hành tương ứng.", "downloadNoteReport": "Nếu mã không khớp hoặc cảnh báo vẫn xuất hiện, không chạy bộ cài. Báo lại cho nhóm KILN để kiểm tra."});
Object.assign(I18N.en, {"downloadNoteTitle": "Download and installation note", "downloadNoteIntro": "If Windows or your security software flags the installer, stop and leave all protections enabled.", "downloadNoteStep1": "Download installers only from KILN’s official GitHub Releases page.", "downloadNoteStep2": "Compare your download’s SHA-256 with the checksum shown for that release.", "downloadNoteReport": "If the checksum differs or the warning persists, don’t run the installer. Report it to the KILN team."});
Object.assign(I18N.vi, {
  downloadBeta:'BETA', downloadAction:'Tải phần mềm', downloadHistoryEmpty:'Chưa có phiên bản trước.',
  noDownloadLink:'Chưa có liên kết tải', downloadMac:'Tải cho macOS', downloadAPK:'Tải APK'
});
Object.assign(I18N.en, {
  downloadBeta:'BETA', downloadAction:'Download software', downloadHistoryEmpty:'No previous versions yet.',
  noDownloadLink:'No download link yet', downloadMac:'Download for macOS', downloadAPK:'Download APK'
});

document.addEventListener('DOMContentLoaded',()=>{
  const release=RELEASES[0];
  const button=document.querySelector('[data-download-primary]');
  const url=release?.installerUrl||release?.portableUrl||release?.betaUrl;
  if(url)button.href=url;
  if(release)document.querySelector('[data-download-version]').textContent=release.version;

  // Set each URL only after the matching public release is available.
  // Keep these separate: an unavailable mobile/Mac build must never link to Windows.
  const platformDownloads = {
    macos:   { url: '', version: '', file: /\.(dmg|pkg|zip)$/i },
    android: { url: '', version: '', file: /\.apk$/i }
  };
  for (const [os, build] of Object.entries(platformDownloads)) {
    if (!build.url) continue;
    let asset;
    try { asset = new URL(build.url); } catch { continue; }
    if (asset.protocol !== 'https:' || !build.file.test(asset.pathname)) continue;
    const card = document.querySelector(`[data-download-os="${os}"]`);
    const pending = card.querySelector('button');
    const status = card.querySelector('p');
    status.removeAttribute('data-i18n');
    const format = asset.pathname.split('.').pop().toUpperCase();
    status.textContent = [build.version, format].filter(Boolean).join(' · ');
    const link = document.createElement('a');
    link.href = asset.href;
    link.className = 'download-primary';
    link.setAttribute('aria-describedby', status.id);
    link.append(pending.querySelector('span'), button.querySelector('.download-arrow').cloneNode(true));
    pending.replaceWith(link);
  }

  function renderHistory(){
    const list=document.querySelector('[data-download-history]');
    list.replaceChildren();
    const older=RELEASES.slice(1);
    if(!older.length){
      const empty=document.createElement('p');
      empty.textContent=translateSite('downloadHistoryEmpty');
      list.append(empty);
      return;
    }
    older.forEach(release=>{
      const row=document.createElement('article');
      row.className='download-history-row';
      const title=document.createElement('strong');
      title.textContent=release.version;
      row.append(title);
      const links=document.createElement('div');
      [[release.betaUrl,'betaDownload'],[release.installerUrl,'installer'],[release.portableUrl,'portable']].forEach(([url,key])=>{
        if(!url)return;
        const link=document.createElement('a');
        link.href=url;link.textContent=translateSite(key)+' ↗';
        links.append(link);
      });
      if(!links.children.length)links.textContent=translateSite('pendingBuild');
      row.append(links);list.append(row);
    });
  }

  const video=document.querySelector('.download-film');
  const backdrop=document.querySelector('.download-backdrop');
  const toggle=document.querySelector('[data-download-film-toggle]');
  const source=video?.dataset.videoSrc?.trim();
  let wanted=false;
  let failed=false;
  function label(){
    if(!toggle)return;
    const en=document.documentElement.lang==='en';
    toggle.textContent=wanted?(en?'Pause background video':'Tạm dừng video nền'):(en?'Play background video':'Phát video nền');
    toggle.setAttribute('aria-pressed',String(wanted));
  }
  const translate=()=>{
    document.title=(lang==='en'?'Download':'Tải')+' KILN StopMotion';
    renderHistory();
    label();
  };
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  translate();
  if(!source||!toggle)return;
  toggle.hidden=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>{
    if(document.hidden||!wanted||failed){video.pause();return;}
    if(!video.hasAttribute('src'))video.src=source;
    video.play().catch(()=>{wanted=false;label();});
  };
  video.addEventListener('playing',()=>backdrop?.classList.add('has-video'));
  video.addEventListener('error',()=>{
    failed=true;
    wanted=false;
    toggle.hidden=true;
    backdrop?.classList.remove('has-video');
  });
  toggle.addEventListener('click',()=>{
    wanted=!wanted;
    label();
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{
    if(reduced.matches){wanted=false;label();sync();}
  });
});
