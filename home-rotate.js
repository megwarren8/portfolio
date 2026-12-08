/* home-rotate.js: the rotating word in the home headline ("Interactive resources that make ____ more enjoyable.").
   The page ships "learning" as plain text, so search engines and no-JS visitors read one whole sentence.
   This file swaps in a rolling word. It does nothing under prefers-reduced-motion (the word stays "learning"),
   pauses on hover and focus, while the tab or the headline is off screen, and has a visible pause button (WCAG 2.2.2).
   Screen readers get "learning" once (a visually hidden copy); the rolling words are aria-hidden, no live region. */
(function(){
 'use strict';
 var h=document.getElementById('h1'),host=h&&h.querySelector('[data-rotate-word]'),bar=document.getElementById('rw-bar');
 if(!host||!bar)return;
 var mq=matchMedia('(prefers-reduced-motion:reduce)');
 if(mq.matches)return;
 var WORDS=['learning','teaching','training','onboarding','rehearsing','painting','crafting','branding','marketing','outreach','prospecting'],
     HOLD=2000,i=0,timer=null,userPaused=false,hover=false,focus=false,seen=true,els=[],btn=document.createElement('button');
 var sr=document.createElement('span');sr.className='sr';sr.textContent=host.textContent.trim();
 host.textContent='';host.appendChild(sr);
 WORDS.forEach(function(w,k){var s=document.createElement('span');s.className='rw-w'+(k===0?' on':'');s.textContent=w;s.setAttribute('aria-hidden','true');host.appendChild(s);els.push(s)});
 
 btn.type='button';btn.className='rw-ctl';btn.setAttribute('aria-pressed','false');btn.setAttribute('aria-label','Pause the changing word in the headline');
 btn.innerHTML='<svg class="ic lp-pause" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect></svg><svg class="ic lp-play" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"></path></svg><span class="rw-t">Pause</span>';
 bar.appendChild(btn);
 function step(){
  var a=els[i],b=els[(i+1)%els.length];
  a.classList.remove('on');a.classList.add('out');
  b.classList.remove('out');b.classList.add('on');
  i=(i+1)%els.length;
  setTimeout(function(){a.classList.remove('out')},450);
 }
 function should(){return !userPaused&&!hover&&!focus&&seen&&!document.hidden&&!mq.matches}
 function sync(){if(should()){if(!timer)timer=setInterval(step,HOLD)}else if(timer){clearInterval(timer);timer=null}}
 btn.addEventListener('click',function(){userPaused=!userPaused;btn.setAttribute('aria-pressed',String(userPaused));btn.querySelector('.rw-t').textContent=userPaused?'Play':'Pause';btn.setAttribute('aria-label',userPaused?'Play the changing word in the headline':'Pause the changing word in the headline');sync()});
 [h,bar].forEach(function(e){e.addEventListener('mouseenter',function(){hover=true;sync()});e.addEventListener('mouseleave',function(){hover=false;sync()})});
 btn.addEventListener('focus',function(){focus=true;sync()});btn.addEventListener('blur',function(){focus=false;sync()});
 document.addEventListener('visibilitychange',sync);
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting;sync()},{threshold:0}).observe(h);
 function stopAll(){if(mq.matches){clearInterval(timer);timer=null;els.forEach(function(e,k){e.className='rw-w'+(k===0?' on':'')});i=0;btn.hidden=true}else{btn.hidden=false;sync()}}
 if(mq.addEventListener)mq.addEventListener('change',stopAll);
 sync();
})();
