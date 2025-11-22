// page2.js
// Отримує об'єкти з сервера, формує HTML/CSS/JS і рендерить
const objectsRoot = document.getElementById('objectsRoot');
const codeArea = document.getElementById('codeArea');

let lastUpdated = 0;
let pollInterval = 5000; // ms

// helper to build same inline snippet as page1 but returned as object { html, css }
function buildGlitchSnippet(params, id){
  const {
    txt, fontSize, mainColor, accent1, accent2, animDuration, offsetX, offsetY
  } = params;

  const className = `gl-${id}`;

  const css = `
.${className}{position:relative;display:inline-block;font-weight:800;font-size:${fontSize}px;color:${mainColor};padding:4px}
.${className} .slice{position:absolute;left:0;top:0}
.${className} .slice.a{clip-path:inset(0 0 66% 0);transform:translate(${offsetX}px,${offsetY}px);color:${accent1};mix-blend-mode:screen;animation:glitch-a-${id} ${animDuration}s infinite linear}
.${className} .slice.b{clip-path:inset(34% 0 0 0);transform:translate(${-offsetX}px,${-offsetY}px);color:${accent2};mix-blend-mode:screen;animation:glitch-b-${id} ${animDuration}s infinite linear}
@keyframes glitch-a-${id} {
  0%{transform:translate(${offsetX}px,${offsetY}px)}
  30%{transform:translate(${offsetX + 6}px,${offsetY - 2}px)}
  60%{transform:translate(${offsetX - 3}px,${offsetY + 3}px)}
  100%{transform:translate(${offsetX}px,${offsetY}px)}
}
@keyframes glitch-b-${id} {
  0%{transform:translate(${-offsetX}px,${-offsetY}px)}
  30%{transform:translate(${-offsetX - 6}px,${-offsetY + 2}px)}
  60%{transform:translate(${-offsetX + 3}px,${-offsetY - 3}px)}
  100%{transform:translate(${-offsetX}px,${-offsetY}px)}
}
`.trim();

  const html = `<span class="${className}">${escapeHtml(txt)}<span aria-hidden="true" class="slice a">${escapeHtml(txt)}</span><span aria-hidden="true" class="slice b">${escapeHtml(txt)}</span></span>`;

  return { css, html, wrapper: `<style>${css}</style>\n${html}` };
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, (m)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m]);
}

async function fetchData(){
  try{
    const r = await fetch('/api/objects/updatedAt');
    if(!r.ok) throw new Error('no');
    const meta = await r.json();
    if(meta.updatedAt && meta.updatedAt !== lastUpdated){
      lastUpdated = meta.updatedAt;
      // fetch full data
      const r2 = await fetch('/api/objects');
      const doc = await r2.json();
      renderObjects(doc.objects || []);
      // show generated code for first object as example
      if((doc.objects || []).length > 0){
        const snippet = buildGlitchSnippet(doc.objects[0], 'preview0');
        codeArea.textContent = snippet.wrapper;
      } else {
        codeArea.textContent = '// Немає обʼєктів';
      }
    }
  }catch(err){
    console.warn('fetch error', err);
  }
}

function renderObjects(list){
  objectsRoot.innerHTML = '';
  if(!list.length){
    objectsRoot.innerHTML = '<div class="small">Поки що немає збережених обʼєктів</div>';
    return;
  }
  list.forEach((o, i)=>{
    const card = document.createElement('div');
    card.className='object-card';
    // Build snippet and then place raw HTML (wrapper includes style + html)
    const snippet = buildGlitchSnippet(o, 'id'+i);
    const renderTarget = document.createElement('div');
    renderTarget.className = 'render-target';
    renderTarget.innerHTML = snippet.wrapper; // inline style + element
    const info = document.createElement('div');
    info.innerHTML = `<strong>${escapeHtml(o.txt)}</strong> — size:${o.fontSize}px, duration:${o.animDuration}s`;
    const copyBtn = document.createElement('button');
    copyBtn.textContent = 'Скопіювати HTML/CSS';
    copyBtn.addEventListener('click', ()=>{
      navigator.clipboard?.writeText(snippet.wrapper).then(()=> alert('Скопійовано в буфер обміну'));
    });
    card.appendChild(info);
    card.appendChild(renderTarget);
    card.appendChild(copyBtn);
    objectsRoot.appendChild(card);
  });
}

// initial fetch
fetchData();
// poll periodically
setInterval(fetchData, pollInterval);
