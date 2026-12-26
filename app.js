'use strict';
const icons={
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 plane:'M2 15L22 2L15 22L11 14L2 15ZM11 14L22 2',
 helm:'M4 14L3 8L6 3L12 2L18 3L21 8L20 14L17 20L12 22L7 20ZM4 9L8 13L12 14L16 13L20 9M7 20L8 16L12 18L16 16L17 20',
 next:'M5 5L12 12L5 19M13 5L20 12L13 19',
 gear:'M9 3L10 1H14L15 4L18 5L20 5L22 9L20 11V14L22 16L20 20L17 19L15 20L14 23H10L9 20L6 19L4 20L2 16L4 14V10L2 8L4 4L7 5Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 audio:'M2 9H6L11 5V19L6 15H2ZM15 8Q19 12 15 16M18 5Q25 12 18 19',
 mute:'M2 9H6L11 5V19L6 15H2ZM16 9L22 15M22 9L16 15',
 pin:'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
 cup:'M6 3H18V9C18 18 6 18 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V21M7 21H17',
 keys:'M2 5H22V19H2ZM5 9H5.2M8.5 9H8.7M12 9H12.2M15.5 9H15.7M19 9H19.2M5 12H5.2M8.5 12H8.7M12 12H12.2M15.5 12H15.7M19 12H19.2M8 15.5H16',
 pause:'M9 5V19M15 5V19',close:'M5 5L19 19M19 5L5 19',back:'M12 5L5 12L12 19M5 12H21',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 15V17',tick:'M3 12L9 18L21 5'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='pause'?4:1.9)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
function markup(s){return s.replace(/@(\w+)/g,(_,k)=>icon(k))}
for(const id of ['home','hud'])$(id).innerHTML=markup($(id).innerHTML);
const storageKey='jetbound.v1';
let save={cleared:0,equipped:31,found:[],rings:0,flights:0,meters:0,sound:true,quality:true,safe:true,motion:true},saved=true;
try{Object.assign(save,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{saved=false}
if(!save.starkEdition){save.equipped=31;save.starkEdition=true}
const owned=i=>i>=30||i<=save.cleared||(i>=9&&save.found.includes(i-9));
const total=()=>4+save.cleared+save.found.length;
function refresh(){
 $('owned').textContent=pad(total())+' / 33';
 $('rank').innerHTML='LV. '+pad(save.cleared+1)+Array.from({length:8},(_,i)=>'<span class="'+(i<=save.cleared?'on':'')+'"></span>').join('');
 document.querySelector('[data-do="audio"]').innerHTML=icon(save.sound?'audio':'mute')
}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(save))}catch{saved=false}refresh()}
let audio,toastTimer;
function audioFX(id){
 if(!save.sound)return;
 try{
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume();
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  const [a,b,d,v]=({launch:[60,420,.6,.045],zap:[1220,90,.12,.03],boom:[155,24,.38,.1],win:[515,1250,.23,.05],hit:[94,29,.24,.09]})[id]||[510,730,.07,.028];
  o.type=['hit','boom','launch'].includes(id)?'sawtooth':'sine';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d)
 }catch{}
}
function toast(msg){$('toast').textContent=msg;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',3200)}
function btn(action,label,hot=false){return '<button class="btn '+(hot?'hot':'')+'" data-do="'+action+'">'+label+'</button>'}
function actions(...a){return '<div class="actions">'+a.join('')+'</div>'}
let view='',selected=0,current=0,paused=false;
function panel(id,sub,title,html){
 view=id;$('overlay').hidden=false;
 $('panel').className=id==='photo'?'gallery':'';
 $('panel').innerHTML=markup('<button class="close" aria-label="Back" data-do="close">@close</button><small>'+sub+'</small><h2 id="heading">'+title+'</h2>'+html);
 $('panel').scrollTop=0;($('panel').querySelector('.hot')||$('panel').querySelector('.close'))?.focus({preventScroll:true})
}
function closePanel(){view='';$('overlay').hidden=true;document.activeElement?.blur()}
function home(){
 closePanel();inBay=playing=paused=unmasked=false;flight=null;$('face').hidden=true;
 $('home').hidden=false;$('hud').hidden=$('hangar').hidden=true;$('world').style.display='none';refresh()
}
function story(i){
 current=i;const [title,brief,goal]=chapters[i];
 const nav=chapters.map((_,k)=>'<button aria-label="Mission '+(k+1)+'" class="'+(i===k?'active':'')+'" data-do="mission'+k+'" '+(k>save.cleared?'disabled':'')+'>'+(k>save.cleared?'@lock':pad(k+1))+'</button>').join('');
 panel('story','Story Mode  /  Mission '+pad(i+1),title,'<div class="chapters">'+nav+'</div><p>'+brief+'</p><div class="objective">'+goal+'</div><div class="hint">'+(owned(i+1)?'Suit earned':'Suit reward')+' &nbsp; <b class="accent">'+names[i+1]+'</b></div><div class="hint">'+tips(i)+'</div>'+actions(btn('controls','@keys Controls'),btn('launch',i<save.cleared?'Replay @next':'Launch @next',true)))
}
function tips(i){let combat=i>=0&&[1,4,7].includes(i);return matchMedia('(pointer: coarse), (max-width:760px)').matches?'Drag the left stick to fly. Hold GUIDE to follow the marker.'+(combat?' Hold FIRE when locked.':''):'W to fly, A / D to turn, Space to climb, C to descend. Hold E to follow the marker.'+(combat?' Hold F when locked.':'')}
function ride(){
 current=-1;panel('ride','Helios City  /  Open Sky','Free Ride','<p>Fly anywhere in the bay. Collect cyan blueprints to unlock suits, or dive through amber rings to refill your boost. Your hull takes no damage here.</p><div class="objective">'+save.found.length+' / 21 blueprints recovered</div><div class="hint">'+tips(-1)+'</div>'+actions(btn('controls','@keys Controls'),btn('launch','Take off @next',true)))
}
let returnTo='';
function controls(){
 returnTo=view;
 const lines=[['Fly / Brake & reverse','W / S'],['Turn left / right','A / D'],['Climb / Descend','Space / C'],['Boost','Shift'],['Guide to marker','Hold E'],['Fire at locked target','F / Click'],['Pause / Resume','Esc / P']];
 panel('controls','Pilot Handbook','Controls',lines.map(([a,b])=>'<div class="line">'+a+'<kbd>'+b+'</kbd></div>').join('')+'<p>On touchscreens, drag the left stick to fly and turn. Use the arrows for altitude. Hold Guide to track the target and Fire to shoot.</p>'+actions(btn('close','Got it',true)))
}
function settings(){
 panel('settings','Flight Deck','Settings',[['sound','Sound effects'],['quality','High resolution'],['motion','Camera roll & speed effects'],['safe','Auto-climb over buildings']].map(([k,t])=>'<div class="line">'+t+'<button data-do="set-'+k+'">'+(save[k]?'ON':'OFF')+'</button></div>').join('')+'<div class="hint">'+(saved?'Progress saves automatically in this browser.':'Storage unavailable. Progress is temporary.')+'</div>'+actions(btn('close','Done',true)))
}
function log(){
 panel('log','Tony Stark  /  Level '+pad(save.cleared+1),'Flight Log',[['Missions complete',save.cleared+' / 8'],['Suits collected',total()+' / 33'],['Blueprints found',save.found.length+' / 21'],['Free Ride rings',save.rings],['Flights',save.flights],['Distance flown',(save.meters/1000).toFixed(1)+' km']].map(([k,v])=>'<div class="line">'+k+'<b>'+v+'</b></div>').join('')+actions(btn('close','Back',true)))
}
let photoId=0;
function showPhoto(i){
 photoId=i;
 const [title,url,label]=gallery[i];
 const thumbs=gallery.map(([name,file],k)=>'<button class="thumb '+(k===i?'chosen':'')+'" data-do="photo'+k+'" aria-label="'+name+' photo"><img src="'+file+'" alt=""></button>').join('');
 panel('photo',label,title,'<div class="original"><img src="'+url+'" alt="'+title+' original photograph"></div><div class="thumbs">'+thumbs+'</div>'+actions(btn('close','@back Back'),i?btn('wear','Equip suit',true):btn('photo1','View armor @next',true)))
}
function mask(m){
 if(m.image)return '<img class="moviePic" src="'+m.image+'" alt="">';
 return '<svg class="mask" viewBox="0 0 80 80"><path fill="'+m.shell+'" d="M10 8L22 20L31 13H49L58 20L70 8L65 40L62 58L46 71H34L18 58L15 40Z"/><path fill="#0a1322" d="M16 31L40 43L64 31L55 56L44 67H36L25 56Z"/><path fill="'+m.trim+'" d="M17 35L40 45L63 35L56 45L40 51L24 45ZM31 14H38L36 36L29 30ZM49 14H42L44 36L51 30Z"/><path fill="#fff" opacity=".3" d="M31 14H40V43L17 32L13 14L22 23Z"/></svg>'
}
function hangar(i){
 if(!setup())return;
 if(i<30)unmasked=false;
 displayWorld(true);selected=i;pilot.set(i);$('hangar').hidden=false;
 const m=suits[i];
 $('hangar').innerHTML=markup('<div><button data-do="home">@back Main Menu</button><h2>Suit Hangar</h2></div><section id="rack"><div class="split"><small>Collection</small>'+pad(total())+' / 33</div><div id="grid">'+order.map((k)=>{const s=suits[k];return '<button class="slot '+(i===k?'selected':'')+'" title="'+s.name+'" aria-label="'+s.name+(owned(k)?'':' locked')+'" data-do="suit'+k+'"><span>'+pad(order.indexOf(k)+1)+'</span>'+mask(s)+(owned(k)?k===save.equipped?'@tick':'':'@lock')+'</button>'}).join('')+'</div></section><div id="spec"><small>Suit '+pad(order.indexOf(i)+1)+' / '+['All-round','Interceptor','Assault','Heavy','Striker'][m.type]+'</small><h2>'+m.name+'</h2>'+(m.image?'<button class="originalButton visor" data-do="helmet">@helm '+(unmasked?'Helmet on':'Helmet off')+'</button><button class="originalButton" data-do="photo'+(i-29)+'">@full View photo</button>':'')+[['Speed',m.speed],['Hull',m.hull],['Power',m.power]].map(([key,v])=>'<div class="stat">'+key+'<meter min="0" max="100" value="'+v+'"></meter></div>').join('')+(owned(i)?i===save.equipped?'<button class="btn" disabled>@tick Equipped</button>':btn('equip','Equip suit',true):'<div class="hint">@lock '+(i<9?'Finish mission '+pad(i):'Find blueprint '+pad(i-8)+' in Free Ride')+'</div>')+'</div>')
}
function clearKeys(){for(let k in keys)delete keys[k];$('stick').firstChild.style.transform=''}
function pause(){
 if(!flight)return;
 playing=false;paused=true;clearKeys();
 panel('pause',flight.ride?'Free Ride':chapters[flight.id][0],'Paused',actions(btn('resume','Resume @next',true),btn('controls','Controls'))+actions(btn('retry','Restart'),btn('quit','Main menu')))
}
function resume(){paused=false;closePanel();playing=true;last=performance.now()}
function record(){if(!flight||flight.recorded)return;save.meters+=flight.dist;save.flights++;flight.recorded=true;persist()}
function finish(ok){
 playing=paused=false;clearKeys();record();$('hud').hidden=true;
 const i=flight.id,was=owned(i+1);if(ok){save.cleared=Math.max(save.cleared,i+1);persist()}
 panel('result',ok?'Mission '+pad(i+1)+' complete':'Signal lost',ok?(i===7?'Helios restored':'Mission clear'):'Hull breached','<p>'+(ok?chapters[i][5]:'Keep moving to avoid incoming fire. Hold Guide to line up a shot, then hold Fire when your target locks.')+'</p>'+(ok?'<div class="objective">'+(was?'Reward':'Unlocked')+' &nbsp; / &nbsp; '+names[i+1]+'</div>':'')+actions(btn('home','Main menu'),ok?btn('reward','Equip '+names[i+1]):'',ok?i===7?btn('free','Free Ride @next',true):btn('continue','Next mission @next',true):btn('retry','Retry @next',true)))
}
function back(){
 if(view==='photo'){closePanel();return}
 if(view==='controls'){
  if(returnTo==='story')story(current);else if(returnTo==='ride')ride();else if(paused)pause();else closePanel()
 }else if(paused)resume();else if(playing)pause();else home()
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-do]');if(!b)return;
 const a=b.dataset.do;audioFX('tap');b.blur();
 if(a.startsWith('photo'))return showPhoto(+a.slice(5));
 if(a.startsWith('mission'))return story(+a.slice(7));
 if(a.startsWith('suit'))return hangar(+a.slice(4));
 if(a.startsWith('set-')){let k=a.slice(4);save[k]=!save[k];persist();resize();settings();return}
 switch(a){
 case 'wear':save.equipped=photoId+29;persist();closePanel();if(inBay)hangar(save.equipped);toast(names[save.equipped]+' equipped');break;
 case 'story':story(Math.min(7,save.cleared));break;
 case 'ride':ride();break;
 case 'helmet':unmasked=!unmasked;look=0;hangar(selected);break;
 case 'hangar':look=0;hangar(save.equipped);break;
 case 'equip':if(owned(selected)){save.equipped=selected;persist();hangar(selected)}break;
 case 'reward':save.equipped=flight.id+1;persist();b.textContent='Equipped';b.disabled=true;break;
 case 'home':home();break;
 case 'controls':controls();break;
 case 'settings':settings();break;
 case 'log':log();break;
 case 'close':back();break;
 case 'launch':start(current);break;
 case 'pause':pause();break;
 case 'resume':resume();break;
 case 'quit':record();home();break;
 case 'retry':record();paused=false;start(flight.id);break;
 case 'continue':{const i=flight.id+1;home();story(i);break}
 case 'free':home();ride();break;
 case 'audio':save.sound=!save.sound;persist();if(save.sound)audioFX('tap');break;
 case 'full':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Fullscreen is unavailable in this browser.')}break;
 }
});
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'||(e.code==='KeyP'&&(playing||paused))){if(!e.repeat)back();return}
 if(view==='photo'&&['ArrowLeft','ArrowRight'].includes(e.code)){showPhoto((photoId+(e.code==='ArrowLeft'?3:1))%4);return}
 if(inBay&&['ArrowLeft','ArrowRight'].includes(e.code)){hangar(order[(order.indexOf(selected)+(e.code==='ArrowLeft'?32:1))%33]);return}
 if(!playing)return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 keys[e.code]=true
});
window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('blur',()=>{if(playing)pause();clearKeys()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
let dragX=null;
$('world').onpointerdown=e=>{if(playing)keys.Mouse=true;if(inBay&&!unmasked)dragX=e.clientX};
window.addEventListener('pointermove',e=>{if(inBay&&!unmasked&&dragX!==null){look+=(e.clientX-dragX)*.016;dragX=e.clientX}});
window.addEventListener('pointerup',()=>{keys.Mouse=false;dragX=null});
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true};
 b.onlostpointercapture=()=>keys[b.dataset.key]=false
}
const stick=$('stick');
function steer(e){
 let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5,k=Math.max(31,Math.hypot(x,y));
 keys.steer=x/k;keys.power=-y/k;stick.firstChild.style.transform='translate('+x/k*31+'px,'+y/k*31+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)};
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)};
stick.onlostpointercapture=()=>{keys.steer=keys.power=0;stick.firstChild.style.transform=''};
refresh();if(!saved)toast('Progress is temporary in this browser.');
