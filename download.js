Object.assign(I18N.vi, {
  "downloadNoteTitle": "Lưu ý khi tải và cài đặt",
  "downloadNoteIntro": "Nếu hệ điều hành hoặc phần mềm bảo vệ hiện cảnh báo khi mở bộ cài, hãy dừng lại và giữ nguyên các tính năng bảo vệ.",
  "downloadNoteStep1": "Dùng liên kết từ website KILN hoặc GitHub Releases chính thức.",
  "downloadNoteStep2": "Đối chiếu SHA-256 của tệp tải về với mã bên dưới hoặc trong bản phát hành GitHub tương ứng.",
  "downloadNoteReport": "Nếu mã không khớp hoặc cảnh báo vẫn xuất hiện, không chạy bộ cài. Báo lại cho nhóm KILN để kiểm tra.",
  "downloadUnsigned": "Chưa ký số",
  "downloadWinNote": "Windows có thể cảnh báo khi mở bộ cài.",
  "downloadWindowsCTA": "Tải cho Windows",
  "downloadMacHint": "Chọn bản này nếu máy Mac dùng chip dòng M.",
  "downloadMacCTA": "Tải cho Mac chip M",
  "downloadExperimental": "Thử nghiệm",
  "downloadSony": "Chưa xác minh tương thích với máy ảnh Sony.",
  "downloadIntelCTA": "Tải cho Mac Intel",
  "downloadCompanion": "Ứng dụng đồng hành",
  "downloadRemoteCTA": "Tải APK",
  "downloadMacCheck": "Xem loại chip trong menu Apple > Giới thiệu về máy Mac này.",
  "downloadMacNote": "Hai bản macOS chưa được ký bằng Apple Developer ID và chưa thử trên máy Mac thật.",
  "metaDownload": "Tải KILN StopMotion cho Windows và macOS, cùng KILN Remote cho Android.",
  "downloadHistoryEmpty": "Chưa có phiên bản trước."
});
Object.assign(I18N.en, {
  "downloadNoteTitle": "Download and installation note",
  "downloadNoteIntro": "If your operating system or security software flags the installer, stop and leave all protections enabled.",
  "downloadNoteStep1": "Use links from the KILN website or its official GitHub Releases.",
  "downloadNoteStep2": "Compare the download’s SHA-256 with the checksum below or in the corresponding GitHub release.",
  "downloadNoteReport": "If the checksum differs or the warning persists, don’t run the installer. Report it to the KILN team.",
  "downloadUnsigned": "Unsigned",
  "downloadWinNote": "Windows may show a warning when you open this file.",
  "downloadWindowsCTA": "Download for Windows",
  "downloadMacHint": "Choose this build for Mac computers with an M-series chip.",
  "downloadMacCTA": "Get for M-series Mac",
  "downloadExperimental": "Experimental",
  "downloadSony": "Sony camera compatibility is unverified.",
  "downloadIntelCTA": "Get for Intel Mac",
  "downloadCompanion": "Companion app",
  "downloadRemoteCTA": "Download APK",
  "downloadMacCheck": "Find your Mac’s chip in the Apple menu > About This Mac.",
  "downloadMacNote": "Neither macOS build has been signed with Apple Developer ID or tested on physical Mac hardware.",
  "metaDownload": "Download KILN StopMotion for Windows and macOS, and KILN Remote for Android.",
  "downloadHistoryEmpty": "No previous versions yet."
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
