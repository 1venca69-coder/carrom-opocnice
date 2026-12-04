(() => {
  'use strict';
  // One season only. 7 January 00:00 in Europe/Prague = 6 January 23:00 UTC.
  const start = Date.parse('2026-12-04T00:00:00+01:00');
  const end = Date.parse('2027-01-07T00:00:00+01:00');
  if (Date.now() < start || Date.now() >= end || document.getElementById('club-christmas')) return;
  const root = document.createElement('aside');
  root.id = 'club-christmas'; root.setAttribute('aria-label','Vánoční přání klubu');
  root.innerHTML = "<div class=\"christmas-lights\" aria-hidden=\"true\"></div><div class=\"christmas-snow\" aria-hidden=\"true\"></div><div class=\"christmas-content\"><svg class=\"christmas-scene\" viewBox=\"0 0 260 140\" aria-hidden=\"true\"><defs><radialGradient id=\"christmas-halo\"><stop stop-color=\"#ffe6a4\" stop-opacity=\".35\"/><stop offset=\"1\" stop-color=\"#ffe6a4\" stop-opacity=\"0\"/></radialGradient></defs><ellipse cx=\"125\" cy=\"125\" rx=\"115\" ry=\"8\" fill=\"#d5e7df\" opacity=\".15\"/><circle cx=\"112\" cy=\"82\" r=\"58\" fill=\"url(#christmas-halo)\"/><g fill=\"none\" stroke=\"#e8cb85\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M52 73L108 35L164 73M64 68V122M152 68V122M61 123H155\" stroke-width=\"4\"/><path d=\"M65 70L108 43L151 70\" stroke-width=\"2\" opacity=\".5\"/><path d=\"M92 106H131L125 119H99ZM99 119L95 126M125 119L129 126\" stroke-width=\"2\"/><path d=\"M79 112Q68 88 85 85Q101 87 95 108M139 115L133 89Q143 76 150 91L148 115\" fill=\"#284e54\" stroke-width=\"2\"/><circle cx=\"85\" cy=\"79\" r=\"8\" fill=\"#dfb780\"/><circle cx=\"141\" cy=\"80\" r=\"8\" fill=\"#dfb780\"/><path d=\"M113 25L115 31L122 31L117 35L119 42L113 38L107 42L109 35L104 31L111 31Z\" fill=\"#ffe3a0\"/><path d=\"M121 33Q160 17 197 29M123 36Q166 27 184 35\" opacity=\".8\"/><path d=\"M179 106H221Q238 107 239 96M186 96H221L227 80M189 105L186 97M216 105L219 97M185 115H229Q242 115 245 105M195 107L198 115M222 107L225 115\" stroke-width=\"2\"/><path d=\"M192 95V83H208V95M190 82H211M201 82V95\" fill=\"#864c3c\"/><path class=\"christmas-spark\" d=\"M197 68V59M197 82V89M190 75H183M204 75H213M192 70L187 65M202 80L207 85M192 80L187 85M202 70L207 65\" stroke=\"#ffdf8a\" stroke-width=\"1.5\"/><circle cx=\"197\" cy=\"75\" r=\"2\" fill=\"#fff4ce\"/></g><ellipse cx=\"111\" cy=\"106\" rx=\"13\" ry=\"5\" fill=\"#fff0c7\" transform=\"rotate(-10 111 106)\"/><circle cx=\"119\" cy=\"102\" r=\"4\" fill=\"#eac28c\"/></svg><div class=\"christmas-copy\"><h2 class=\"christmas-title\">Krásný čas Vánoc</h2><p>Krásný čas Vánoc a do nového roku zdraví, štěstí a spoustu povedených cvrnků!</p><span class=\"christmas-signature\">Přeje I. carrom club Opočnice</span></div></div><button class=\"christmas-effects\" type=\"button\" aria-pressed=\"false\">Pozastavit efekty</button>";
  const anchor = document.querySelector('#opocnice-app > header, body > .site > header, header');
  if (anchor) anchor.after(root); else document.body.prepend(root);
  for (let i=0;i<24;i++) {const bulb=document.createElement('i');bulb.className='christmas-bulb';root.querySelector('.christmas-lights').append(bulb);}
  for (let i=0;i<12;i++) {const flake=document.createElement('i');flake.className='christmas-flake';flake.style.cssText='left:'+((i*37)%100)+'%;animation-duration:'+(9+i%5)+'s;animation-delay:-'+i+'s';root.querySelector('.christmas-snow').append(flake);}
  const button = root.querySelector('button');
  let paused = false;
  try {paused=localStorage.getItem('club-christmas-paused')==='1';} catch {}
  const renderPause=()=>{root.classList.toggle('christmas-paused',paused);button.textContent=paused?'Zapnout vánoční efekty':'Pozastavit efekty';button.setAttribute('aria-pressed',String(paused));};
  button.addEventListener('click',()=>{paused=!paused;try{localStorage.setItem('club-christmas-paused',paused?'1':'0');}catch{}renderPause();});
  renderPause();
  const home = document.getElementById('home-content');
  const app = document.getElementById('opocnice-app');
  const menu = document.getElementById('menu');
  function sync() {
    if (Date.now() >= end) {root.remove(); observer?.disconnect();clearInterval(timer);document.removeEventListener('visibilitychange',sync);return;}
    const onHome = menu ? menu.style.display!=='none' && !document.querySelector('section.active') : app ? app.dataset.activeSection==='home' : home ? !home.hidden && (!location.hash || location.hash==='#home') : false;
    root.classList.toggle('christmas-quiet',!onHome);
    root.classList.toggle('christmas-background',document.hidden);
  }
  const observer = (home || app || menu) ? new MutationObserver(sync) : null;
  if(menu)observer.observe(menu,{attributes:true,attributeFilter:['style']});
  if(home)observer.observe(home,{attributes:true,attributeFilter:['hidden']});
  if(app)observer.observe(app,{attributes:true,attributeFilter:['data-active-section']});
  const timer = setInterval(sync,1000);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('hashchange',sync);
  sync();
})();