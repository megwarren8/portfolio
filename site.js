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

/* project form: a native dialog; sending builds an email in the visitor's own mail app */
(function(){
 var d=document.getElementById('start'),f=document.getElementById('startform');
 if(!d||!f||typeof d.showModal!=='function')return;
 var err=document.getElementById('sd-err');
 document.querySelectorAll('[data-start]').forEach(function(b){b.addEventListener('click',function(){err.hidden=true;var k=b.getAttribute('data-kind');if(k&&f.elements.kind)f.elements.kind.value=k;d.showModal();var n=f.elements.name;if(n)n.focus()})});
 d.querySelectorAll('[data-close]').forEach(function(b){b.addEventListener('click',function(){d.close()})});
 d.addEventListener('click',function(e){if(e.target===d)d.close()});
 f.addEventListener('submit',function(e){
  e.preventDefault();
  var v=function(k){return (f.elements[k].value||'').trim()};
  if(!v('name')||!v('what')){err.hidden=false;(v('name')?f.elements.what:f.elements.name).focus();return}
  err.hidden=true;
  var L=['Name: '+v('name')];
  if(v('org'))L.push('Organization: '+v('org'));
  L.push('Needs: '+v('kind'),'','What it should do or cover:',v('what'));
  if(v('when'))L.push('','When: '+v('when'));
  location.href='mailto:contact@megan-warren.com?subject='+encodeURIComponent('Project: '+v('kind'))+'&body='+encodeURIComponent(L.join('\r\n'));
  d.close();
 });
})();

/* the open-book panel: pages from the Trigonometry EPUB turn one after another */
(function(){
 var book=document.querySelector('.reader .book');
 if(!book||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 var order=[].slice.call(book.querySelectorAll('.pg')),n=order.length,t=null,busy=false;
 function z(){order.forEach(function(p,i){p.style.zIndex=n-i})}
 function turn(){
  if(busy||document.hidden)return;busy=true;var top=order[0];top.classList.add('turn');
  setTimeout(function(){top.style.transition='none';top.classList.remove('turn');order.push(order.shift());z();void top.offsetWidth;top.style.transition='';busy=false},1000);
 }
 function start(){if(!t)t=setInterval(turn,4300)}
 function stop(){clearInterval(t);t=null}
 if('IntersectionObserver' in window){new IntersectionObserver(function(es){es[0].isIntersecting?start():stop()},{threshold:.35}).observe(book)}else start();
})();
