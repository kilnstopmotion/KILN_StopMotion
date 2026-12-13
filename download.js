Object.assign(I18N.vi,{"downloadNoteTitle": "Lưu ý khi tải và cài đặt", "downloadNoteIntro": "Một số máy có thể hiển thị “Windows protected your PC” hoặc cảnh báo từ phần mềm diệt virus. Cảnh báo chưa nhận diện ứng dụng không đồng nghĩa với phát hiện mã độc.", "downloadNoteStep1": "Chọn “More info”.", "downloadNoteStep2": "Chọn “Run anyway” nếu nút này xuất hiện để tiếp tục cài đặt.", "downloadNoteVirus": "Nếu vẫn có cảnh báo Virus thì hãy tạm tắt phần mềm diệt virus hoặc Real-time protection của Windows để cài đặt. Bật lại bảo vệ ngay sau khi hoàn tất.", "downloadNoteSmartPrefix": "Khi bạn tải bộ tài từ Website chính thức hoặc đảm bảo nguồn tải chính thống: Nếu có cảnh báo ", "downloadNoteSmartSuffix": " thì hãy làm theo cách sau:"});
Object.assign(I18N.en,{"downloadNoteTitle": "Download and installation note", "downloadNoteIntro": "Some PCs may show “Windows protected your PC” or an antivirus warning. An unrecognized-app warning is not the same as a malware detection.", "downloadNoteStep1": "Select “More info”.", "downloadNoteStep2": "Select “Run anyway”, if available, to continue installing.", "downloadNoteVirus": "If you see a virus warning when running the \"KILN-StopMotion-6.0.0-Setup-x64\" installer, temporarily disable your antivirus or Windows Real-time protection to install. Turn protection back on immediately after installation.", "downloadNoteSmartPrefix": "If you downloaded the installer from the official website or have confirmed an official download source: If you see the warning ", "downloadNoteSmartSuffix": " follow these steps:"});
Object.assign(I18N.vi, {
  downloadBeta:'BETA', downloadAction:'Tải phần mềm', downloadHistoryEmpty:'Chưa có phiên bản trước.'
});
Object.assign(I18N.en, {
  downloadBeta:'BETA', downloadAction:'Download software', downloadHistoryEmpty:'No previous versions yet.'
});

document.addEventListener('DOMContentLoaded',()=>{
  const release=RELEASES[0];
  const button=document.querySelector('[data-download-primary]');
  const url=release?.installerUrl||release?.portableUrl||release?.betaUrl;
  if(url)button.href=url;
  if(release)document.querySelector('[data-download-version]').textContent=release.version;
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
