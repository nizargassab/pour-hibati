'use strict';
// Project seven opening roses into the same space as the final pointwork.
(()=>{
const $=id=>document.getElementById(id);
const canvas=$('lights'),sky=$('sky'),art=$('roses'),gift=$('gift'),tag=document.querySelector('.pendant');
const ctx=canvas.getContext('2d'),night=sky.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const {PI,sin,cos,min,max,abs,pow,sqrt}=Math,tau=PI*2;
const message=$('message'),verse=message.querySelectorAll('span');
let seed=87651;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const clamp=n=>max(0,min(1,n)),smooth=n=>(n=clamp(n),n*n*(3-2*n));
function sprite(size,render){
  const c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d');g.translate(size/2,size/2);render(g,size/2);return c;
}
function radiance(color,star=false){
 return sprite(64,(g,r)=>{
   const grad=g.createRadialGradient(0,0,0,0,0,r);
   grad.addColorStop(0,'#fff9e9');grad.addColorStop(.12,color+'fc');
   grad.addColorStop(.25,color+'88');grad.addColorStop(.58,color+'22');grad.addColorStop(1,color+'00');
   g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);
   if(star){g.fillStyle='#fff4d9';g.beginPath();g.moveTo(-24,0);
   g.bezierCurveTo(-2,-1,-1,-2,0,-32);g.bezierCurveTo(1,-2,2,-1,24,0);
   g.bezierCurveTo(2,1,1,2,0,32);g.bezierCurveTo(-1,2,-2,1,-24,0);g.fill()}
 });
}
const specks=['#ff8aaf','#ffc793','#ff325c','#fff2cf','#ace9af'].map(c=>radiance(c));
const glitter=radiance('#ffbb80',true),roseLight=radiance('#ff86a0',true);
const drawAt=(g,img,x,y,d)=>g.drawImage(img,x-d/2,y-d/2,d,d);
function petalSprite(i){
 const path=new Path2D(['M-39 -10C-46 -29 -21 -48 1 -37C24 -42 50 -27 37 -4C28 17 9 31 -11 36C-13 16 -33 16 -39 -10Z','M-40 4C-35 -23 -21 -36 2 -28C25 -37 47 -17 47 -4C26 12 3 33 -16 26Q-35 19 -40 4Z','M-44 -12Q-21 -6 -1 -25C16 -41 46 -27 44 -8Q29 34 -10 27Q-34 19 -44 -12Z'][i%3]);
 return sprite(124,g=>{
   if(i>2)g.filter='blur('+(i===3?2.2:5.5)+'px)';
   let fill=g.createRadialGradient(-27,-38,1,8,-12,69);
   fill.addColorStop(0,'#ffd4d8');fill.addColorStop(.23,'#ff89ab');fill.addColorStop(.5,'#e53b6a');fill.addColorStop(.78,'#9a103e');fill.addColorStop(1,'#570b25');
   g.fillStyle=fill;g.fill(path);
   g.save();g.clip(path);
   const edge=g.createLinearGradient(-15,-38,10,20);
   edge.addColorStop(0,'#ffdde3cd');edge.addColorStop(.58,'#dc376300');edge.addColorStop(1,'#ff6b8a9a');
   g.fillStyle=edge;g.fill(new Path2D('M-52 -48H50V-20C15 2 1 -25 -12 -19Q-30 -9 -38 0Z'));
   g.fillStyle='#ffadbe68';g.fill(new Path2D('M-40 4Q-14 16 9 9L50 -12 30 41 -35 34Z'));g.restore()
 });
}
const petals=Array.from({length:6},(_,i)=>petalSprite(i));
const wing=sprite(160,g=>{
  g.translate(-63,10);
  const shape=new Path2D('M0 6C3 -26 24 -60 74 -73Q111 -85 107 -51C101 -23 76 -5 45 2C76 -1 89 7 81 25C80 45 53 56 28 36Q26 42 17 52Q26 36 0 6Z');
  const grad=g.createLinearGradient(0,0,94,-26);
  grad.addColorStop(0,'#ffdc94');grad.addColorStop(.28,'#ff8ca8d4');grad.addColorStop(.75,'#cf3878a0');grad.addColorStop(1,'#fe8fa988');
  g.fillStyle=grad;g.fill(shape);g.strokeStyle='#ffdfae';g.lineWidth=2.2;g.stroke(shape);
  g.save();g.clip(shape);g.lineWidth=1.3;
  for(let i=0;i<9;i++){
    let y=-76+16*i;
    g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(50,y*.8,104,y);g.stroke();
  }
  for(let i=0;i<160;i++){g.fillStyle=i%2?'#fffbe4':'#ffb6c6';g.beginPath();g.arc(rand()*102,rand()*132-77,rand()*2,0,tau);g.fill()}
  g.restore();
});
let W=1,H=1,S=1,rect,clock=0,phase=0,ready=false,previous=0,request=0,still=false;
let stars=[],leaves=[],pixels=[];
const alphaAt=(p,a)=>p.a*(.65+.35*sin(p.t+a*p.v));
function resize(){
  let r=sky.getBoundingClientRect();W=r.width;H=r.height;rect=gift.getBoundingClientRect();S=rect.width;
  const d=min(2,devicePixelRatio||1,Math.sqrt(3250000/(W*H)));
  sky.width=Math.round(W*d);sky.height=Math.round(H*d);night.setTransform(d,0,0,d,0,0);
  canvas.width=canvas.height=Math.round(S*min(devicePixelRatio||1,2));
  ctx.setTransform(canvas.width/S,0,0,canvas.height/S,0,0);
  if(!stars.length){
    stars=Array.from({length:330},(_,i)=>({x:rand(),y:rand(),t:rand()*tau,a:.25+rand()*.57,v:.38+rand()*1.3,d:1.8+rand()**3*6.4,big:i%13===0}));
    leaves=Array.from({length:38},(_,i)=>{
      let k=i%8,p=k<3?k:k<5?3:k<7?4:5;
      return {x:rand(),y:rand(),z:.4+rand()*.55,t:rand()*tau,a:rand()*.3+.55,v:.021+rand()*.025,kind:p,d:p===5?86+rand()*32:p===4?13+rand()*17:19+rand()*29};
    });
  }
  if(ready)render();
}
function background(){
 const g=night,t=clock;
 g.clearRect(0,0,W,H);
 let density=min(1,(W*H/1250000)**.42);
 for(let i=0;i<stars.length*density;i++){
   const p=stars[i],x=p.x*W+sin(p.t+t*.22)*12,y=(p.y*H-t*3.5*p.v%H+H)%H+cos(p.t+t*.14)*10;
   g.globalAlpha=alphaAt(p,t);
   drawAt(g,p.big?glitter:specks[i%2],x,y,p.big?10+p.d*1.8:p.d)
 }
 for(let i=0;i<leaves.length*(.24+.76*density);i++){
   const p=leaves[i],a=t*p.v*24+p.t;
   let x=p.x*W+sin(a*.58)*48+sin(a*.19)*30;
   const y=((p.y+t*p.v*(.5+.5*p.z))%1)*(H+180)-90+sin(a*1.8)*9;
   const dx=abs((x-rect.left)/S-.5),dy=(y-rect.top)/S;
   let strength=dx<.50&&dy>-.07&&dy<.70?.09:dx<.40&&(dy<-.07||dy>.80)?.17:.96;
   x=dx<.32&&dy>0&&dy<.85?x+sin(a)*18:x;
   let size=p.d*(.41+.68*density);
   g.save();g.translate(x,y);g.rotate(sin(a*.83)*1.18+a*.44);
   g.transform(1,cos(a)*.31,sin(a*.6)*.17,.14+abs(sin(a*1.52))*.85,0,0);
   g.globalAlpha=p.a*strength*(p.kind===5?.61:p.kind===4?.59:1);
   drawAt(g,petals[p.kind],0,0,size);g.restore();
 }
 g.globalAlpha=1;
 if(phase>.48)butterfly(t);
 celestial(t);
}
function butterfly(t){
  // A pair of articulated wings on a path just above the top right blossom.
  const px=.863+sin(t*.51)*.075+sin(t*.87)*.025,py=.018+cos(t*.47)*.051+sin(t*.9)*.022;
  let x=rect.left+S*px,y=rect.top+S*py,k=S/1700,flap=.46+.45*cos(t*13.5+sin(t*1.3)*2);
  const g=night;
  g.save();g.translate(x,y);g.rotate(.5+.15*cos(.91*t));g.scale(k,k);
  g.globalAlpha=smooth((phase-.48)/.26);
  g.save();g.globalAlpha*=.28;drawAt(g,specks[0],0,0,240);g.restore();
  for(let s of [-1,1]){
    g.save();g.transform(s*(.27+.69*flap),s*.03,-s*.055, .95,0,0);g.drawImage(wing,-17,-96);g.restore();
    g.strokeStyle='#ffce8f';g.lineWidth=1.6;g.beginPath();g.moveTo(0,-2);g.quadraticCurveTo(0,-24,16*s,-32);g.stroke();
  }
  g.fillStyle='#ffdeb0';g.beginPath();g.ellipse(0,5,3.5,21,0,0,tau);g.fill();drawAt(g,specks[1],0,0,36);g.restore();
}

// A flower is a set of overlapping petals around a common axis.
// The petal grid stores azimuth, root-to-edge distance and tip curl.
// Its projection changes as each bud opens, with outer petals leading.
const wave=(t,from,to)=>smooth((t-from)/(to-from));
const petals3D=[];
const rings=[3,4,5,5,6,7];
for(let layer=0;layer<rings.length;layer++){
 const n=rings[layer],size=[.117,.247,.418,.625,.829,1.03][layer];
 for(let j=0;j<n;j++){
   const angle=tau*(j/n)+layer*2.399+.13*rand();
   const a={size,layer,angle,front:sin(angle),r:rand(),grid:[]};
   const cols=12+2*layer,rows=9+layer;
   for(let h=0;h<=rows;h++){
     const v=h/rows,row=[];
     for(let k=0;k<=cols;k++){
       const u=2*k/cols-1;
       const az=angle+u*PI/n*(.43+.91*sqrt(v))-.36*(1-v);
       const rim=pow(v,5),curl=(.14+.039*cos(5*u+angle)+.010*sin(11*u+angle))*rim;
       const recess=(1-.17*u*u+.051*u+.019*cos(4*u+angle));
       const spread=(1-.17*u*u+.035*u)*(size*(.15+.58*v+.12*v*v)+size*curl+.062*sin(v*PI));
       const shut=size*(.167+.194*sin(PI*v*.96)-.051*rim);
       const z=(-.68+(1.14+.035*a.r-.18*u*u+.055*u)*(1-(1-v)**1.54));
       const y=(-.68+(1.18-.34*size)*recess*(1-(1-v)**2.2)-curl*size+.036*sin(5*u+angle)*v);
       row.push({xo:spread*cos(az),zo:spread*sin(az),xc:shut*cos(az),zc:shut*sin(az),y,z,u,v,light:rand(),x:0,py:0});
     }
     a.grid.push(row)
   }
   petals3D.push(a)
 }
}
const lerp=(a,b,r)=>a+(b-a)*r;
function flower(x,y,rad,rotation,pitch,open,offset,alpha){
 if(rad<.001||alpha<.005)return;
 const c=ctx;
 c.save();c.translate(x,y);c.rotate(rotation);c.globalAlpha=alpha;
 const elev=lerp(.19,pitch,open),sp=sin(elev),cp=cos(elev);
 // Painter's order for the back of the cup, then the inside, then the front.
 for(const a of petals3D){
   const k=wave(open,-a.size*.06,.99-.14*a.size);
   const phi=a.angle+offset,front=sin(phi);
   a.order=a.size*(front*cp-.13*sp)+a.layer*.004;
   a.op=k;a.near=front;
 }
 petals3D.sort((a,b)=>a.order-b.order);
 const C=cos(offset),D=sin(offset);
 for(const a of petals3D){
   const k=a.op,grid=a.grid,outer=grid.length-1,last=grid[0].length-1;
   for(const row of grid)for(const p of row){
       const rx=lerp(p.xc,p.xo,k),rz=lerp(p.zc,p.zo,k),ry=lerp(p.z,p.y,k)-.125;
       const xx=C*rx-D*rz,zz=D*rx+C*rz;
       const perspective=rad*4.4/(4.4-zz*cp-ry*sp);
       p.x=xx*perspective;p.py=(sp*zz-ry*cp)*perspective;
   }
   const root=grid[0][last/2],tip=grid[outer][last/2];
   const grad=c.createLinearGradient(root.x,root.py,tip.x,tip.py);
   const s=a.r>.47;
   grad.addColorStop(0,'#260316');grad.addColorStop(.42,'#6e032b');
   grad.addColorStop(.76,s?'#9a0938':'#73012a');
   grad.addColorStop(.94,s?'#dd2763':'#c11d57');grad.addColorStop(1,s?'#ff91a9':'#ff7295');
   c.fillStyle=grad;c.lineJoin='round';
   c.beginPath();c.moveTo(grid[0][0].x,grid[0][0].py);
   for(let q=1;q<outer;q++) c.lineTo(grid[q][0].x,grid[q][0].py);
   for(const p of grid[outer])c.lineTo(p.x,p.py);
   for(let q=outer-1;q>=0;q--)c.lineTo(grid[q][last].x,grid[q][last].py);
   c.closePath();c.fill();
   c.lineWidth=max(.5,rad*.005);c.strokeStyle='#fc588270';c.stroke();
   c.beginPath();
   for(const p of grid[outer])c.lineTo(p.x,p.py);
   c.strokeStyle='#ffcbcb';c.lineWidth=max(.6,rad*.009);c.stroke();
   const step=rad<55?2:1;
   for(let r=2;r<=outer;r+=step){
     const row=grid[r];c.fillStyle=(r===outer?'#fffbed':r>outer*.6?'#ffb6c4':'#ff6996');
     for(let j=0;j<=last;j+=step){
       const p=row[j],d=max(.48,rad*(.003+.006*p.light+.004*p.v));
       c.fillRect(p.x-d*.5,p.py-d*.5,d,d)
     }
   }
 }
 c.restore()
}
// Front, back, and side flowers have separate stems, opening times and inclinations.
const blooms=[
 [.549,.135,.116,.29,.87,2.18,.99],
 [.30,.15,.169,-.39,.82,1.42,2.55],
 [.757,.171,.165,.56,.82,1.9,.35],
 [.145,.285,.14,-.62,.764,1.22,1.73],
 [.815,.402,.159,.68,.8,1.68,2.78],
 [.209,.49,.112,-.61,.82,2.46,1.42],
 [.492,.36,.236,-.037,1.15,0,.56]
].map(([x,y,r,angle,pitch,start,offset])=>({x,y,r,angle,pitch,start,offset}));
function stem(x,y,lean,alpha,seed){
 const c=ctx;
 const pts=[];
 for(let i=0;i<=48;i++){
    const q=i/48,m=1-q;
    const px=.475*m*m+2*q*m*(.48+lean*.28)+q*q*x,py=.84*m*m+2*q*m*.65+y*q*q;
    pts.push([px*S,py*S]);
 }
 c.save();c.lineCap='round';c.globalAlpha=alpha;c.beginPath();
 for(const [a,b] of pts)c.lineTo(a,b);
 c.lineWidth=S*.009;c.strokeStyle='#254520';c.stroke();
 c.lineWidth=S*.003;c.strokeStyle='#a8ba53';c.stroke();
 c.fillStyle='#ffe7a7';
 for(const p of pts)c.fillRect(p[0],p[1],S*.002,S*.002);
 for(let i=0;i<2;i++){
    const q=pts[15+((seed*4+i*10)%24)];
    const side=(i+seed)%2?1:-1;
    let d=S*min(.11,.20*(.85-y))*(1+i*.17);
    if(d<4)continue;
    c.save();c.translate(q[0],q[1]);c.rotate(-.3+lean*.24);c.scale(side,1);
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.38*d,-.66*d,.77*d,-.54*d,d,-.48*d);
    c.bezierCurveTo(.68*d,-.1*d,.58*d,.09*d,0,0);c.fillStyle='#203f25';c.fill();c.lineWidth=.7;
    c.strokeStyle='#98b65a';c.stroke();
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.67*d,-.22*d,d,-.48*d);c.strokeStyle='#f4cd74';c.stroke();
    c.fillStyle='#c3d99e';
    for(let a=0;a<16;a++)for(let j=-2;j<3;j++){
       let k=a/16;
       c.fillRect(k*d,(-.48*k+.079*j*sin(PI*k))*d,.95,.95)
    }
    c.restore();
 }
 c.restore()
}
function grow(t,fade){
 const c=ctx;if(fade>=.9999)return;
 const arr=[];
 c.save();c.beginPath();c.rect(0,0,S,S*lerp(.95,.678,wave(t,2.1,3.45)));c.clip();
 for(const [i,f] of blooms.entries()){
   const age=t-f.start;
   if(age<0)continue;
   const s=wave(age,-.44,3.34),fan=wave(age,.2,3.99);
   const open=wave(age,.7,4.99);
   const x=lerp(.475,f.x,fan)+sin(age*1.8+f.offset)*.013*(1-open),y=lerp(.70,f.y,s);
   const r=f.r*(.13+.87*wave(age,-.35,4.72));
   const alpha=wave(age,i===6?-.6:0,.29);
   arr.push({x,y,f,r,open,alpha,fan});
   stem(x,y+.03,(f.x-.475)*fan,alpha,i)
 }
 c.restore();
 for(const {x,y,f,r,open,alpha,fan} of arr)flower(x*S,y*S,r*S,f.angle*fan,f.pitch,open,f.offset+.29*(1-open),alpha);
 if(fade>0){
  c.save();c.globalCompositeOperation='destination-in';c.fillStyle='rgba(0,0,0,'+(1-fade)+')';c.fillRect(0,0,S,S);c.restore();
 }
}

function celestial(t){
 const g=night;
 if(still)return;
 const a=(t+1.8)%7.75,v=(t+1.8)%15.5<7.75?1:-1;
 if(a<1.5){
  const k=a/1.5,dx=v*W*.28,dy=H*.23;
  const x=W*(v===1?.07:.96)+k*dx,y=H*(-.01+k*.23);
  const grad=g.createLinearGradient(x,y,x-dx*.32,y-dy*.32);
  grad.addColorStop(0,'#ffe7ad');grad.addColorStop(1,'#ffba9700');
  g.save();g.globalAlpha=sin(PI*k)*.84;
  g.strokeStyle=grad;g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);g.lineTo(x-dx*.32,y-dy*.32);g.stroke();drawAt(g,glitter,x,y,18);g.restore();
 }
 const pulse=(t-8.1+30)%30;
 if(pulse<8.2){
   let width=min(S*1.26,W*.976);
   const x0=rect.left+S*.5, y0=rect.top+S*.363;
   const draw=wave(pulse,0,3.35);
   for(let side of [-1,1]){
    for(let j=0;j<160;j++){
     const q=j/159;if(q>draw)break;
     const v=(1-q)*PI,drift=wave(pulse,3.55+sin(j*4.32)*.47,8.1),opacity=1-drift;
     const x=x0+side*(width*.5*pow(sin(v),3)+drift*57*sin(j*31.8));
     const y=y0-S*.0345*(13*cos(v)-5*cos(2*v)-2*cos(3*v)-cos(4*v))-drift*(44+45*cos(j*32.5));
     g.globalAlpha=opacity*(.53+.31*sin(t*2.4+j*.83))*wave(pulse,0,.44);
     drawAt(g,j%17? specks[j%2]:glitter,x,y,j%17===0?S*.028:3.6+1.5*sin(j*4.25));
     if(draw<1&&q>=draw-.0063)drawAt(g,glitter,x,y,S*.06)
    }
   }
   g.globalAlpha=1
 }
}
function prepare(){
 const grid=document.createElement('canvas');grid.width=grid.height=212;
 const g=grid.getContext('2d',{willReadFrequently:true});g.drawImage(art,0,0,212,212);
 const data=g.getImageData(0,0,212,212).data;
 for(let j=0;j<data.length;j+=4){
   const r=data[j],v=data[j+1],b=data[j+2];
   if(max(r,v,b)<147||rand()>.18)continue;
   const x=((j/4)%212+.5)/212,y=(Math.floor(j/848)+.5)/212;
   pixels.push({x,y,seed:rand()*tau,k:rand(),color:v>r?4:r>v*1.6?0:b<v*.94?1:3})
 }
}
function effects(t,fade){
 const c=ctx;c.globalCompositeOperation='lighter';
 for(let i=0;i<pixels.length;i++){
   const p=pixels[i],k=p.k;
   if(p.y>.61){
     const m=wave(t,1.3+(1-p.y)*3,4.4);
     if(m<1){
        const b=1-m;
        c.globalAlpha=sin(m*PI)*.73;
        drawAt(c,specks[1],S*(.48+(p.x-.48)*m+.19*b*sin(k*7+t)),S*(p.y+b*.15*cos(p.seed+t)),3.4+k*3);
     }
   }
   if(t>5.25&&t<9.4){
     const m=wave(t,5.25+k*.94,7.66+k*1.35),z=1-m;
     const a=p.seed+t+z*4.6;
     const x=p.x+.35*sin(a)*z*z,y=p.y+.34*z*z*cos(a);
     c.globalAlpha=sin(m*PI)*.53;
     drawAt(c,specks[p.color],S*x,S*y,min(1,S/390)*(2.3+2.8*k))
   }
   if(i%5===0){
    const a=sin(t*(1.1+k)+p.seed*17);
    if(a<.59)continue;
    const power=pow((a-.59)/.41,4),big=i%40===0;
    c.globalAlpha=power*(big?.98:.79)*(p.y>.65?wave(t,2,4):wave(t,4,6));
    drawAt(c,big?(p.color===0?roseLight:glitter):specks[p.color],S*p.x,S*p.y,(big?S*.044:5)*(.55+power))
   }
 }
 c.globalCompositeOperation='source-over';c.globalAlpha=1;
}
let blooming=false,focusGarden=false;
function render(){
 const t=still?12:gift.dataset.exploring?Math.min(clock,24):clock%30;
 if(!still&&t<5.6&&blooming){blooming=false;gift.classList.remove('ready')}
 if(t>=5.6&&!blooming){blooming=true;gift.classList.add('ready');gift.dispatchEvent(new Event('bloom'))}
 phase=clamp(t/7);
 const fade=wave(t,6.02,7.45),ribbon=wave(t,2.05,4.08),end=1-wave(t,28,30);
 background();
 ctx.clearRect(0,0,S,S);
 const mask=fade>.999?'none':'linear-gradient(to top,black 0%,black 34%,rgba(0,0,0,'+fade+') 46%, rgba(0,0,0,'+fade+') 100%)';
 if(t<7.6||art.style.maskImage!=='none'){art.style.webkitMaskImage=mask;art.style.maskImage=mask}
 art.style.opacity=ribbon*end;
 tag.style.opacity=wave(t,3.7,4.85)*end;
 canvas.style.opacity=end;
 if(!still){
   grow(t,fade);effects(t,fade);
 }
 for(let i=0;i<verse.length;i++){
   const f=wave(clock,4.8+i*.85,6.1+i*.93);verse[i].style.opacity=still?1:f;
   verse[i].style.transform='translateY('+(still?0:(1-f)*8)+'px)'
 }
}
function run(now){
 request=0;if(document.hidden||!ready||still||focusGarden)return;
 if(!previous)previous=now;
 if(now-previous>=31){
   clock+=min(.18,(now-previous)*.001);previous=now;render()
 }
 request=requestAnimationFrame(run)
}
function resume(){
 still=motion.matches;previous=0;
 if(!ready||document.hidden||focusGarden)return;
 render();if(!still&&!request)request=requestAnimationFrame(run)
}
window.addEventListener('resize',resize);
gift.addEventListener('gardenopen',()=>{focusGarden=true});
gift.addEventListener('gardenclose',()=>{focusGarden=false;resume()});
gift.addEventListener('replay',()=>{
 clock=0;blooming=false;gift.classList.remove('ready');resume();
});
document.addEventListener('visibilitychange',resume);motion.addEventListener('change',resume);
function begin(){
 if(ready)return;ready=true;try{prepare()}catch{pixels=[]}
 resume();
}
if(!motion.matches){art.style.opacity=0;tag.style.opacity=0;for(const el of verse)el.style.opacity=0}
resize();
if(art.complete&&art.naturalWidth)begin();
else{art.addEventListener('load',begin,{once:true});art.addEventListener('error',()=>{for(const el of verse)el.style.opacity=1},{once:true})}
})();
