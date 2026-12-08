/* home-rotate.js: the changing word in the home headline ("Interactive resources to make ____ more enjoyable.").

   EDIT THE WORD LIST HERE, in one place. The page itself ships the resting phrase as plain text
   ("...to make your day to day more enjoyable."), which is what search engines, no-JS visitors, reduced-motion
   visitors and screen readers get. This file runs the list once per entry of ROTATE_HOLDS (two passes),
   then lands back on the resting phrase and stays there. It does nothing under prefers-reduced-motion. */
var ROTATE_WORDS=['learning','studying','practicing','teaching','tutoring','explaining','training','onboarding','documenting','planning','presenting','rehearsing','painting','marketing'];
/* How long each word stays, in milliseconds, per pass: both passes at 1.3 s a word, then it lands. */
window.ROTATE_HOLDS=window.ROTATE_HOLDS||[1300,1300];
/* UNDERLINE FITS THE WORD (chosen by Megan 12-08, on by default): true makes the underline fit each word's exact width, with the text after the word sliding to follow.
   Turning it on only adds the class rw-fit to the h1 (styles in index.html); set it to false to go back to the fixed-width underline. */
window.ROTATE_FIT=window.ROTATE_FIT===undefined?true:window.ROTATE_FIT;

/* Controls are invisible until needed (WCAG 2.2.2 is met by a control that is always reachable):
   - mouse: they appear while the pointer is over the headline or the control row;
   - keyboard: Tab reaches the control (it is in the page even while invisible) and it shows when focused;
   - touch: tapping the headline shows them for 3 seconds;
   - tapping or clicking the headline itself pauses or plays; while paused the control stays visible;
   - after the landing, Replay appears the same ways.
   The rolling words are drawn from data-w in CSS, so the headline's text stays one clean sentence, and screen readers
   get the resting phrase once (a visually hidden copy), with no live region. */
(function(){
 'use strict';
 var h=document.getElementById('h1'),host=h&&h.querySelector('[data-rotate-word]'),bar=document.getElementById('rw-bar');
 if(!host||!bar)return;
 var mq=matchMedia('(prefers-reduced-motion:reduce)');
 if(mq.matches)return;
 var REST=host.textContent.trim(),HOLDS=window.ROTATE_HOLDS,PASSES=HOLDS.length,ROLL=300,TOUCH_SHOW=3000,
     items=[REST].concat(ROTATE_WORDS),els=[],seq=[],pos=0,cur=0,timer=null,userPaused=false,seen=true,done=false,hoverIn=false,showT=null;
 var sr=document.createElement('span');sr.className='sr';sr.textContent=REST;
 host.textContent='';host.appendChild(sr);
 items.forEach(function(w,k){var s=document.createElement('span');s.className='rw-w'+(k===0?' on':'');s.setAttribute('data-w',w);s.setAttribute('aria-hidden','true');host.appendChild(s);els.push(s)});
 /* fit variant: measure each word once (hidden measurer, in em so it holds at any font size) and drive --rw-w / --rw-max on the h1 */
 var fitOn=false,FW=[],FMAX=0;
 function fitMeasure(){
  var fs=parseFloat(getComputedStyle(h).fontSize)||16,m=document.createElement('span');
  m.setAttribute('aria-hidden','true');m.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap';
  h.appendChild(m);items.forEach(function(w,k){m.textContent=w;FW[k]=m.getBoundingClientRect().width/fs});h.removeChild(m);
  FMAX=Math.max.apply(null,FW);h.style.setProperty('--rw-max',FMAX.toFixed(3)+'em');fitSet(cur);
 }
 function fitSet(n){if(fitOn)h.style.setProperty('--rw-w',FW[n].toFixed(3)+'em')}
 function fitStart(){
  var line=host.parentNode;
  if(!line.querySelector('.rw-lead')){
   /* wrap the text before and after the word; the spaces stay outside the spans so the gap matches the plain sentence */
   var lead=document.createElement('span'),tail=document.createElement('span');
   lead.className='rw-lead';tail.className='rw-tail';
   while(line.firstChild!==host)lead.appendChild(line.firstChild);
   while(host.nextSibling)tail.appendChild(host.nextSibling);
   lead.textContent=lead.textContent.replace(/\s+$/,'');tail.textContent=tail.textContent.replace(/^\s+/,'');
   line.insertBefore(document.createTextNode(' '),host);line.insertBefore(lead,line.firstChild);
   line.appendChild(document.createTextNode(' '));line.appendChild(tail);
  }
  fitOn=true;fitMeasure();h.classList.add('rw-fit');
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitMeasure);
 }
 function fitStop(){if(!fitOn)return;fitOn=false;h.classList.remove('rw-fit');h.style.removeProperty('--rw-w');h.style.removeProperty('--rw-max')}
 for(var p=0;p<PASSES;p++)for(var k=1;k<items.length;k++)seq.push(k);
 seq.push(0);
 var btn=document.createElement('button');btn.type='button';btn.className='rw-ctl';btn.setAttribute('aria-pressed','false');btn.setAttribute('aria-label','Pause the changing word');
 btn.innerHTML='<svg class="ic lp-pause" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect></svg><svg class="ic lp-play" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"></path></svg><span class="rw-t">Pause</span>';
 var rep=document.createElement('button');rep.type='button';rep.className='rw-ctl rw-replay';rep.setAttribute('aria-label','Replay the changing word');rep.hidden=true;
 rep.innerHTML='<svg class="ic" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"></path></svg><span class="rw-t">Replay</span>';
 bar.appendChild(btn);bar.appendChild(rep);h.classList.add('rw-live');
 if(window.ROTATE_FIT)fitStart();else h.classList.remove('rw-fit');
 function kbFocus(){var a=document.activeElement;return !!(a&&bar.contains(a)&&a.matches&&a.matches(':focus-visible'))}
 function reveal(ms){bar.classList.add('show');clearTimeout(showT);if(ms)showT=setTimeout(function(){if(!hoverIn&&!userPaused&&!kbFocus())bar.classList.remove('show')},ms)}
 function unreveal(){clearTimeout(showT);showT=setTimeout(function(){if(!hoverIn&&!userPaused&&!kbFocus())bar.classList.remove('show')},500)}
 function step(){
  var a=els[cur],n=seq[pos],b=els[n];
  a.classList.remove('on');a.classList.add('out');b.classList.remove('out');b.classList.add('on');
  setTimeout(function(){a.classList.remove('out')},ROLL+60);
  cur=n;fitSet(n);pos++;
  if(pos>=seq.length)land();
 }
 function land(){done=true;h.classList.remove('rw-live');sync();btn.hidden=true;rep.hidden=false}
 function should(){return !done&&!userPaused&&seen&&!document.hidden&&!mq.matches}
 function delay(){return HOLDS[Math.min(Math.floor(pos/ROTATE_WORDS.length),HOLDS.length-1)]}
 function tick(){timer=null;step();if(should())timer=setTimeout(tick,delay())}
 function sync(){if(should()){if(!timer)timer=setTimeout(tick,delay())}else if(timer){clearTimeout(timer);timer=null}}
 function setPaused(v){userPaused=v;btn.setAttribute('aria-pressed',String(v));btn.querySelector('.rw-t').textContent=v?'Play':'Pause';btn.setAttribute('aria-label',v?'Play the changing word':'Pause the changing word');if(v)reveal();else reveal(TOUCH_SHOW);sync()}
 btn.addEventListener('click',function(){setPaused(!userPaused)});
 rep.addEventListener('click',function(){done=false;pos=0;h.classList.add('rw-live');btn.hidden=false;rep.hidden=true;setPaused(false);btn.focus();sync()});
 /* the headline itself: a click or tap toggles pause and play (a drag that selects text does not) */
 h.addEventListener('click',function(){if(done){reveal(TOUCH_SHOW);return}var sel=window.getSelection&&String(window.getSelection());if(sel)return;setPaused(!userPaused)});
 /* mouse: show while over the headline or the control row */
 [h,bar].forEach(function(e){e.addEventListener('pointerenter',function(ev){if(ev.pointerType==='mouse'||ev.pointerType==='pen'){hoverIn=true;reveal()}});e.addEventListener('pointerleave',function(ev){if(ev.pointerType==='mouse'||ev.pointerType==='pen'){hoverIn=false;unreveal()}})});
 /* touch: a tap shows the controls for 3 seconds (the click handler above also toggles) */
 h.addEventListener('pointerdown',function(ev){if(ev.pointerType==='touch')reveal(TOUCH_SHOW)});
 /* keyboard: focus shows, blur hides again */
 bar.addEventListener('focusin',function(){reveal()});bar.addEventListener('focusout',function(){unreveal()});
 document.addEventListener('visibilitychange',sync);
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting;sync()},{threshold:0}).observe(h);
 function stopAll(){if(mq.matches){fitStop();clearTimeout(timer);timer=null;els.forEach(function(e,k){e.className='rw-w'+(k===0?' on':'')});cur=0;pos=0;btn.hidden=true;rep.hidden=true;h.classList.remove('rw-live')}else{if(window.ROTATE_FIT&&!fitOn)fitStart();btn.hidden=done;rep.hidden=!done;if(!done)h.classList.add('rw-live');sync()}}
 if(mq.addEventListener)mq.addEventListener('change',stopAll);
 sync();
})();
