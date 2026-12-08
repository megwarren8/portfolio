/* components.js: the pieces every page shares, in one file so they cannot drift.
   1. The contact form. One template, one validator, one endpoint. It shows up as a dialog
      (any button with data-start) and as the open form inside a Work with me card
      (any element with data-contact-form). The Worker lives at contact.megan-warren.com.
   2. The Menu button and its side panel, listing the whole site. */
(function(){
 'use strict';
 var ENDPOINT='https://contact.megan-warren.com',
     LINKEDIN='https://www.linkedin.com/in/megan-warren-boston/',
     MAIL='contact'+'@'+'megan-warren.com',
     PROMISE='You’ll hear back from me in 1 to 2 days at the email you provided.',PROMISE_BELOW='You’ll hear back from me in 1 to 2 days at the email you provide below.',
          X='<svg class="ic" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
 var path=location.pathname.replace(/index\.html$/,'');
 var PAGE=path==='/'?'home':path.indexOf('/manuals')===0?'manuals':path.indexOf('/custom-tools')===0?'custom-tools':'other';

 /* ---------- the form ---------- */
 /* FORM_KINDS: the choices in "What can I create for you?", grouped. One list; the Worker's KINDS in worker/src/index.js must hold
    the same values (a Worker test compares them). Plural, parallel nouns, so each reads as an answer to the question. */
 var FORM_KINDS=[
  ['Guides and training',['Training manuals and guides','Onboarding materials','How-to guides and help articles','Lessons, curricula, and study guides']],
  ['Tools and websites',['Small web tools and calculators','Interactive resources (practice sets, quizzes, games)','Websites and landing pages']],
  ['Presentations and brand',['Presentations and slide decks','Marketing and branding materials']],
  ['Something else',['Something else, such as tutoring','Not sure yet']]];
 function formHTML(inDialog){
  var opts='<option value="" disabled selected>Choose one</option>'+FORM_KINDS.map(function(g){return '<optgroup label="'+g[0]+'">'+g[1].map(function(k){return '<option value="'+k+'">'+k+'</option>'}).join('')+'</optgroup>'}).join('');
  return '<div class="sd-body">'+
   (inDialog?'<p class="sd-lede"></p>':'')+
   '<div class="cf-grid"><label class="sd-f"><span>Your name</span><input name="name" type="text" autocomplete="name" required maxlength="120"></label>'+
   '<label class="sd-f"><span>Your email</span><input name="email" type="email" autocomplete="email" inputmode="email" required maxlength="200"></label></div>'+
   '<label class="sd-f"><span>What can I create for you?</span><select name="kind" required>'+opts+'</select><span class="sd-chosen" aria-hidden="true" hidden></span></label>'+
   '<label class="sd-f"><span>Tell me more</span><textarea name="what" rows="4" required maxlength="3000" placeholder="Who it is for and what it should do"></textarea></label>'+
   '<label class="sd-f"><span>When would you like it? <i>(optional)</i></span><input name="when" type="text" maxlength="160" placeholder="A date, a season, or no rush"></label>'+
   '<div class="sd-hp" aria-hidden="true"><label>Leave this empty<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>'+
   '<p class="sd-err" role="alert" hidden></p>'+
   '<div class="sd-act"><button class="btn" type="submit">Send</button>'+
   (inDialog?'<a class="btn alt" href="'+LINKEDIN+'" rel="me">Message me on LinkedIn instead</a>':'')+'</div></div>'+
   '<div class="sd-done" hidden role="status" tabindex="-1"><p class="sd-ok"></p>'+
   (inDialog?'<button class="btn" type="button" data-close>Close</button>':'')+'</div>';
 }

 /* wire one form element: validation, the post, the error and success states */
 function wire(f,getSource,onDone){
  var body=f.querySelector('.sd-body'),done=f.querySelector('.sd-done'),err=f.querySelector('.sd-err'),btn=f.querySelector('button[type=submit]'),ok=f.querySelector('.sd-ok'),t0=Date.now();
  ok.textContent='Sent. '+PROMISE;
  /* a closed native select cannot wrap: when the chosen text is wider than the box, show it in full right below (screen readers already read the select itself) */
  var ksel=f.elements.kind,kout=f.querySelector('.sd-chosen');
  function showChosen(){if(!ksel||!kout)return;var t=ksel.value;if(!t){kout.hidden=true;return}var cs=getComputedStyle(ksel),cv=showChosen.cv||(showChosen.cv=document.createElement('canvas').getContext('2d'));cv.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;var inner=ksel.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);if(cv.measureText(t).width>inner){kout.textContent=t;kout.hidden=false}else kout.hidden=true}
  if(ksel){ksel.addEventListener('change',showChosen);addEventListener('resize',showChosen);setTimeout(showChosen,0)}
  function v(k){var e=f.elements[k];return e?(e.value||'').trim():''}
  function reset(){body.hidden=false;done.hidden=true;err.hidden=true;err.textContent='';btn.disabled=false;btn.textContent='Send';t0=Date.now()}
  function fail(msg,fallback){
   err.textContent='';err.appendChild(document.createTextNode(msg));
   if(fallback){
    var L=['Name: '+v('name'),'Email: '+v('email')];if(v('org'))L.push('Organization: '+v('org'));L.push('Needs: '+v('kind'),'','What it should do or cover:',v('what'));if(v('when'))L.push('','When: '+v('when'));
    err.appendChild(document.createTextNode(' You can '));
    var a=document.createElement('a');a.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Project: '+v('kind'))+'&body='+encodeURIComponent(L.join('\r\n'));a.textContent='send it from your email app';err.appendChild(a);
    err.appendChild(document.createTextNode(' or message me on LinkedIn.'));
   }
   err.hidden=false;btn.disabled=false;btn.textContent='Send';
  }
  f.addEventListener('submit',function(e){
   e.preventDefault();err.hidden=true;
   if(!v('name')){fail('Add your name.');f.elements.name.focus();return}
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))){fail('Add an email address I can reply to.');f.elements.email.focus();return}
   if(!v('kind')){fail('Choose what I can create for you.');f.elements.kind.focus();return}
   if(!v('what')){fail('Add a sentence about what you need.');f.elements.what.focus();return}
   btn.disabled=true;btn.textContent='Sending';
   var data={name:v('name'),email:v('email'),org:v('org'),kind:v('kind'),what:v('what'),when:v('when'),website:v('website'),source:getSource(),elapsed:Date.now()-t0};
   fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
    .then(function(r){return r.json().then(function(j){return{ok:r.ok&&j.ok,status:r.status}},function(){return{ok:false,status:r.status}})})
    .then(function(res){
     if(res.ok){body.hidden=true;done.hidden=false;f.reset();done.focus();if(onDone)onDone();return}
     fail(res.status===400?'Check your name, email, and message, then try again.':'That did not send.',res.status!==400);
    },function(){fail('That did not send.',true)});
  });
  return reset;
 }

 /* the dialog, built once and opened by any [data-start] button */
 var dlg=null,dlgReset=null,dlgForm=null;
 function buildDialog(){
  dlg=document.createElement('dialog');dlg.id='start';dlg.className='startdlg';dlg.setAttribute('aria-labelledby','start-h');
  dlg.innerHTML='<form class="cf" novalidate><div class="sd-head"><h2 id="start-h">Start a project</h2><button class="sd-x" type="button" data-close aria-label="Close">'+X+'</button></div>'+formHTML(true)+'</form>';
  dlgForm=dlg.querySelector('form');
  dlgForm.querySelector('.sd-lede').textContent='Tell me what you need. '+PROMISE_BELOW;
  document.body.appendChild(dlg);
  dlgReset=wire(dlgForm,function(){return PAGE+':dialog'});
  dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()});
 }
 function openStart(kind){
  if(!dlg)buildDialog();
  if(typeof dlg.showModal!=='function'){location.href='#hire';return}
  dlgReset();
  if(kind)dlgForm.elements.kind.value=kind;
  dlg.showModal();dlgForm.elements.name.focus();
 }
 document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-start]');
  if(!b)return;
  e.preventDefault();openStart(b.getAttribute('data-kind'));
 });

 if(document.querySelector('[data-start]'))buildDialog();

 /* the open form inside a Work with me card: <div data-contact-form data-kind="..." data-labelledby="id"> */
 [].slice.call(document.querySelectorAll('[data-contact-form]')).forEach(function(m){
  var f=document.createElement('form');f.className='cf cf-card';f.noValidate=true;
  var lb=m.getAttribute('data-labelledby');if(lb)f.setAttribute('aria-labelledby',lb);else f.setAttribute('aria-label','Contact form');
  f.innerHTML=formHTML(false);
  var k=m.getAttribute('data-kind');if(k)f.elements.kind.value=k;
  m.appendChild(f);
  wire(f,function(){return PAGE+':work-with-me'});
 });

 /* ---------- the menu ---------- */
 var btn=document.getElementById('menu-btn');
 if(!btn||typeof HTMLDialogElement==='undefined')return;
 var menu=null;
 function li(text,href,cur){return '<li><a href="'+href+'"'+(cur?' aria-current="page"':'')+'>'+text+'</a></li>'}
 function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function build(){
  var pages=[['Home','/','home'],['Manuals','/manuals/','manuals'],['Custom tools','/custom-tools/','custom-tools']];
  var secs=[].slice.call(document.querySelectorAll('main h2[id]')).filter(function(x){return !x.closest('dialog')&&x.id!=='hire'});
  var CHEV='<svg class="ic" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg>';
  var h='<div class="menu-in"><div class="menu-top"><b>Menu</b><button class="menu-x" type="button" data-menu-close aria-label="Close menu">'+X+'</button></div>';
  /* the current page's sections sit nested under its entry, open by default; the other pages stay one line each */
  h+='<nav aria-label="Pages"><h2>Pages</h2><ul>'+pages.map(function(p){
   if(p[2]!==PAGE||!secs.length)return li(p[0],p[1],p[2]===PAGE);
   return '<li class="has-sub"><div class="cur-row"><a href="'+p[1]+'" aria-current="page">'+p[0]+'</a>'+
    '<button class="sub-t" type="button" aria-expanded="true" aria-controls="menu-secs" aria-label="Sections on this page">'+CHEV+'</button></div>'+
    '<ul class="sub" id="menu-secs">'+secs.map(function(x){return li(esc(x.textContent.trim()),'#'+x.id)}).join('')+'</ul></li>';
  }).join('')+li('Canvas course pages','/manuals/#canvas')+li('Making STEM Make Sense (free books)','https://books.megan-warren.com/')+'</ul></nav>';
  var hire=document.getElementById('hire');
  h+='<nav aria-label="Work with me"><h2>Work with me</h2><ul>'+li('Go to the contact form',hire?'#hire':'/#hire')+'<li><button type="button" data-menu-start>Start a project</button></li>'+
     li('My resume (one-page PDF)','/Megan-Warren-Resume.pdf')+li('Message me on LinkedIn',LINKEDIN)+'<li><a href="mailto:'+MAIL+'" aria-label="Email Megan Warren at '+MAIL+'">'+MAIL+'</a></li>'+'</ul></nav></div>';
  menu=document.createElement('dialog');menu.className='menu';menu.id='site-menu';menu.setAttribute('aria-label','Site menu');
  menu.innerHTML=h;document.body.appendChild(menu);
  menu.addEventListener('click',function(e){
   var t=e.target;
   if(t===menu||t.closest('[data-menu-close]')){menu.close();return}
   if(t.closest('[data-menu-start]')){menu.close();openStart();return}
   var tg=t.closest('.sub-t');
   if(tg){var sub=menu.querySelector('#menu-secs'),open=tg.getAttribute('aria-expanded')==='true';tg.setAttribute('aria-expanded',String(!open));sub.hidden=open;return}
   var a=t.closest('a');if(a)menu.close();
  });
  menu.addEventListener('close',function(){
   btn.setAttribute('aria-expanded','false');fab.setAttribute('aria-expanded','false');document.documentElement.classList.remove('menu-open');
   (fab.hidden?btn:opener).focus();
  });
 }
 /* a second Menu button that floats at the top right once the header has scrolled away, so the panel (and the
    current-section marker in it) is reachable from anywhere on the page */
 var fab=document.createElement('button');fab.type='button';fab.className='menu-fab';fab.hidden=true;
 fab.setAttribute('aria-label','Menu');fab.setAttribute('aria-expanded','false');fab.setAttribute('aria-controls','site-menu');fab.setAttribute('aria-haspopup','dialog');
 fab.innerHTML=btn.innerHTML;
 var hdr=document.querySelector('header'),opener=btn;
 /* right after the header in the DOM, so it is the first Tab stop after the header while it shows */
 if(hdr)hdr.insertAdjacentElement('afterend',fab);else document.body.appendChild(fab);
 /* shown only while the header is off screen, and never while the form card or the footer is on screen
    (so it cannot cover a field, the Send button or a footer link) */
 if(hdr&&'IntersectionObserver' in window){
  var seen=new Map();
  var io=new IntersectionObserver(function(es){es.forEach(function(e){seen.set(e.target,e.isIntersecting)});fab.hidden=false;seen.forEach(function(v){if(v)fab.hidden=true})});
  [hdr,document.querySelector('.contact'),document.querySelector('footer')].forEach(function(e){if(e)io.observe(e)});
 }
 function openMenu(from){
  opener=from;
  if(!menu)build();
  from.setAttribute('aria-expanded','true');
  /* mark the section the reader is in: the last heading that has reached the upper part of the screen */
  var here=null;[].slice.call(document.querySelectorAll('main h2[id]')).forEach(function(x){if(x.getBoundingClientRect().top<innerHeight*.4)here=x.id});
  [].slice.call(menu.querySelectorAll('.sub a')).forEach(function(a){if(a.getAttribute('href')==='#'+here)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  document.documentElement.classList.add('menu-open');
  menu.showModal();menu.querySelector('[data-menu-close]').focus();
 }
 btn.addEventListener('click',function(){openMenu(btn)});
 fab.addEventListener('click',function(){openMenu(fab)});
})();
