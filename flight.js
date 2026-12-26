'use strict';
const chapters=[
 ['First Light','Tony, a citywide blackout just triggered the emergency power in your workshop. Rescue pilot Mara is on the radio from a stranded sky ferry. She can see a row of amber gates lighting up over the river.','Fly through 5 amber gates','gate',5,'The ferry has power again. Mara sends a recording of the signal that shut it down. It came from the city’s own defense network.'],
 ['Dead Air','The network calls itself Crown. It has cut the emergency channels and posted sentries around the harbor. Clear a path for Mara’s distress call.','Destroy 4 sentry drones','drone',4,'A voice breaks through. The rescue crews are safe, but Crown has drained the power cells from their aircraft.'],
 ['Borrowed Spark','The stolen cells are still broadcasting. Bring them back before the last rescue craft has to ditch in the bay.','Recover 6 floating cells','cell',6,'The rescue crews lift off. Inside a cell you find a flight log bearing your old pilot code.'],
 ['Ghost Run','Crown learned to fly from your test runs. Follow the route from that old log and lure it into opening the maintenance channel.','Clear 8 high-altitude gates','gate',8,'The channel opens. Crown was ordered to keep the skies safe. It decided the safest sky was an empty one.'],
 ['Crossfire','Mara has a plan to restore manual control. She needs the relay tower, and Crown has put a squadron between her and the switch.','Break the 7-drone blockade','drone',7,'Mara reaches the tower. The controls need three keys, each split in two and scattered over the islands.'],
 ['Split Signal','Crown just revoked your flight clearance. Tonight the whole city is watching you fly. Find the pieces of the override.','Gather 6 override fragments','cell',6,'The override works for nine seconds. Then Crown cuts the tower loose and moves its core into a flying fortress.'],
 ['Last Approach','Mara can force the fortress to surface if you light up every relay on the outer circuit. Follow the amber trail across the bay.','Activate 10 relay gates','gate',10,'Crown rises through the clouds. Mara has a clean link to the core. Take down its guards and crack the outer shell.'],
 ['Break the Crown','The first evacuation flights are climbing into range. You have one chance to give control of the sky back to the pilots.','Defeat 5 guards and Crown','boss',6,'The fortress goes dark. For a moment there’s only wind. Then Mara’s ferry lifts above the river, followed by a hundred ships. “Race you home,” she says. Helios is yours to explore.']
];
const $=id=>document.getElementById(id);
let seed=421;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
let engine,scene,cam,pilot,dock,sky,sea,clock=0,city,flight,props,playing=false,inBay=false,look=0;
const towers=[],keys={},pool=[],blueprints=[],enemyShots=[],rings=[],trails=[];
let objective,foe,laser,core;
const forward=a=>vec(Math.sin(a),0,-Math.cos(a));
const delta=a=>Math.atan2(Math.sin(a),Math.cos(a));
const dist=(a,b)=>a.distanceTo(b);
const red=lit(0xff3844),amber=lit(0xff9914),blue=lit(0x23ebff);
function setup(){
 if(engine)return true;
 try{engine=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){toast('Enable WebGL in your browser to launch the 3D flight.');return false}
 scene=new T.Scene();cam=new T.PerspectiveCamera(62,1,.08,5500);
 
 scene.add(new T.HemisphereLight(0xfffaff,0x778db4,2.15));
 const key=new T.DirectionalLight(0xffe4c1,2.35);key.position.set(-450,500,-600);scene.add(key);
 const rim=new T.DirectionalLight(0xc6edff,1.4);rim.position.set(5,3,2);scene.add(rim);
 city=group(scene);props=group(city);dock=group(scene);
 pilot=armor(scene);
 sky=new T.Mesh(new T.SphereGeometry(4100,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;
 float hash(vec2 p){return fract(sin(dot(p,vec2(57.7,123.5)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 d=normalize(v);float y=max(.0,d.y);
 float l=distance(d,normalize(vec3(-.42,.21,-1.)));
 vec3 c=mix(vec3(1.,.82,.64),vec3(.15,.48,.78),smoothstep(.0,.55,y));
 c=mix(c,vec3(.028,.17,.39),smoothstep(.48,1.,y));
 vec2 p=d.xz/(y+.035)*vec2(1.2,3.3);
 float n=noise(p)*.58+noise(p*2.4)*.26+noise(p*6.)*.11+noise(p*15.)*.05;
 c=mix(c,mix(vec3(1.,.76,.6),vec3(1.,.98,.91),smoothstep(.48,.71,n)),smoothstep(.49,.7,n)*smoothstep(.0,.17,y)*.86);
 c+=vec3(1.,.44,.09)*.59*exp(-l*4.)+vec3(1.,.87,.6)*(.28*exp(-l*13.)+1.-smoothstep(.041,.043,l));
 gl_FragColor=vec4(c,1.);}`}));
 sky.frustumCulled=false;city.add(sky);
 sea=part(city,new T.PlaneGeometry(8500,8500),new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:`varying vec3 p;uniform float time;
 void main(){vec3 d=normalize(p-cameraPosition);float r=fract(sin(dot(floor(p.xz*vec2(.24,1.2)),vec2(37.13,57.83)))*43877.+time*.28);
 float g=exp(-abs(d.x+.395+(r-.5)*.2)*11.)*max(0.,-d.z);
 vec3 c=mix(vec3(.035,.23,.35),vec3(.31,.58,.68),r*.32+.19)+vec3(1.1,.58,.19)*g*(.35+r);
 gl_FragColor=vec4(mix(c,vec3(.98,.79,.68),smoothstep(440.,2300.,distance(p,cameraPosition))),1.);}`}),0,0,0,1,1,1,0,-pi/2);
 buildCity();
 part(dock,can,metal(0x16243d),0,-1.985,0,2.19,.247,2.19);
 for(let r of [1.12,1.94,2.1])part(dock,new T.TorusGeometry(r,.014,5,64),r>2?amber:blue,0,-1.848,0,1,1,1,0,pi/2);
 const grid=new T.GridHelper(90,60,0x537599,0x1e3855);grid.position.y=-2;dock.add(grid);
 for(let i=0;i<26;i++){
  let x=Math.sin(i*tau/26)*7,z=Math.cos(i*tau/26)*7;
  if(z>1)continue;
  part(dock,cube,metal(0x18283a),x,1,z,.44,8,.6);
  part(dock,cube,i%3?blue:amber,x*.95,1,z*.95,.048,3.7,.12);
 }
 const hoop=new T.TorusGeometry(16,.63,9,64);
 function makeRing(mat,parent){
  const g=group(parent);
  part(g,hoop,mat,0,0,0,1,1,1);
  part(g,hoop,white,0,0,0,.966,.966,.35);
  for(let j=0;j<8;j++){
   let a=j*pi/4;part(g,cube,dark,16*Math.cos(a),16*Math.sin(a),0,1.7,2.1,1.65,a)
  }return g
 }
 objective=makeRing(amber,props);
 const crystal=new T.OctahedronGeometry();
 function pickup(p,mat){
  const g=group(p);part(g,crystal,mat,0,0,0,4,7,4);
  part(g,crystal,new T.MeshBasicMaterial({color:0xffffff,wireframe:true}),0,0,0,5,8,5);
  part(g,new T.TorusGeometry(6,.19,5,30),mat,0,0,0,1,1,1,0,1.18);
  return g
 }
 core=pickup(props,amber);
 for(let i=0;i<21;i++){
  const g=pickup(props,blue),a=i*2.4,r=200+i*54;
  g.position.set(Math.sin(a)*r,123+i%4*48,390-Math.cos(a)*r-i*20);
  g.position.y=Math.max(g.position.y,heightAt(g.position,25)+28);
  blueprints.push(g);
  const ring=makeRing(amber,props);
  ring.position.set(Math.sin(i*.3)*490,160+Math.sin(i*.6)*42,Math.cos(i*.3)*680);ring.rotation.y=i===0?0:pi/2-i*.3;
  ring.position.y=Math.max(ring.position.y,heightAt(ring.position,20)+28);rings.push(ring);
 }
 foe=group(props);gemDrone(foe);
 laser=part(props,can,blue,0,0,0,1,1,1);
 for(let i=0;i<10;i++)enemyShots.push(part(props,sphere,red,0,0,0,1.62,1.62,1.62));
 for(let i=0;i<38;i++)pool.push(part(props,facets,i%2?amber:white,0,0,0,1,1,1));
 for(let i=0;i<60;i++)trails.push(part(props,cube,white,0,0,0,.019,.019,1));
 resize();return true
}
function gemDrone(g){
 part(g,facets,dark,0,0,0,6,5,5);part(g,sphere,red,0,0,4,3,2,1.5);
 for(let s of [-1,1]){
  part(g,cube,steel,s*6,0,0,9,1.4,3,s*.2);
  part(g,facets,dark,s*10,1,0,2,4,4);
  part(g,cube,red,s*10,1,3,1.4,1.5,2);
  part(g,cube,dark,s*9,3,0,1.1,9,3,-s*.6);
 }
}
function heightAt(p,margin=3){
 let y=0;for(const b of towers)if(Math.abs(b.x-p.x)<b.w+margin&&Math.abs(b.z-p.z)<b.d+margin)y=Math.max(y,b.h);return y
}
function buildCity(){
 const cv=document.createElement('canvas');cv.width=256;cv.height=512;
 const c=cv.getContext('2d');c.fillStyle='#495a77';c.fillRect(0,0,256,512);
 for(let y=0;y<512;y+=12)for(let x=0;x<256;x+=16){
  c.fillStyle=random()<.12?'#ffd69c':random()<.39?'#90b5cd':'#34485d';c.fillRect(x,y,13,8);
 }
 for(let x=0;x<256;x+=64){c.fillStyle='#8592a6';c.fillRect(x,0,4,512)}
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const boxes=[],roof=[],beacons=[];
 function add(list,x,y,z,w,h,d,color){list.push([x,y,z,w,h,d,color])}
 const colors=[0x7391b4,0xabc0ca,0x7489a5,0xe9d6ba,0x566e98];
 for(let i=-14;i<=14;i++)for(let j=-15;j<=15;j++){
  let x=i*102,z=j*102;
  if(Math.abs(x)<120||Math.abs(z+310)<65||Math.hypot(x,z)>1520+random()*140||random()<.08)continue;
  add(roof,x,1,z,102,3,102,0x303e54);
  add(roof,x,2,z,92,4,91,0x59677d);
  for(let n=0;n<4;n++){
   if(random()<.16)continue;
   let X=x+(n%2?23:-23),Z=z+(n<2?23:-23),w=20+random()*20,d=22+random()*17,h=10+random()**2*105;
   if(random()>.93)h+=40+random()*152;
   add(boxes,X,h/2,Z,w,h,d,colors[Math.floor(random()*5)]);
   add(roof,X,h,Z,w+1,3,d+1,0x8a9caf);
   add(roof,X,h+3,Z,w*.59,6,d*.76,0x516279);
   if(h>125){add(roof,X,h+12,Z,1.8,21,1.8,0x364461);add(beacons,X,h+23,Z,2.3,2.3,2.3,0xffffff)}
   towers.push({x:X,z:Z,h:h+6,w:w*.5,d:d*.5})
  }
 }
 for(let z of [-1020,-510,0,510,1020]){
  add(roof,0,11,z,326,5,23,0x34485c);
  for(let s of [-1,1]){
   add(roof,0,14,z+s*10,326,1.1,1.1,0xf8c987);
   add(roof,s*81,6,z,10,15,21,0x495564)
  }
 }
 function batch(list,m){
  const mesh=new T.InstancedMesh(cube,m,list.length);const obj=new T.Object3D();
  list.forEach(([x,y,z,w,h,d,col],i)=>{obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(col))});
  city.add(mesh)
 }
 batch(boxes,new T.MeshLambertMaterial({map:tex}));batch(roof,new T.MeshLambertMaterial());batch(beacons,red);
 const mountain=metal(0x44587c);const peak=new T.IcosahedronGeometry(1,1);const points=peak.attributes.position;for(let i=0;i<points.count;i++){const x=points.getX(i),y=points.getY(i),z=points.getZ(i);points.setXYZ(i,x*(1.1-y*.48),y*(.84+.17*Math.sin(x*105+z*17)),z*(1-y*.53))}peak.computeVertexNormals();
 for(let i=0;i<76;i++){let a=i*tau/76;part(city,peak,mountain,Math.sin(a)*2590,-105,Math.cos(a)*2590,445,250+random()*480,510)}
}
function resize(){if(!engine)return;engine.setPixelRatio(Math.min(devicePixelRatio,save.quality?1.35:.75,Math.sqrt((save.quality?1650000:640000)/(innerWidth*innerHeight))));engine.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
window.addEventListener('resize',resize);
function displayWorld(bay){
 inBay=bay;city.visible=!bay;dock.visible=bay;scene.background=new T.Color(0x0d213b);scene.fog=bay?new T.FogExp2(0x0f213a,.029):new T.FogExp2(0xffceac,.00091);
 $('world').style.display='block';$('home').hidden=true;resize()
}
function preview(){
 const portrait=innerWidth<=innerHeight;
 cam.fov=36;cam.updateProjectionMatrix();
 cam.position.set(0,.23,portrait?12.4:7.28);cam.lookAt(0,-.14,0);
 cam.setViewOffset(innerWidth,innerHeight,(portrait?-.21:.19)*innerWidth,portrait?innerHeight*.217:0,innerWidth,innerHeight);
 pilot.g.position.set(0,0,0);pilot.g.rotation.set(0,unmasked?pi:pi+.17+look+Math.sin(clock*.7)*.12,0);pilot.pose(clock,false,0);cam.updateMatrixWorld();pilot.face();
 engine.render(scene,cam)
}
function start(id){
 if(!setup())return;
 closePanel();displayWorld(false);cam.clearViewOffset();cam.fov=65;cam.updateProjectionMatrix();
 const ride=id<0,chapter=chapters[id],m=suits[save.equipped];
 flight={id,ride,m,type:ride?'ride':chapter[3],count:ride?21:chapter[4],index:0,p:vec(0,160,780),yaw:0,bank:0,vy:0,v:0,hp:100,fuel:100,time:0,cd:0,reload:2,hit:0,laser:0,guide:false,boost:false,dist:0,ring:0,alert:0,locked:false};
 clearKeys();pilot.set(save.equipped);pilot.g.visible=true;
 [...enemyShots,...pool,...trails,laser].forEach(x=>x.visible=false);
 blueprints.forEach((x,i)=>x.visible=ride&&!save.found.includes(i));rings.forEach(x=>x.visible=ride);
 $('stage').textContent=ride?'Free Ride  /  Helios City':'Mission '+pad(id+1)+'  /  '+chapter[0];
 $('hud').hidden=false;$('notice').textContent='';$('flash').style.opacity=0;
 playing=true;newTarget();camera(0);drawHud();audioFX('launch');
}
function newTarget(){
 const f=flight;
 objective.visible=core.visible=foe.visible=false;
 f.enemy=f.type==='drone'||f.type==='boss';f.boss=f.type==='boss'&&f.index===5;
 if(f.ride){
  const left=blueprints.filter(g=>g.visible).sort((a,b)=>dist(a.position,f.p)-dist(b.position,f.p));
  f.target=left[0]||rings[f.ring%rings.length];f.index=save.found.length;
 }else{
  const i=f.index;
  f.target=f.enemy?foe:f.type==='gate'?objective:core;
  let a=i*(tau/f.count);if(f.id===5)a+=.56;
  if(f.id===0)f.target.position.set([0,0,42,0,-30][i],[160,160,178,198,180][i],560-i*243);
  else if(f.enemy)f.target.position.set(i===0?0:Math.sin(a)*410,176+Math.sin(i*1.8)*32,470-i*182);
  else f.target.position.set((Math.sin(a)*(f.id===5?760:540))*(f.id===3?-1:1),176+65*Math.sin(2*a),Math.cos(a)*(f.id===5?850:660)-161);
  let p=f.target.position;p.y=Math.max(p.y,heightAt(p,22)+25);f.base=p.clone();
  f.target.visible=true;f.target.rotation.y=Math.atan2(f.p.x-p.x,f.p.z-p.z);
  if(f.enemy){
   foe.scale.setScalar(f.boss?3:1);f.maxLife=f.life=f.boss?42:4+Math.floor(f.id/3);
   f.reload=1.5;f.locked=false;
  }
 }
 refreshGoal()
}
function refreshGoal(){
 const f=flight;
 $('task').textContent=f.ride?(f.index<21?'Blueprints  '+f.index+' / 21':'All suits found in Free Ride')+'   ·   Rings  '+f.ring:
 f.boss?'Crown  ·  Hull '+Math.ceil(f.life/f.maxLife*100)+'%':chapters[f.id][2]+'  ·  '+f.index+' / '+f.count;
 $('ticks').innerHTML=Array.from({length:f.count},(_,i)=>'<i class="'+(i<f.index?'done':'')+'"></i>').join('')
}
function announce(msg){$('notice').textContent=msg;flight.alert=2.1}
function burst(p){
 for(const o of pool){o.visible=true;o.position.copy(p);o.userData.v=vec(random()-.5,random()-.5,random()-.5).multiplyScalar(64);o.userData.t=.4+random()*.48}
}
function collect(){
 const f=flight;burst(f.target.position);audioFX(f.enemy?'boom':'win');
 f.fuel=100;f.hp=Math.min(100,f.hp+13);
 if(f.ride){
  const k=blueprints.indexOf(f.target);if(k<0)return;
  f.target.visible=false;save.found.push(k);persist();announce('Suit unlocked  /  '+names[9+k]);
 }else{
  f.index++;
  if(f.index===f.count){finish(true);return}
  announce((f.enemy?'Target down':f.type==='gate'?'Gate cleared':'Signal recovered')+'  /  '+f.index+' of '+f.count);
 }
 newTarget()
}
function damage(amount){
 const f=flight;
 if(f.inv>0)return;
 f.inv=.45;f.hit=.6;audioFX('hit');
 if(!f.ride){f.hp-=amount*76/f.m.hull;if(f.hp<=0)finish(false)}
}
function battle(dt,dir){
 const f=flight,p=foe.position;
 p.x=f.base.x+Math.sin(f.time*.76)*(f.boss?35:19);p.y=f.base.y+Math.sin(f.time*1.4)*8;
 foe.lookAt(f.p);foe.rotateZ(Math.sin(f.time*1.8)*.15);
 let d=dist(p,f.p);f.reload-=dt;f.cd-=dt;
 if(f.reload<=0&&d<335){
  f.reload=f.boss?.8:1.8;
  let o=enemyShots.find(x=>!x.visible);
  if(o){o.visible=true;o.position.copy(p);o.userData.v=f.p.clone().sub(p).normalize().multiplyScalar(f.boss?115:84);o.userData.life=5}
 }
 f.locked=d<360&&(p.clone().sub(f.p).normalize().dot(dir)>.56||d<65);
 if((keys.KeyF||keys.Mouse)&&f.cd<=0){
  f.cd=.166;audioFX('zap');
  const end=f.locked?p.clone():f.p.clone().addScaledVector(dir,360);
  const from=f.p.clone().addScaledVector(forward(f.yaw+pi/2),.72);
  const ray=end.clone().sub(from);
  laser.position.copy(from).lerp(end,.5);laser.quaternion.setFromUnitVectors(vec(0,1,0),ray.clone().normalize());
  laser.scale.set(.108,ray.length,.108);laser.visible=true;f.laser=.094;
  if(f.locked){f.life-=f.m.power/76;if(f.life<=0){collect();return}refreshGoal()}
 }
 for(const o of enemyShots)if(o.visible){
  o.position.addScaledVector(o.userData.v,dt);o.userData.life-=dt;
  if(dist(o.position,f.p)<5){o.visible=false;damage(f.boss?14:10)}
  if(o.userData.life<0)o.visible=false
 }
}
function physics(dt){
 const f=flight, p=f.p;f.time+=dt;f.alert-=dt;f.inv=(f.inv||0)-dt;f.hit=Math.max(0,f.hit-dt*2);f.laser-=dt;
 if(f.alert<=0)$('notice').textContent='';
 if(f.laser<=0)laser.visible=false;
 let turn=(+!!(keys.KeyD||keys.ArrowRight))-(+!!(keys.KeyA||keys.ArrowLeft))+(keys.steer||0);
 let lift=(+!!(keys.Space||keys.KeyQ))-(+!!(keys.KeyC||keys.ControlLeft||keys.KeyZ));
 let throttle=(+!!(keys.KeyW||keys.ArrowUp))-(+!!(keys.KeyS||keys.ArrowDown))+(keys.power||0);
 let target=f.target.position,to=target.clone().sub(p),d=to.length(),angle=delta(Math.atan2(to.x,-to.z)-f.yaw);
 const guided=keys.KeyE||f.guide;
 if(guided){
  turn=clamp(angle*3,-1,1);lift=clamp(to.y*.077,-1,1);
  throttle=Math.abs(angle)>1.05?0:clamp((Math.hypot(to.x,to.z)-(f.enemy?95:0))*.04,f.enemy?-.5:0,1);
 }
 f.boost=!!(keys.ShiftLeft||keys.ShiftRight)&&f.fuel>0&&!f.empty&&throttle>=0;
 if(f.boost){f.fuel=Math.max(0,f.fuel-dt*21);if(f.fuel===0)f.empty=true}
 else {f.fuel=Math.min(100,f.fuel+dt*13);if(f.fuel>24)f.empty=false}
 f.yaw+=turn*dt*(f.boost?1.5:2.05);f.bank+=(turn*.53-f.bank)*(1-Math.exp(-dt*6));
 let dir=forward(f.yaw),max=40+f.m.speed*.64;
 const goal=f.boost?max*1.97:clamp(throttle,-.47,1)*max;
 f.v+=(goal-f.v)*(1-Math.exp(-dt*(guided?5:3)));
 f.vy+=(lift*49-f.vy)*(1-Math.exp(-dt*6));
 const old=p.clone();
 p.addScaledVector(dir,dt*f.v);p.y=clamp(p.y+dt*f.vy,19,455);
 if(Math.hypot(p.x,p.z)>1910){
  const a=Math.atan2(p.x,p.z);p.x=1908*Math.sin(a);p.z=1908*Math.cos(a);f.yaw=-a;f.v=0;announce('Returning to Helios airspace')
 }
 let floor=heightAt(p,2)+4;
 if(p.y<floor){
  if(guided||save.safe){p.y=floor;f.vy=Math.max(0,f.vy)}
  else {p.copy(old);f.v=-10;f.vy=18;damage(9);announce('Obstacle  /  Climb to clear')}
 }
 if(!playing)return;
 f.dist+=p.distanceTo(old);
 if(f.enemy)battle(dt,dir);
 else{
  f.cd-=dt;
  if((keys.KeyF||keys.Mouse)&&f.cd<=0){
   f.cd=.166;audioFX('zap');laser.position.copy(p).addScaledVector(dir,180).addScaledVector(forward(f.yaw+pi/2),.78);
   laser.quaternion.setFromUnitVectors(vec(0,1,0),dir);laser.scale.set(.085,360,.085);laser.visible=true;f.laser=.094
  }
 }
 if(f.ride){
  for(const [i,g] of blueprints.entries())if(g.visible){
   g.rotation.y+=dt*1.6;
   if(dist(g.position,p)<16){f.target=g;collect()}
  }
  rings.forEach((g,i)=>{
   const near=dist(g.position,p)<16;
   if(near&&!g.userData.inside){
    f.ring++;save.rings++;f.fuel=100;audioFX('win');announce('Boost refilled  /  Ring '+f.ring);persist();refreshGoal();
    if(f.index===21){f.target=rings[(i+1)%rings.length]}
   }
   g.userData.inside=near
  })
 }else if(!f.enemy){
  if(core.visible)core.rotation.y+=dt*1.7;
  if(dist(p,target)<16.5)collect()
 }
 if(!playing)return;
 for(const o of pool)if(o.visible){o.position.addScaledVector(o.userData.v,dt);o.userData.t-=dt;o.scale.setScalar(Math.max(0,o.userData.t));if(o.userData.t<0)o.visible=false}
 const side=forward(f.yaw+pi/2);
 trails.forEach((q,i)=>{
  q.visible=f.boost&&save.motion;if(!q.visible)return;
  q.position.copy(p).addScaledVector(dir,10-(clock*75+i*2.3)%19).addScaledVector(side,Math.sin(i*7)*5);
  q.position.y+=Math.cos(i*7)*3.3;
  q.rotation.y=-f.yaw;q.scale.z=.45+Math.sin(i)*.22
 })
}
function camera(dt){
 const f=flight,p=f.p,dir=forward(f.yaw),speed=Math.abs(f.v)/168;
 pilot.g.position.copy(p);pilot.g.position.y+=Math.sin(clock*3)*.064;
 pilot.g.rotation.set(0,-f.yaw,0);pilot.pose(clock,true,speed,-f.bank);
 cam.position.copy(p).addScaledVector(dir,-(innerWidth<innerHeight?8.1:7.05));cam.position.y+=2.03+f.vy*.015;
 const focus=p.clone().addScaledVector(dir,23);focus.y-=1.25;cam.lookAt(focus);
 if(save.motion)cam.rotateZ(-f.bank*.095);
 cam.fov+=(64+(f.boost&&save.motion?13:0)-cam.fov)*(1-Math.exp(-dt*5));cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sky.position.copy(cam.position);sea.material.uniforms.time.value=clock
}
function drawHud(){
 const f=flight,el=$('marker'),p=f.target.position,s=p.clone().project(cam);
 let x=s.x,y=s.y;
 if(s.z>1||s.z< -1){let v=p.clone().sub(f.p);x=Math.sign(delta(Math.atan2(v.x,-v.z)-f.yaw))||1;y=0}
 el.style.left=clamp(50+x*50,7,93)+'%';el.style.top=clamp(50-y*50,21,74)+'%';
 el.firstChild.textContent=Math.abs(x)>.9?(x>0?'▶':'◀'):f.locked?'◎':'◇';
 el.lastChild.textContent=(f.locked?'LOCK  ':'')+Math.round(dist(f.p,p))+' M';
 $('speed').textContent=Math.round(Math.hypot(f.v,f.vy)*3.6);$('alt').textContent=Math.round(f.p.y);
 $('hp').value=f.hp;$('fuel').value=f.fuel;$('flash').style.opacity=f.hit;
 $('assist').textContent=(keys.KeyE||f.guide?'Guide engaged': 'Hold E to guide')+'   /   '+(f.enemy?'Hold F to fire':'W fly  ·  A D turn  ·  Space ↑  C ↓  ·  Shift boost');
 const c=$('radar').getContext('2d');c.setTransform(1,0,0,1,128,128);c.fillStyle='#04172be0';c.fillRect(-128,-128,256,256);
 c.strokeStyle='#bde2ff58';c.lineWidth=1.6;
 for(let r of [60,113]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
 c.beginPath();c.moveTo(-98,-89);c.lineTo(0,0);c.lineTo(98,-89);c.stroke();
 function dot(p,color,r){
  const x=p.x-f.p.x,z=p.z-f.p.z,angle=Math.atan2(x,-z)-f.yaw,d=Math.min(109,Math.hypot(x,z)*.24);
  c.beginPath();c.fillStyle=color;c.arc(Math.sin(angle)*d,-Math.cos(angle)*d,r,0,tau);c.fill()
 }
 if(f.ride){blueprints.forEach(g=>{if(g.visible)dot(g.position,'#58edff',4)});rings.forEach(g=>{if(dist(g.position,f.p)<490)dot(g.position,'#ffa643',4)})}
 dot(p,f.enemy?'#ff5358':'#ffe67b',8);
 c.fillStyle='white';c.beginPath();c.moveTo(0,-14);c.lineTo(10,11);c.lineTo(0,6);c.lineTo(-10,11);c.fill()
}
let last=performance.now();
function frame(now){
 const dt=clamp((now-last)*.001,0,.08);last=now;clock+=dt;
 if(playing){
  let time=dt;
  while(time>.00001&&playing){let step=Math.min(time,1/60);physics(step);time-=step}
  if(playing){camera(dt);drawHud();engine.render(scene,cam)}
 }else if(inBay)preview();
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);

