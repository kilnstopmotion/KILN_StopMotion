Object.assign(I18N.vi, {
  "downloadIntelStage": "Thử nghiệm",
  "downloadMacHint": "Trên Mac, mở menu Apple → Giới thiệu về máy Mac này. Nếu mục Chip ghi tên dòng Apple M, chọn Apple Silicon. Nếu mục Bộ xử lý ghi Intel, chọn Mac Intel (thử nghiệm).",
  "downloadGetHelp": "Cần trợ giúp? Báo lỗi cho KILN",
  "installGuideTitle": "Hướng dẫn tải và cài đặt",
  "installGuideWindows": "Cài đặt trên Windows",
  "installGuideDownload": "Bấm “Tải cho Windows” ở trên để tải bộ cài .exe từ GitHub Releases chính thức của KILN.",
  "installGuideSmartScreen": "Nếu Microsoft Defender SmartScreen chỉ báo “Windows protected your PC” và nói ứng dụng chưa được nhận diện, đây là cảnh báo về độ tin cậy, không phải kết luận có virus. Chỉ khi đã xác minh đúng bộ cài từ nguồn chính thức và tin tưởng tệp, bạn mới chọn “More info” → “Run anyway” nếu nút này có sẵn.",
  "installGuideMalware": "Nếu Windows Security báo phát hiện mã độc, hoặc máy của trường/công ty chặn cài đặt, hãy dừng lại. Không tắt tính năng bảo vệ.",
  "downloadWindowsCTA": "Tải cho Windows",
  "downloadMacCTA": "Tải cho Mac chip M",
  "downloadIntelCTA": "Tải cho Mac Intel",
  "downloadRemoteCTA": "Tải APK",
  "metaDownload": "Tải KILN StopMotion cho Windows và macOS, cùng KILN Remote cho Android.",
  "downloadHistoryEmpty": "Chưa có phiên bản trước."
});
Object.assign(I18N.en, {
  "downloadIntelStage": "Experimental",
  "downloadMacHint": "On your Mac, open the Apple menu → About This Mac. If Chip shows an Apple M-series chip, choose Apple Silicon. If Processor shows Intel, choose Mac Intel (experimental).",
  "downloadGetHelp": "Need help? Report an issue to KILN",
  "installGuideTitle": "Download and installation guide",
  "installGuideWindows": "Install on Windows",
  "installGuideDownload": "Select “Download for Windows” above to get the .exe installer from KILN’s official GitHub Releases.",
  "installGuideSmartScreen": "If Microsoft Defender SmartScreen only shows “Windows protected your PC” and says the app is unrecognized, that is a reputation warning, not a malware detection. Only if you’ve verified the installer came from the official source and you trust the file, select “More info” → “Run anyway” if that option is available.",
  "installGuideMalware": "If Windows Security detects malware, or your school or workplace blocks installation, stop. Do not disable protection.",
  "downloadWindowsCTA": "Download for Windows",
  "downloadMacCTA": "Get for M-series Mac",
  "downloadIntelCTA": "Get for Intel Mac",
  "downloadRemoteCTA": "Download APK",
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
