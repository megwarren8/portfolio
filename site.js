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

/* the Picture This panel: a finger taps Reveal the scene, then Describe this figure, and each opens */
(function(){
 var demo=document.querySelector('.reader .demo');if(!demo)return;
 var inn=demo.querySelector('.demo-in'),sc=document.getElementById('sc'),st=[].slice.call(demo.querySelectorAll('.st')),tap=document.getElementById('tap');
 var R=['61.15%','107.7%','107.7%'],Y=[0,38.08,91.9];
 function show(n){st.forEach(function(e,i){e.classList.toggle('on',i===n)});inn.style.setProperty('--r',R[n]);sc.style.transform='translateY(-'+Y[n]+'cqi)'}
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){show(1);return}
 var T=[],run=false;
 function at(ms,fn){T.push(setTimeout(fn,ms))}
 function go(x,y){tap.style.left=x+'cqi';tap.style.top=y+'cqi'}
 function press(){tap.classList.add('press');setTimeout(function(){tap.classList.remove('press')},170)}
 function loop(){
  show(0);tap.classList.remove('vis');go(84,96);
  at(900,function(){tap.classList.add('vis');go(44.4,48.3)});
  at(1900,press);at(2050,function(){show(1)});
  at(4700,function(){go(44.4,89.4)});
  at(5700,press);at(5850,function(){show(2)});
  at(8200,function(){go(84,96)});
  at(8800,function(){tap.classList.remove('vis')});
  at(12400,loop);
 }
 function stop(){T.forEach(clearTimeout);T=[];run=false}
 function start(){if(!run){run=true;loop()}}
 if('IntersectionObserver' in window){new IntersectionObserver(function(es){es[0].isIntersecting?start():stop()},{threshold:.3}).observe(demo)}else start();
})();
