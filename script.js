// ===== ADD YOUR FAVOURITE SONGS HERE =====
// Copy a line, then paste the song's title, artist and its YouTube link (or just the video ID).
var SONGS=[
  {title:'About You', artist:'The 1975', id:'tGv7CUutzqU'}
  // ,{title:'Song name', artist:'Artist name', id:'https://www.youtube.com/watch?v=XXXXXXXXXXX'}
];

(function(){
  // Theme toggle
  var root=document.documentElement,btn=document.getElementById('theme');
  if(btn){
    btn.addEventListener('click',function(){
      var dark=root.getAttribute('data-theme')==='dark'||(root.getAttribute('data-theme')!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);
      root.setAttribute('data-theme',dark?'light':'dark');
    });
  }

  // Profile photo: show the "AJ" placeholder until a real photo loads
  var avatar=document.querySelector('.avatar');
  var img=avatar&&avatar.querySelector('img');
  if(img){
    var fail=function(){avatar.classList.add('no-photo')};
    img.addEventListener('error',fail);
    if(img.complete&&img.naturalWidth===0)fail();
  }

  // Navigation: mobile menu and dropdowns
  var header=document.querySelector('.site-header');
  var menuBtn=document.querySelector('.menu-btn');
  function closeAll(except){
    document.querySelectorAll('.dd.open').forEach(function(d){
      if(except&&d.contains(except))return;
      d.classList.remove('open');
      d.querySelectorAll(':scope > .dd-btn,:scope > .dd-row > .chev').forEach(function(b){b.setAttribute('aria-expanded','false')});
    });
  }
  if(menuBtn){
    menuBtn.addEventListener('click',function(){
      var open=header.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded',open);
    });
  }
  document.querySelectorAll('.dd-btn,.chev').forEach(function(b){
    b.addEventListener('click',function(e){
      e.stopPropagation();
      var dd=b.closest('.dd');
      var open=!dd.classList.contains('open');
      if(open&&dd.parentElement.closest('.dd')===null)closeAll();
      dd.classList.toggle('open',open);
      b.setAttribute('aria-expanded',open);
    });
  });
  document.addEventListener('click',function(e){
    if(!e.target.closest('.dd'))closeAll();
    if(header&&e.target.closest('.menu a')){
      header.classList.remove('open');
      if(menuBtn)menuBtn.setAttribute('aria-expanded','false');
      closeAll();
    }
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){closeAll();if(header)header.classList.remove('open')}
  });

  // Hobbies: open the section named in the link (#learning, #ai, #music, #writing)
  function openHash(){
    if(!location.hash)return;
    var el=document.getElementById(location.hash.slice(1));
    if(el&&el.tagName==='DETAILS'){
      var p=el;
      while(p){if(p.tagName==='DETAILS')p.open=true;p=p.parentElement}
      setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'start'})},60);
    }
  }
  openHash();
  window.addEventListener('hashchange',openHash);

  // Load YouTube's player script once, only when a song is opened
  var ytQueue=[],ytLoading=false;
  function loadYT(cb){
    if(window.YT&&YT.Player)return cb();
    ytQueue.push(cb);
    if(ytLoading)return;
    ytLoading=true;
    window.onYouTubeIframeAPIReady=function(){ytQueue.forEach(function(f){f()});ytQueue=[]};
    var t=document.createElement('script');
    t.src='https://www.youtube.com/iframe_api';
    document.head.appendChild(t);
  }

  // Music: each song opens an embedded YouTube player
  var list=document.getElementById('song-list');
  if(list&&typeof SONGS!=='undefined'){
    var ytId=function(s){
      var m=String(s).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
      return m?m[1]:String(s).trim();
    };
    SONGS.forEach(function(s){
      var d=document.createElement('details');
      d.className='song';
      var sm=document.createElement('summary');
      var t=document.createElement('span');
      t.textContent=s.title;
      var a=document.createElement('span');
      a.className='artist';
      a.textContent=s.artist||'';
      t.appendChild(a);
      sm.appendChild(t);
      var box=document.createElement('div');
      box.className='player';
      d.appendChild(sm);d.appendChild(box);
      var player=null;
      d.addEventListener('toggle',function(){
        if(d.open){
          list.querySelectorAll('details.song[open]').forEach(function(o){if(o!==d)o.open=false});
          var id=ytId(s.id);
          var holder=document.createElement('div');
          box.appendChild(holder);
          loadYT(function(){
            player=new YT.Player(holder,{
              videoId:id,
              playerVars:{autoplay:1,rel:0,playsinline:1},
              events:{onError:function(){
                box.innerHTML='<p class="player-err">This video can\u2019t be played inside the website (the owner may have turned off embedding). <a href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer">Watch it on YouTube</a> or choose another upload of the song.</p>';
              }}
            });
          });
        }else{
          if(player&&player.destroy)player.destroy();
          player=null;
          box.innerHTML='';
        }
      });
      list.appendChild(d);
    });
  }

  // Human cursor: a little figure whose pointing fingertip is the real pointer
  if(!matchMedia('(hover: hover) and (pointer: fine)').matches)return;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var man=document.createElement('div');
  man.className='cursor-man';
  man.setAttribute('aria-hidden','true');
  man.innerHTML='<svg viewBox="0 0 40 64">'+
    '<g class="armL"><line class="limb" x1="20" y1="22" x2="20" y2="38"/></g>'+
    '<g class="legL"><line class="limb" x1="20" y1="38" x2="20" y2="58"/></g>'+
    '<line class="limb" x1="20" y1="17" x2="20" y2="38"/>'+
    '<circle class="head" cx="20" cy="10" r="7"/>'+
    '<line class="scarf" x1="15" y1="19" x2="25" y2="19"/>'+
    '<g class="legR"><line class="limb" x1="20" y1="38" x2="20" y2="58"/></g>'+
    '<line class="limb pa" x1="20" y1="22" x2="33" y2="22"/>'+
    '<g class="hand"><circle class="knob" cx="33" cy="22" r="3"/><line class="limb fing" x1="33" y1="22" x2="39" y2="22"/></g>'+
  '</svg>';
  document.body.appendChild(man);
  document.documentElement.classList.add('has-man');

  var q=function(s){return man.querySelector(s)};
  var armL=q('.armL'),legL=q('.legL'),legR=q('.legR'),pa=q('.pa'),hand=q('.hand');
  var tx=0,ty=0,cx=0,cy=0,phase=0,amp=0,dir=1,lean=0,hot=false,seen=false,clickT=-1e3;

  document.addEventListener('mousemove',function(e){
    tx=e.clientX;ty=e.clientY;
    if(!seen){seen=true;cx=tx;cy=ty;man.classList.add('on')}
    var t=e.target.closest&&e.target.closest('a,button,summary,[tabindex]');
    hot=!!t;man.classList.toggle('hot',hot);
  });
  document.addEventListener('mousedown',function(){clickT=performance.now()});
  document.addEventListener('mouseleave',function(){man.classList.remove('on')});
  document.addEventListener('mouseenter',function(){if(seen)man.classList.add('on')});

  function rot(el,deg,y){el.setAttribute('transform','rotate('+deg.toFixed(1)+' 20 '+y+')')}

  function frame(now){
    var dx=tx-cx,dy=ty-cy;
    cx+=dx*(calm?1:.35);cy+=dy*(calm?1:.35);
    var speed=Math.hypot(dx,dy);
    if(Math.abs(dx)>.6)dir=dx>0?1:-1;
    var target=calm?0:Math.min(38,speed*2.2);
    amp+=(target-amp)*.2;
    phase+=.12+Math.min(speed,40)*.012;
    var s=Math.sin(phase)*amp;
    lean+=(Math.max(-10,Math.min(10,dx*.5))-lean)*.2;
    rot(legL,s,38);rot(legR,-s,38);rot(armL,-s*.8,22);

    // pointing hand: taps over links and buttons, pokes on click
    var poke=0;
    if(!calm){
      if(hot)poke+=1.5+Math.sin(now*.02)*1.5;
      var k=(now-clickT)/220;
      if(k>=0&&k<1)poke+=Math.sin(k*Math.PI)*5;
    }
    pa.setAttribute('x2',(33+poke).toFixed(1));
    hand.setAttribute('transform','translate('+poke.toFixed(1)+' 0)');

    man.style.transform='translate('+(cx-29.25).toFixed(1)+'px,'+(cy-16.5).toFixed(1)+'px) rotate('+lean.toFixed(1)+'deg) scaleX('+dir+')';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
