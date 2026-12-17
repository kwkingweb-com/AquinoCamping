"use strict";

// Valores dos PACOTES, na ordem de uma, duas e três diárias.
const whatsapp = "5531982126766";
const stays = [
  {
    id: "camping", name: "Camping", unit: "pessoa", rates: [100, 180, 250],
    photos: [
      ["camping-por-do-sol.webp","Barraca e trailer ao pôr do sol"],
      ["camping-bosque.webp","Área de camping entre as árvores"],
      ["camping-noite.webp","Acampamento à noite"],
      ["motorhomes.webp","Área para trailers e motorhomes"]
    ]
  },
  {
    id: "cabana", name: "Cabana Glamping", unit: "casal", rates: [299, 549, 799],
    photos: [
      ["cabana-ceu.jpg","Cabana Glamping Céu à noite"],
      ["cabana-natureza.jpg","Cabana Glamping Natureza"],
      ["interior-natureza.jpg","Cama da Cabana Natureza"],
      ["vista-ceu.jpg","Cabana Céu junto à piscina"]
    ]
  },
  {
    id: "suite", name: "Suíte", unit: "casal", rates: [499, 899, 1299],
    photos: [
      ["suite.jpg","Suíte com cama de casal"],
      ["suite-vista.jpg","Vista da suíte para a serra"],
      ["suite-duas-camas.jpg","Suíte com duas camas de solteiro"]
    ]
  },
  {
    id: "suico", name: "Chalé Suíço", unit: "casal", rates: [499, 899, 1299],
    photos: [
      ["chale-suico.jpg","Entrada do Chalé Suíço"],
      ["interior-suico.jpg","Interior do Chalé Suíço"],
      ["cama-suico.jpg","Cama do Chalé Suíço"]
    ]
  },
  {
    id: "madeira", name: "Chalé Madeira", unit: "casal", rates: [599, 1099, 1499],
    photos: [
      ["chale-madeira.jpg","Quarto do Chalé Madeira"],
      ["interior-madeira.jpg","Interior do Chalé Madeira"],
      ["varanda-madeira.jpg","Varanda do Chalé Madeira"],
      ["quarto-madeira.webp","Quarto e acesso ao banheiro do Chalé Madeira"]
    ]
  }
];
const commonPhotos = [
  ["piscina.webp","Piscina e deck"],
  ["deck.jpg","Deck com vista para a serra"],
  ["cozinha.webp","Cozinha compartilhada"],
  ["varanda.webp","Área de refeições"],
  ["banheiros.jpg","Acesso aos banheiros do camping"],
  ["serra-da-moeda.webp","Vista do Aqui no Camping"],
  ["entardecer.jpg","Entardecer na propriedade"]
];
const allPhotos = [...commonPhotos,...stays.flatMap(stay => stay.photos)];
const pages = {camping:'camping', suico:'chale-suico', cabana:'cabana-glamping', suite:'suite', madeira:'chale-madeira'};
const cards = {
  suico:['chale-suico.jpg','Quarto de casal entre as árvores, com banheiro compartilhado.'],
  cabana:['cabana-ceu.jpg','Duas cabanas com cama de casal, a Céu e a Natureza.'],
  camping:['camping-por-do-sol.webp','Espaço para barracas, trailers e motorhomes.'],
  madeira:['quarto-madeira.webp','Cama queen, varanda e banheiro privativo.'],
  suite:['suite-vista.jpg','Vista para a serra, frigobar e banheiro privativo.']
};
const get = id => document.getElementById(id);
const one = sel => document.querySelector(sel);
const all = sel => [...document.querySelectorAll(sel)];
const icon = name => `<svg class="ic" aria-hidden="true"><use href="#${name}"/></svg>`;
const price = value => "R$ " + value.toLocaleString("pt-BR");
const dayCount = n => n + (n === 1 ? " diária" : " diárias");
const pluralGuests = n => n + (n === 1 ? " hóspede" : " hóspedes");
const indexOfSlide = (n, len) => ((n % len) + len) % len;
const showPhoto = (elem, photo) => { elem.alt = photo[1]; elem.src = 'img/' + photo[0]; };
const photoButton = (photo, i, className = '') => `<button class="${className}" aria-label="Ver foto de ${photo[1]}" data-num="${i}"><img src="img/${photo[0]}" alt=""></button>`;
function swipe(element, move) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  element.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0], dx=end.clientX-start.clientX, dy=end.clientY-start.clientY;
    if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.6) move(dx>0?-1:1);
    start=null;
  }, {passive:true});
}

const msDay=86400000;
const brDate=iso=>iso.split('-').reverse().join('/');
const nextDay=iso=>new Date(Date.parse(iso+'T00:00:00Z')+msDay).toISOString().slice(0,10);
function today(){
  const parts=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const part=k=>parts.find(p=>p.type===k).value;
  return [part('year'),part('month'),part('day')].join('-');
}
// Datas fixas e períodos móveis para os quais a consulta deve ser feita diretamente.
function specialPeriod(start,end){
  const fixed=['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25'];
  for(let time=start;time<=end;time+=msDay) {
    let date=new Date(time);
    if(fixed.includes(date.toISOString().slice(5,10)))return true;
    const y=date.getUTCFullYear(),a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,
      f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,
      i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
    const v=h+l-7*m+114,easter=Date.UTC(y,Math.floor(v/31)-1,v%31+1);
    if([-48,-47,-2,0,60].includes((time-easter)/msDay))return true;
  }
  return false;
}

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const roomID=one('main').dataset.detail;
const findStay=id=>stays.find(stay=>stay.id===id);
const order=['suico','cabana','camping','madeira','suite'];
const topbar=one('.top'), menuButton=one('.hamburger');
function show(box){
  if(!box.open)box.showModal();
  box.scrollTop=0;
}
all('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target.closest('[data-dismiss]')) d.close();
  else if(e.target===d){
    const r=d.getBoundingClientRect();
    if(e.clientX<r.x || e.clientX>r.right || e.clientY<r.y || e.clientY>r.bottom)d.close();
  }
}));
function menu(open){
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
  menuButton.innerHTML=icon(open?'close':'menu');
  topbar.classList.toggle('expanded',open);
}
menuButton.onclick=()=>menu(!topbar.classList.contains('expanded'));
document.addEventListener('click',e=>{
  if(!e.target.closest('.hamburger') && topbar.classList.contains('expanded'))menu(false);
});
function headerState(){
  topbar.classList.toggle('raised',scrollY>20);
  const links=all('#navigation a');
  const current=roomID?links[0]:links.filter(a=>one(a.hash)?.getBoundingClientRect().top<=150).pop();
  links.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',headerState,{passive:true});headerState();
get('creditsBtn').onclick=()=>show(get('credits'));

// As datas e o número de pessoas acompanham a navegação entre hospedagens.
const draft={from:'',to:'',guests:2,choice:'',holiday:false};
try{
  const saved=JSON.parse(sessionStorage.getItem('anc-viagem-v2')||'null');
  if(saved){
    if(saved.from>=today() && saved.to>saved.from){draft.from=saved.from; draft.to=saved.to;draft.holiday=!!saved.holiday;}
    if(Number.isSafeInteger(saved.guests)&&saved.guests>0)draft.guests=saved.guests;
    if(findStay(saved.choice))draft.choice=saved.choice;
  }
}catch{}
if(roomID)draft.choice=roomID;
const remember=()=>{try{sessionStorage.setItem('anc-viagem-v2',JSON.stringify(draft));}catch{}};
const calendarBox=get('calendarBox'), planner=get('planner'), viewer=get('viewer');
const guestLabel=n=>n+(n===1?' pessoa':' pessoas');
const dateLabel=d=>d?brDate(d):'Escolher data';
const iso=ts=>new Date(ts).toISOString().slice(0,10);
const parseDay=s=>Date.parse(s+'T00:00:00Z');
function nightsOf(trip){return trip.from && trip.to ? (parseDay(trip.to)-parseDay(trip.from))/msDay : 0;}
function blocked(trip){
  return trip.holiday||(nightsOf(trip)<=3&&nightsOf(trip)>0&&specialPeriod(parseDay(trip.from),parseDay(trip.to)));
}
function quote(stay,trip){
  const n=nightsOf(trip);
  if(![1,2,3].includes(n)||trip.from<today()||blocked(trip))return null;
  if(stay.unit==='casal'&&trip.guests!==2)return null;
  return stay.rates[n-1]*(stay.unit==='pessoa'?trip.guests:1);
}
function refreshTrip(){
  if(draft.from && draft.from<today()){draft.from=draft.to='';draft.holiday=false;}
  all('[data-start]').forEach(e=>e.textContent=dateLabel(draft.from));
  all('[data-end]').forEach(e=>e.textContent=dateLabel(draft.to));
  all('[data-guests]').forEach(e=>e.textContent=guestLabel(draft.guests));
  all('[data-unit]').forEach(e=>e.textContent=findStay(draft.choice)?.name||'Todas');
  if(get('type'))get('type').value=draft.choice;
  get('holiday').checked=draft.holiday;
  remember();
  if(planner.open) renderOptions();
}
if(get('type')){
  get('type').innerHTML='<option value="">Todas</option>'+stays.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
  get('type').onchange=e=>{draft.choice=e.target.value;refreshTrip();};
}

// Calendário local em português. Só a equipe confirma a disponibilidade.
let stage='from',month=0,temporary={};
const firstMonth=isoDate=>parseDay(isoDate.slice(0,7)+'-01');
const monthFmt=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'});
function changeMonth(by){
  const dt=new Date(month);
  dt.setUTCMonth(dt.getUTCMonth()+by);
  month=Math.max(firstMonth(today()),dt.valueOf());
  drawCalendar();
}
function selectStage(active){
  stage=active==='to' && temporary.from?'to':'from';
  month=firstMonth((stage==='to'?temporary.to||temporary.from:temporary.from)||today());
  drawCalendar();
}
function openDates(active){
  refreshTrip();temporary={from:draft.from,to:draft.to};
  selectStage(active);
  show(calendarBox);
}
function drawCalendar(focus){
  const current=today(),first=new Date(month);
  const dayCountMonth=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
  get('backMonth').disabled=month<=firstMonth(current);
  get('monthLabel').textContent=monthFmt.format(first);
  for(const key of ['from','to']){
    const label=get(key+'Label');
    label.innerHTML=`<b>${key==='from'?'Entrada':'Saída'}</b>${dateLabel(temporary[key])}`;
    label.classList.toggle('highlight',stage===key);
  }
  let dates='<span></span>'.repeat(first.getUTCDay());
  for(let i=1;i<=dayCountMonth;i++){
    const day=iso(month+(i-1)*msDay);
    const endpoint=day===temporary.from || day===temporary.to;
    const inside=day>temporary.from && day<temporary.to;
    const cls=[endpoint?'selected':'',inside?'in-range':'',day===current?'today':''].join(' ');
    const disabled=day<current || (stage==='to' && day===temporary.from);
    dates+=`<button class="${cls}" aria-pressed="${endpoint}" aria-label="${brDate(day)}" data-iso="${day}" ${disabled?'disabled':''}>${i}</button>`;
  }
  get('days').innerHTML=dates;
  const n=nightsOf(temporary);
  get('applyDates').disabled=!(n>0);
  get('applyDates').textContent=n>0?'Aplicar · '+dayCount(n):'Aplicar datas';
  if(focus)one(`[data-iso="${focus}"]:not(:disabled)`)?.focus({preventScroll:true});
}
get('days').onclick=e=>{
  const day=e.target.dataset.iso;
  if(!day || e.target.disabled)return;
  if(stage==='from'|| day<temporary.from){
    temporary.from=day;temporary.to='';stage='to';
    if(nextDay(day).slice(0,7)!==day.slice(0,7))month=firstMonth(nextDay(day));
    drawCalendar(nextDay(day));
  }else{
    temporary.to=day;stage='from';drawCalendar(day);
  }
};
get('fromLabel').onclick=()=>selectStage('from');
get('toLabel').onclick=()=>selectStage('to');
get('backMonth').onclick=()=>changeMonth(-1);
get('nextMonth').onclick=()=>changeMonth(1);
get('resetDates').onclick=()=>{
  draft.from=draft.to='';draft.holiday=false;temporary={from:'',to:''};
  refreshTrip();selectStage('from');
};
get('applyDates').onclick=()=>{
  if(nightsOf(temporary)<=0)return;
  if(draft.from!==temporary.from||draft.to!==temporary.to)draft.holiday=false;
  Object.assign(draft,temporary);refreshTrip();calendarBox.close();
};
all('[data-date]').forEach(btn=>btn.onclick=()=>openDates(btn.dataset.date));
const peopleBox=get('peopleBox'),quantity=get('quantity');
function countChanged(){get('less').disabled=!(quantity.valueAsNumber>1);get('applyGuests').disabled=!quantity.checkValidity()||!Number.isSafeInteger(quantity.valueAsNumber);}
all('[data-people]').forEach(btn=>btn.onclick=()=>{quantity.value=draft.guests;countChanged();show(peopleBox);});
quantity.oninput=countChanged;
get('less').onclick=()=>{quantity.stepDown();countChanged();};
get('more').onclick=()=>{quantity.stepUp();countChanged();};
get('applyGuests').onclick=()=>{if(!quantity.reportValidity())return;draft.guests=quantity.valueAsNumber;refreshTrip();peopleBox.close();};
quantity.onkeydown=e=>{if(e.key==='Enter')get('applyGuests').click();};
get('holiday').onchange=e=>{draft.holiday=e.target.checked;refreshTrip();};
get('rates').innerHTML=stays.map(s=>`<tr><th scope="row">${s.name}<small>por ${s.unit}</small></th>${s.rates.map(t=>`<td>${price(t)}</td>`).join('')}</tr>`).join('');
all('[data-rates]').forEach(b=>b.onclick=()=>show(get('prices')));
get('planDates').onclick=()=>{get('prices').close();if(!planner.open)openPlanner();if(!draft.from)openDates('from');};
function renderOptions(){
  const n=nightsOf(draft);
  let hint;
  if(blocked(draft))hint='Período de feriado ou data especial. Consulte a tarifa com a equipe.';
  else if(!n)hint='Preços de uma diária fora de feriados. Selecione as datas para estimar o total da estadia.';
  else if(n>3)hint='Para mais de três diárias, consulte o valor com a equipe.';
  else hint='Estimativas para '+dayCount(n)+' e '+guestLabel(draft.guests)+'. '+(draft.guests===2?'Promoção válida fora de feriados.':'A tarifa das acomodações para casal é válida para duas pessoas.');
  get('quoteHint').textContent=hint;
  const rooms=draft.choice?[findStay(draft.choice),...stays.filter(s=>s.id!==draft.choice)]:stays;
  get('options').innerHTML=rooms.map(s=>{
    const total=quote(s,draft);
    const value=blocked(draft)?'Sob consulta':!n?price(s.rates[0]):total===null?'Sob consulta':price(total);
    const unit=!n&&!blocked(draft)?'por '+s.unit:total!==null?'Total estimado':'Consultar equipe';
    return `<button data-select="${s.id}" aria-pressed="${draft.choice===s.id}">
      <img src="img/${cards[s.id][0]}" alt=""><span>${s.name}<small>${unit}</small></span>
      <strong>${value}</strong><span class="radio">${icon('ok')}</span></button>`;
  }).join('');
  actionLabel();
}
function actionLabel(){
  const next=get('continue');
  next.innerHTML=!draft.from?icon('calendar')+'Escolher datas':icon('whatsapp')+'Consultar no WhatsApp';
}
function openPlanner(id){
  if(id)draft.choice=id;
  refreshTrip();renderOptions();show(planner);
}
all('[data-book]').forEach(btn=>btn.onclick=()=>openPlanner(btn.dataset.book||roomID));
get('options').onclick=e=>{
  const btn=e.target.closest('[data-select]'); if(!btn)return;
  draft.choice=btn.dataset.select===draft.choice?'':btn.dataset.select;
  all('[data-select]').forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.select===draft.choice)));
  if(get('type')){get('type').value=draft.choice;one('[data-unit]').textContent=findStay(draft.choice)?.name||'Todas';}
  remember();actionLabel();
};
function messageFor(trip){
  const stay=findStay(trip.choice),total=stay?quote(stay,trip):null;
  return [
    'Olá, Aqui no Camping! Gostaria de consultar a disponibilidade.',
    'Hospedagem: '+(stay?.name||'Quero conhecer as opções disponíveis'),
    'Entrada: '+brDate(trip.from),
    'Saída: '+brDate(trip.to),
    dayCount(nightsOf(trip))+' para '+pluralGuests(trip.guests)+'.',
    trip.holiday?'A estadia inclui um feriado.':'',
    total===null?'Podem informar o valor e a disponibilidade?':'Vi o total estimado de '+price(total)+'. Podem confirmar o valor e a disponibilidade?'
  ].filter(Boolean).join('\n');
}
get('continue').onclick=()=>{
  if(!draft.from||!draft.to||draft.from<today()){openDates('from');return;}
  window.open('https://wa.me/'+whatsapp+'?text='+encodeURIComponent(messageFor(draft)),'_blank','noopener,noreferrer');
};
refreshTrip();


// Galeria com fotos completas, seleção de álbum, teclado e gestos.
const albums=[{id:'todas',name:'Todas as fotos',photos:allPhotos},{id:'espaco',name:'O espaço',photos:commonPhotos},...order.map(findStay)];
const album=get('album'),thumbs=get('thumbs');
album.innerHTML=albums.map(a=>`<option value="${a.id}">${a.name}</option>`).join('');
const photosOf=key=>albums.find(a=>a.id===key).photos;
let galleryIndex=0;
function galleryPhoto(n){
  const photos=photosOf(album.value);
  const direcao=n<galleryIndex?-1:1;
  galleryIndex=indexOfSlide(n,photos.length);
  const item=photos[galleryIndex];
  const foto=get('large');
  showPhoto(foto,item);
  if(!reducedMotion.matches && typeof foto.animate==='function'){
    foto.getAnimations().forEach(animacao=>animacao.cancel());
    foto.animate([{opacity:.18,transform:'translateX('+22*direcao+'px) scale(.986)'},{opacity:1,transform:'none'}],
      {duration:360,easing:'cubic-bezier(.19,.75,.35,1)'});
  }
  get('caption').textContent=item[1]+'  ·  '+(galleryIndex+1)+' de '+photos.length;
  [...thumbs.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===galleryIndex)));
  const active=thumbs.children[galleryIndex];
  thumbs.scrollLeft=active.offsetLeft-thumbs.clientWidth/2+active.clientWidth/2;
}
function openAlbum(key,n=0){
  album.value=key;thumbs.innerHTML=photosOf(key).map((p,i)=>photoButton(p,i)).join('');
  show(viewer);galleryPhoto(n);
}
album.onchange=()=>openAlbum(album.value);
thumbs.onclick=e=>{const btn=e.target.closest('button');if(btn)galleryPhoto(+btn.dataset.num);};
get('previousPhoto').onclick=()=>galleryPhoto(galleryIndex-1);
get('nextPhoto').onclick=()=>galleryPhoto(galleryIndex+1);
swipe(one('.view-stage'),delta=>galleryPhoto(galleryIndex+delta));
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-gallery]');
  if(!btn)return;
  const {gallery,index,file}=btn.dataset;
  const pos=file?photosOf(gallery).findIndex(p=>p[0]===file):Number(index)||0;
  openAlbum(gallery,Math.max(0,pos));
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && topbar.classList.contains('expanded')) {menu(false);menuButton.focus();}
  if(!viewer.open||e.target.matches('select'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();galleryPhoto(galleryIndex+(e.key==='ArrowLeft'?-1:1));
  }
});
const roomLink=id=>pages[id]+'.html';
function card(id,small=false){
  const s=findStay(id);
  return `<a class="stay-card" href="${roomLink(id)}" data-key="${s.id}">
    <div class="cover"><img src="img/${cards[id][0]}" alt="${s.name}" loading="lazy"></div>
    <h3>${s.name}</h3>
    ${small?'':`<p>${cards[id][1]}</p>
    <div class="card-bottom"><span><strong>${price(s.rates[0])}</strong> por ${s.unit}</span><span class="lined">Ver detalhes</span></div>`}
  </a>`;
}
function setupRooms(){
  const list=get('collection'),prev=get('stayPrev'),next=get('stayNext');
  list.innerHTML=order.map(id=>card(id)).join('');
  function slide(d){
    const step=list.children[1].offsetLeft-list.children[0].offsetLeft;
    list.scrollBy({left:d*step,behavior:reducedMotion.matches?'instant':'smooth'});
  }
  function controls(){
    prev.disabled=list.scrollLeft<4;next.disabled=list.scrollLeft+list.clientWidth>=list.scrollWidth-4;
  }
  list.addEventListener('scroll',controls,{passive:true});
  addEventListener('resize',controls);controls();
  prev.onclick=()=>slide(-1);next.onclick=()=>slide(1);
}
function setupGallery(){
  const filters=one('.photo-filters');
  filters.innerHTML=albums.map((a,i)=>`<button data-filter="${a.id}">${i===0?'Todas':a.name}</button>`).join('');
  function apply(id){
    all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===id)));
    const photos=photosOf(id);
    const picks=id==='todas'?[1,12,8,19,0,14]:photos.slice(0,6).map((_,i)=>i);
    get('mosaic').innerHTML=picks.map((i,j)=>`<button style="--ordem:${j}" data-gallery="${id}" data-index="${i}" aria-label="Ampliar foto de ${photos[i][1]}"><img loading="lazy" src="img/${photos[i][0]}" alt="${photos[i][1]}">${icon('expand')}</button>`).join('');
    get('openAlbum').innerHTML=icon('gallery')+'Ver as '+photos.length+' fotos';
    get('openAlbum').onclick=()=>openAlbum(id);
  }
  filters.onclick=e=>{if(e.target.dataset.filter)apply(e.target.dataset.filter);};
  apply('todas');
}
// A frase original permanece inteira para os leitores de tela.
// Cada palavra já ocupa seu espaço antes de a primeira letra aparecer.
function animarFrase(hero) {
  const lead=hero.querySelector('.lead');
  const original=lead.innerHTML;
  if(reducedMotion.matches) return ()=>{};
  const leitura=document.createElement('span');
  leitura.className='leitor';
  leitura.textContent=lead.textContent;
  const letras=[];
  for(const linha of lead.querySelectorAll(':scope > span')){
    const texto=linha.textContent;
    linha.setAttribute('aria-hidden','true');
    linha.textContent='';
    for(const letra of texto){
      const tecla=document.createElement('span');
      tecla.className='tecla pendente';
      tecla.textContent=letra;
      linha.append(tecla);
      letras.push(tecla);
    }
  }
  lead.prepend(leitura);
  let timer,indice=0,pronta=false;
  function terminar(){
    if(pronta)return;
    pronta=true;
    clearTimeout(timer);
    lead.innerHTML=original;
    hero.classList.add('completa');
  }
  function digitar(){
    if(pronta)return;
    const atual=letras[indice];
    if(!atual){terminar();return;}
    if(indice>0)letras[indice-1].classList.remove('escrevendo');
    atual.classList.remove('pendente');
    atual.classList.add('escrevendo');
    indice++;
    const pausa=atual.textContent==='.'?235:atual.textContent===' '?24:35;
    timer=setTimeout(digitar,indice===letras.length?410:pausa);
  }
  timer=setTimeout(digitar,1560);
  return terminar;
}

function setupHero(){
  const hero=one('.hero'),slides=all('.landscapes img'),markers=one('.markers'),toggle=one('.play-pause');
  const concluir=animarFrase(hero);
  const intervalo=8500;
  let active=0,timeout,running=!reducedMotion.matches,visivel=true;
  let progresso,pendente=false;
  slides.forEach(slide=>slide.addEventListener('transitionend',evento=>{
    if(evento.propertyName==='opacity' && !slide.classList.contains('current'))slide.classList.remove('em-foco');
  }));
  markers.innerHTML=slides.map((s,i)=>`<button data-slide="${i}" aria-label="${s.alt}"></button>`).join('');
  function schedule(){
    clearTimeout(timeout);
    toggle.setAttribute('aria-label',running?'Pausar apresentação':'Reproduzir apresentação');
    toggle.innerHTML=icon(running?'pause':'play');
    const seguir=running && visivel && !document.hidden && !one('dialog[open]');
    hero.classList.toggle('rodando',seguir);
    if(progresso)progresso.cancel();
    if(!seguir)return;
    if(!reducedMotion.matches && typeof hero.animate==='function'){
      const marcador=markers.children[active];
      if('KeyframeEffect' in window && 'pseudoElement' in KeyframeEffect.prototype){
        try {
          progresso=marcador.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
            {duration:intervalo,fill:'both',pseudoElement:'::after'});
        }catch{ /* O marcador estático já indica a foto selecionada. */ }
      }
    }
    timeout=setTimeout(()=>choose(active+1,false),intervalo);
  }
  function choose(n,pause=true){
    if(pause){running=false;concluir();}
    active=indexOfSlide(n,slides.length);
    slides.forEach((s,i)=>{
      if(i===active)s.classList.add('em-foco');
      s.classList.toggle('current',i===active);
      s.setAttribute('aria-hidden',String(i!==active));
      markers.children[i].setAttribute('aria-pressed',String(i===active));
    });
    schedule();
    if(pause)ajustarProfundidade();
  }
  function ajustarProfundidade(){
    pendente=false;
    const y=hero.getBoundingClientRect().top;
    const distancia=reducedMotion.matches||!running?0:Math.min(innerWidth<=600?15:42,Math.max(0,-y*.09));
    hero.style.setProperty('--deslocamento',distancia+'px');
  }
  addEventListener('scroll',()=>{
    if(!visivel||pendente||reducedMotion.matches)return;
    pendente=true;
    requestAnimationFrame(ajustarProfundidade);
  },{passive:true});
  toggle.onclick=()=>{concluir();running=!running;schedule();ajustarProfundidade();};
  one('.hero-next').onclick=()=>choose(active+1);
  one('.hero-prev').onclick=()=>choose(active-1);
  markers.onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.slide);};
  document.addEventListener('visibilitychange',schedule);
  all('dialog').forEach(d=>{d.addEventListener('close',schedule);d.addEventListener('toggle',schedule);});
  if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{
    if(visivel===entry.isIntersecting)return;
    visivel=entry.isIntersecting;
    if(!visivel)concluir();
    ajustarProfundidade();
    schedule();
  }).observe(hero);
  reducedMotion.addEventListener?.('change',()=>{
    if(reducedMotion.matches){running=false;concluir();}
    ajustarProfundidade();schedule();
  });
  swipe(hero,d=>choose(active+d));choose(0,false);
}

// Animações curtas, só na primeira passagem por cada seção.
function animarSecoes(){
  if(reducedMotion.matches||!('IntersectionObserver' in window)||typeof Element.prototype.animate!=='function')return;
  const efeitos=new Map();
  const observador=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const item=entry.target;
      observador.unobserve(item);
      const config=efeitos.get(item);
      efeitos.delete(item);
      if(reducedMotion.matches||item.matches(':focus-within'))continue;
      const {atraso,tipo}=config;
      const foto=tipo==='cortina';
      const inicio=foto?{opacity:0,clipPath:'inset(0 0 18% 0 round 10px)'}:
        {opacity:0,transform:'translateY('+(tipo==='titulo'?15:24)+'px)'};
      const fim=foto?{opacity:1,clipPath:'inset(0 0 0 0 round 10px)'}:{opacity:1,transform:'none'};
      item.classList.add('animada');
      const efeito=item.animate([inicio,fim],{duration:foto?850:650,delay:atraso,easing:'cubic-bezier(.2,.74,.21,1)',fill:'backwards'});
      item.addEventListener('focusin',()=>efeito.finish(),{once:true});
    }
  },{threshold:.035});
  function grupo(seletor,tipo,intervalo=0,limite=3){
    all(seletor).forEach((item,i)=>{
      efeitos.set(item,{atraso:(i%limite)*intervalo,tipo});
      observador.observe(item);
    });
  }
  grupo('.stays-head,.story-copy,.albums>.kicker,.albums>h2,.faq>div:first-child,.more-rooms>h2','titulo');
  grupo('.stay-card','subir',80,4);
  grupo('.story-pictures button','cortina',155);
  grupo('.facilities li','subir',55,4);
  grupo('.mosaic,.room-info>div,.location-body,.rate-box','subir');
  grupo('.qa details','subir',54,5);
}
if(roomID){
  const s=findStay(roomID);
  get('roomValues').innerHTML=s.rates.map((v,i)=>`<div><dt>${dayCount(i+1)}</dt><dd>${price(v)}</dd></div>`).join('');
  get('others').innerHTML=order.filter(key=>key!==roomID).map(key=>card(key,true)).join('');
}else{
  setupHero();setupRooms();setupGallery();
  get('copyAddress').onclick=async()=>{
    const address='Alameda do Ypê Amarelo, 90, Piedade do Paraopeba, Brumadinho, MG';
    try{
      await navigator.clipboard.writeText(address);get('addressResult').textContent='Endereço copiado.';
    }catch{
      const range=document.createRange();range.selectNodeContents(one('address'));
      const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
      get('addressResult').textContent='Endereço selecionado para copiar.';
    }
    setTimeout(()=>{get('addressResult').textContent='';},3200);
  };
}
animarSecoes();
