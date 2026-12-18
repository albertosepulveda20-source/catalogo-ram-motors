const $=id=>document.getElementById(id), base=new URL('./',location.href).href;
const stock=[];
let versionStock=-1;
async function refrescarInventario(version){
 if(!Number.isSafeInteger(version)||version<=versionStock)return false;
 const d=edicionCatalogo;
 if(!Number.isSafeInteger(d.revision)||d.revision<version||!Array.isArray(d.registros))throw Error();
 const abierto=modal.open&&$('rail')?find(modal.dataset.ficha):null;
 const primera=versionStock<0;
 stock.splice(0,stock.length,...d.registros);
 versionStock=d.revision;
 fav=new Set([...fav].filter(find));cmp=new Set([...cmp].filter(find));
 $('make').innerHTML='<option value="">Todas las marcas</option>'+options(values(1),pretty);
 if(filters.make&&!values(1).includes(filters.make))delete filters.make;
 $('fechaStock').textContent=d.actualizado?'Inventario al '+new Date(d.actualizado).toLocaleString('es-CL',{timeZone:'America/Santiago',dateStyle:'medium',timeStyle:'short'})+' · Temuco':'Esperando inventario';
 if(abierto){
   const nuevo=find(abierto[0]);
   if(!nuevo){modal.close();notice('Este vehículo ya no está disponible.')}
   else if(JSON.stringify(abierto)!==JSON.stringify(nuevo)){detail(nuevo);notice('Se actualizó esta ficha.')}
 }else if(modal.open&&modal.querySelector('.comparison'))compare();
 if(primera)abrirEnlace();
 return true;
}
function abrirEnlace(){
 const id=location.hash.match(/^#auto-(\d+)$/)?.[1];
 if(!id||versionStock<0)return;
 const v=find(id);
 if(v)detail(v);else notice('Este vehículo ya no está disponible.');
}
window.addEventListener('hashchange',abrirEnlace);

const shapes={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 5h3m4 0h11M3 12h3m4 0h11M3 19h3m4 0h11',
 heart:'M12 21 3.3 12A5.6 5.6 0 0 1 12 5a5.6 5.6 0 0 1 8.7 7Z',
 compare:'M8 4H4Q2 4 2 6v12q0 2 2 2h4M16 4h4q2 0 2 2v12q0 2-2 2h-4M12 2v20',
 pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 tag:'M3 3h9l9 9-9 9-9-9zM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 sort:'M7 20V4L3 8m4-4 4 4m6-4v16l4-4m-4 4-4-4',
 car:'M3 11l3-6h12l3 6v7H3zm0 0h18M5 18v2m14-2v2M6 14h2m8 0h2',
 camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 km:'M3 19a10 10 0 1 1 18 0H3zm9-4 5-6M6 12l1 1m5-6v1',
 gear:'M5 5v14m14-14v7H5m7-7v14M3 5h4m3 0h4m3 0h4M3 19h4m3 0h4',
 fuel:'M3 21h12M5 21V3h9v18M5 10h9m0 3h2q2 0 2 2v2a2 2 0 0 0 4 0V9l-4-5',
 close:'M6 6l12 12M18 6 6 18',
 wa:'M3 21l1.4-5A9.6 9.6 0 1 1 8 20zM8.5 7c-3 2 2 9 6 9.5 1 .1 2-.6 2.3-1.8l-2.8-1.5-1 1c-1.8-.7-3-2.1-3.6-3.5l1-1.1L9.2 7Z'
};
const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[i]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const wa=s=>'https://wa.me/56957939904?text='+encodeURIComponent(s);
$('contact').href=wa('Hola Alberto, me interesa el catálogo de Ram Motors.');
const num=n=>n.toLocaleString('es-CL'), money=n=>n?'$'+num(n):'Consultar';
const lower=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const pretty=s=>s.split(' ').map(w=>w.length<=3||/\d/.test(w)?w:w[0]+w.slice(1).toLowerCase()).join(' ');
const title=v=>pretty(v[1]+' '+v[2]), cover=v=>v[12][0];
const data=stock;
const find=id=>data.find(v=>v[0]==id);
const values=i=>[...new Set(stock.map(v=>v[i]))].sort();
const options=(list,label=x=>x)=>list.map(x=>'<option value="'+x+'">'+label(x)+'</option>').join('');
$('make').innerHTML+=options(values(1),pretty);
$('max').innerHTML+=options([5,7,9,10,12,15,18,20,25,30,40,50].map(x=>x*1000000),x=>'Hasta '+money(x));
let fav=new Set(),cmp=new Set(),only=false,filters={},timer;
try{fav=new Set(JSON.parse(localStorage.getItem('am2fav')||'[]'))}catch{}
const modal=$('modal');
function notice(msg){$('toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2400)}
function update(){
 $('saved').querySelector('b').textContent=fav.size||'';
 $('compare').querySelector('b').textContent=cmp.size||'';
 $('all').classList.toggle('current',!only);$('saved').classList.toggle('current',only);
}
const specs=v=>'<div class="specs">'+[["km",num(v[5])+' km'],["gear",v[9]],["fuel",v[10]]].map(([k,x])=>'<span>'+icon(k)+x+'</span>').join('')+'</div>';
const prices=v=>'<div class="prices"><div><small>Con crédito</small><strong>'+money(v[6])+'</strong></div><div><small>Al contado</small><strong>'+money(v[7])+'</strong></div></div>';
function card(v,i){
 return `<article class="card"><div class="photo"><img src="${cover(v)}" alt="${title(v)} ${v[4]}" loading="${i<3?'eager':'lazy'}">
 <span class="camera">${icon('camera')}${v[11]}</span></div>
 <button class="heart" aria-label="Favorito: ${title(v)}" aria-pressed="${fav.has(v[0])}" data-fav="${v[0]}">${icon('heart')}</button>
 <div class="info"><div class="line"><h3><button class="open" data-id="${v[0]}">${title(v)}</button></h3><span class="year">${v[4]}</span></div>
 <p class="version">${v[3]}</p>${specs(v)+prices(v)}</div></article>`
}
function reset(){filters={};$('q').value=$('sort').value='';render()}
function render(){
 if(versionStock<0){$('cars').textContent='Cargando vehículos…';$('count').textContent='';return}
 update();
 const f=filters,q=lower($('q').value),p=f.cash?7:6;
 const rows=data.filter(v=>(!only||fav.has(v[0]))&&lower(v.slice(1,5).join(' ')).includes(q)&&
 (!f.make||v[1]==f.make)&&(!f.max||v[p]&&v[p]<=+f.max)&&(!f.gear||v[9]==f.gear)&&(!f.fuel||v[10]==f.fuel)&&(!f.year||v[4]>=+f.year)&&(!f.km||v[5]<=+f.km));
 const s=$('sort').value;
 const showRail=!only&&!s&&!q&&!Object.values(f).some(Boolean);
 carousel.render(showRail);
 if(!s&&carousel.ids.length){
    const rank=v=>carousel.ids.includes(v[0])?carousel.ids.indexOf(v[0]):carousel.ids.length;
    rows.sort((a,b)=>rank(a)-rank(b));
    // No repetir las mismas portadas inmediatamente debajo del carrusel.
    if(showRail)rows.push(...rows.splice(0,carousel.ids.length));
 }
 if(s)rows.sort((a,b)=>s=='km'?a[5]-b[5]:s=='new'?b[4]-a[4]:!a[p]?1:!b[p]?-1:(a[p]-b[p])*(s=='asc'?1:-1));
 $('heading').textContent=only?'Favoritos':matchMedia('(max-width:680px)').matches?'Vehículos':'Vehículos disponibles';
 $('count').textContent=rows.length;
 $('make').value=f.make||'';$('max').value=f.max||'';
 $('chips').innerHTML=Object.keys(f).filter(k=>f[k]).map(k=>'<button data-remove="'+k+'">'+({max:'Hasta '+money(+f.max),cash:'Al contado',km:'Hasta '+num(+f.km)+' km',year:'Desde '+f.year}[k]||f[k])+icon('close')+'</button>').join('');
 if(!stock.length){$('cars').textContent='No hay vehículos disponibles en este momento.';return}
 $('cars').innerHTML=rows.length?rows.map(card).join(''):'<div class="empty"><h2>'+(only&&!fav.size?'Aún no tienes favoritos':'No hay coincidencias')+'</h2><p>'+(only&&!fav.size?'Usa el corazón para guardar vehículos.':'Prueba con otra búsqueda o cambia los filtros.')+'</p><button class="primary" id="clear">Ver todo el catálogo</button></div>';
}
$('all').onclick=()=>{only=false;reset()};$('saved').onclick=()=>{only=!only;reset()};
$('q').oninput=render;$('sort').onchange=render;
for(const k of ['make','max'])$(k).onchange=e=>{filters[k]=e.target.value;render()};
for(const k of ['grid','list'])$(k).onclick=()=>{$('cars').classList.toggle('compact',k=='list');for(const b of ['grid','list'])$(b).setAttribute('aria-pressed',b==k)};
$('chips').onclick=e=>{const b=e.target.closest('button');if(b){delete filters[b.dataset.remove];render()}};
$('cars').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id=='clear')return $('all').click();
 if(b.dataset.id)return detail(find(b.dataset.id));
 const id=+b.dataset.fav;fav.has(id)?fav.delete(id):fav.add(id);
 try{localStorage.setItem('am2fav',JSON.stringify([...fav]))}catch{}
 b.setAttribute('aria-pressed',fav.has(id));update();if(only)render()
};
function show(html,narrow=false){
 modal.classList.toggle('narrow',narrow);
 $('body').innerHTML='<button class="close" aria-label="Cerrar" onclick="modal.close()">'+icon('close')+'</button>'+html;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
modal.onclick=e=>{if(e.target===modal)modal.close()};
$('filter').onclick=()=>{
 const opts={make:['Marca',$('make').innerHTML],max:['Precio máximo',$('max').innerHTML],cash:['Comparar por','<option value="">Con crédito</option><option value="1">Al contado</option>'],year:['Año desde','<option value="">Todos</option>'+options(values(4).reverse())],gear:['Transmisión','<option value="">Todas</option>'+options(values(9))],fuel:['Combustible','<option value="">Todos</option>'+options(values(10))],km:['Kilómetros hasta','<option value="">Todos</option>'+options([15000,25000,50000,75000,100000,150000,200000],num)]};
 show('<h2>Filtros</h2><form id="form"><div class="form">'+Object.entries(opts).map(([k,[label,opt]])=>'<label>'+label+'<span class="select"><select name="'+k+'">'+opt+'</select></span></label>').join('')+'</div><div class="actions"><button type="reset" class="soft">Limpiar</button><button class="primary">Ver resultados</button></div></form>',true);
 const form=$('form');for(const k in opts)form.elements[k].value=filters[k]||'';
 form.onsubmit=e=>{e.preventDefault();filters=Object.fromEntries(new FormData(form));modal.close();render()}
};
function detail(v){
 if(!v)return;modal.dataset.ficha=String(v[0]);
 const id=v[0],link=base+'#auto-'+id;
 const photos=Array.from({length:v[11]},(_,i)=>{
 const src=v[12][i];
 return '<img loading="'+(i?'lazy':'eager')+'" alt="'+title(v)+' · Foto '+(i+1)+'" src="'+src+'">'
 }).join('');
 show(`<div class="detail"><div class="gallery"><div class="rail" id="rail">${photos}</div>
 <div class="line"><button id="prev">Anterior</button><span id="index">1 / ${v[11]}</span><button id="next">Siguiente</button></div></div>
 <section><span class="year">${v[4]}</span><h2>${title(v)}</h2><p class="version">${v[3]} · Motor: ${v[8]}</p>
 ${specs(v)+prices(v)}<p class="meta">Confirma con Alberto la disponibilidad y las condiciones del financiamiento.</p>
 <div class="actions"><a class="contact" href="${wa('Hola Alberto, ¿sigue disponible el '+title(v)+' '+v[4]+'? Me interesa conocer las condiciones.')}" target="_blank" rel="noopener">${icon('wa')}Consultar por WhatsApp</a>
 <button class="soft" id="pick">${icon('compare')}${cmp.has(id)?'Quitar de comparación':'Comparar'}</button><button id="share" class="soft">Copiar enlace</button></div><p id="msg" class="meta"></p>
 <details><summary>Simular cuotas</summary><form id="calc"><div class="form"><label>Pie ($)<input required type="number" min="0" max="${v[6]-1}" value="${Math.round(v[6]*.3)}"></label><label>Tasa mensual (%)<input required type="number" min="0" max="100" step=".01" placeholder="Ej. 1,5"></label><label>Cuotas<span class="select"><select>${options([12,24,36,48,60])}</select></span></label></div><button class="primary">Calcular</button><output></output><p class="meta">Ejemplo sobre el financiamiento, sin seguros ni comisiones. No es una cotización.</p></form></details>
 </section></div>`);
 const rail=$('rail');let pos=0;
 rail.onscroll=()=>{pos=Math.round(rail.scrollLeft/rail.clientWidth);$('index').textContent=(pos+1)+' / '+v[11]};
 for(const k of ['prev','next'])$(k).onclick=()=>rail.scrollTo({left:((pos+(k=='prev'?-1:1)+v[11])%v[11])*rail.clientWidth,behavior:'smooth'});
 $('pick').onclick=()=>{if(cmp.has(id))cmp.delete(id);else if(cmp.size===3){$('msg').textContent='Ya elegiste tres vehículos. Quita uno para agregar otro.';return}else cmp.add(id);
 update();if(cmp.size>=2)compare();else{modal.close();notice(cmp.size?'Elige otro vehículo para comparar':'Vehículo quitado')}};
 $('share').onclick=async()=>{try{await navigator.clipboard.writeText(link);$('msg').textContent='Enlace de la ficha copiado.'}catch{$('msg').textContent=link}};
 $('calc').onsubmit=e=>{e.preventDefault();const [down,rate,months]=e.target.elements,r=+rate.value/100,n=+months.value;
 e.target.querySelector('output').textContent=n+' cuotas estimadas de '+money(Math.round((v[6]-down.value)*(r?r/(1-(1+r)**-n):1/n)))};
}
function compare(){
 show('<h2>Comparar vehículos</h2><p class="meta">Abre una ficha y pulsa Comparar. Puedes elegir hasta tres vehículos.</p><div class="comparison">'+[...cmp].map(find).map(v=>`<section><img alt="${title(v)}" src="${cover(v)}"><button data-open="${v[0]}">${title(v)} · ${v[4]}</button>${[['Crédito',money(v[6])],['Contado',money(v[7])],['Kilometraje',num(v[5])+' km'],['Transmisión',v[9]],['Combustible',v[10]],['Motor',v[8]]].map(([k,x])=>'<p><small>'+k+'</small>'+x+'</p>').join('')}<button class="soft" data-drop="${v[0]}">Quitar</button></section>`).join('')+'</div><button class="primary" style="margin-top:20px" onclick="modal.close()">Volver al catálogo</button>');
 document.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{cmp.delete(+b.dataset.drop);update();compare()});
 document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>detail(find(b.dataset.open)));
}
$('compare').onclick=compare;
matchMedia('(max-width:680px)').onchange=()=>{small();render()};
function small(){
 const mobile=matchMedia('(max-width:680px)').matches;
 $('q').placeholder=mobile?'Marca o modelo':'Buscar marca, modelo o versión';
 $('filter').querySelector('span').textContent=mobile?'Filtros':'Más filtros'
}
const carousel=createCarousel(stock,detail,title,cover,money,icon,render);
small();render();

