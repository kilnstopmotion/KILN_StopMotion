Object.assign(I18N.vi, {"downloadNoteTitle": "Lưu ý khi tải và cài đặt", "downloadNoteIntro": "Nếu Windows hoặc phần mềm bảo vệ báo cảnh báo khi mở bộ cài, hãy dừng lại và giữ nguyên các tính năng bảo vệ.", "downloadNoteStep1": "Dùng liên kết từ website KILN hoặc GitHub Releases chính thức.", "downloadNoteStep2": "Đối chiếu SHA-256 của tệp tải về với mã bên dưới hoặc trong bản phát hành GitHub tương ứng.", "downloadNoteReport": "Nếu mã không khớp hoặc cảnh báo vẫn xuất hiện, không chạy bộ cài. Báo lại cho nhóm KILN để kiểm tra."});
Object.assign(I18N.en, {"downloadNoteTitle": "Download and installation note", "downloadNoteIntro": "If Windows or your security software flags the installer, stop and leave all protections enabled.", "downloadNoteStep1": "Use links from the KILN website or its official GitHub Releases.", "downloadNoteStep2": "Compare the download’s SHA-256 with the checksum below or in the corresponding GitHub release.", "downloadNoteReport": "If the checksum differs or the warning persists, don’t run the installer. Report it to the KILN team."});
Object.assign(I18N.vi, {
  downloadUnsigned:'Chưa ký số', downloadAndroidCompanion:'Ứng dụng đồng hành · Android 10+', downloadAction:'Tải phần mềm', downloadHistoryEmpty:'Chưa có phiên bản trước.',
  noDownloadLink:'Chưa có liên kết tải', downloadMac:'Tải cho macOS', downloadAPK:'Tải APK'
});
Object.assign(I18N.en, {
  downloadUnsigned:'Unsigned installer', downloadAndroidCompanion:'Companion app · Android 10+', downloadAction:'Download software', downloadHistoryEmpty:'No previous versions yet.',
  noDownloadLink:'No download link yet', downloadMac:'Download for macOS', downloadAPK:'Download APK'
});

document.addEventListener('DOMContentLoaded',()=>{
  function renderHistory(){
    const list=document.querySelector('[data-download-history]');
    list.replaceChildren();
    const older=RELEASES;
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
      title.textContent=release.version+(release.stable?'':' · BETA');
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
