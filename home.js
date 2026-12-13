'use strict';
const pick = s => document.querySelector(s);
const home = pick('link[rel=canonical]').href;
const share = pick('#share-sheet');
const hint = pick('.hint');
const cinema = pick('#cinema');
const movie = pick('video');
const other = pick('#other');
const films = {
  dawn:{name:'山河初定',part:'晨篇',src:'media/film.mp4',next:'night'},
  night:{name:'琉璃不灭',part:'夜篇',src:'media/liuli.mp4',next:'dawn'}
};
const site = key => pick('[data-film="'+key+'"]').href;
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  if(dialog !== cinema) dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const b=dialog.getBoundingClientRect();
    if (event.clientX<b.left || event.clientY<b.top || event.clientX>b.right || event.clientY>b.bottom) dialog.close();
  });
}
pick('#about-btn').onclick=()=>pick('#about').showModal();
pick('#share-btn').onclick=()=>{
  hint.textContent=matchMedia('(pointer: coarse)').matches?'也可以长按二维码保存':'用手机扫描二维码，打开系列首页';
  share.showModal();
};
const address=share.querySelector('input');
address.onclick=()=>address.select();
pick('#copy-btn').onclick=async()=>{
  try {
    await navigator.clipboard.writeText(home);
    hint.textContent='已复制金陵双章首页链接';
  } catch {
    address.focus();
    address.select();
    address.setSelectionRange(0,home.length);
    hint.textContent='链接已选中，请使用系统的复制功能';
  }
};
if(navigator.share){
  const native=pick('#native');
  native.hidden=false;
  native.onclick=async()=>{
    try { await navigator.share({title:document.title,url:home}); }
    catch(e) { if(e.name!=='AbortError') hint.textContent='可复制上方链接分享'; }
  };
}
function play(key){
  const film=films[key], next=films[film.next];
  cinema.classList.remove('ended');
  pick('#film-title').textContent=film.part+' · '+film.name;
  pick('#details').href=site(key);
  pick('#details').setAttribute('aria-label','进入《'+film.name+'》作品首页');
  other.textContent='看'+next.part+'《'+next.name+'》';
  other.onclick=()=>play(film.next);
  movie.setAttribute('aria-label',film.name+'，普通话，中文字幕');
  movie.poster=pick('.'+key+' .art img').src;
  movie.src=new URL(film.src,site(key)).href;
  if(!cinema.open) cinema.showModal();
  movie.play().catch(()=>{ /* Native playback controls are always available. */ });
}
for(const link of document.querySelectorAll('[data-watch]')){
  link.onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||typeof cinema.showModal!=='function')return;
    event.preventDefault();
    play(link.dataset.watch);
  };
}
movie.onended=()=>cinema.classList.add('ended');
movie.onseeking=movie.onplay=()=>cinema.classList.remove('ended');
movie.onerror=()=>{
  if(cinema.open && movie.hasAttribute('src'))pick('#film-title').textContent='加载中断，可进入作品站观看';
};
cinema.onclose=()=>{
  if(cinema.open)return;
  movie.pause();
  movie.removeAttribute('src');
  movie.removeAttribute('poster');
  movie.load();
};
window.addEventListener('pagehide',()=>{if(cinema.open)movie.pause()});
