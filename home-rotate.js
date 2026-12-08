/* home-rotate.js: the changing word in the home headline ("Interactive resources that make ____ more enjoyable.").
   The page ships its resting sentence as plain text: "...that make your day to day more enjoyable." That is what search
   engines, no-JS visitors, reduced-motion visitors and screen readers get. This file then runs the word list twice
   (about 1.3 s a word: 1.0 s still, 0.3 s roll) and lands back on "your day to day", where it rests.
   It does nothing under prefers-reduced-motion. While it runs: a visible Pause/Play pill (WCAG 2.2.2) and it pauses
   while the pointer is over the headline. After the landing the pill gives way to a quiet Replay button.
   The rolling words live in CSS (data-w plus ::before), not in the text, so the headline's text stays one clean sentence.
   Screen readers get the resting phrase once (a visually hidden copy); the rolling words are aria-hidden, no live region. */
(function(){
 'use strict';
 var h=document.getElementById('h1'),host=h&&h.querySelector('[data-rotate-word]'),bar=document.getElementById('rw-bar');
 if(!host||!bar)return;
 var mq=matchMedia('(prefers-reduced-motion:reduce)');
 if(mq.matches)return;
 var REST=host.textContent.trim(),
     WORDS=['learning','teaching','training','onboarding','rehearsing','painting','crafting','branding','marketing','outreach','prospecting'],
     PASSES=2,HOLD=1300,ROLL=300,
     items=[REST].concat(WORDS),els=[],seq=[],pos=0,cur=0,timer=null,userPaused=false,hover=false,seen=true,done=false;
 var sr=document.createElement('span');sr.className='sr';sr.textContent=REST;
 host.textContent='';host.appendChild(sr);
 items.forEach(function(w,k){var s=document.createElement('span');s.className='rw-w'+(k===0?' on':'');s.setAttribute('data-w',w);s.setAttribute('aria-hidden','true');host.appendChild(s);els.push(s)});
 for(var p=0;p<PASSES;p++)for(var k=1;k<items.length;k++)seq.push(k);
 seq.push(0);
 var btn=document.createElement('button');btn.type='button';btn.className='rw-ctl';btn.setAttribute('aria-pressed','false');btn.setAttribute('aria-label','Pause the changing word in the headline');
 btn.innerHTML='<svg class="ic lp-pause" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect></svg><svg class="ic lp-play" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"></path></svg><span class="rw-t">Pause</span>';
 var rep=document.createElement('button');rep.type='button';rep.className='rw-replay';rep.textContent='Replay';rep.hidden=true;rep.setAttribute('aria-label','Replay the changing words in the headline');
 bar.appendChild(btn);bar.appendChild(rep);
 function step(){
  var a=els[cur],n=seq[pos],b=els[n];
  a.classList.remove('on');a.classList.add('out');b.classList.remove('out');b.classList.add('on');
  setTimeout(function(){a.classList.remove('out')},ROLL+60);
  cur=n;pos++;
  if(pos>=seq.length)land();
 }
 function land(){done=true;sync();btn.hidden=true;rep.hidden=false}
 function should(){return !done&&!userPaused&&!hover&&seen&&!document.hidden&&!mq.matches}
 function sync(){if(should()){if(!timer)timer=setInterval(step,HOLD)}else if(timer){clearInterval(timer);timer=null}}
 btn.addEventListener('click',function(){userPaused=!userPaused;btn.setAttribute('aria-pressed',String(userPaused));btn.querySelector('.rw-t').textContent=userPaused?'Play':'Pause';btn.setAttribute('aria-label',userPaused?'Play the changing word in the headline':'Pause the changing word in the headline');sync()});
 rep.addEventListener('click',function(){done=false;pos=0;userPaused=false;btn.setAttribute('aria-pressed','false');btn.querySelector('.rw-t').textContent='Pause';btn.hidden=false;rep.hidden=true;btn.focus();sync()});
 h.addEventListener('mouseenter',function(){hover=true;sync()});h.addEventListener('mouseleave',function(){hover=false;sync()});
 document.addEventListener('visibilitychange',sync);
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting;sync()},{threshold:0}).observe(h);
 function stopAll(){if(mq.matches){clearInterval(timer);timer=null;els.forEach(function(e,k){e.className='rw-w'+(k===0?' on':'')});cur=0;pos=0;btn.hidden=true;rep.hidden=true}else{btn.hidden=done;rep.hidden=!done;sync()}}
 if(mq.addEventListener)mq.addEventListener('change',stopAll);
 sync();
})();
