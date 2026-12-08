/* site.js: the day/night switch (the fleet's own, same "theme" key as every page) and the project timeline that draws itself in. */
(function(){
 var r=document.documentElement,b=document.getElementById('tog');
 function sync(){var d=r.dataset.theme==='dark';if(b){b.setAttribute('aria-checked',d);b.title=d?'Turn off night mode':'Turn on night mode'}document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute('content',d?'#1F1535':'#FBF7FC')})}
 if(b){b.addEventListener('click',function(){var n=r.dataset.theme==='dark'?'light':'dark';r.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}sync()});}
 addEventListener('storage',function(e){if(e.key==='theme'){r.dataset.theme=e.newValue==='dark'?'dark':'light';sync()}});
 sync();
 var tl=document.getElementById('tl');
 if(tl&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);tl.classList.add('reset');tl.style.setProperty('--p',0);void tl.offsetWidth;tl.classList.remove('reset');requestAnimationFrame(function(){tl.style.setProperty('--p',1)})})},{threshold:.3});
  io.observe(tl);
 }
})();

/* the reader panel: a muted loop of the free web book (scroll, tap Reveal the scene, tap I have an answer).
   Plays only while on screen, never under reduced motion (the poster stays as the still), and the person can pause it. */
(function(){
 var v=document.getElementById('bookloop'),b=document.getElementById('loopbtn');if(!v)return;
 var still=matchMedia('(prefers-reduced-motion:reduce)'),paused=false,seen=false;
 function label(){if(!b)return;b.setAttribute('aria-pressed',String(paused));b.querySelector('.sr').textContent=paused?'Play the demo':'Pause the demo'}
 function play(){if(still.matches||paused||!seen)return;var r=v.play();if(r&&r.catch)r.catch(function(){})}
 if(b&&!still.matches){b.hidden=false;label();b.addEventListener('click',function(){paused=!paused;label();if(paused)v.pause();else play()})}
 still.addEventListener&&still.addEventListener('change',function(){if(still.matches){v.pause();if(b)b.hidden=true}else{if(b){b.hidden=false;label()}play()}});
 if('IntersectionObserver' in window){new IntersectionObserver(function(es){seen=es[0].isIntersecting;if(seen)play();else v.pause()},{threshold:.3}).observe(v)}else{seen=true;play()}
})();
