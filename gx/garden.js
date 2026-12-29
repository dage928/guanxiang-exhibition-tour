'use strict';
const $=id=>document.getElementById(id), all=(s,p=document)=>[...p.querySelectorAll(s)];
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),pad=n=>String(n).padStart(2,'0'),art=f=>'gx/art/'+f+'.webp'+(f.startsWith('8-')?'?v=164':'');
const icons={
 room:'M4 20V9a8 8 0 0 1 16 0v11M2 20h20M9 16l3-3 3 3M12 13v7',
 left:'M21 12H3m8-8-8 8 8 8',right:'M3 12h18m-8-8 8 8-8 8',x:'M4 4l16 16M4 20 20 4',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',out:'M9 3v6H3m18 0h-6V3m0 18v-6h6m-18 0h6v6',
 menu:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 cube:'M12 2 2.8 7v10L12 22l9.2-5V7L12 2Zm0 20V12L3 7m9 5 9-5M7.4 4.5l9.2 5',
 smoke:'M3 9c6.3.2 5.8-6.3 11-6M2 15c9.3 0 7.1-9.2 17.5-9.2M5 19c9.1 0 8.6-8.7 16.5-8.7M13 21c3-1.2 4.7-5.1 8-5.1',
 zoom:'M17 17l5 5M7 11h8m-4-4v8M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 play:'M6 4v16l14-8Z',pause:'M8 4v16M16 4v16',replay:'M3 4v6h6M3 10a9 9 0 1 1 1.2 7',
 long:'M1 12h34l-7-6'};
const icon=k=>`<svg class="icon" viewBox="0 0 ${k==='long'?36:24} 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
all('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
const chapters=[3,11,18,29],roomPages=[19,20,21,22,24,25,26,27,27,deck.length],roomNames=['序厅','寻香','识香','品香','闻香','工坊','回廊','文创','咖啡','尾厅'];
const places=['序厅','寻香展厅','识香展厅','品香主厅','闻香空间','传香工坊','香庭回廊','文创陈列','庭院咖啡','尾厅出口'];
const title=n=>deck[n-1].l[0][1],chapter=n=>chapters.filter(x=>x<=n).at(-1);
const fitMount=new ResizeObserver(list=>{for(const {target,contentRect:r} of list){
 const img=target.querySelector('img');if(!img||!img.naturalWidth)continue;
 const ratio=img.naturalWidth/img.naturalHeight;
 const contain=getComputedStyle(img).objectFit==='contain';
 target.style.setProperty('--margin-x',(contain?Math.max(0,(r.width-r.height*ratio)/2):0)+'px');
 target.style.setProperty('--margin-y',(contain?Math.max(0,(r.height-r.width/ratio)/2):0)+'px');
}});
const stage=$('stage'),menu=$('menu'),viewer=$('viewer'),walk=$('walk');
let page=0,active,motion=!matchMedia('(prefers-reduced-motion:reduce)').matches,seq=0,frame=0;
const isOpen=()=>document.querySelector('dialog[open]');
const links=(n,label,cl='')=>`<button data-go="${n}" class="${cl}">${label}</button>`;
$('chapters').innerHTML=chapters.map((n,i)=>links(n,`<small>${'壹贰叁肆'[i]}</small>${title(n)}`)).join('');
$('track').innerHTML=deck.map(x=>`<button data-go="${x.n}" title="${pad(x.n)}　${title(x.n)}" aria-label="${pad(x.n)} ${title(x.n)}" class="${chapters.includes(x.n)?'node':''}"><b></b></button>`).join('');
const menuItem=n=>links(n,`<em>${pad(n)}</em><span>${title(n)}</span>`);
$('menuList').innerHTML=`<div class="leads">${[1,2,deck.length].map(menuItem).join('')}</div>`+chapters.map((n,i)=>`<section>${links(n,`<small>${'壹贰叁肆'[i]}</small>${title(n)}`,'ch')}`+deck.slice(n,(chapters[i+1]||deck.length)-1).map(x=>menuItem(x.n)).join('')+'</section>').join('');
$('extra').innerHTML=`<button data-tour="-1">${icon('cube')} 模型导览</button><button type="button" aria-haspopup="dialog" data-qr>展馆二维码</button><a href="interior/?room=MAIN">影像环游 ↗</a><a href="assets/guanxiang-board-preview.jpg">完整展板 ↗</a><a href="downloads/guanxiang-a5-album.pdf">项目画册 ↗</a>`;
function showCode(){pauseFilm();if(!$('scan').open)$('scan').showModal()}
const lastItem=menu.querySelector('[data-go="'+deck.length+'"] span');
lastItem.textContent='致谢与成果短片';
function showMenu(){pauseFilm();menu.showModal();$('menuList').scrollTop=0}
function house(){
 const d=deck[0].l;
 return `<div class="leafprint"></div>
 <div class="master">
 <div class="kicker">${d[3][1]}</div>
 <h1 aria-label="${title(1)}">${[...title(1)].map((c,i)=>`<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')}<img class="stamp" src="${art('32-1')}" alt=""></h1>
 <p>${d[2][1].replace('\n','<br>')}</p>
 <p class="advisers"><span>指导老师：</span>涂瑜敏 张志峰 赵雪扬</p>
 <div class="actions">${links(2,'步入香庭'+icon('long'),'entry')}<button class="tourBtn" data-tour="-1">${icon('cube')}模型导览</button></div></div>
 <button class="portal" data-go="2" aria-label="查看叠院鸟瞰">
 <div class="view"><img src="${art('cover1')}" alt="层叠灰瓦与莞香叶纹门楼" fetchpriority="high" draggable="false"></div>
 <svg class="rim" viewBox="0 0 1000 1000" fill="none" aria-hidden="true" stroke="url(#gold)">
 <use href="#petal" stroke-width="3"/><use href="#petal" stroke-width="1.3" transform="translate(-11 -11) scale(1.022)"/>
 <use class="sheen" href="#petal" stroke="#fff4cb" stroke-width="4" stroke-dasharray="95 3200"/>
 <g fill="#ffd799">${[0,90,180,270].map(a=>`<path transform="rotate(${a},500,500)" d="M500 -23L507 -7L500 9L493 -7Z"/>`).join('')}</g></svg></button>
 <canvas class="incense"></canvas>`
}
const routes=[
 'M185 603V534L171 510V457H89V341H184V290H148L134 267V207H190L220 213H241V192H387V266L390 277H429V292H469V341H409V356H357L348 380 356 443H414V475L424 497V534H464V603',
 'M357 356L327 324 244 337V450L356 443H444L468 432M424 497L305 513 309 534 372 546 424 534',
 'M449 165V228L411 277 387 266 220 213 193 257 184 305 189 407 185 450 141 533H112M449 228L442 264 466 317 388 356 377 415V443L424 497'];
const roomCoords=places.map((name,j)=>[78,24.6+7.14*j]);
const tourBtn=(i=-1,label='模型导览')=>`<button class="tourBtn" data-tour="${i}">${icon('cube')}${label}</button>`;
function content(x){
 const {n,p,l}=x,H=title(n),txt=k=>l.filter(item=>item[0]===k).map(item=>item[1]);
 const caption=txt('图片说明');
 function picture(i){
   const [f,desc,w,h]=p[i];
   let overlay='';
   if(n===15)overlay=`<svg class="flow" aria-hidden="true" viewBox="28 85 841 550" preserveAspectRatio="none">${routes.map((route,k)=>`<path class="r${k}" d="${route}" pathLength="1"/>`).join('')}</svg>`;
   if(n===13)overlay=`<div class="planPins">${roomPins()}</div>`;
   return `<figure style="--w:${w};--h:${h};--order:${i}"><div class="mount"><button class="pic" data-pic="${i}" aria-label="放大 · ${desc}"><img src="${art(f)}" alt="${desc}" width="${w}" height="${h}" draggable="false"><span>${icon('zoom')}</span></button>${overlay}</div>${caption.length===p.length?`<figcaption>${caption[i]}</figcaption>`:''}</figure>`
 }
 const top=`<div class="kicker">${l[1][1]}</div><h2>${H}</h2>`;
 const body=`<div class="bodycopy">${l.slice(2).map(([k,v])=>k==='正文'?`<p>${v.replaceAll('\n','')}</p>`:k==='Panel heading'?`<h3>${v}</h3>`:'').join('')}</div>`;
 const visit=roomPages.indexOf(n);
 const ent=n===13?`<div class="planActions"><button type="button" class="tourBtn" data-room="-1" aria-haspopup="dialog" aria-controls="roam">${icon('room')}室内漫游</button>${tourBtn()}</div>`:
   visit>=0?tourBtn(visit,'查看成品模型'):[2,12,30,35].includes(n)?tourBtn():'';
 if(n===12||(n>=29&&n<=35))return objectCopy(n,p,caption,H,top,body,l);
 if(n===2)return `${picture(0)}${objectView(2)}<div class="copy">${top}${body}<button data-overview class="tourBtn">${icon('cube')}旋转模型</button></div>`;
 if(n===5){
   const groups=txt('Panel heading'),places=txt('地点'),notes=txt('正文');
   return `<section class="district"><div class="plateTitle"><div>${top}</div></div>
    <div class="contexts">${groups.map((label,i)=>`<section>${picture(i)}<h3>${label}</h3><h4>${places[i]}</h4><p>${notes[i]}</p></section>`).join('')}</div>
    <p class="school">${txt('研学对象')[0]}</p></section>`;
 }
 if(n===1)return house();
 if(n===36)return `<section class="exhibition" aria-label="${H}"><div class="expoPhotos">${picture(0)}${picture(1)}</div>
   <div class="copy">${top}${body}${links(deck.length,icon('play')+'观看成果短片','tourBtn')}</div></section>`;
 if(n===deck.length)return `<div class="farewell" data-fd-id="farewell">${closingFilm(p[0])}
  <div class="closing">
   <div class="gratitude" data-fd-id="gratitude"><h2 data-fd-id="closing-title">${H}</h2><p>${l[1][1]}<img class="stamp" alt="" src="${art('32-1')}"></p>
    <div class="closingLinks">${$('scan').querySelector('a').outerHTML}${links(1,icon('replay')+'回到封面','tourBtn')}</div>
   </div>
   <button class="showCode" data-fd-id="tour-code" type="button" data-qr aria-label="放大二维码，${l[2][1]}" aria-haspopup="dialog" title="放大二维码">
    ${$('scan').querySelector('img').outerHTML}<span>${l[2][1]}</span>
   </button>
  </div></div>`;
 if(chapters.includes(n))return `<div class="engraving"><img src="${art(x.a)}" alt="">${n===3?picture(0):''}</div><canvas class="incense"></canvas><div class="master"><div class="number">${l[1][1]} <small>${l[2][1]}</small></div><h2>${H}</h2><p>${txt('正文')[0].replaceAll('\n','<br>')}</p><div class="actions">${links(n+1,['走进莞城','查看布局','进入序厅','查看模型'][chapters.indexOf(n)]+icon('long'),'entry')}${n===18?tourBtn(0):''}</div></div>`;
 const many=`<div class="collection" style="--sum:${p.reduce((s,a)=>s+a[2]/a[3],0)}">${p.map((v,i)=>picture(i)).join('')}</div>`;
 const switcher=n===15?`<div class="switcher">${['主线','休闲支线','服务线'].map((k,i)=>`<button data-line="${i}" aria-pressed="${i===0}">${k}</button>`).join('')}</div>`:'';
 if(n===16)return `<div class="plate"><div>${top}</div><div class="palette"><div>${many}<p>${caption[0]}</p></div><div><h3>${txt('Panel heading')[0]}</h3><div class="samples">${x.c.map((c,i)=>`<button style="--tone:${c}" data-color="${c}" title="${c}">${txt('材料')[i]}</button>`).join('')}</div><p id="tone">${txt('正文')[0].replaceAll('\n','')}</p></div></div></div>`;
 if([17,20].includes(n))return `${picture(0)}<div class="copy">${top}${picture(1)}${body}${ent}</div>`;
 if(caption.length||n===35)return `<div class="plate"><div class="plateTitle"><div>${top}</div>${ent}</div>${many}${caption.length<p.length&&caption[0]?`<p>${caption[0]}</p>`:''}</div>`;
 return `${n===27?many:picture(0)}<div class="copy">${top}${body}${switcher}${ent}</div>`;
}
function kind(n){
 if(n===1)return 'home';
 if(n===5)return 'surroundings';
 if(n===6||n===9)return 'research';
 if(n===10)return 'vision';
 if(n===12||n>=29&&n<=35)return n===29?'modelPage chapter':'modelPage';
 if(chapters.includes(n))return 'chapter';
 if(n===36)return 'expo';
 if(n===deck.length)return 'thanks';
 if([2,19,21,22,24,26].includes(n))return 'vista';
 if([4,13,14,15,17,20,23,27].includes(n))return 'split';
 return 'gallery';
}

// Each strand follows a moving curve, with a slower wave for the plume envelope.
let mx=0,my=0;
function plume(node){
 cancelAnimationFrame(frame);
 const c=node.querySelector('canvas.incense');if(!c)return;
 const ctx=c.getContext('2d'),hero=node.classList.contains('home');
 let seed=82,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const dots=Array.from({length:hero?148:68},()=>[rand(),rand(),rand(),rand()]);
 let last=-999;
 function draw(t){
   if(!node.isConnected||active!==node)return;
   if(motion)frame=requestAnimationFrame(draw);
   if(t-last<31||isOpen()&&motion)return;
   last=t;
   const d=Math.min(devicePixelRatio,1.65),w=c.clientWidth,h=c.clientHeight;
   if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
   ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
   const time=t*.00046,low=w<720;
   if(hero){
     let g=ctx.createLinearGradient(0,0,w,0);
     [[0,.28],[.16,.06],[.31,.18],[.5,.38],[.62,.2],[.73,.025],[.91,.23],[1,.45]].forEach(([x,a])=>g.addColorStop(x,'rgba(237,188,109,'+a+')'));
     ctx.strokeStyle=g;
     for(let k=0;k<38;k++){
       const r=k/37;
       ctx.lineWidth=k%8?.62:1.15;ctx.globalAlpha=k%8?.42:.67;
       ctx.beginPath();
       for(let j=0;j<=148;j++){
         const u=j/148,a=2*Math.PI*u;
         const y=(low?.62:.797)+.034*Math.sin(a*1.25+time*.56)+.043*Math.sin(a*2.35+time*.8+1.48*r)+.056*Math.sin(a*1.7-time*.54+.8*r)
          +.11*(r-.5)*Math.cos(4*a+time*.38+r*.7)-.16*u**4-.13*Math.sin(u*3.8+4)*u;
         ctx.lineTo(u*w,y*h);
       }
       ctx.stroke();
     }
   }
   for(let [a,b,k,q] of dots){
     const x=(a+.012*Math.sin(time*(.4+q)+b*7)+mx*.011*k)*w, y=(1+(b-time*(.012+.014*q))%1)%1*h;
     const alpha=(.36+.31*Math.sin(1.4*time+k*25)+.14*q);
     ctx.globalAlpha=alpha;ctx.fillStyle='#ffcc77';ctx.beginPath();ctx.arc(x,y,.36+k*k*1.22,0,7);ctx.fill();
     if(k>.75){ctx.globalAlpha=alpha*.14;ctx.beginPath();ctx.arc(x,y,k*4,0,7);ctx.fill()}
   }
 }
 draw(0);
}
function setMotion(value){
 motion=value;document.body.classList.toggle('still',!motion);
 const b=$('motion');b.setAttribute('aria-pressed',String(value));b.title=value?'关闭动效':'开启动效';b.setAttribute('aria-label',b.title);
 if(!value){stage.getAnimations({subtree:true}).forEach(a=>{if(a.effect?.getTiming().iterations!==Infinity)a.finish()});}
 if(active){plume(active);if(value)warm(page+1)}
}
const modelSheets=[2,12,29,30,31,32,33,34,35];
let objectBoot;

window.GXexpand=icon('full');
const modelLabel={0:'建筑轴测',2:'整体建筑',12:'建筑爆炸分析',29:'成品模型',30:'构件拆分',31:'首层与通道',32:'室内模型',33:'模型试装',34:'内部俯瞰',35:'整馆模型'};
const fullModes=[['all','合拢'],['apart','分层'],['open','揭顶'],['ground','首层']];
const shortModes=[['all','完整建筑'],['open','揭顶'],['ground','首层']];
function objectView(n){
 const split=[0,12,30,31].includes(n);
 const labels=(n===29?[]:n===32?[['all','全馆'],['cases','展柜'],['court','庭院']]:split?fullModes:shortModes).map(([key,text])=>`<button data-mode="${key}" type="button">${text}</button>`).join('');
 const label='分层间距';
 const range=split?`<div class="separate"><label for="gap-${n}">${label}</label><input type="range" min="0" max="100" step="1" aria-label="${label}" id="gap-${n}"><output></output></div>`:'';
 return `<div class="object" data-item="${n}" data-status="loading">
 <div class="objectHead"><span>${icon('cube')}${modelLabel[n]}</span>
 <div class="mode">${labels}</div></div>
 <div class="orbit"><div class="pending" role="status">正在载入模型…</div></div>
 <div class="operate">
 <button data-act="expand" title="放大视窗" aria-label="放大视窗">${icon('full')}</button>
 <button data-act="plus" title="放大" aria-label="放大">＋</button>
 <button data-act="minus" title="缩小" aria-label="缩小">−</button>
 <button data-act="home" title="复位" aria-label="复位">${icon('replay')}</button>
 </div>
 <div class="readout">${range}<div class="gesture"><span>${n===12?'横拖旋转 · 竖拖拆合':'拖动旋转 · 滚轮缩放'}</span><button data-act="top">俯视</button></div></div></div>`
}
function objectCopy(n,p,caption,H,top,body,l){
 const thumbs=p.map(([f,desc],i)=>`<button data-pic="${i}" title="${desc}" aria-label="查看原图 · ${desc}"><img src="${art(f)}" alt="${desc}">${icon('zoom')}</button>`).join('');
 const figureNames={12:'成品模型视图',30:'展柜推敲 · 过程图',31:'展柜装配 · 过程图',32:'白模实拍',33:'现场实拍',34:'模型俯瞰图',35:'模型全景图'};
 if(n===30||n===31){
   const rows=p.map(([f,label],i)=>`<button class="recordLink" data-pic="${i}" title="查看制作过程原图" aria-label="查看制作过程原图 · ${label}"><em>${pad(i+1)}</em><span>${caption[i]}</span>${icon('zoom')}</button>`).join('');
   return `${objectView(n)}<div class="copy">${top}<section class="records"><h3>${figureNames[n]}</h3>${rows}</section></div>`;
 }
 const lightbox=p.length?`<section class="sources"><h3>${figureNames[n]}</h3><div>${thumbs}</div></section>`:'';
 const text=caption.length?`<div class="bodycopy">${caption.map(v=>`<p>${v}</p>`).join('')}</div>`:body;
 if(n===29)return `${objectView(n)}<div class="master"><div class="number">${l[1][1]} <small>${l[2][1]}</small></div><h2>${H}</h2><p>${l[3][1].replaceAll('\n','<br>')}</p><div class="actions">${links(26,'查看模型'+icon('long'),'entry')}</div></div>`;
 return `${objectView(n)}<div class="copy">${top}${text}${lightbox}</div>`
}
function loadObjects(){
 if(!objectBoot)objectBoot=new Promise((ok,no)=>{
    const s=document.createElement('script');s.onload=()=>ok(window.GXmodels);
    s.onerror=()=>{objectBoot=null;no(Error('模型程序未载入'))};
    s.src='gx/objects-165.js?v=170';document.head.append(s);
 });
 return objectBoot;
}
async function mountObject(article,n,restore){
 const box=article.querySelector('.object');if(!box)return;
 try{
   const engine=await loadObjects();
   if(!box.isConnected||(n===0?!walk.open:active!==article||walk.open||n===2&&!article.classList.contains('showObject')))return;
   await engine.show(box,n,restore);
 }catch(e){
   if(n===0?!walk.open:active!==article||walk.open)return;
   box.dataset.status='error';
   const asset=n===32?'28-0':n===12||n===30?'8-0':n===31||n===34?'8-1':'8-2';
   box.querySelector('.pending').innerHTML=`<img src="${art(asset)}" alt="${modelLabel[n]}"><span>三维视窗暂不可用，当前显示模型图。<button type="button">重试</button></span>`;
   box.querySelector('.pending button').onclick=()=>{
     box.dataset.status='loading';box.querySelector('.pending').textContent='正在载入模型…';mountObject(article,n)
   };
   console.warn(e.message)
 }
}
function switchLead(){
 const article=active;
 const on=article.classList.toggle('showObject');
 const b=article.querySelector('[data-overview]');
 b.innerHTML=icon(on?'left':'cube')+(on?'返回鸟瞰图':'旋转模型');
 if(on)mountObject(article,2);else window.GXmodels?.detach();
}
function warm(n){
 const x=deck[n-1];if(!x||navigator.connection?.saveData)return;
 [x.a,...x.p.map(v=>v[0])].filter(Boolean).forEach(f=>{let im=new Image;im.src=art(f)});
 if(modelSheets.includes(n)&&n!==2)loadObjects().then(engine=>engine.warm(n)).catch(()=>{});
}
// A quiet dissolve with a small directional shift of the text.
function transition(old,next,direction){
 if(!old)return;
 if(!motion){old.remove();return}
 old.inert=true;old.setAttribute('aria-hidden','true');
 old.style.pointerEvents='none';old.dataset.leaving='';
 const ease='cubic-bezier(.28,.06,.22,1)';
 const swap=next.animate([{opacity:0},{opacity:1}],{duration:465,easing:ease});
 const settle=next.querySelector('.copy,.master,.plateTitle,.farewell>div');
 if(settle)settle.animate([{opacity:.1,translate:`${direction*14}px 0`},{opacity:1,translate:'0 0'}],{duration:540,easing:'cubic-bezier(.22,.65,.25,1)'});
 const remove=()=>old.remove();
 swap.onfinish=remove;swap.oncancel=remove;
}


function go(n,history=true){
 if(!n||n<1||n>deck.length||page===n)return;
 pauseFilm();window.GXmodels?.detach(motion);document.body.classList.remove('bigModel');
 const old=active,previous=page;page=n;seq++;fitMount.disconnect();
 for(const item of all('article',stage))if(item!==old)item.remove();
 const next=document.createElement('article');active=next;next.className='p'+n+' night '+kind(n);
 next.innerHTML=content(deck[n-1]);if(n===13)bindRooms(next);next.setAttribute('aria-label',title(n));
 stage.append(next);all('.mount',next).forEach(m=>{fitMount.observe(m);m.querySelector('img').addEventListener('load',()=>{if(active===next){fitMount.unobserve(m);fitMount.observe(m)}})});next.scrollTop=0;next.dataset.line='0';
 if(n===deck.length)bindFilm(next);
 $('shell').dataset.page=n;
 $('counter').firstElementChild.textContent=pad(n);$('prev').disabled=n===1;
 $('next').innerHTML=icon(n===deck.length?'replay':'right');$('next').title=n===deck.length?'回到封面':'下一页';$('next').setAttribute('aria-label',$('next').title);
 all('[data-go]',$('track')).forEach((b,i)=>{b.classList.toggle('past',i+1<n);b.classList.toggle('here',i+1===n)});
 all('[data-go]',$('chapters')).forEach(b=>b.classList.toggle('here',n!==deck.length&&+b.dataset.go===chapter(n)));
 all('[data-go]',menu).forEach(b=>b.classList.toggle('here',n===+b.dataset.go));
 if(history)window.history.replaceState(null,'','#'+pad(n));
 document.title=title(n)+(n===1?' · 莞香文化展馆设计':' · 莞香入庭');$('announce').textContent=`第 ${n} 页，${title(n)}`;
 if(n!==2&&modelSheets.includes(n))mountObject(next,n);
 transition(old,next,n>previous?1:-1);plume(next);
 if(n===1)warm(2);else setTimeout(()=>{if(page===n)warm(n+1)},220);
}
function line(k){
  active.dataset.line=k;
  all('[data-line]',active).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.line===k)));
  const r=active.querySelector('.r'+k);if(motion)r.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:2400,easing:'ease-in-out'});
}
const photo=$('photo'),big=photo.querySelector('img');
let pic=0,z=1,ox=0,oy=0,pointers=new Map,dist;
function magnify(val=1,x=0,y=0){
 const scale=clamp(val,1,6),dw=photo.clientWidth,dh=photo.clientHeight;
 ox=ox*scale/z+x*(1-scale/z);oy=oy*scale/z+y*(1-scale/z);z=scale;
 const fit=Math.min(dw/(big.naturalWidth||1),dh/(big.naturalHeight||1));
 const limitX=Math.max(0,(fit*big.naturalWidth*z-dw)/2),limitY=Math.max(0,(fit*big.naturalHeight*z-dh)/2);
 ox=clamp(ox,-limitX,limitX);oy=clamp(oy,-limitY,limitY);
 big.style.transform=`translate(${ox}px,${oy}px) scale(${z})`;
 alignPlan(fit*big.naturalWidth*z,fit*big.naturalHeight*z);
 $('fit').textContent=Math.round(100*z)+'%';$('minus').disabled=z===1;$('plus').disabled=z===6;
}
function showPic(index){
 pauseFilm();
 const images=deck[page-1].p,count=page===deck.length?1:images.length;
 pic=(index+count)%count;const [f,name]=images[pic];
 if(!viewer.open)viewer.showModal();
 $('imageTitle').textContent=(count>1?pad(pic+1)+' / '+pad(count)+'　':'')+(page===16?'取色参考 · '+(pic+1):([30,31].includes(page)?'制作过程原图 · ':'')+name);
 $('backPic').hidden=$('morePic').hidden=count===1;
 preparePlan(page===13);
 big.alt=name;big.onload=()=>magnify(1);big.src=art(f);magnify(1);
}
function scaleAround(e,s){let r=photo.getBoundingClientRect();magnify(s,e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)}
photo.onwheel=e=>{e.preventDefault();scaleAround(e,z*Math.exp(-.0018*e.deltaY))};
photo.ondblclick=e=>{if(!e.target.closest('.pin'))scaleAround(e,z>1?1:2.5)};
function distance(){let [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
photo.onpointerdown=e=>{if(e.target.closest('.pin'))return;photo.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2)dist=distance()};
photo.onpointermove=e=>{let a=pointers.get(e.pointerId);if(!a)return;pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===2){const d=distance();magnify(z*d/Math.max(1,dist));dist=d}else{ox+=e.clientX-a[0];oy+=e.clientY-a[1];magnify(z)}};
photo.onlostpointercapture=e=>pointers.delete(e.pointerId);
$('fit').onclick=()=>magnify(1);$('plus').onclick=()=>magnify(z*1.55);$('minus').onclick=()=>magnify(z/1.55);
$('backPic').onclick=()=>showPic(pic-1);$('morePic').onclick=()=>showPic(pic+1);

const focuses=['全馆','入口','花窗','庭院','回廊','主楼','屋脊'];
$('views').innerHTML=focuses.map((label,i)=>`<button data-view="${i}" type="button">${label}</button>`).join('');
let prior,homeSlide;
async function tour(i=-1){
 pauseFilm();
 if(menu.open)menu.close();
 if(walk.open)return;
 homeSlide=active;prior=window.GXmodels?.state();
 window.GXmodels?.detach(false);
 $('focusModel').innerHTML=objectView(0);
 walk.showModal();
 await mountObject(walk,0);
 const near=[1,2,4,5,3,4,4,3,3,1][i];
 if(near&&walk.open&&window.GXmodels?.state()?.n===0)GXmodels.detail(near)
}
walk.onclose=()=>{
 if(walk.open)return;
 if(window.GXmodels?.state()?.n===0)GXmodels.detach();
 $('focusModel').replaceChildren();
 if((homeSlide===active||!window.GXmodels?.state())&&active.querySelector('.object')&&(page!==2||active.classList.contains('showObject')))mountObject(active,page,homeSlide===active?prior:null);
 prior=null;
 if(location.hash==='#walk')window.history.replaceState(null,'','#'+pad(page))
};
$('walkKey').onclick=()=>tour(-1);


$('counter').onclick=$('directory').onclick=showMenu;
$('prev').onclick=()=>go(page-1);$('next').onclick=()=>go(page===deck.length?1:page+1);
$('motion').onclick=()=>setMotion(!motion);
$('full').onclick=async()=>{
 try{
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
 else document.body.classList.toggle('focus');
 }catch{document.body.classList.toggle('focus')}
 syncFull();
};
function syncFull(){
 const fullscreen=!!document.fullscreenElement||document.body.classList.contains('focus');
 $('full').innerHTML=icon(fullscreen?'out':'full');$('full').title=fullscreen?'退出全屏':'全屏';$('full').setAttribute('aria-label',$('full').title)
}
document.onfullscreenchange=syncFull;
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.qr!==undefined)return showCode();
 if(d.overview!==undefined)switchLead();
 if(d.close!==undefined)b.closest('dialog').close();
 if(d.go){if(menu.open)menu.close();go(+d.go)}
 if(d.pic!==undefined)showPic(+d.pic);
 if(d.tour!==undefined)tour(+d.tour);
 if(d.view!==undefined)window.GXmodels?.detail(+d.view);
 if(d.line!==undefined)line(d.line);
 if(d.color){
   all('.samples button').forEach(el=>{el.classList.toggle('selected',el===b);el.querySelector('small')?.remove()});
   b.insertAdjacentHTML('beforeend','<small>'+d.color+'</small>');
 }
});
document.onkeydown=e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('video'))return;
 const k=e.key;
 if(!isOpen()&&document.body.classList.contains('bigModel')){
   if(k==='Escape')active.querySelector('[data-act=expand]').onclick();
   return;
 }
 if(e.target.matches('.object input')&&k!=='Escape')return;
 if(k==='Escape'){if(!isOpen()){document.body.classList.remove('focus');syncFull()}return}
 if(k===' '&&e.target.closest('button')&&e.target.matches(':focus-visible'))return;
 if(roam.open)return roomKeys(e);
 if(menu.open||$('scan').open)return;
 if(viewer.open){if(k==='ArrowRight')showPic(pic+1);if(k==='ArrowLeft')showPic(pic-1);if(k==='+')magnify(z*1.5);if(k==='-')magnify(z/1.5);return}
 if(walk.open)return;
 if(k.toLowerCase()==='f')return $('full').onclick();
 if(k.toLowerCase()==='m')return showMenu();
 if(k.toLowerCase()==='t')return tour(roomPages.indexOf(page));
 if(k==='Home')go(1);if(k==='End')go(deck.length);
 const f=['ArrowRight','ArrowDown','PageDown',' '].includes(k);
 const b=['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k);
 if(f||b){e.preventDefault();if(!e.repeat)go(page+(f?1:-1))}
};
let lastWheel=0,sum=0,prevTime=0,touch;
stage.addEventListener('wheel',e=>{
 if(isOpen()||e.ctrlKey||e.target.closest('.object,.film video'))return;
 let dy=e.deltaY,t=performance.now();
 if(active.scrollHeight>active.clientHeight+3&&((dy>0&&active.scrollTop+active.clientHeight<active.scrollHeight-2)||(dy<0&&active.scrollTop>1)))return;
 e.preventDefault();if(t-prevTime>150)sum=0;
 const gap=t-prevTime;prevTime=t;
 if(t-lastWheel<870||gap<85&&Math.abs(dy)<6)return;
 sum+=e.deltaMode?dy*30:dy;
 if(Math.abs(sum)>42){go(page+Math.sign(sum));sum=0;lastWheel=t}
},{passive:false});
stage.addEventListener('touchstart',e=>{touch=!e.target.closest(".object,.film video")&&e.touches.length===1?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{if(!touch||e.touches.length)return;
 const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)go(page+Math.sign(dx));
 else if(active.scrollHeight<=active.clientHeight+2&&Math.abs(dy)>70&&Math.abs(dx)<40)go(page+Math.sign(dy));
 touch=null},{passive:true});
document.addEventListener('pointermove',e=>{
 if(!motion||page!==1||isOpen()||e.pointerType!=='mouse')return;
 mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;active.style.setProperty('--dx',mx*12+'px');active.style.setProperty('--dy',my*10+'px');
});
// The original M176 hand-controlled, lit interior is separate from the SU viewer.
const roam=$('roam'),stops=$('stops'),world=$('world'),hud=$('navigator'),waitBox=$('wait');
let engineTask,roomControl,roomPosition,roomRequest=0,entryStop=-1;
function roomPins(){
 return roomCoords.map(([u,v],i)=>`<button type="button" class="pin" style="left:${u}%;top:${v}%" data-room="${i}" aria-label="进入${places[i]}室内漫游" title="进入${places[i]}" aria-haspopup="dialog" aria-controls="roam"></button>`).join('');
}
function bindRooms(el){
 for(const b of all('[data-room]',el))b.onclick=()=>enterRoom(Number(b.dataset.room));
}
function alignPlan(w,h){
 const layer=$('zoomStops');
 if(!layer||!viewer.open||page!==13)return;
 Object.assign(layer.style,{width:w+'px',height:h+'px',transform:`translate(calc(-50% + ${ox}px),calc(-50% + ${oy}px))`});
}
function preparePlan(enabled){
 $('zoomStops')?.remove();
 if(!enabled)return;
 photo.insertAdjacentHTML('beforeend',`<div class="planPins" id="zoomStops">${roomPins()}</div>`);
 bindRooms($('zoomStops'));
}
stops.innerHTML=roomNames.map((name,i)=>`<button type="button" data-stop="${i}" aria-label="${places[i]}">${name}</button>`).join('');
for(const button of all('[data-stop]',stops))button.onclick=()=>roomControl?.('jump',+button.dataset.stop);
function syncRoom({s,end,step,air,x,z,head}){
 const prev=roomPosition;
 roomPosition={s,end,step,air,x,z,head};
 $('seek').value=Math.round(s/end*10000);
 $('marker').setAttribute('transform',`translate(${x} ${-z}) rotate(${head*180/Math.PI})`);
 if(prev&&prev.step===step&&prev.air===air)return;
 $('bird').innerHTML=icon('cube')+(air?'步行':'鸟瞰');
 $('tip').textContent=air?'拖动旋转 · 滚轮缩放':'拖动环视 · 滚轮前行';
 $('toScene').textContent=air||step===9?'返回平面':'查看图文';
 $('roomTitle').textContent=air?'全馆鸟瞰':pad(step+1)+'　'+places[step];
 $('seek').setAttribute('aria-valuetext',places[step]);
 all('button',stops).forEach((b,i)=>{
   const current=i===step&&!air;
   b.classList.toggle('here',current);b.setAttribute('aria-pressed',String(current))
 });
 $('lastStop').disabled=step===0;$('nextStop').disabled=step===9;
}
function loadRoomScript(){
 if(window.makeWalk)return Promise.resolve();
 return new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='gx/walk.js?v=171';
   script.onload=resolve;script.onerror=()=>{script.remove();reject(Error('室内漫游加载失败'))};
   document.head.append(script);
 });
}
function roomUnavailable(){
 roomControl?.('close');roomControl=engineTask=roomPosition=null;
 world.replaceChildren();hud.hidden=true;
 if(!roam.open)return;
 waitBox.hidden=false;
 waitBox.innerHTML='<p>暂时无法显示室内漫游。</p><button type="button" id="retry">重新载入</button><button type="button" id="fallback">返回平面</button>';
 $('retry').onclick=()=>enterRoom(entryStop);
 $('fallback').onclick=()=>roam.close();
}
async function enterRoom(i){
 if(page!==13||!Number.isInteger(i)||i< -1||i>=places.length)return;
 const request=++roomRequest;
 entryStop=i;
 if(!roam.open)roam.showModal();
 roomPosition=null;
 $('roomTitle').textContent=i<0?'全馆鸟瞰':pad(i+1)+'　'+places[i];
 if(!roomControl){
   hud.hidden=true;waitBox.hidden=false;waitBox.textContent='正在载入室内模型…';
   try{
    engineTask??=loadRoomScript().then(()=>window.makeWalk(world,syncRoom,roomUnavailable));
    const control=await engineTask;
    if(request!==roomRequest||!roam.open)return;
    roomControl=control;
    world.querySelector('canvas').setAttribute('aria-label','拖动环视，滚轮沿线移动');
   }catch(e){
    if(request===roomRequest){console.warn(e);roomUnavailable()}else if(!roam.open)engineTask=null;
    return;
   }
 }
 hud.hidden=false;waitBox.hidden=true;
 roomControl('start',i);
}
roam.onclose=()=>{
 if(roam.open)return;
 ++roomRequest;
 roomControl?.('close');roomPosition=null;hud.hidden=true;
};
$('bird').onclick=()=>roomControl?.('view');
$('seek').oninput=e=>roomControl?.('seek',Number(e.target.value)/10000);
$('lastStop').onclick=()=>roomPosition&&roomControl('jump',roomPosition.step-1);
$('nextStop').onclick=()=>roomPosition&&roomControl('jump',roomPosition.step+1);
$('toScene').onclick=()=>{
 if(!roomPosition)return;
 const {air,step}=roomPosition;
 roam.close();
 if(viewer.open)viewer.close();
 if(!air&&step!==9)go(roomPages[step]);
};
function roomKeys(e){
 if(e.target.tagName==='INPUT'||!roomControl||!roomPosition)return;
 const k=e.key;
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return;
 e.preventDefault();
 if(k==='ArrowRight'||k==='ArrowLeft')roomControl('jump',roomPosition.step+(k==='ArrowRight'?1:-1));
 else roomControl('seek',(roomPosition.s+(k==='ArrowUp'?1:-1))/roomPosition.end);
}

function route(){
 const id=location.hash.slice(1);
 const extra={album:'downloads/guanxiang-a5-album.pdf',board:'assets/guanxiang-board-preview.jpg'};
 if(Object.hasOwn(extra,id)){location.replace(extra[id]);return}
 if(roam.open)roam.close();
 if(isOpen())isOpen().close();
 if(id==='film'){go(deck.length,false);return}
 go(+id>=1&&+id<=deck.length&&Number.isInteger(+id)?+id:1,false);
 if(id==='walk')tour(-1)
}
window.addEventListener('hashchange',route);setMotion(motion);route();
window.addEventListener('resize',()=>{if(!motion)plume(active);if(viewer.open)magnify()});

// The film is only mounted on the final slide. Let the browser handle A/V controls.
function closingFilm([file,desc]){
 const label='毕业设计成果展示';
 return `<div class="film" data-fd-id="closing-film">
  <video controls playsinline preload="none" aria-label="莞香入庭 · ${label}" src="gx/showcase.mp4" hidden></video>
  <button type="button" class="filmStart" aria-label="播放毕业设计成果展示，时长一分钟">
   <img class="still" src="${art(file)}" alt="${desc}" draggable="false">
   <span class="filmSign">${icon('play')}</span>
   <span class="filmCaption"><b>${label}</b><time datetime="PT1M">01:00</time></span>
  </button>
  <button class="pic filmStill" type="button" data-pic="0" title="查看展馆全景图" aria-label="放大 · ${desc}">${icon('zoom')}</button>
  <div class="filmIssue" role="status" hidden>视频暂时无法播放<a href="gx/showcase.mp4" target="_blank" rel="noopener">打开视频文件 ↗</a></div>
 </div>`;
}
function bindFilm(article){
 const panel=article.querySelector('.film'),video=panel.querySelector('video');
 const launch=panel.querySelector('.filmStart'),still=panel.querySelector('.filmStill'),notice=panel.querySelector('.filmIssue');
 function expose(on){
   launch.hidden=still.hidden=on;
   video.hidden=!on;
   notice.hidden=true;
 }
 function failed(){
   if(!panel.isConnected||article!==active)return;
   expose(false);notice.hidden=false;
 }
 video.addEventListener('error',failed);
 video.addEventListener('ended',()=>{
   const focused=document.activeElement===video;
   expose(false);launch.setAttribute('aria-label','重新播放毕业设计成果展示');
   if(focused)launch.focus({preventScroll:true});
 });
 launch.onclick=async()=>{
   if(video.error)video.load();
   expose(true);
   try{
     const promise=video.play();
     video.focus({preventScroll:true});
     await promise;
   }catch(e){if(e.name!=='AbortError')failed()}
 };
}
function pauseFilm(){
 active?.querySelector('.film video')?.pause();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseFilm()});
window.addEventListener('pagehide',pauseFilm);
