function createCarousel(stock,detail,title,cover,money,icon,refresh){
  const map=new Map(stock.map(v=>[v[0],v]));
  const section=document.getElementById('destacados');
  const track=document.getElementById('track');
  const before=document.getElementById('previous'),after=document.getElementById('following');
  const pos=document.getElementById('position');
  const controls=pos.parentElement;
  let ids=[],last;
  let revision=-1,loading=false;
  async function load(){
    if(loading||document.hidden)return;
    loading=true;
    try {
      const data=edicionCatalogo;
      if(!Number.isSafeInteger(data.revision))throw Error();
      const cambio=await refrescarInventario(data.stockRevision);
      if(cambio){
        map.clear();
        for(const v of stock)map.set(v[0],v);
        last=undefined;track.replaceChildren();
      }
      document.getElementById('estadoRed').textContent='';
      if(!cambio&&data.revision===revision&&data.ids.join(',')===ids.join(','))return;
      if(!Array.isArray(data.ids)||data.ids.length>10||new Set(data.ids).size!==data.ids.length||
        !data.ids.every(Number.isSafeInteger))throw Error();
      revision=data.revision;
      ids=data.ids.filter(id=>map.has(id));refresh();
    }catch{
      if(versionStock<0)document.getElementById('cars').textContent='No se pudo cargar el inventario. Recarga la página.';
      else document.getElementById('estadoRed').textContent='Sin conexión. Se muestra la última versión guardada. ';
    }finally{loading=false}
  }
  function sync(){
    if(section.hidden||!track.firstElementChild)return;
    const width=track.clientWidth;
    const step=track.firstElementChild.offsetWidth+parseFloat(getComputedStyle(track).columnGap);
    const start=Math.round(track.scrollLeft/step);
    const end=Math.min(ids.length,start+Math.max(1,Math.round(width/step)));
    controls.hidden=track.scrollWidth<=width+1;
    before.disabled=track.scrollLeft<2;
    after.disabled=track.scrollLeft+width>=track.scrollWidth-2;
    pos.textContent=(end===start+1?end:(start+1)+'–'+end)+' de '+ids.length;
  }
  function move(dir){
    const step=track.firstElementChild.offsetWidth+parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({left:dir*step,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
  before.onclick=()=>move(-1);after.onclick=()=>move(1);
  track.addEventListener('scroll',sync,{passive:true});
  new ResizeObserver(sync).observe(track);
  if(location.hash.startsWith('#destacados='))history.replaceState(null,'',location.pathname+location.search);
  document.addEventListener('visibilitychange',load);
  for(const event of ['pageshow','online','focus'])window.addEventListener(event,load);

  load();
  return {
    get ids(){return ids},
    render(visible){
      section.hidden=!visible||!ids.length;
      if(section.hidden)return;
      if(last!==ids.join(',')){
        last=ids.join(',');
        track.replaceChildren();
        for(const id of ids){
          const v=map.get(id),btn=document.createElement('button');
          btn.className='highlight';
          btn.innerHTML=`<img src="${cover(v)}" alt=""><span class="featured-tag">${icon('camera')}${v[11]}</span>
          <span class="caption"><span class="model">${title(v)} <small>${v[4]}</small></span>
          <strong aria-label="Con crédito ${money(v[6])}">${money(v[6])} <small>crédito</small></strong></span>`;
          btn.onclick=()=>detail(v);
          track.append(btn);
        }
        track.scrollLeft=0;
      }
      requestAnimationFrame(sync);
    }
  }
}
