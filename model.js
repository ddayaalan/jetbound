'use strict';
const T=THREE, vec=(...v)=>new T.Vector3(...v), pi=Math.PI, tau=pi*2, clamp=T.MathUtils.clamp;
const pad=n=>('0'+n).slice(-2);
const names='Kestrel|Mistral|Typhoon|Warden|Sundiver|Hexwing|Tempest|Eclipse|Solstice|Lynx|Afterglow|Frost|Corsair|Comet|Mirage|Obsidian|Valkyrie|Horizon|Blitz|Stratus|Copperhead|Ghost|Wildfire|Argent|Nightfall|Quasar|Drift|Orchid|Thunder|Zenith'.split('|');
const paint='e4e9ee:ff6516 3268a1:60eafa 22acac:dfffff 515967:b6ed56 f8b83d:ff591e b0a1eb:6600ed 377bec:ffdd2e 323046:ef47ff fff4d1:f8c440 608379:e3fc53 ef713e:ffdf98 ccefff:0fa5de 1b4269:ff5959 f15656:ffffff ecafc7:7e53c5 252d3a:5ceddb a38e61:ffffff e8e8eb:245ad5 99bc0b:302c39 93a6cb:fc7830 b96738:65e9e9 b9c1c6:95fff0 912419:ff932f afbdcc:c4a8ff 272649:7f7fff 732a97:ffb254 238090:a8ffc5 df689f:ffedde 354366:fde934 f5f3fa:0af4fd'.split(' ');
const suits=names.map((name,i)=>{
 const [shell,trim]=paint[i].split(':').map(x=>'#'+x);
 const type=i%5;
 return {name,shell,trim,type,speed:[74,93,83,63,87][type]+i%7,hull:[78,61,73,94,68][type]+i%6,power:[76,72,88,82,91][type]+i%9};
});
const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,12,9),can=new T.CylinderGeometry(1,1,1,10),facets=new T.DodecahedronGeometry(1,0), cone=new T.ConeGeometry(1,1,10);
function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function part(p,geo,mat,x,y,z,w,h,d,rz=0,rx=0,ry=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);p.add(m);return m
}
const metal=(color)=>new T.MeshStandardMaterial({color,metalness:.44,roughness:.37,flatShading:true});
const lit=color=>new T.MeshBasicMaterial({color});
const dark=metal(0x182336),rubber=metal(0x0a0f1c),steel=metal(0x62788f),white=lit(0xfff8c6);
function legacyArmor(p){
 const g=group(p),body=group(g),shell=metal(0xffffff),trim=metal(0xff6611),light=lit(0xff8822),glass=metal(0x071328);
 const fins=[],jets=[],arms=[],legs=[],plates=[];
 const cv=document.createElement('canvas');cv.width=cv.height=64;
 const ctx=cv.getContext('2d'),rad=ctx.createRadialGradient(32,32,0,32,32,32);
 rad.addColorStop(0,'white');rad.addColorStop(.27,'rgba(255,255,255,.59)');rad.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=rad;ctx.fillRect(0,0,64,64);
 const aura=new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const box=(...a)=>part(a[0],cube,...a.slice(1)),gem=(...a)=>part(a[0],facets,...a.slice(1));
 gem(body,rubber,0,.22,0,.44,.7,.28);
 gem(body,dark,0,.55,0,.63,.47,.35);
 gem(body,shell,0,.67,-.04,.65,.33,.34);
 for(let i=0;i<3;i++){
  gem(body,i===2?dark:steel,0,.29-i*.15,-.08,.352-i*.02,.156,.254);
  box(body,dark,0,.32-i*.15,.268,.45,.09,.09);
 }
 gem(body,dark,0,-.15,0,.41,.23,.285);
 part(body,can,rubber,0,.95,0,.18,.32,.18);
 const head=group(body,0,1.24,-.055);
 gem(head,shell,0,0,0,.329,.381,.327);
 part(head,sphere,glass,0,-.037,-.083,.313,.29,.32);
 gem(head,dark,0,-.178,-.176,.22,.175,.227);
 part(head,sphere,light,0,.002,-.119,.32,.036,.3);
 box(head,trim,0,.152,.266,.085,.213,.036,0,-.42);
 for(const s of [-1,1]){
  box(head,trim,s*.116,.282,-.055,.052,.09,.34,0,.12);
  gem(head,shell,s*.277,-.006,.04,.083,.178,.158);
  box(head,light,s*.334,0,.066,.023,.056,.09);
  box(head,dark,s*.24,.2,.208,.053,.41,.07,-s*.24,.51);
  box(body,trim,s*.21,.526,-.331,.363,.081,.054,s*.52);
  box(body,light,s*.206,.533,-.364,.147,.024,.01,s*.52);
  box(body,steel,s*.19,.63,.285,.142,.57,.154,s*-.13);
  const a=group(body,.614*s,.709,0);arms.push(a);
  gem(a,dark,0,-.248,0,.185,.4,.194);
  gem(a,shell,s*.047,0,0,.298,.279,.325);
  gem(a,trim,s*.111,.015,0,.105,.274,.318);
  plates.push(box(a,shell,s*.19,.052,.01,.152,.34,.52,s*.3));
  gem(a,rubber,s*.061,-.575,.03,.148,.166,.142);
  const elbow=group(a,s*.071,-.584,.021);elbow.rotation.x=.27;
  gem(elbow,dark,0,-.258,0,.186,.335,.202);
  gem(elbow,shell,s*.055,-.206,.042,.155,.28,.192);
  box(elbow,trim,0,-.405,.002,.274,.057,.3);
  gem(elbow,rubber,0,-.604,-.02,.15,.181,.176);
  for(let i=0;i<3;i++)box(elbow,steel,s*.106,-.576,-.123+.079*i,.082,.084,.052);
  const l=group(body,s*.228,-.192,0);legs.push(l);
  gem(l,rubber,0,-.37,0,.201,.45,.211);
  gem(l,shell,s*.043,-.325,-.04,.204,.359,.21);
  box(l,trim,s*.171,-.288,.073,.068,.33,.139);
  gem(l,steel,0,-.738,0,.148,.16,.166);
  gem(l,dark,0,-.735,-.1,.17,.2,.151);
  const shin=group(l,0,-.775,.017);shin.rotation.x=-.13;
  gem(shin,dark,0,-.364,0,.18,.445,.204);
  gem(shin,shell,0,-.342,-.055,.179,.418,.213);
  box(shin,trim,0,-.388,.142,.085,.39,.063);
  gem(shin,rubber,0,-.814,-.088,.164,.15,.275);
  box(shin,shell,0,-.797,-.245,.259,.125,.243);
  box(shin,light,0,-.935,-.055,.153,.025,.235);
  const pack=group(body,s*.397,.619,.355);pack.rotation.z=-s*.19;
  part(pack,can,dark,0,0,0,.18,.98,.18);
  part(pack,can,shell,0,.077,0,.197,.59,.197);
  part(pack,can,trim,0,.19,0,.207,.103,.207);
  part(pack,can,steel,0,.433,0,.156,.11,.156);
  box(pack,dark,0,.007,.181,.158,.4,.056);
  for(let i=0;i<3;i++)box(pack,light,0,.061-i*.066,.212,.102,.025,.01);
  const fin=group(pack,s*.116,.122,0);fins.push(fin);
  box(fin,shell,s*.209,.303,.05,.18,.925,.235,-s*.52,.19);
  box(fin,trim,s*.268,.41,.046,.194,.18,.25,-s*.52,.19);
  box(fin,dark,s*.39,.685,.135,.068,.42,.111,-s*.52,.19);
  for(const [par,y,r] of [[pack,-.49,.147],[shin,-.93,.092]]){
   part(par,can,light,0,y,0,r,.08,r);
   const jet=group(par,0,y,0);jets.push(jet);
   const flame=part(jet,cone,light,0,-.65,0,r,1.3,r,pi);flame.material=light;
   const halo=new T.Sprite(aura);halo.scale.set(r*7,r*9,1);halo.position.y=-.18;jet.add(halo);
   part(jet,cone,white,0,-.332,0,r*1.04,.79,r*1.04,pi);
  }
 }
 function set(i){
  let m=suits[i];shell.color.set(m.shell);trim.color.set(m.trim);light.color.set(m.trim);aura.color.set(m.trim);
  fins.forEach((f,j)=>{f.scale.y=[.78,1.4,1,.52,1.52][m.type];f.rotation.z=(j?1:-1)*[0,-.17,-.77,-.41,-.56][m.type]});
  plates.forEach(f=>f.visible=m.type===3||m.type===2);body.scale.x=m.type===3?1.24:1;
 }
 function pose(t,f,v,bank=0){
  body.rotation.x=f?-1.01-v*.35:0;body.rotation.z=f?bank:0;
  head.rotation.x=f?.76:0;
  arms.forEach((a,i)=>{let s=i?1:-1;a.rotation.z=s*(f?.42-v*.28:.14);a.rotation.x=f?-.48:.04;
   legs[i].rotation.x=f?-.22+s*.12:-.04;legs[i].rotation.z=s*(f?.11:.145)});
  jets.forEach((j,i)=>{j.visible=f;j.scale.y=(.42+v*1.38)*(1+.13*Math.sin(t*40+i))});
 }
 return {g,set,pose}
}
