Object.assign(I18N.vi, {
  "downloadWindowsCTA": "Tải cho Windows",
  "downloadMacCTA": "Tải cho Mac chip M",
  "downloadIntelCTA": "Tải cho Mac Intel",
  "downloadRemoteCTA": "Tải APK",
  "metaDownload": "Tải KILN StopMotion cho Windows và macOS, cùng KILN Remote cho Android.",
  "downloadHistoryEmpty": "Chưa có phiên bản trước."
});
Object.assign(I18N.en, {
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
