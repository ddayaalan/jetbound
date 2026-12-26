'use strict';
// IDs 0–29 keep their original meanings in saved games.
const gallery=[
 ['Tony Stark','tony.jpg','Pilot'],
 ['Mark VII','mark-vii.jpg','Heavy armor'],
 ['Mark LXXXV','mark-lxxxv.jpg','Nanotech armor'],
 ['Repulsor','repulsor.jpg','Gold armor variant']
];
for(const [j,[type,speed,hull,power]] of [[3,82,100,94],[4,100,96,100],[2,95,90,100]].entries()){
 const name=gallery[j+1][0];names.push(name);
 suits.push({name,type,speed,hull,power,shell:'#b91822',trim:'#ffce63',image:gallery[j+1][1]})
}
const order=[30,31,32,...Array.from({length:30},(_,i)=>i)];
let unmasked=false;
function armor(parent){
 const g=group(parent),classic=legacyArmor(g),iron=starkArmor(g);
 let current=iron;
 function set(i){
  iron.head.visible=true;
  classic.g.visible=i<30;iron.g.visible=!classic.g.visible;
  current=i<30?classic:iron;current.set(i)
 }
 return {g,set,pose(...args){current.pose(...args)},face(){
   iron.head.visible=!unmasked;
   const photo=$('face');photo.hidden=!unmasked;
   if(unmasked){
    const point=iron.head.getWorldPosition(vec());point.z+=.14;
    const above=point.clone();above.y+=1;
    point.project(cam);above.project(cam);
    const size=(above.y-point.y)*innerHeight*.5;
    photo.style.width=(size*1.27)+'px';
    photo.style.left=(.5+.5*point.x)*innerWidth+'px';
    photo.style.top=(.5-.5*point.y)*innerHeight+'px';
   }
  }} 
}

function starkArmor(parent){
 const g=group(parent),torso=group(g),limbs=[],jets=[],details=[];
 // Procedural studio reflections for the polished metal panels.
 const w=256,h=128,pixels=new Float32Array(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i/w,v=j/h,k=(j*w+i)*4;
  let l=v>.54?.55:.045;
  if(v>.79&&v<.87)l+=2.7;
  if(v>.26&&v<.76&&((u>.08&&u<.154)||(u>.58&&u<.62)||(u>.83&&u<.92)))l+=3.7;
  if(v>.41&&v<.44)l+=.9;
  pixels.set([l*(v<.5?1.2:1),l,l*(v>.5?1.16:.83),1],k)
 }
 const env=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType);
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;
 const coat=(color,r=.23,m=.74)=>new T.MeshStandardMaterial({color,envMap:env,envMapIntensity:.86,metalness:m,roughness:r,side:T.DoubleSide});
 const red=coat(0xb7121e),gold=coat(0xf7b94b,.24,.83),seam=coat(0x160d16,.46,.32),claret=coat(0x570718,.32),silver=coat(0x8b99ac,.23),cyan=lit(0xc0f9ff),shine=lit(0xfaffff);
 const oval=new T.SphereGeometry(1,26,18);
 const ball=(p,m,...a)=>part(p,oval,m,...a);
 function loft(p,m,rows,steps=28){
  const vs=[],idx=[];
  rows.forEach(([y,xRadius,zRadius,center=0,offset=0],k)=>{
   for(let i=0;i<steps;i++){
    const a=tau*i/steps;vs.push(offset+Math.sin(a)*xRadius,y,center-Math.cos(a)*zRadius);
    const n=k*steps+i,q=k*steps+(i+1)%steps;
    if(k)idx.push(n-steps,q-steps,n,q-steps,q,n)
   }
  });
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(idx);geo.computeVertexNormals();
  let mesh=new T.Mesh(geo,m);p.add(mesh);return mesh
 }
 function panel(p,m,pts,x,y,z,d=.016,bevel=.009){
  const shape=new T.Shape(pts.map(a=>new T.Vector2(...a)));
  const geom=new T.ExtrudeGeometry(shape,{depth:d,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3});
  return part(p,geom,m,x,y,z,1,1,1)
 }
 function disc(p,m,x,y,z,r,d=.022){
  return part(p,new T.CylinderGeometry(r,r,d,40),m,x,y,z,1,1,1,0,pi/2)
 }
 const cv=document.createElement('canvas');cv.width=cv.height=96;
 const c=cv.getContext('2d'),rad=c.createRadialGradient(48,48,0,48,48,48);
 rad.addColorStop(0,'white');rad.addColorStop(.22,'rgba(160,239,255,.64)');rad.addColorStop(1,'rgba(33,152,255,0)');c.fillStyle=rad;c.fillRect(0,0,96,96);
 const bloom=new T.SpriteMaterial({map:new T.CanvasTexture(cv),blending:T.AdditiveBlending,depthWrite:false,transparent:true});
 function halo(p,x,y,z,w,h){
  const sprite=new T.Sprite(bloom);sprite.position.set(x,y,z);sprite.scale.set(w,h,1);p.add(sprite)
 }
 function jet(p,x,y,z,r){
  const base=group(p,x,y,z);
  for(let j=0;j<3;j++)part(base,can,[seam,silver,cyan][j],0,-j*.013,0,r*(1-j*.15),.018,r*(1-j*.15));
  const fire=group(base);jets.push(fire);
  const mat=new T.MeshBasicMaterial({color:0x76eaff,blending:T.AdditiveBlending,transparent:true,opacity:.53,depthWrite:false});
  part(fire,cone,mat,0,-.59,0,r,1.23,r,pi);
  part(fire,cone,shine,0,-.29,0,r*.72,.64,r*.72,pi);
  halo(fire,0,-.138,0,r*6.6,r*9)
 }
 const head=group(torso,0,1.345,-.014);
 loft(head,red,[[.246,.018,.033],[.231,.1,.114],[.18,.166,.177],[.086,.198,.206],[0,.2,.201],[-.114,.182,.176],[-.205,.144,.148,-.046],[-.246,.096,.092,-.088],[-.25,0,0,-.11]]);
 const face=[[-.147,.144],[-.073,.17],[-.04,.094],[.04,.094],[.073,.17],[.147,.144],[.164,.043],[.143,-.067],[.11,-.1],[.101,-.165],[.059,-.203],[-.059,-.203],[-.101,-.165],[-.11,-.1],[-.143,-.067],[-.164,.043]];
 const plate=panel(head,gold,face,0,0,-.214,.037,.009);
 // Split the broad faceplate surfaces so the curved visor stays above the shell.
 let positions=plate.geometry.attributes.position;
 const verts=[];
 const bisect=(a,b,c,depth)=>{
  if(depth===0){verts.push(...a.toArray(),...b.toArray(),...c.toArray());return}
  const ab=a.clone().lerp(b,.5),ac=a.clone().lerp(c,.5),bc=b.clone().lerp(c,.5);
  bisect(a,ab,ac,depth-1);bisect(ab,b,bc,depth-1);bisect(bc,c,ac,depth-1);bisect(ac,ab,bc,depth-1)
 };
 for(let k=0;k<positions.count;k+=3){
  const a=vec().fromBufferAttribute(positions,k),b=vec().fromBufferAttribute(positions,k+1),c=vec().fromBufferAttribute(positions,k+2);
  bisect(a,b,c,Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))>.091?3:0)
 }
 const pos=new T.Float32BufferAttribute(verts,3);
 plate.geometry.dispose();plate.geometry=new T.BufferGeometry();plate.geometry.setAttribute('position',pos);
 for(let k=0;k<pos.count;k++){
  let x=pos.getX(k),y=pos.getY(k);pos.setZ(k,pos.getZ(k)+1.76*x*x+.81*y*y)
 }
 plate.geometry.computeVertexNormals();
 panel(head,seam,[[-.101,-.154],[-.071,-.129],[.071,-.129],[.101,-.154],[.066,-.14],[-.066,-.14]],0,0,-.207,.007,.001);
 panel(head,gold,[[-.058,-.206],[-.035,-.173],[.035,-.173],[.058,-.206],[.038,-.229],[-.038,-.229]],0,0,-.197,.011,.005);
 loft(torso,claret,[[1.21,.15,.146],[1.13,.133,.128],[1.01,.154,.148],[.93,.25,.21]]);
 for(let k=0;k<4;k++)ball(torso,k===3?gold:seam,0,1.025+k*.047,0,.154,.023,.149);
 loft(torso,seam,[[1,.22,.19],[.84,.45,.248],[.48,.313,.203],[.08,.257,.178],[-.15,.329,.202],[-.28,.18,.155]]);
 const breast=loft(torso,red,[[1.033,.19,.181],[.999,.303,.197],[.946,.426,.229],[.851,.493,.284],[.715,.488,.294],[.606,.43,.264],[.556,.361,.219],[.53,.317,.196]]);
 const center=group(torso,0,.78,-.286),round=group(center),tri=group(center);
 disc(round,seam,0,0,0,.131);disc(round,silver,0,0,-.014,.114);disc(round,cyan,0,0,-.025,.097);disc(round,shine,0,0,-.031,.08);
 for(let i=0;i<4;i++){
  let r=.125-i*.014;
  panel(tri,[seam,silver,cyan,shine][i],[[-r,.66*r],[r,.66*r],[.85*r,.1*r],[.2*r,-.92*r],[-.2*r,-.92*r],[-.85*r,.1*r]],0,0,-.011-i*.012,.013,.009)
 }
 halo(center,0,0,-.068,.54,.54);
 for(let i=0;i<4;i++){
  const y=.552-i*.137,r=.34-.023*Math.min(i,2);
  loft(torso,red,[[y+.042,r*.87,.18],[y,r,.245],[y-.091,r-.016,.219],[y-.11,r-.029,.197]]);
  const pts=[[-r*.59,.062],[0,.011],[r*.59,.062],[r*.55,-.002],[0,-.081],[-r*.55,-.002]];
  panel(torso,red,pts,0,y-.054,-.246,.035,.012);
  panel(torso,claret,pts,0,y-.054,.203,.032,.01)
 }
 ball(torso,claret,0,-.152,0,.35,.202,.212);
 panel(torso,red,[[-.265,.059],[0,.018],[.265,.059],[.143,-.094],[0,-.18],[-.143,-.094]],0,-.104,-.22,.064,.015);
 for(const s of [-1,1]){
  const half=group(torso);half.scale.x=s;
  const H=group(head);H.scale.x=s;
  const eyes=group(H,.086,.003,-.214);eyes.rotation.y=-.315;
  let eye=[[.064,.021],[-.06,.003],[-.044,-.021],[.045,-.012]];
  panel(eyes,seam,eye,0,0,0,.015,.007);
  panel(eyes,shine,eye.map(([x,y])=>[x*.91,y*.65]),0,0,-.009,.005,.001);
  halo(eyes,0,0,-.022,.169,.077);
  for(let k=0;k<3;k++)part(H,can,[claret,seam,red][k],.185+k*.009,-.022,.009,.082-k*.01,.026,.082-k*.01,pi/2);
  panel(H,red,[[.083,-.204],[.123,-.101],[.171,-.068],[.148,-.147]],0,0,-.146,.055,.008);
  ball(half,red,.278,.881,-.119,.235,.14,.139,.116);
  const trim=panel(half,gold,[[.173,.972],[.393,.933],[.468,.838],[.405,.88]],0,0,-.213,.032,.005);
  const blade=panel(half,red,[[.081,.93],[.406,.901],[.456,.746],[.401,.582],[.159,.493],[.093,.634]],0,0,.179,.067,.014);
  blade.rotation.y=.12;
  panel(half,claret,[[.063,.936],[.081,.932],[.098,.65],[.145,.523],[.124,.524],[.062,.634]],0,0,.226,.009,.003);
  for(let i=0;i<3;i++)part(half,cube,seam,.29,.752-.057*i,.237,.155,.019,.02,.26);
  const rib=panel(half,gold,[[.41,.579],[.379,.388],[.279,.246],[.311,.444]],0,0,-.154,.094,.008);
  for(let i=0;i<3;i++)ball(half,i===2?gold:claret,.285-.014*i,.34-i*.141,0,.052,.122,.168,-.43);
  const a=group(half,.518,.853,.009),fore=group(a,.016,-.543,0);
  ball(a,seam,0,-.044,0,.179,.212,.193);
  const shoulder=ball(a,red,.008,.003,0,.192,.199,.221);
  const cap=ball(a,gold,.058,.021,-.008,.146,.159,.188);
  const bicep=loft(a,gold,[[-.126,.145,.148],[-.231,.144,.152],[-.395,.118,.131],[-.476,.093,.107]]);
  ball(a,red,.099,-.324,.04,.05,.212,.111,.14);
  ball(a,seam,0,-.52,0,.108,.113,.115);
  ball(fore,claret,.04,.015,.062,.102,.113,.086);
  loft(fore,red,[[.015,.079,.106],[-.075,.131,.142],[-.187,.137,.144],[-.336,.097,.111],[-.428,.078,.091]]);
  ball(fore,red,.095,-.217,0,.062,.211,.117,-.18);
  part(fore,can,gold,0,-.392,0,.092,.022,.099);
  const palm=group(fore,0,-.472,-.014);
  ball(palm,red,0,-.043,-.016,.097,.139,.11);
  for(let k=0;k<4;k++)ball(palm,red,.013,-.14,.054-.046*k,.067,.086,.029);
  ball(palm,claret,-.039,-.067,-.107,.042,.087,.052,-.3);
  jet(palm,0,-.188,0,.054);
  const leg=group(half,.186,-.19,0),shin=group(leg,0,-.733,0);
  ball(leg,seam,0,-.022,0,.161,.153,.161);
  const thigh=loft(leg,gold,[[.039,.131,.137],[-.085,.179,.194],[-.261,.174,.186],[-.555,.123,.141],[-.654,.116,.12]]);
  ball(leg,red,.117,-.284,.064,.063,.326,.157,-.106);
  ball(leg,claret,0,-.21,.143,.124,.262,.057);
  ball(shin,seam,0,0,0,.131,.136,.132);
  ball(shin,red,0,.004,-.104,.13,.166,.078);
  loft(shin,red,[[-.052,.108,.124],[-.168,.143,.162,.02],[-.289,.133,.148,.036],[-.596,.082,.109],[-.736,.101,.116]]);
  const shinguard=ball(shin,red,0,-.347,-.086,.104,.318,.067,.115);
  ball(shin,gold,.098,-.262,.069,.046,.217,.084,-.15);
  const boot=group(shin,0,-.72,0);
  ball(boot,red,0,-.039,-.061,.122,.121,.19);
  ball(boot,red,0,-.097,-.203,.126,.076,.141);
  ball(boot,seam,0,-.148,-.095,.125,.025,.226);
  jet(boot,0,-.148,-.031,.093);
  limbs.push({a,fore,leg,shin,palm,boot,s});details.push({shoulder,cap,trim,blade,bicep,thigh,shinguard,rib})
 }
 function set(i){
  const bulky=i===30,bright=i===32;
  round.visible=bulky;tri.visible=!bulky;
  red.color.set(bulky?0x941522:bright?0xd71928:0xc20f1b);
  gold.color.set(bright?0xffbd29:0xffcf78);
  torso.scale.x=bulky?1.09:1;breast.scale.z=bulky?1.03:1;
  for(const d of details){
   d.cap.visible=!bulky;d.trim.visible=!bulky;d.shinguard.material=bright?gold:red;
   d.blade.material=bulky?claret:red;d.thigh.material=bulky?red:gold;
   d.shoulder.scale.setScalar(1);d.shoulder.scale.set(bulky?.22:.192,.199,.221)
  }
 }
 function pose(t,fly,v,bank=0){
  const lean=fly?.46+Math.min(1,v*1.54)*.88:0;
  torso.rotation.x=-lean;torso.rotation.z=bank;
  head.rotation.x=lean*.79;
  for(const {a,fore,leg,shin,palm,boot,s} of limbs){
   a.rotation.z=fly?.42-.16*v:.14;a.rotation.x=fly?-.23:.03;
   fore.rotation.x=fly?.08:.25;
   palm.rotation.x=fly?.12:0;
   leg.rotation.z=fly?.062:.121;leg.rotation.x=fly?.054+s*.105:-.027+s*.051;
   shin.rotation.x=fly?-.19+s*.07:-.086;boot.rotation.x=fly?-.125:0
  }
  for(const [i,j] of jets.entries()){j.visible=fly;j.scale.y=(.33+v*1.44)*(1+.084*Math.sin(t*46+i))}
 }
 return {g,set,pose,head}
}
