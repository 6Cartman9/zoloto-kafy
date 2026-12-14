const $=s=>document.querySelector(s), grid=$('#grid'), dialog=$('dialog'), search=$('input'),[metal,sort]=document.querySelectorAll('select')
let liked=new Set(), fav=false, category='Все', page=1
try{liked=new Set(JSON.parse(localStorage.zkLikes||'[]'))}catch{}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const title=p=>p.title
const money=n=>n.toLocaleString('ru-RU',{useGrouping:true}).replace(/\s/g,'\u00a0')+'\u00a0₽'
const price=p=>p.range?'от '+money(p.prices[0])+'<br>до '+money(p.prices[1]):p.prices.length>1?p.prices.map((n,i)=>(p.labels[i]?'<small>'+esc(p.labels[i])+' </small>':'')+money(n)).join('<br>'):p.price?money(p.price):'Цена по запросу'
const types=['Все','Кольца','Серьги','Подвески','Браслеты','Броши','Комплекты',...products.map(p=>p.type)]
for(const t of new Set(types)){
 if(t!=='Все'&&!products.some(p=>p.type===t))continue
 let b=document.createElement('button');b.textContent=t;b.onclick=()=>{fav=false;category=t;refresh()};$('#tabs').append(b)
}
function refresh(){page=1;render()}
function render(){
 $('#favorites sup').textContent=liked.size||''
 $('#favorites').classList.toggle('saved',fav)
 $('h2').textContent=fav?'Избранное':'Каталог украшений'
 for(let b of $('#tabs').children)b.classList.toggle('on',fav?b.id==='favorites':b.textContent===category)
 let list=products.filter(p=>(!fav||liked.has(p.id))&&(category==='Все'||p.type===category)&&[metal.value,...search.value.toLowerCase().trim().split(/\s+/)].every(q=>(p.desc+' '+title(p)+' '+p.type).toLowerCase().includes(q)))
 const value=p=>p.price
 if(!sort.selectedIndex)list.sort((a,b)=>Number(!!b.photos.length)-Number(!!a.photos.length))
 if(sort.selectedIndex>1)list.sort((a,b)=>!value(a)-!value(b)||(value(a)-value(b))*(sort.selectedIndex===2?1:-1))
 const pages=Math.max(1,Math.ceil(list.length/24))
 page=Math.min(page,pages)
 $('#total').textContent='Найдено '+list.length+' из '+products.length
 const pager=$('#pager')
 pager.hidden=pages===1
 pager.innerHTML='<button data-page="'+(page-1)+'" '+(page===1?'disabled':'')+'>Назад</button><select aria-label="Страница">'+Array.from({length:pages},(_,i)=>'<option value="'+(i+1)+'" '+(page===i+1?'selected':'')+'>'+(i+1)+' из '+pages+'</option>').join('')+'</select><button data-page="'+(page+1)+'" '+(page===pages?'disabled':'')+'>Далее</button>'
 grid.innerHTML=list.slice((page-1)*24,page*24).map(p=>`<div class="card"><button class="open" data-id="${p.id}">${p.photos.length?'<img loading="lazy" decoding="async" src="'+p.photos[0]+'" alt="">':!p.video?'<span class="telegram-cover">▶ Видео в Telegram</span>':'<video src="'+p.video+'" muted playsinline preload="metadata" aria-label="Видео изделия"></video>'}<h3>${esc(title(p))}</h3><span class="price">${price(p)}</span></button>${p.video?'<button class="play" aria-label="Смотреть видео" data-id="'+p.id+'">▶</button>':''}<button class="like ${liked.has(p.id)?'saved':''}" aria-pressed="${liked.has(p.id)}" aria-label="В избранное" data-id="${p.id}"><svg><use href="#heart"/></svg></button></div>`).join('')

 if(!list.length)grid.innerHTML='<div style="grid-column:1/-1">'+(fav&&!liked.size?'Нажмите на сердечко, чтобы сохранить украшение.':'Украшений по этим условиям нет.')+' <button style="text-decoration:underline">Все украшения</button></div>'
}
function reset(){search.value=metal.value='';sort.selectedIndex=0;category='Все';refresh()}
function go(n){page=Number(n);render();$('#catalog').scrollIntoView()}
$('#pager').onclick=e=>{if(e.target.dataset.page)go(e.target.dataset.page)}
$('#pager').onchange=e=>go(e.target.value)
$('#reset').onclick=reset
$('#options').oninput=refresh
$('#filter').onclick=()=>{$('#options').hidden=!$('#options').hidden}
$('#search').onclick=()=>{fav=false;reset();$('#options').hidden=false;search.focus({preventScroll:true});$('#catalog').scrollIntoView()}
$('#favorites').onclick=()=>{fav=!fav;reset();$('#catalog').scrollIntoView()}
function showMenu(open){
 $('nav').classList.toggle('visible',open)
 $('#menu').setAttribute('aria-expanded',String(open))
}
$('#menu').onclick=()=>showMenu(!$('nav').classList.contains('visible'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))showMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')showMenu(false)})
document.querySelectorAll('a[href="#catalog"]').forEach(a=>a.onclick=()=>{fav=false;reset()})
grid.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(!b.dataset.id){fav=false;reset();return}
 const p=products.find(x=>x.id===+b.dataset.id)
 if(b.classList.contains('like')){
 if(!liked.delete(p.id))liked.add(p.id)
 try{localStorage.zkLikes=JSON.stringify([...liked])}catch{}
 render();return
 }
 const images=p.photos
 const files=[...images,...(p.video?[p.video]:[]),...p.extra]
 $('article').innerHTML=`<div><div id="stage"></div><div class="gallery"></div></div><div class="details"><h2>${esc(title(p))}</h2><p class="price">${price(p)}</p><p>${esc(p.desc.replace(/^Цена\s*[-:][^\n]*/gmi,'').trim().replace(/\s*\n\s*/g,'\n').replace(/&$/,'').replace('3,200 ₽','3 200 ₽'))}</p>${p.address?'<p>'+esc(p.address)+'</p>':''}<p class="note">${p.date?`Публикация от ${p.date.split("-").reverse().join(".")}. `:""}Уточняйте цену и наличие в салоне</p><a class="primary" href="https://t.me/ZolotoKafiFeo/${p.id}" target="_blank" rel="noopener">${p.external?"Видео в Telegram":"Публикация в Telegram"}</a></div>`
 files.forEach((f,i)=>{
 const btn=document.createElement('button'),video=f.endsWith('.mp4')
 btn.textContent=video?'▶ Видео'+(p.extra.length?' '+(i-images.length+1):''):'Фото '+(i+1)
 btn.onclick=()=>{for(const t of $('.gallery').children)t.classList.toggle('on',t===btn)
 $('#stage').innerHTML=video?'<video src="'+f+'" controls playsinline autoplay muted></video>':'<img alt="Украшение" src="'+f+'">'}
 $('.gallery').append(btn)
 })
 let start
 const stage=$('#stage')
 stage.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 stage.addEventListener('touchend',e=>{
   if(!start||images.length<2||!stage.querySelector('img'))return
   const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY
   start=null
   if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.5)return
   const buttons=[...$('.gallery').children]
   const i=buttons.findIndex(b=>b.classList.contains('on'))
   buttons[(i+(dx<0?1:-1)+images.length)%images.length].click()
 },{passive:true})
 dialog.showModal();dialog.scrollTop=0
 if(files.length)$('.gallery').children[b.classList.contains('play')?images.length:0].click()
 else stage.innerHTML='<a class="telegram-cover" target="_blank" rel="noopener" href="https://t.me/ZolotoKafiFeo/'+p.id+'">▶ Видео в Telegram</a>'
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>$('article').replaceChildren()
for(const addr of ['ул. Куйбышева, 2','ул. Земская, 2','ул. Крымская, 82-з','Симферопольское шоссе, 24-а']){
 const a=document.createElement('a');a.href='https://yandex.ru/maps/?text='+encodeURIComponent('Феодосия, '+addr);a.target='_blank';a.rel='noopener'
 a.innerHTML='<svg><use href="#pin"/></svg>'+addr+'<small>На карте</small>';$('#map').append(a)
}
render()
