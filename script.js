'use strict';
(() => {
const $ = (s,root=document) => root.querySelector(s);
const main=$('#main'), side=$('#side'), popup=$('#popup'), modal=$('#modal');
const page=document.body.dataset.page;
const config=window.CODETUBE, api=window.Tube;
const params=new URLSearchParams(location.search);
const h = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc=encodeURIComponent;
const icons={
 menu:'M3 6h18M3 12h18M3 18h18',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 close:'M6 6l12 12M18 6 6 18',sun:'M16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M21 13A9 9 0 1 1 11 3 7.5 7.5 0 0 0 21 13Z',bell:'M5 10a7 7 0 0 1 14 0q0 4 2 7H3q2-3 2-7M10 20q2 3 4 0',
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 explore:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16.5 7.5l-2.8 6.2-6.2 2.8 2.8-6.2Z',
 latest:'M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM6 3h12M10 11l5 3-5 3z',
 upcoming:'M3 6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v14H3ZM3 10h18M7 3v4m10-4v4M8 14h2m4 0h2',
 live:'M8 8a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14m-5-7a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 playlists:'M3 5h15M3 11h10M3 17h7m5-3 6 3.5-6 3.5z',
 dashboard:'M3 3h7v9H3zM14 3h7v5h-7zM3 16h7v5H3zM14 12h7v9h-7z',
 roadmaps:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15m6-12v15',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2',later:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 liked:'M7 10l5-8q3 0 2 4l-1 4h6q3 0 2 4l-2 7H3V10Zm0 0v11',bookmarks:'M5 4q0-1 1-1h12q1 0 1 1v17l-7-4-7 4Z',
 arrow:'M4 12h16m-6-6 6 6-6 6',right:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',out:'M6 18 18 6M6 6h12v12',
 check:'m4 12 5 5L20 6',plus:'M4 12h16M12 4v16',dots:'M12 5h.01M12 12h.01M12 19h.01',
 code:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14',
 key:'M14 12a6 6 0 1 0-2-2l-9 9v3h4v-3h3l5-6M17 7h.1',
 share:'M3 19q2-11 11-11V3l8 9-8 8v-5q-7 0-11 4Z',
 play:'M6 4v16l13-8z',sort:'M3 6h18M3 12h13M3 18h8',refresh:'M20 10A8 8 0 1 0 19 16M20 4v6h-6',
 notes:'M4 3h16v13l-5 5H4ZM14 21v-6h6M8 8h8m-8 4h5',user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
 fire:'M12 22C4 22 2 13 8 7q0 4 2 4 4-5 2-10 9 7 8 14-1 7-8 7Z',cap:'m2 9 10-5 10 5-10 5ZM6 11v6q6 5 12 0v-6m4-2v7'
};
const icon=(id,size=21)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${id==='dots'?3.7:1.75}" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${icons[id]}"/></svg>`;
const button=(action,label,symbol='',value='',cls='btn')=>`<button type="button" class="${cls}" data-act="${action}" data-val="${h(value)}">${symbol?icon(symbol,18):''}${h(label)}</button>`;
const ib=(action,label,symbol,value='')=>`<button type="button" class="ic" aria-label="${h(label)}" title="${h(label)}" data-act="${action}" data-val="${h(value)}">${icon(symbol)}</button>`;
const external=(url,label)=>`<a class="btn" href="${h(url)}" target="_blank" rel="noopener">${h(label)} ${icon('out',17)}</a>`;
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('ct.'+key))??fallback}catch{return fallback}};
let toastTimer;
function toast(msg){$('#toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3900)}
function store(key,value){
  try{localStorage.setItem('ct.'+key,JSON.stringify(value))}
  catch{api.purge(true);try{localStorage.setItem('ct.'+key,JSON.stringify(value))}catch{toast('Browser storage is full or disabled. Changes may be lost.');return false}}
  return true;
}
const empty={history:[],later:[],liked:[],bookmarks:[],searches:[],following:[],courses:[],notes:{},progress:{},steps:{},activity:{},seen:[]};
let db={...empty,...read('learning',{})};
const save=()=>store('learning',db);
const recent=(list,v)=>[v,...list.filter(x=>x!==v)];
const toggle=(list,v)=>list.includes(v)?list.filter(x=>x!==v):[v,...list];
const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const dayBack=i=>{const d=new Date();d.setDate(d.getDate()-i);return d};
const number=n=>new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n);
const date=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const duration=s=>[Math.floor(s/3600),Math.floor(s%3600/60),Math.floor(s%60)].slice(s>=3600?0:1).map((n,i)=>i?String(n).padStart(2,'0'):n).join(':');
const time=s=>s<60?Math.floor(s)+'s':(s>=3600?Math.floor(s/3600)+'h ':'')+Math.floor(s%3600/60)+'m';
const nav={home:'Home',explore:'Explore',latest:'Latest Uploads',upcoming:'Upcoming Videos',live:'Live Streams',playlists:'Playlists',dashboard:'My Dashboard',roadmaps:'Roadmaps',history:'Watch History',later:'Watch Later',liked:'Liked Videos',bookmarks:'Bookmarks'};
const maps=[
 {id:'web',name:'Web Development',color:'#649bff',steps:['HTML','CSS','JavaScript','Git and GitHub','Frontend Projects','Backend Development','Full Stack Projects']},
 {id:'python',name:'Python',color:'#f9bd4b',steps:['Python Basics','Functions','OOP','File Handling','Libraries','Projects']},
 {id:'dsa',name:'DSA',color:'#41dbb2',steps:['Programming Basics','Arrays','Strings','Recursion','Linked Lists','Stacks','Queues','Trees','Graphs','Dynamic Programming']},
 {id:'ai',name:'AI & Machine Learning',color:'#b286ff',steps:['Python','NumPy','Pandas','Mathematics','Machine Learning','Deep Learning','Neural Networks','AI Projects']}
];
const filters=['All','Latest','Popular','HTML','CSS','JavaScript','Python','C++','Java','DSA','Web Development','AI','Machine Learning','GitHub','Projects','Live','Upcoming'];
const topics=Object.keys(api.subjects).filter(x=>x!=='Projects');
const topicName=x=>({GitHub:'Git and GitHub',AI:'Artificial Intelligence'}[x]||x);
const hash=(view,value='')=>`${page==='index'?'':'index.html'}#${view}${value?'/'+enc(value):''}`;
const channelURL=c=>'channel.html?channel='+enc(c.handle);
const official=c=>'https://www.youtube.com/@'+enc(c.handle);
const watch=id=>'watch.html?v='+enc(id);
const photo=c=>c.avatar?`<img loading="lazy" class="avatar" src="${h(c.avatar)}" alt="">`:`<span class="avatar monogram ${c.mark}">${c.mark}</span>`;
const channels=()=>config.channels.map(s=>api.channels.find(c=>c.handle===s.handle)||s);
const videos=()=>[...api.videos.values()];
const isConnected=()=>!!api.channels.length;
const light=()=>document.documentElement.dataset.theme==='light';
let view, value, filter='All', sort='Newest first', tab='Videos', limit=20, busy=true, current, selectedStep=0;
let playlist=[], playlistToken, activeList, remote=new Map(), requestVersion=0;
let popAnchor;
function readRoute(){
  const [route,arg]=location.hash.slice(1).split('/');
  view=page==='index'?(Object.hasOwn(nav,route)||['roadmap','search','topic','playlist','popular'].includes(route)?route:'home'):page;
  try{value=decodeURIComponent(arg||'')}catch{value=''}
  filter=view==='topic'?value:({latest:'Latest',popular:'Popular',live:'Live',upcoming:'Upcoming'}[view]||'All');
  sort=view==='popular'?'Most viewed':'Newest first';
  limit=20; selectedStep=0;
}
function header(){
 $('#top').innerHTML=`<div class="brand">${ib('menu','Toggle navigation','menu')}<a href="index.html" aria-label="CodeTube home"><img src="assets/logo.svg" alt="">CodeTube</a></div>
 <form id="search" role="search" autocomplete="off">${icon('search',20)}<input type="search" id="query" aria-label="Search videos, topics and channels" placeholder="Search videos, topics, channels..." maxlength="120" aria-controls="suggest" aria-expanded="false" value="${h(view==='search'?value:'')}">
 ${ib('clear','Clear search','close')}<kbd>/</kbd><div id="suggest" hidden></div></form>
 <div class="tools">${ib('mobileSearch','Search','search')}${ib('theme',light()?'Dark mode':'Light mode',light()?'moon':'sun')}${ib('notifications','Notifications','bell')}<button class="profile" data-act="profile" aria-label="Local profile">D</button></div>`;
 const q=$('#query'), box=$('#suggest');
 const update=()=>{$('[data-act="clear"]').hidden=!q.value; $('kbd').hidden=!!q.value};
 update();
 $('#search').onsubmit=e=>{e.preventDefault();if(q.value.trim())submit(q.value.trim())};
 let timer;
 q.oninput=()=>{update();clearTimeout(timer);timer=setTimeout(()=>{if(document.activeElement===q)suggest()},190)};
 q.onfocus=suggest;
 function suggest(){
   const needle=q.value.trim().toLowerCase();
   const matches=[...new Set([...db.searches,...topics.map(topicName),...channels().map(c=>c.name),...videos().map(v=>v.title)])].filter(t=>t.toLowerCase().includes(needle)).slice(0,7);
   box.innerHTML=matches.map(t=>button('suggest',t,db.searches.includes(t)?'history':'search',t,'row')).join('');
   box.hidden=!matches.length;q.setAttribute('aria-expanded',String(!box.hidden));
 }
 $('#search').onkeydown=e=>{
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();if(box.hidden)suggest();
     const a=[q,...box.querySelectorAll('button')];a[(a.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+a.length)%a.length].focus();
   }
 };
}
function hideSearch(){
 $('#suggest').hidden=true;$('#query').setAttribute('aria-expanded','false');document.body.classList.remove('searching');
}
function submit(t){
 db.searches=recent(db.searches,t).slice(0,20);save();hideSearch();$('#query').blur();location.href=hash('search',t);
}
function sidebar(){
 const group=ids=>ids.map(id=>`<a class="nav ${view===id||(view==='roadmap'&&id==='roadmaps')?'active':''}" href="${hash(id)}" ${view===id?'aria-current="page"':''}>${icon(id)}${nav[id]}</a>`).join('');
 const subs=channels().sort((a,b)=>Number(db.following.includes(b.handle))-Number(db.following.includes(a.handle)));
 side.innerHTML=`<nav>${group(Object.keys(nav).slice(0,6))}<hr><h3>My learning</h3>${group(Object.keys(nav).slice(6))}<hr><h3>Subscriptions</h3>
 ${subs.map(c=>`<a class="nav" href="${channelURL(c)}">${photo(c)}${h(c.name)}${db.following.includes(c.handle)?icon('check',15):''}</a>`).join('')}
 <hr><h3>Programming topics</h3>${topics.map(t=>`<a class="nav ${view==='topic'&&value===t?'active':''}" href="${hash('topic',t)}">${icon('code',18)}${topicName(t)}</a>`).join('')}</nav>`;
 $('#mobile').innerHTML=group(['home','explore','roadmaps','dashboard']);
 const bell=$('[data-act="notifications"]');
 bell.classList.toggle('dot',notifications().some(v=>!db.seen.includes(v.id)));
}
function notifications(){return sorted(videos()).filter(v=>v.state!=='none'||db.following.includes(v.channel.handle)).slice(0,8)}
const narrow=matchMedia('(max-width: 1050px)');
function drawer(open){
 document.body.classList.toggle('opened',open);
 $('#shade').hidden=!open;
 side.inert=narrow.matches&&!open||!narrow.matches&&document.body.classList.contains('compact');
 $('[data-act="menu"]').setAttribute('aria-expanded',String(!side.inert));
}
narrow.onchange=()=>drawer(false);

// A small pixel landscape drawn at native pixel resolution. No network assets.
function landscape(){
 const canvas=$('#scene'); if(!canvas)return;
 const ctx=canvas.getContext('2d'), W=530,H=162;
 let seed=241;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const rect=(x,y,w,t,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(t))};
 const gradient=(a,b,colors)=>{let g=ctx.createLinearGradient(0,a,0,b);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g};
 rect(0,0,W,H,gradient(0,112,['#191439','#443083','#8451c5','#f686aa','#ffb487']));
 for(let i=0;i<275;i++){
   let x=rnd()*W,y=rnd()*87;
   rect(x,y,1,1,'#fff9ed99');
   if(i%17===0){rect(x-1,y,3,1,'#f9dfff');rect(x,y-1,1,3,'#f9dfff')}
 }
 for(let i=0;i<44;i++){
   const x=rnd()*W,y=18+rnd()*72,w=5+rnd()*39;
   for(let j=0;j<9;j++)rect(x+rnd()*w,y-rnd()*4,rnd()*w,1+rnd()*3,y>52?'#ffa2b13d':'#bc78e833');
 }
 for(let i=0;i<3;i++){
   const x=[318,450,243][i],y=[22,10,40][i];
   for(let j=0;j<14;j++)rect(x-j*2,y+j,2,1,'rgba(255,223,240,'+j/16+')');
 }
 const sx=362,sy=67;
 const glow=ctx.createRadialGradient(sx,sy,10,sx,sy,70);
 glow.addColorStop(0,'#ffac7499');glow.addColorStop(1,'#ff977100');rect(sx-70,sy-70,140,140,glow);
 for(let y=-21;y<=21;y++){let r=Math.round(Math.sqrt(21.35**2-y*y));rect(sx-r,sy+y,r*2,1,gradient(46,88,['#fff7cf','#ffd4a2','#ff9885']))}
 for(let i=0;i<22;i++)rect(320+rnd()*76,68+rnd()*20,5+rnd()*31,1,'#ffb59999');
 function ridge(points,color,scale=1){
   let j=1,y=0,ys=[];
   for(let x=0;x<W;x++){
     if(x>points[j][0])j++;
     const [a,b]=points[j-1],[c,d]=points[j];
     y=y*.82+(rnd()-.5)*scale*2;
     ys.push(Math.round(b+(d-b)*(x-a)/(c-a)+y));
     rect(x,ys[x],1,H,color);
   }
   return ys;
 }
 ridge([[0,54],[235,44],[276,76],[310,61],[349,90],[371,83],[389,87],[431,58],[449,64],[495,30],[530,52]],'#a961ae',1.5);
 ridge([[0,55],[217,51],[253,72],[283,65],[327,93],[345,88],[367,99],[430,70],[463,78],[530,49]],'#704496',2);
 ridge([[0,27],[209,52],[257,91],[285,86],[304,98],[345,105],[372,104],[416,91],[457,70],[530,51]],'#493179',1.5);
 rect(200,107,330,55,gradient(107,159,['#ef91b2','#8554af','#30215f']));
 for(let i=0;i<410;i++){
    let y=rnd()*51,x=210+rnd()*310;
    rect(x,107+y,1+rnd()*13,1,Math.abs(x-sx)<5+rnd()*18?'#ffd5abbb':'#44257666');
 }
 function pine(x,y,s,c){
   rect(x,y-s,Math.max(1,s/23),s,c);
   for(let j=1;j<s*.92;j++){
     const width=(.8+rnd()*.39)*j*.23*(.65+(j%(s/6))/(s/6)*.55);
     rect(x-width,y-s+j,width*2,1,c);
   }
 }
 function forest(points,color,size){
   const ys=ridge(points,color,.9);
   for(let x=0;x<W;x+=1+Math.floor(rnd()*3))if(ys[x]<155)pine(x,ys[x]+2,3+rnd()*size,color);
 }
 forest([[0,50],[252,89],[294,103],[337,117],[372,160],[389,118],[442,95],[530,74]],'#32205a',10);
 forest([[0,33],[215,67],[271,108],[317,129],[347,166],[394,134],[447,105],[530,90]],'#1d1644',16);
 forest([[0,77],[251,96],[292,134],[333,165],[368,151],[393,139],[421,131],[453,131],[505,111],[530,112]],'#100e27',6);
 for(const [x,y,n] of [[264,126,58],[284,141,47],[300,150,34],[467,137,63],[491,126,89],[521,132,121],[509,125,70],[317,159,28],[473,133,45]])pine(x,y,n,'#100e27');
 // Hooded student on a rocky overlook, rim-lit from the left.
 const dark='#0e0c24';
 function poly(color,xy){
   let pts=[];for(let i=0;i<xy.length;i+=2)pts.push(xy.slice(i,i+2));
   for(let y=0;y<H;y++){
     let xs=[];
     pts.forEach(([x1,y1],i)=>{let [x2,y2]=pts[(i+1)%pts.length];if((y1<=y&&y2>y)||(y1>y&&y2<=y))xs.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)))});
     xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i],1,color);
   }
 }
 poly(dark,[374,140,384,133,406,130,427,129,490,137,508,162,359,162,384,154]);
 poly('#382461',[383,137,410,130,440,131,458,137,425,134,415,138,401,135]);
 poly(dark,[418,109,429,117,423,133,405,134,395,128,390,140,378,142,379,137,384,135,389,116,398,114,410,119]);
 poly('#a562ba',[416,87,413,83,412,76,416,70,428,69,435,76,437,88,441,95,438,102,444,125,440,132,410,131,408,115,394,116,395,112,405,109,409,94]);
 poly('#251944',[417,87,414,83,413,77,417,71,428,70,436,77,437,88,441,95,438,102,444,125,440,132,410,131,410,115,397,115,406,110,411,94]);
 poly(dark,[416,74,421,70,428,70,435,75,436,87,441,93,438,100,432,103,439,102,445,126,440,132,417,130,415,121,421,114,417,114,422,102,418,95,425,98,432,95,420,90,418,84,414,82]);
 poly('#583386',[412,93,419,89,428,94,418,92,416,97,410,111,404,113,409,106]);
 rect(412,79,3,7,'#fd9e98');rect(414,85,5,3,'#bb668f');
 rect(421,78,6,8,'#5f4090');rect(422,79,4,6,'#151334');rect(420,72,2,8,'#9b66ca');
 poly('#f8b4d6',[376,100,397,101,402,115,412,115,412,117,381,117]);
 poly('#452765',[377,101,396,102,401,116,382,116]);rect(388,107,3,3,'#fdc8ff');
 for(let i=0;i<80;i++){let x=451+rnd()*79;rect(x,137-rnd()*5,1,rnd()*8,dark)}
}
function hero(){
 return `<section class="hero"><canvas id="scene" width="530" height="162" aria-hidden="true"></canvas>
 <div class="heroText"><div class="eyebrow">${icon('code',19)} Welcome to CodeTube</div>
 <h1>Learn. Code. <em>Grow.</em></h1>
 <p>Connect YouTube to start learning from<br> Apna College and CodeWithHarry.</p>
 <div class="actions">${button('connect','Connect YouTube','key','','btn primary')}${button('guide','Setup guide','book','','btn glass')}</div></div></section>`;
}
function artwork(m){
 const body={
 web:'<rect x="18" y="19" width="83" height="65" rx="9"/><path d="M18 36h83M27 28h.5m6 0h.5m6 0h.5"/><path d="m46 50-11 10 11 10m26-20 11 10-11 10m-8-24-10 29" stroke="#f2f8ff" stroke-width="5"/>',
 python:'<path fill="#438edf" d="M60 13q-22 0-22 11v12h22v4H29Q16 40 16 60t14 19h7V68q0-12 12-12h21q11 0 11-11V25q0-12-21-12Z"/><path fill="#ffd04c" d="M60 99q22 0 22-11V76H60v-4h31q13 0 13-20T90 33h-7v11q0 15-13 15H49q-10 0-10 10v19q0 11 21 11Z"/><circle cx="48" cy="24" r="3" fill="#fff"/><circle cx="72" cy="88" r="3" fill="#fff"/>',
 dsa:'<path d="M60 32v17m-34 16V49h68v16M60 49v16" fill="none" stroke-width="4"/><rect x="47" y="8" width="26" height="26" rx="7"/><rect x="13" y="64" width="26" height="26" rx="7"/><rect x="47" y="64" width="26" height="26" rx="7"/><rect x="81" y="64" width="26" height="26" rx="7"/>',
 ai:'<path d="M43 23V11m17 12V11m17 12V11M43 84v12m17-12v12m17-12v12M28 35H16m12 18H16m12 18H16m76-36h12M92 53h12M92 71h12" stroke-width="4"/><rect x="28" y="21" width="64" height="64" rx="12"/><rect x="35" y="28" width="50" height="50" rx="8" fill="#53299a"/><path d="m43 65 9-24h3l9 24m-17-8h13m13-16v24" fill="none" stroke="#fff" stroke-width="4"/>'
 }[m.id];
 return `<div class="art"><svg viewBox="0 0 120 110" aria-hidden="true"><defs><linearGradient id="g${m.id}" x2=".35" y2="1"><stop stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".32"/></linearGradient><g id="shape${m.id}" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" stroke-width="2" fill="url(#g${m.id})">${body}</g></defs><use href="#shape${m.id}" y="6" style="filter:brightness(.55)"/><use href="#shape${m.id}"/></svg></div>`;
}
const heading=(title,route='',label='View all')=>`<div class="heading"><h2>${h(title)}</h2>${route?`<a href="${route}">${label} ${icon('right',16)}</a>`:''}</div>`;
const count=m=>m.steps.filter((_,i)=>db.steps[m.id+'-'+i]).length;
const bar=n=>`<progress value="${n}" max="100" aria-label="${Math.round(n)}% complete"></progress>`;
function roadCards(items=maps){
 return `<div class="roads">${items.map(m=>`<a class="road" href="${hash('roadmap',m.id)}" style="--tint:${m.color}">${artwork(m)}<div class="roadText"><strong>${m.name}</strong><small>${count(m)?count(m)+' of ':''}${m.steps.length} steps</small>${icon('arrow',19)}</div>${count(m)?bar(100*count(m)/m.steps.length):''}</a>`).join('')}</div>`;
}
function follow(c){
 const on=db.following.includes(c.handle);
 return button('follow',on?'Following':'Follow',on?'check':'plus',c.handle,'btn small'+(on?' on':''));
}
function channelCards(){
 return `<div class="channels">${channels().map(c=>`<div class="channelRow"><a href="${channelURL(c)}">${photo(c)}<div><strong>${h(c.name)}</strong><small>@${h(c.handle)}</small></div></a>${follow(c)}</div>`).join('')}</div>`;
}
const setup=()=>hero()+heading('Learning roadmaps',hash('roadmaps'))+roadCards()+heading('Featured channels')+channelCards();

const emptyBox=(title,copy='',action='',symbol='book')=>`<div class="empty">${icon(symbol,32)}<h3>${h(title)}</h3>${copy?`<p>${h(copy)}</p>`:''}${action}</div>`;
const connectButton=()=>button('connect','Connect YouTube','key','','btn primary');
const offline=()=>emptyBox('Connect YouTube to load lessons','Use a restricted YouTube Data API key to access both channels.',connectButton(),'key');
const load=()=>`<div class="grid" aria-label="Loading videos" aria-busy="true">${'<div class="skeleton"></div>'.repeat(8)}</div>`;
const order=['Newest first','Oldest first','Most viewed','Longest duration','Shortest duration'];
function sorted(items,mode=order[0]){
 return [...items].sort((a,b)=>{
   if(mode===order[2])return Number(b.views||0)-Number(a.views||0);
   if(mode===order[3])return b.duration-a.duration;
   if(mode===order[4])return a.duration-b.duration;
   return (Date.parse(b.published)-Date.parse(a.published))*(mode===order[1]?-1:1);
 });
}
const sortBox=()=>`<label class="sort">${icon('sort',18)}<select aria-label="Sort videos" id="sort">${order.map(s=>`<option ${s===sort?'selected':''}>${s}</option>`).join('')}</select></label>`;
function chips(){
 return `<div class="filterBar"><div class="chips">${[...new Set([...filters,filter])].map(t=>button('filter',t,'',t,'chip'+(filter===t?' chosen':''))).join('')}</div>${sortBox()}</div>`;
}
const active=v=>v.state==='live'||v.state==='upcoming';
const details=v=>v.state==='upcoming'?(v.start?'Scheduled '+new Date(v.start).toLocaleString():'Upcoming'):[v.views!=null?number(v.views)+' views':'',date(v.published)].filter(Boolean).join(' · ');
function thumb(v){
 const p=db.progress[v.id];
 return `<div class="thumb">${v.thumbnail?`<img alt="" loading="lazy" src="${h(v.thumbnail)}">`:icon('play',32)}
 <span class="badge ${v.state==='live'?'red':''}">${active(v)?v.state.toUpperCase():v.duration?duration(v.duration):'YouTube'}</span>
 ${p?.done||p?.seconds&&v.duration?bar(p.done?100:100*p.seconds/v.duration):''}</div>`;
}
function card(v){
 return `<article class="video"><a href="${watch(v.id)}" aria-label="${h(v.title)}">${thumb(v)}</a>
 <div class="info"><a href="${channelURL(v.channel)}" aria-label="${h(v.channel.name)}">${photo(v.channel)}</a>
 <div><a class="title" title="${h(v.title)}" href="${watch(v.id)}">${h(v.title)}</a><a class="sub" href="${channelURL(v.channel)}">${h(v.channel.name)}</a><small>${details(v)}</small></div>${ib('options','Video options','dots',v.id)}</div></article>`;
}
const grid=(arr,msg='No matching lessons yet')=>arr.length?`<div class="grid">${arr.map(card).join('')}</div>`:emptyBox(msg);
const lists=()=>[...api.lists.values()];
function listGrid(arr){
 return arr.length?`<div class="grid">${arr.map(p=>`<a class="video" href="${hash('playlist',p.id)}"><div class="thumb">${p.thumbnail?`<img alt="" loading="lazy" src="${h(p.thumbnail)}">`:''}<span class="badge">${icon('playlists',14)} ${p.count} videos</span></div><strong class="title">${h(p.title)}</strong><small>${h(p.channel.name)}</small></a>`).join('')}</div>`:emptyBox('No programming playlists available');
}
const center=content=>`<div class="center">${content}</div>`;
function more(arr,selected=api.channels){
 if(arr.length>limit)return center(button('more','Show more','down'));
 return selected.some(c=>api.more.get(c.id))?center(button('older','Load older uploads','down')):'';
}
const moreLists=selected=>selected.some(c=>c.playlistToken)?center(button('moreLists','More playlists','down')):'';
function home(){
 const all=sorted(videos()), past=all.filter(v=>!active(v));
 if(!all.length)return emptyBox('No programming uploads found','Try browsing earlier uploads.')+more(all)+channelCards();
 const feature=sorted(past.filter(v=>v.duration>=1200),order[2])[0]||past[0]||all[0];
 const used=new Set([feature.id]);
 function shelf(title,route,arr){
   const fresh=arr.filter(v=>!used.has(v.id));
   const shown=(fresh.length?fresh:arr).slice(0,4);
   shown.forEach(v=>used.add(v.id));
   return shown.length?heading(title,hash(route))+grid(shown):'';
 }
 const favs=new Set(db.history.slice(0,10).flatMap(id=>api.videos.get(id)?.tags||[]));
 const score=v=>v.tags.filter(t=>favs.has(t)).length*5+Number(v.duration>600)+Number(/tutorial|course|project/i.test(v.title));
 return `<section class="feature"><a href="${watch(feature.id)}">${thumb(feature)}</a><div><span class="eyebrow">${icon('cap')} Featured learning</span>
 <h1>${h(feature.title)}</h1><p>${h(feature.channel.name)} · ${details(feature)}</p><a class="btn primary" href="${watch(feature.id)}">${icon('play',17)} Watch now</a></div></section>`+
 shelf('Latest uploads','latest',past)+shelf('Popular programming videos','popular',sorted(past,order[2]))+
 heading('Learning roadmaps',hash('roadmaps'))+roadCards()+
 shelf('Recommended coding tutorials','explore',[...past].sort((a,b)=>score(b)-score(a)))+
 api.channels.map(c=>{const arr=past.filter(v=>v.channel===c);return arr.length?heading(c.name,channelURL(c))+grid(arr.slice(0,4)):''}).join('')+
 heading('Upcoming videos',hash('upcoming'))+grid(all.filter(v=>v.state==='upcoming').slice(0,4),'No upcoming sessions announced')+
 heading('Live coding sessions',hash('live'))+grid(all.filter(v=>v.state==='live').slice(0,4),'No live sessions right now')+
 heading('Programming playlists',hash('playlists'))+listGrid(lists().slice(0,4))+center(`<a class="btn" href="${hash('explore')}">Explore all uploads ${icon('arrow',17)}</a>`);
}
const clean=t=>t.toLowerCase().replace(/[^a-z0-9+#\u0900-\u097f]/g,'');
function matches(v,q){
 const hay=clean([v.title,v.channel.name,v.channel.handle,...v.tags,...v.tags.map(topicName)].join(' '));
 return q.trim().split(/\s+/).every(w=>hay.includes(clean(w)));
}
function browse(){
 const q=view==='search'?value:'';
 const title=q?'Results for “'+q+'”':view==='topic'?topicName(value):nav[view]||'Popular videos';
 const arr=sorted(videos().filter(v=>(!q||matches(v,q)||remote.get(q)?.includes(v.id))&&(
  filter==='Live'?v.state==='live':filter==='Upcoming'?v.state==='upcoming':
  ['All','Latest','Popular'].includes(filter)?filter==='All'||!active(v):v.tags.includes(filter))),sort);
 const events=['Live','Upcoming'].includes(filter);
 return heading(title)+chips()+(q&&!remote.has(q)?center(button('deep','Search both channel archives','search',q)):'')+
 grid(arr.slice(0,limit),events?'No '+filter.toLowerCase()+' broadcasts found':'No matches in the loaded uploads')+(!events?more(arr):'');
}
function channelPage(){
 const c=channels().find(c=>c.handle===params.get('channel'));
 if(!c)return emptyBox('Choose a channel')+channelCards();
 document.title=c.name+' · CodeTube';
 const arr=videos().filter(v=>v.channel===c);
 const items=sorted(arr.filter(v=>tab==='Upcoming'?v.state==='upcoming':tab==='Live'?v.state==='live':!active(v)),sort);
 const tabs=['Videos','Popular','Playlists','Upcoming','Live'];
 return `${c.banner?`<img class="banner" src="${h(c.banner)}" alt="">`:''}
 <section class="channelHead">${photo(c)}<div><h1>${h(c.name)}</h1><p>@${h(c.handle)}${c.subscribers!=null?' · '+number(c.subscribers)+' subscribers':''}</p>
 ${c.description?`<details><summary>About this channel</summary><p class="prose">${h(c.description)}</p></details>`:''}
 <div class="actions">${follow(c)}${external(official(c),'Visit channel')}</div></div></section>
 <div class="tabs">${tabs.map(t=>button('tab',t,'',t,t===tab?'selected':'')).join('')}</div>`+
 (!c.id?offline():tab==='Playlists'?listGrid(lists().filter(p=>p.channel===c))+moreLists([c]):
 (tab==='Videos'?sortBox():'')+grid(items.slice(0,limit),'No '+tab.toLowerCase()+' videos available')+
 (['Popular','Videos'].includes(tab)?more(items,[c]):''));
}
async function openList(){
 const version=++requestVersion;
 activeList=api.lists.get(value);playlist=[];playlistToken=null;
 if(!activeList&&/^[\w-]+$/.test(value)){
    // A shared link can point to a playlist beyond the first channel page.
    while(!activeList&&version===requestVersion){
      const next=api.channels.filter(c=>c.playlistToken);
      if(!next.length)break;
      await Promise.all(next.map(c=>api.playlists(c,c.playlistToken)));
      activeList=api.lists.get(value);
    }
 }
 if(activeList&&version===requestVersion)await extendList(version);
}
async function extendList(version=requestVersion){
 const page=await api.entries(activeList.id,playlistToken);
 const lessons=await api.details(page.ids);
 if(version!==requestVersion)return;
 playlistToken=page.next;
 playlist=[...new Map([...playlist,...lessons].map(v=>[v.id,v])).values()];
}
function roadmap(){
 const m=maps.find(m=>m.id===value)||maps[0];
 const i=selectedStep, step=m.steps[i], key=m.id+'-'+i;
 const words=step.toLowerCase().replace(/ and /g,' ').split(' ').map(w=>w.replace(/s$/,''));
 const query=[m.id==='python'&&!step.includes('Python')?'Python':m.id==='dsa'?'DSA':m.id==='ai'&&i===3?'Machine Learning':'',step].join(' ').trim();
 const candidates=sorted(videos()).filter(v=>{
   if(active(v))return false;
   if(remote.get(query)?.includes(v.id))return true;
   if(m.id==='python'&&!v.tags.includes('Python'))return false;
   const title=clean(v.title);
   return words.every(w=>title.includes(w))||step==='Python Basics'&&/python.*(beginner|course|tutorial|introduction)/i.test(v.title)||
     step==='Programming Basics'&&/programming.*(beginner|basic|introduction)/i.test(v.title);
 });
 const saved=db.courses.includes(m.id);
 return `<a class="back" href="${hash('roadmaps')}">← All roadmaps</a><div class="heading"><h1>${m.name}</h1>${button('course',saved?'Saved course':'Save course',saved?'check':'bookmarks',m.id)}</div>
 <p>${count(m)} of ${m.steps.length} steps complete</p>${bar(100*count(m)/m.steps.length)}
 <div class="path"><div>${m.steps.map((s,j)=>`<button class="step ${i===j?'selected':''}" data-act="step" data-val="${j}"><span class="${db.steps[m.id+'-'+j]?'done':''}">${db.steps[m.id+'-'+j]?icon('check',17):j+1}</span>${s}${icon('right',16)}</button>`).join('')}</div>
 <section><h2>${step}</h2><div class="actions">${button('finishStep',db.steps[key]?'Mark incomplete':'Mark step complete','check',key,'btn primary')}
 ${i<m.steps.length-1?button('step','Next step','arrow',i+1):''}</div>
 ${!isConnected()?offline():(!remote.has(query)?center(button('deep','Find more lessons on both channels','search',query)):'')+grid(candidates.slice(0,12),'No matching lessons loaded for this step')}</section></div>`;
}
const localVideos=ids=>ids.map(id=>api.videos.get(id)).filter(Boolean);
function dashboard(){
 let streak=db.activity[dayKey(dayBack(0))]?0:1, initial=streak;
 while(db.activity[dayKey(dayBack(streak))])streak++;
 const total=Object.values(db.activity).reduce((a,b)=>a+b,0);
 const history=localVideos(db.history),done=Object.keys(db.progress).filter(id=>db.progress[id].done);
 const week=Array.from({length:7},(_,i)=>dayBack(6-i)), max=Math.max(1,...week.map(d=>db.activity[dayKey(d)]||0));
 const saved=maps.filter(m=>db.courses.includes(m.id));
 const section=(name,a)=>heading(name)+grid(a.slice(0,limit),'No lessons here yet')+(a.length>limit?center(button('more','Show more','down')):'');
 return `<h1>My Learning Dashboard</h1><p>Your activity and notes stay in this browser.</p><div class="stats">
 ${[['fire','Daily learning streak',(streak-initial)+' days'],['later','Total learning time',time(total)],['check','Completed videos',done.length]].map(([i,t,n])=>`<div class="panel">${icon(i,24)}<small>${t}</small><h2>${n}</h2></div>`).join('')}</div>
 <div class="stats two"><div class="panel"><h3>Weekly learning activity</h3><div class="week">${week.map(d=>{const n=db.activity[dayKey(d)]||0;return `<div><small>${time(n)}</small><i style="height:${Math.max(3,80*n/max)}px"></i>${d.toLocaleDateString('en',{weekday:'short'})}</div>`}).join('')}</div></div>
 <div class="panel"><h3>Course completion</h3>${maps.map(m=>`<a href="${hash('roadmap',m.id)}">${m.name} · ${count(m)}/${m.steps.length}${bar(100*count(m)/m.steps.length)}</a>`).join('')}</div></div>`+
 heading('Saved courses',hash('roadmaps'),'Explore roadmaps')+(saved.length?roadCards(saved):emptyBox('Save a roadmap to study it here'))+
 (isConnected()?section('Continue learning',history.filter(v=>db.progress[v.id]?.seconds&&!db.progress[v.id].done))+section('Recently watched',history)+section('Completed videos',localVideos(done)):offline())+
 heading('Personal notes')+(Object.entries(db.notes).map(([id,n])=>`<div class="panel"><a href="${watch(id)}"><strong>${h(api.videos.get(id)?.title||'Open lesson')}</strong></a><p class="prose">${h(n)}</p>${button('editNote','Edit note','notes',id)}</div>`).join('')||emptyBox('Write your first note on a lesson page'));
}

const localActions={later:['Watch later','later'],liked:['Like','liked'],bookmarks:['Bookmark','bookmarks']};
function videoActions(v){
 return Object.entries(localActions).map(([id,[label,i]])=>{
   const on=db[id].includes(v.id);
   return button(id,on?({later:'Saved for later',liked:'Liked',bookmarks:'Bookmarked'}[id]):label,i,v.id,'btn'+(on?' on':''));
 }).join('')+button('share','Share','share',v.id)+button('complete',db.progress[v.id]?.done?'Completed':'Mark complete','check',v.id,'btn'+(db.progress[v.id]?.done?' on':''));
}
function noteForm(id){
 return `<form class="noteForm" data-id="${h(id)}"><label for="noteText">Personal notes</label><textarea id="noteText" maxlength="10000" rows="4" placeholder="Write a key idea or code snippet…">${h(db.notes[id])}</textarea><button class="btn" type="submit">Save note</button></form>`;
}
function watchPage(){
 const v=current;
 if(!v)return emptyBox('Lesson unavailable','This video may be private, removed or outside the coding catalog.',`<a class="btn" href="index.html">Back to home</a>`);
 document.title=v.title+' · CodeTube';
 const score=x=>x.tags.filter(t=>v.tags.includes(t)).length;
 const related=videos().filter(x=>x.id!==v.id&&!active(x)).sort((a,b)=>score(b)-score(a)).slice(0,12);
 return `<div class="watch"><article><div id="player">${v.embed?'<div id="ytFrame"></div>':'<p>Embedding disabled for this lesson.</p>'+external(v.link,'Watch on YouTube')}</div>
 <h1>${h(v.title)}</h1><p>${details(v)}</p>
 <div class="channelRow"><a href="${channelURL(v.channel)}">${photo(v.channel)}<strong>${h(v.channel.name)}</strong></a>${follow(v.channel)}</div>
 <div class="actions" id="videoActions">${videoActions(v)}</div><small>Likes, saves, follows and progress are local to this browser.</small>
 <details class="panel" open><summary>Description</summary><p class="prose">${h(v.description||'No description provided.')}</p>${external(v.link,'Watch on YouTube')}</details>
 ${noteForm(v.id)}</article><section><h2>Related videos</h2>${grid(related,'No related lessons available')}</section></div>`;
}
function track(seconds,elapsed,ended){
 const id=current.id;
 db.history=recent(db.history,id);
 const p=db.progress[id]??={};
 p.seconds=seconds;
 if(ended){p.done=true;$('#videoActions').innerHTML=videoActions(current)}
 const today=dayKey(new Date());
 if(elapsed>.02)db.activity[today]=(db.activity[today]||0)+elapsed;
 save();
}
function content(){
 if(view==='roadmaps')return '<h1>Learning roadmaps</h1><p>Choose a course to follow step by step.</p>'+roadCards();
 if(view==='roadmap')return roadmap();
 if(view==='dashboard')return dashboard();
 if(view==='channel')return channelPage();
 if(!isConnected())return view==='home'?setup():heading(view==='search'?'Search for “'+value+'”':nav[view]||topicName(value)||'Coding lessons')+offline();
 if(view==='watch')return watchPage();
 if(view==='playlists')return heading('Programming playlists')+listGrid(lists())+moreLists(api.channels);
 if(view==='playlist')return activeList?heading(activeList.title)+grid(playlist,'No accessible programming lessons on this page')+(playlistToken?center(button('nextList','Load more lessons','down')):''):emptyBox('This playlist is unavailable');
 if(['history','later','liked','bookmarks'].includes(view)){
   const arr=localVideos(db[view]);
   return heading(nav[view])+`<p>Saved in this browser only.${db[view].length>arr.length?' Some lessons are unavailable.':''}</p>`+
    grid(arr.slice(0,limit),'No videos here yet')+(arr.length>limit?center(button('more','Show more','down')):'');
 }
 if(view==='home'&&filter==='All'&&sort===order[0])return chips()+home();
 return browse();
}
function render(){
 sidebar();
 if(busy){main.innerHTML=load();return}
 const error=[...api.errors].map(e=>`<div class="error"><span>${h(e)}</span>${button('retry','Retry','refresh')}${button('connect','API settings','key')}</div>`).join('');
 const prev=$('.chips')?.scrollLeft||0;
 main.innerHTML=error+content();
 if($('.chips'))$('.chips').scrollLeft=prev;
 landscape();
 const chosen=$('.chips .chosen')||$('.path .step.selected');
 if(chosen){
   const parent=chosen.parentElement;
   const a=chosen.getBoundingClientRect(),p=parent.getBoundingClientRect();
   if(a.left<p.left||a.right>p.right)parent.scrollLeft+=a.left-p.left-12;
 }
}
async function route(){
 const version=++requestVersion;
 readRoute();hideSearch();closePop();drawer(false);
 if(view!=='search')$('#query').value='';else $('#query').value=value;
 $('#query').dispatchEvent(new Event('input'));
 window.scrollTo(0,0);
 if(isConnected()){
   const ids=view==='dashboard'?[...db.history,...Object.keys(db.notes),...Object.keys(db.progress)]:
    ['history','later','liked','bookmarks'].includes(view)?db[view]:[];
   if(ids.length||view==='playlist'||view==='watch'){
     main.innerHTML=load();
     try{
       if(view==='playlist')await openList();
       else if(view==='watch')[current]=await api.details([params.get('v')],true);
       else await api.details(ids);
     }catch(e){api.errors.add(e.message)}
     if(version!==requestVersion&&view!=='playlist')return;
   }
 }
 render();
 if(view==='watch'&&current?.embed){
   const p=db.progress[current.id];
   window.startLesson(current,!p?.done&&current.state==='none'?p?.seconds||0:0,track);
 }
}
function dialog(title,body){
 modal.innerHTML=`<div class="heading"><h2 id="modalTitle">${h(title)}</h2>${ib('close','Close dialog','close')}</div>${body}`;
 if(!modal.open)modal.showModal();
}
const guideURL='https://console.cloud.google.com/apis/library/youtube.googleapis.com';
function guide(){
 dialog('YouTube setup guide',`<ol><li>Create or select a project in Google Cloud and enable <b>YouTube Data API v3</b>.</li><li>Open APIs &amp; Services → Credentials → Create credentials → API key.</li><li>Restrict the key to Websites. Add your exact origin with <code>/*</code>, for example <code>http://127.0.0.1:5500/*</code>. Restrict the API to YouTube Data API v3.</li><li>Open this site through Live Server. Paste the key here for this tab or configure <code>config.js</code> locally.</li></ol>
 <p>Browser keys are visible. Use a backend proxy for production. See README.md for deployment details.</p><div class="actions">${external(guideURL,'Google Cloud')}${connectButton()}</div>`);
}
function connect(){
 dialog('Connect YouTube',`<p>Load public coding videos from Apna College and CodeWithHarry. No YouTube sign-in is required.</p>
 <form id="keyForm"><label for="apiKey">YouTube Data API v3 key</label>
 <input id="apiKey" type="password" required autocomplete="off" placeholder="Paste a restricted browser key">
 <small>Kept in this tab for the session. Browser keys are visible to the client. Only use a website-restricted key.</small><p role="alert" id="keyError"></p>
 <div class="actions"><button class="btn primary" type="submit">Verify and connect</button>${button('guide','Setup guide','book')}</div></form>${api.key()&&api.key()!==config.apiKey.trim()?button('disconnect','Forget session key','close','','btn small'):''}`);
 $('#apiKey').focus();
}
function closePop(){popup.hidden=true;popAnchor=null}
function pop(anchor,body){
 popAnchor=anchor;popup.innerHTML=body;popup.hidden=false;
 const r=anchor.getBoundingClientRect();
 popup.style.left=Math.max(10,Math.min(innerWidth-popup.offsetWidth-10,r.right-popup.offsetWidth))+'px';
 popup.style.top=Math.max(10,r.bottom+popup.offsetHeight+10>innerHeight?r.top-popup.offsetHeight-6:r.bottom+7)+'px';
 popup.querySelector('button,a')?.focus({preventScroll:true});
}
function profile(anchor){
 pop(anchor,`<div class="popTitle">Local profile<small>Only on this browser</small></div>
 <a href="${hash('dashboard')}" class="row">${icon('dashboard',18)} My Learning Dashboard</a>
 ${button('connect','YouTube API settings','key','','row')}${button('guide','Setup guide','book','','row')}${button('clearSearch','Clear search history','history','','row')}`);
}
function notices(anchor){
 const arr=notifications();
 db.seen=arr.map(v=>v.id);save();sidebar();
 pop(anchor,`<div class="popTitle">Notifications</div>`+(arr.length?arr.map(v=>`<a class="row" href="${watch(v.id)}">${icon(active(v)?v.state:'latest',18)}${h(v.title)}</a>`).join(''):'<p>Follow a channel to see recent uploads here. Public broadcasts also appear here.</p>'));
}
function selectedChannels(){
 return view==='channel'?api.channels.filter(c=>c.handle===params.get('channel')):api.channels;
}
async function action(a,b,t){
 switch(a){
   case 'menu': if(!narrow.matches)document.body.classList.toggle('compact');drawer(narrow.matches&&!document.body.classList.contains('opened'));return;
   case 'theme':document.documentElement.dataset.theme=light()?'dark':'light';
     try{localStorage.setItem('ct.theme',document.documentElement.dataset.theme)}catch{toast('Theme cannot be saved.')}
     t.outerHTML=ib('theme',light()?'Dark mode':'Light mode',light()?'moon':'sun');return;
   case 'mobileSearch':document.body.classList.add('searching');$('#query').focus();return;
   case 'clear':$('#query').value='';$('#query').dispatchEvent(new Event('input'));$('#query').focus();return;
   case 'clearSearch':db.searches=[];save();toast('Search history cleared');return;
   case 'suggest':submit(b);return;
   case 'notifications':notices(t);return;
   case 'profile':profile(t);return;
   case 'connect':connect();return;
   case 'guide':guide();return;
   case 'disconnect':sessionStorage.removeItem('ct.key');api.purge(true);location.reload();return;
   case 'retry':location.reload();return;
   case 'close':modal.close();return;
   case 'tab':tab=b;limit=20;sort=b==='Popular'?order[2]:order[0];break;
   case 'filter':
     if(view==='home'&&b==='All'){sort=order[0];filter='All';break}
     if(view!=='search'&&view!=='explore'){
       location.href=hash(({All:'home',Latest:'latest',Popular:'popular',Live:'live',Upcoming:'upcoming'})[b]||'topic',topics.includes(b)||b==='Projects'?b:'');return;
     }
     filter=b;sort=b==='Popular'?order[2]:order[0];limit=20;break;
   case 'step':selectedStep=Number(b);break;
   case 'course':db.courses=toggle(db.courses,b);save();break;
   case 'finishStep':db.steps[b]=!db.steps[b];save();break;
   case 'more':limit+=20;break;
   case 'older':await api.uploads(selectedChannels());limit+=50;break;
   case 'nextList':await extendList();break;
   case 'moreLists':await api.settle(selectedChannels().filter(c=>c.playlistToken).map(c=>api.playlists(c,c.playlistToken)));break;
   case 'deep':remote.set(b,(await api.search({q:b})).map(v=>v.id));break;
   case 'follow':db.following=toggle(db.following,b);save();t.outerHTML=follow(channels().find(c=>c.handle===b));sidebar();toast(db.following.includes(b)?'Following in this browser':'Unfollowed in this browser');return;
   case 'options':pop(t,videoActions(api.videos.get(b))+external(api.videos.get(b).link,'Watch on YouTube'));return;
   case 'share':{
     const url=api.videos.get(b).link;
     try{await navigator.clipboard.writeText(url);toast('YouTube link copied')}
     catch{dialog('Share lesson',`<input readonly aria-label="YouTube link" value="${h(url)}">`);$('input',modal).select()}
     return;
   }
   case 'editNote':dialog('Edit note',noteForm(b));return;
   case 'complete':{
     const p=db.progress[b]??={};p.done=!p.done;save();toast(p.done?'Lesson complete':'Lesson marked incomplete');break;
   }
   case 'later':case 'liked':case 'bookmarks':
     db[a]=toggle(db[a],b);save();toast((db[a].includes(b)?'Added to ':'Removed from ')+nav[a]+' locally');break;
   default:return;
 }
 if(view==='watch'&&current)$('#videoActions').innerHTML=videoActions(current);
 else render();
}
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-act]');
 const wasAnchor=t&&t===popAnchor;
 if(!e.target.closest('#search')&&!e.target.closest('[data-act="mobileSearch"]'))hideSearch();
 if(t||!popup.contains(e.target)||e.target.closest('a'))closePop();
 if(e.target.closest('#side a'))drawer(false);
 if(!t||wasAnchor)return;
 e.preventDefault();
 const slow=['older','moreLists','nextList','deep'].includes(t.dataset.act);
 if(slow){t.disabled=true;t.textContent='Loading…'}
 try{await action(t.dataset.act,t.dataset.val,t)}
 catch(err){toast(err.message);if(slow)render()}
});
document.addEventListener('wheel',e=>{
 const scroller=e.target.closest('.chips');
 if(!scroller||!e.deltaY||Math.abs(e.deltaX)>0)return;
 const can=e.deltaY>0?scroller.scrollLeft+scroller.clientWidth<scroller.scrollWidth-1:scroller.scrollLeft>0;
 if(can){e.preventDefault();scroller.scrollLeft+=e.deltaY}
},{passive:false});
document.addEventListener('change',e=>{
 if(e.target.id==='sort'){sort=e.target.value;limit=20;render();$('#sort')?.focus({preventScroll:true})}
});
document.addEventListener('submit',async e=>{
 const f=e.target;
 if(f.id==='keyForm'){
   e.preventDefault();
   const input=$('#apiKey'), feedback=$('#keyError'),btn=$('[type="submit"]',f),credential=input.value.trim();
   if(!credential){feedback.textContent='Enter a key to continue.';return}
   if(location.protocol==='file:'){feedback.textContent='Run index.html with Live Server before connecting.';return}
   btn.disabled=true;btn.textContent='Checking…';
   try{
     await api.verify(credential);
     if(!modal.open||!f.isConnected)return;
     sessionStorage.setItem('ct.key',credential);api.purge(true);location.reload();
   }catch(err){feedback.textContent=err.message;btn.disabled=false;btn.textContent='Verify and connect'}
 }else if(f.classList.contains('noteForm')){
   e.preventDefault();
   const n=$('textarea',f).value.trim(),id=f.dataset.id;
   if(n)db.notes[id]=n;else delete db.notes[id];
   if(save())toast(n?'Note saved locally':'Note removed');
   if(modal.open){modal.close();render()}
 }
});
document.addEventListener('keydown',e=>{
 if(modal.open)return;
 if(e.key==='Escape'){const anchor=popAnchor;closePop();hideSearch();drawer(false);$('#query').blur();anchor?.focus()}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.target.matches('input,textarea,select')){e.preventDefault();document.body.classList.add('searching');$('#query').focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('#search')&&!$('#suggest').hidden)hideSearch()});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.hidden=true},true);
window.addEventListener('resize',closePop);
window.addEventListener('scroll',closePop,{passive:true});
window.addEventListener('storage',e=>{if(e.key==='ct.learning')db={...empty,...read('learning',{})}});
window.addEventListener('pageshow',e=>{if(e.persisted&&view!=='watch'){db={...empty,...read('learning',{})};render()}});
if(page==='index')window.addEventListener('hashchange',()=>{if(!busy)route()});
async function boot(){
 readRoute();header();drawer(false);render();
 try{
   if(api.key()&&location.protocol!=='file:')await api.init(page!=='watch',page!=='watch');
   else if(api.key())api.errors.add('Run this site on HTTP with Live Server to use your key.');
 }catch(err){api.errors.add(err.message)}
 busy=false;await route();
}
boot().catch(e=>{main.innerHTML=emptyBox('Could not load CodeTube',e.message,button('retry','Retry','refresh'))});
})();
