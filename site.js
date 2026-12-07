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

/* project form: a native dialog that posts to /api/contact (a Pages Function that emails Megan) */
(function(){
 var d=document.getElementById('start'),f=document.getElementById('startform');
 if(!d||!f||typeof d.showModal!=='function')return;
 var err=document.getElementById('sd-err'),body=document.getElementById('sd-body'),done=document.getElementById('sd-done'),btn=document.getElementById('sd-send'),t0=0;
 function reset(){body.hidden=false;done.hidden=true;err.hidden=true;err.textContent='';btn.disabled=false;btn.textContent='Send'}
 document.querySelectorAll('[data-start]').forEach(function(b){b.addEventListener('click',function(){reset();var k=b.getAttribute('data-kind');if(k&&f.elements.kind)f.elements.kind.value=k;t0=Date.now();d.showModal();f.elements.name.focus()})});
 d.querySelectorAll('[data-close]').forEach(function(b){b.addEventListener('click',function(){d.close()})});
 d.addEventListener('click',function(e){if(e.target===d)d.close()});
 function v(k){return (f.elements[k].value||'').trim()}
 function fail(msg,fallback){
  err.textContent='';err.appendChild(document.createTextNode(msg));
  if(fallback){
   var L=['Name: '+v('name'),'Email: '+v('email')];if(v('org'))L.push('Organization: '+v('org'));L.push('Needs: '+v('kind'),'','What it should do or cover:',v('what'));if(v('when'))L.push('','When: '+v('when'));
   err.appendChild(document.createTextNode(' You can '));
   var a=document.createElement('a');a.href='mailto:contact@megan-warren.com?subject='+encodeURIComponent('Project: '+v('kind'))+'&body='+encodeURIComponent(L.join('\r\n'));a.textContent='send it from your email app';err.appendChild(a);
   err.appendChild(document.createTextNode(' or message me on LinkedIn.'));
  }
  err.hidden=false;btn.disabled=false;btn.textContent='Send';
 }
 f.addEventListener('submit',function(e){
  e.preventDefault();err.hidden=true;
  if(!v('name')){fail('Add your name.');f.elements.name.focus();return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))){fail('Add an email address I can reply to.');f.elements.email.focus();return}
  if(!v('what')){fail('Add a sentence about what you need.');f.elements.what.focus();return}
  btn.disabled=true;btn.textContent='Sending';
  var data={name:v('name'),email:v('email'),org:v('org'),kind:v('kind'),what:v('what'),when:v('when'),website:v('website'),elapsed:Date.now()-t0};
  fetch('https://contact.megan-warren.com',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
   .then(function(r){return r.json().then(function(j){return{ok:r.ok&&j.ok,status:r.status}},function(){return{ok:false,status:r.status}})})
   .then(function(res){
    if(res.ok){body.hidden=true;done.hidden=false;f.reset();done.focus();return}
    fail(res.status===400?'Check your name, email, and message, then try again.':'That did not send.',res.status!==400);
   },function(){fail('That did not send.',true)});
 });
})();
/* the reader panel: real EPUB pages; a finger taps things open, then the page turns */
(function(){
 var pgs=document.getElementById('pgs'),tap=document.getElementById('tap');if(!pgs||!tap)return;
 var order=[].slice.call(pgs.querySelectorAll('.pgx')),n=order.length;
 function imgs(p){return [].slice.call(p.querySelectorAll('img'))}
 function show(p,k){imgs(p).forEach(function(e,i){e.classList.toggle('on',i===k)})}
 function z(){order.forEach(function(p,i){p.style.zIndex=n-i})}
 function taps(p){return (p.getAttribute('data-taps')||'').split(';').map(function(s){var a=s.split(',');return[+a[0],+a[1]]})}
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){show(order[0],1);return}
 var live=0,run=false;
 function wait(ms,id){return new Promise(function(r){setTimeout(function(){r(id===live)},ms)})}
 function go(x,y){tap.style.left=x+'cqi';tap.style.top=y+'cqi'}
 async function cycle(id){
  while(id===live){
   var p=order[0],t=taps(p);
   imgs(order[0]).forEach(function(e,i){e.classList.toggle('on',i===0)});
   tap.classList.remove('vis');go(84,96);
   if(!await wait(700,id))return;
   for(var k=0;k<t.length;k++){
    tap.classList.add('vis');go(t[k][0],t[k][1]);
    if(!await wait(950,id))return;
    tap.classList.add('press');
    if(!await wait(170,id))return;tap.classList.remove('press');
    show(p,k+1);
    if(!await wait(k<t.length-1?1700:2500,id))return;
   }
   tap.classList.remove('vis');
   if(!await wait(300,id))return;
   p.classList.add('turn');
   if(!await wait(1000,id))return;
   p.style.transition='none';p.classList.remove('turn');order.push(order.shift());z();void p.offsetWidth;p.style.transition='';
   show(p,0);
  }
 }
 function start(){if(!run){run=true;live++;cycle(live)}}
 function stop(){run=false;live++}
 if('IntersectionObserver' in window){new IntersectionObserver(function(es){es[0].isIntersecting?start():stop()},{threshold:.3}).observe(pgs)}else start();
})();
