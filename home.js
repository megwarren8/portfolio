const r=document.documentElement,b=document.getElementById('tog');
function sync(){const d=r.dataset.theme==='dark';b.setAttribute('aria-checked',d);b.title=d?'Turn off night mode':'Turn on night mode';document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content',d?'#1F1535':'#FBF7FC'))}
b.onclick=()=>{const n=r.dataset.theme==='dark'?'light':'dark';r.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}sync()};
addEventListener('storage',e=>{if(e.key==='theme'){r.dataset.theme=e.newValue==='dark'?'dark':'light';sync()}});
sync();
if(location.hash.indexOf('dark')>-1){r.dataset.theme='dark';sync()}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!reduce&&'IntersectionObserver' in window){
 const nums=document.getElementById('nums-list'),tl=document.getElementById('tl');
 const run=b=>{const to=+b.dataset.to,t0=performance.now(),d=1100;b.textContent='0';const f=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);b.textContent=Math.round(to*e).toLocaleString('en-US');if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
  if(e.target===nums)nums.querySelectorAll('b[data-to]').forEach(run);
  else{tl.classList.add('reset');tl.style.setProperty('--p',0);void tl.offsetWidth;tl.classList.remove('reset');requestAnimationFrame(()=>tl.style.setProperty('--p',1))}}),{threshold:.3});
 io.observe(nums);io.observe(tl);
}
