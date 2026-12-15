/* Past work lab: shared data + player rules.
   Rules (Callie 15 Dec): only the video you are scrolling past plays (muted); grids show HQ covers and play on tap, ONE at a time; full video with sound opens in a player. */
window.PW = (function(){
  var FILMS=[
    {id:'jordan',brand:'Tourism Board of Jordan',place:'Jordan',kind:'Brand film',url:'https://www.youtube.com/watch?v=NLkqJbgr8SA'},
    {id:'x5',brand:'Insta360 X5',place:'Cape Town, South Africa',kind:'Global launch film',url:'https://www.youtube.com/watch?v=jVBkveEChrw'}
  ];
  var REELS=[
    {id:'DY2DdquhTQr',brand:'Fanatics Collect',place:'Everest, Nepal',views:'2.5M'},
    {id:'DYQCYeyBk_n',brand:'DJI Osmo Nano',place:'Boituva, Brazil',views:'2.2M'},
    {id:'Da71or-R6tS',brand:'DJI Osmo 360',place:'Los Angeles, California',views:'2.0M'},
    {id:'DWip4RugQOh',brand:'DJI Osmo Nano',place:'Cape Town, South Africa',views:'1.8M'},
    {id:'DW9r57DEdpt',brand:'DJI Osmo Nano',place:"Chapman's Peak, South Africa",views:'1.7M'},
    {id:'DbLmXvlRmc3',brand:'DJI Osmo 360',place:'Helicopter jump, Brazil',views:'1.1M'},
    {id:'DZtYmTTt-Zl',brand:'DJI Osmo 360',place:'Para trike over the ocean',views:'866K'},
    {id:'DPeMnV5im21',brand:'Alpacas of Montana',place:'Canadian Rockies',views:'765K'},
    {id:'DJ9ZCEatFf_',brand:'Insta360 X5',place:'Cape Town, South Africa',views:'444K'},
    {id:'DJHgYgyq8-f',brand:'Insta360 X5',place:'The Alps',views:'417K'},
    {id:'Dg0foZJN0ew',brand:'Roamless eSIM',place:'Cape Town, South Africa',views:'New'}
  ];
  var M='media/';
  function ig(id){return 'https://www.instagram.com/reel/'+id+'/'}
  /* one-at-a-time inline players */
  var current=null;
  function stopOthers(v){document.querySelectorAll('video').forEach(function(o){if(o!==v&&!o.dataset.ambient){o.pause()}});}
  function inline(card){
    var v=card.querySelector('video');if(!v)return;
    if(current&&current!==card){current.classList.remove('playing');var cv=current.querySelector('video');cv.pause();}
    if(!v.src)v.src=v.dataset.src;
    if(card.classList.contains('playing')){v.pause();card.classList.remove('playing');current=null;release();return}
    stopOthers(v);v.muted=false;v.controls=false;v.play().catch(function(){v.muted=true;v.play()});card.classList.add('playing');current=card;
    v.onended=function(){card.classList.remove('playing');current=null;release()};
  }
  /* ONE video at a time, everywhere: a video the viewer chose (with sound) holds the floor; scroll loops wait */
  var chosen=null;
  document.addEventListener('play',function(e){var t=e.target;if(t.tagName!=='VIDEO')return;
    if(!t.muted||(modal&&modal.contains(t))){chosen=t;document.querySelectorAll('video').forEach(function(o){if(o!==t)o.pause()});return}
    if(chosen&&!chosen.paused&&chosen!==t){t.pause();return}
    document.querySelectorAll('video').forEach(function(o){if(o!==t&&o.muted&&!o.paused)o.pause()});},true);
  function release(){chosen=null;window.dispatchEvent(new Event('scroll'))}
  /* full-screen player with sound */
  var modal;
  function open(src,poster,title,link){
    if(!modal){modal=document.createElement('div');modal.className='pw-modal';modal.innerHTML='<div class="pw-mbg"></div><div class="pw-mbox"><video playsinline controls></video><div class="pw-mbar"><b></b><a target="_blank" rel="noopener">Watch on Instagram</a><button type="button">Close</button></div></div>';document.body.appendChild(modal);
      modal.querySelector('.pw-mbg').onclick=close;modal.querySelector('button').onclick=close;document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});}
    var v=modal.querySelector('video');stopOthers(null);v.poster=poster||'';v.src=src;modal.querySelector('b').textContent=title;var a=modal.querySelector('a');a.href=link;a.textContent=link.indexOf('youtube')>0?'Watch on YouTube':'Watch on Instagram';
    modal.classList.toggle('wide',/jordan|x5/.test(src));modal.classList.add('on');document.documentElement.style.overflow='hidden';v.currentTime=0;v.play().catch(function(){});
  }
  function close(){if(!modal)return;var v=modal.querySelector('video');v.pause();modal.classList.remove('on');document.documentElement.style.overflow='';release();amb.forEach(function(a){io.unobserve(a);io.observe(a)})}
  /* ambient: muted loop that plays only while mostly in view; only ONE ambient at a time (the most visible) */
  var amb=[],ratios=new Map();
  function ambient(v){v.dataset.ambient='1';v.muted=true;v.loop=true;v.playsInline=true;amb.push(v);io.observe(v)}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){ratios.set(e.target,e.intersectionRatio)});
    var best=null,br=0.5;ratios.forEach(function(r,v){if(r>br){br=r;best=v}});
    amb.forEach(function(v){if(v===best){if(!v.src)v.src=v.dataset.src;v.play().catch(function(){})}else{v.pause()}})},{threshold:[0,.25,.5,.6,.75,.9,1]});
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){var cu=document.createElement('div');cu.className='pw-cur';cu.textContent='Play';document.body.appendChild(cu);var X=0,Y=0,x=0,y=0;
    document.addEventListener('mousemove',function(e){X=e.clientX;Y=e.clientY;var t=e.target.closest&&e.target.closest('.pw-card,[data-open],.v1-frame,.v3-screen');var pl=t&&t.classList.contains('playing');cu.textContent=pl?'Pause':'Play';cu.classList.toggle('on',!!t&&!(modal&&modal.classList.contains('on')))});
    (function f(){x+=(X-x)*.2;y+=(Y-y)*.2;cu.style.setProperty('--x',x+'px');cu.style.setProperty('--y',y+'px');requestAnimationFrame(f)})();}
  return {FILMS:FILMS,REELS:REELS,M:M,ig:ig,inline:inline,open:open,ambient:ambient};
})();
