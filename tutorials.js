/* The editable per-lesson URL map lives in #tutorial-videos in tutorials.html. */
(() => {
  "use strict";
  const fullTitle = {vi:"Hướng dẫn cách sử dụng KILN StopMotion", en:"How to use KILN StopMotion"};
  const title = () => { document.title = fullTitle[document.documentElement.lang] || fullTitle.vi; };
  title();
  new MutationObserver(title).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  function videoURL(raw){
    if(typeof raw!=="string") return null;
    let u; try { u=new URL(raw); } catch { return null; }
    if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
    let id=null;
    if(u.hostname==="youtu.be") id=u.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
    if(["www.youtube.com","youtube.com","m.youtube.com"].includes(u.hostname)){
      if(u.pathname==="/watch") id=u.searchParams.get("v");
      else id=u.pathname.match(/^\/(?:shorts|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
    }
    return (id&&/^[A-Za-z0-9_-]{11}$/.test(id)) ? ("https://www.youtube.com/watch?v="+id) : null;
  }
  let entries;
  try{entries=JSON.parse(document.getElementById("tutorial-videos").textContent)}catch{return}
  if(!entries||typeof entries!=="object")return;
  for(const card of document.querySelectorAll("[data-lesson]")){
    const href=videoURL(entries[card.dataset.lesson]), surface=card.querySelector(".lesson-content");
    if(!href||!surface)continue;
    const link=document.createElement("a");
    link.href=href; link.className="lesson-content";
    while(surface.firstChild)link.append(surface.firstChild);
    surface.replaceWith(link);card.classList.add("is-ready");
  }
})();
