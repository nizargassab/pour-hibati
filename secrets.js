'use strict';
(()=>{
  const $=name=>document.getElementById(name);
  const gift=$('gift'),roses=$('secrets'),trail=$('trail'),text=$('message'),note=$('note');
  const progress=$('hint'),dots=progress.querySelector('.dots'),count=$('count');
  const original=$('original'),enter=$('enter'),eden=$('eden'),keep=$('keep'),result=$('result');
  const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const memories=[
    [30.5,10.8,25,'en haut à gauche','De7ka wa7da mennek katbeddel liya nhari kamel.'],
    [54.5,10.1,17,'en haut au milieu','Mlli kanchouf chi 7aja zwina, kanbghi nweriha lik.'],
    [76.1,14.7,23,'en haut à droite','Kay3jebni kifach lwe9t kayjri mlli kanhdro.'],
    [12.4,25.4,23,'à gauche','Kayn wa7d lfar7 sghir kayjini mlli katban smiytek f téléphone.'],
    [48.9,33.7,30,'au centre','Hibati, smiytek fiha hiba. W nti a7la hdiya.'],
    [83.3,39.9,24,'à droite','Ila kan nharek t9il, khdit lik chwiya d ddaw w khbbito hna.'],
    [20.7,48,22,'en bas à gauche','Daba ana li kanbtesem… ghir 7it tkhayyeltek kat9ray hadchi.']
  ];
  const heart='<path d="M12 21C8 17.6 2 13 2 7.6 2 2 9 1 12 6.8 15 1 22 2 22 7.6 22 13 16 17.6 12 21Z"/>';
  const star='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 0Q13 10.5 22 12Q13 13.5 12 24Q11 13.5 2 12Q11 10.5 12 0Z" fill="#fffbdb" stroke="#ffe0ac" stroke-width=".8"/></svg>';
  const chosen='<svg aria-hidden="true" viewBox="0 0 24 24" fill="#9c1237" stroke="#fff2d5" stroke-width="1.75">'+heart+'</svg>';
  let seen=new Set(),finaleTimer=0,cachedCard=null,unveiled=false;
  const flowers=memories.map(([x,y,d,where],i)=>{
    const b=document.createElement('button');b.className='rose';b.type='button';
    b.style.cssText='--x:'+x+'%;--y:'+y+'%;--d:'+d+'%;--delay:'+(-i*.46)+'s';
    b.setAttribute('aria-label','Rose '+where);b.setAttribute('aria-pressed','false');
    b.setAttribute('aria-controls','note');
    b.innerHTML='<span class="gem" aria-hidden="true">'+star+'</span>';
    b.onclick=()=>reveal(i);
    roses.append(b);
    dots.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24">'+heart+'</svg>');
    return b;
  });
  function enable(){
    roses.inert=false;trail.inert=false
  }
  gift.addEventListener('bloom',enable);
  if(gift.classList.contains('ready'))enable();
  // Small screens: allow taps near the outside edges of a rose as well.
  roses.addEventListener('click',event=>{
    if(event.target!==roses)return;
    const r=roses.getBoundingClientRect(),x=(event.clientX-r.left)*100/r.width,y=(event.clientY-r.top)*100/r.height;
    if(y>79&&x>50&&x<87){if(seen.size===7)openGarden();else showOriginal();return}
    let closest=-1,dist=.78;
    memories.forEach(([cx,cy,size],i)=>{const d=Math.hypot(cx-x,cy-y)/size;if(d<dist){dist=d;closest=i}});
    if(closest!==-1)reveal(closest);
  });
  function burst(i){
    if(lowMotion.matches)return;
    const [x,y]=memories[i];
    for(let j=0;j<23;j++){
      const s=document.createElement('i'),a=Math.PI*2*j/23,r=5+Math.random()*13;
      s.className='spark-unit';s.setAttribute('aria-hidden','true');
      s.textContent=j%4===0?'♡':'✦';
      const dx=16*Math.sin(a)**3,dy=-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a);
      s.style.cssText='--r:'+(7+Math.random()*8)+'px;--spark:'+(j%3?'#fff6ce':'#ffb0c2');
      roses.append(s);
      const k=s.animate([
        {left:x+'%',top:y+'%',transform:'translate(-50%,-50%) scale(.1)',opacity:0},
        {opacity:1,offset:.22},
        {left:(x+dx*.58)+'%',top:(y+dy*.58)+'%',transform:'translate(-50%,-50%) scale(1)',opacity:.97,offset:.54},
        {left:(x+dx*.67+Math.cos(a)*r*.22)+'%',top:(y+dy*.65-r*.34)+'%',transform:'translate(-50%,-50%) scale(.4)',opacity:0}
      ],{duration:1080+Math.random()*300,easing:'cubic-bezier(.17,.66,.37,1)'});
      k.onfinish=k.oncancel=()=>s.remove()
    }
  }
  function reveal(i){
    clearTimeout(finaleTimer);
    const first=!seen.has(i);seen.add(i);
    gift.dataset.exploring='true';
    const b=flowers[i];b.classList.add('seen');
    b.setAttribute('aria-label','Rose '+memories[i][3]+', déjà lue');
    b.querySelector('.gem').innerHTML=chosen;
    flowers.forEach((v,k)=>v.setAttribute('aria-pressed',String(i===k)));
    dots.children[i].classList.add('lit');
    text.setAttribute('aria-hidden','true');note.classList.add('latest');
    note.textContent=memories[i][4];
    if(!lowMotion.matches)note.animate([{opacity:.15,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'ease-out'});
    burst(i);
    count.textContent=seen.size+' / 7';
    original.hidden=false;
    if(seen.size===7){
      progress.hidden=true;enter.hidden=false;
      if(first&&!unveiled)finaleTimer=setTimeout(openGarden,3900);
    }
  }
  function showOriginal(){
    clearTimeout(finaleTimer);flowers.forEach(b=>b.setAttribute('aria-pressed','false'));
    text.removeAttribute('aria-hidden');note.classList.remove('latest');note.textContent='';original.hidden=true;
  }
  original.onclick=showOriginal;
  const sky=eden.querySelector('.fireflies');
  for(let j=0;j<65;j++){
    const ember=document.createElement('i');
    ember.style.cssText='--fx:'+Math.random()*100+'%;--fy:'+Math.random()*80+'%;--d:'+(1+Math.random()*2.4)+'px;--dx:'+(Math.random()-.5)*78+'px;--span:'+(3+Math.random()*5)+'s;--wait:-'+Math.random()*6+'s';
    sky.append(ember)
  }
  function openGarden(){
    clearTimeout(finaleTimer);if(eden.open||seen.size!==7)return;
    unveiled=true;result.textContent='';
    gift.dispatchEvent(new Event('gardenopen'));eden.showModal()
  }
  enter.onclick=openGarden;
  $('back').onclick=()=>eden.close();
  eden.addEventListener('close',()=>{
    gift.dispatchEvent(new Event('gardenclose'));
    showOriginal();
    if(!$('replay')){
      const again=document.createElement('button');again.id='replay';again.textContent='Rejouer';again.type='button';
      again.onclick=()=>{
        seen.clear();unveiled=false;delete gift.dataset.exploring;
        flowers.forEach((b,k)=>{
          b.classList.remove('seen');b.setAttribute('aria-label','Rose '+memories[k][3]);b.querySelector('.gem').innerHTML=star;
          dots.children[k].classList.remove('lit')
        });
        count.textContent='Touche les 7 roses';progress.hidden=false;
        enter.hidden=true;again.remove();showOriginal();
        roses.inert=true;trail.inert=true;gift.dispatchEvent(new Event('replay'));
      };
      trail.append(again);
    }
    enter.focus({preventScroll:true})
  });
  async function postcard(){
    const img=new Image();img.src='jardin-mobile.webp';
    await Promise.all([img.decode(),document.fonts.load('142px Vibes'),document.fonts.load('italic 500 48px Gar'),document.fonts.load('30px Jost')]);
    const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    const g=c.getContext('2d');g.drawImage(img,0,0);g.scale(c.width/910,c.height/1728);
    g.textAlign='center';g.fillStyle='#ffcfa4';g.font='30px Jost';g.fillText('P O U R   T O I',455,313);
    g.shadowColor='#f87b92';g.shadowBlur=18;g.fillStyle='#ffe4d3';g.font='162px Vibes';g.fillText('Hibati,',455,492);
    g.shadowBlur=0;g.font='italic 500 52px Gar';
    const msg=['ila kan kol mara kanfker fik','katnoud warda,','koun daba 3ndi jnane.'];
    msg.forEach((m,i)=>g.fillText(m,455,586+62*i,820));
    g.fillStyle='#f788a0';g.translate(431,740);g.scale(2,2);g.fill(new Path2D('M12 21C8 17.6 2 13 2 7.6 2 2 9 1 12 6.8 15 1 22 2 22 7.6 22 13 16 17.6 12 21Z'));
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));
    if(!blob)throw new Error('image');
    return URL.createObjectURL(blob)
  }
  keep.onclick=async()=>{
    if(keep.disabled)return;
    keep.disabled=true;result.textContent='Préparation…';
    try{
      if(!cachedCard)cachedCard=await postcard();
      const link=document.createElement('a');link.href=cachedCard;link.download='Jardin-de-Hibati.png';
      eden.append(link);link.click();link.remove();
      const preview=document.createElement('a');preview.href=cachedCard;preview.target='_blank';preview.rel='noopener';preview.textContent='Ouvrir la carte en grand';
      result.replaceChildren(preview)
    }catch{result.textContent='Réessaie dans un instant.'}
    finally{keep.disabled=false}
  };
})();
