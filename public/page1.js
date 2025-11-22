// page1.js
// Управління формою, превʼю, список об'єктів, збереження на сервері

const form = {
  txt: document.getElementById('txt'),
  fontSize: document.getElementById('fontSize'),
  mainColor: document.getElementById('mainColor'),
  accent1: document.getElementById('accent1'),
  accent2: document.getElementById('accent2'),
  animDuration: document.getElementById('animDuration'),
  offsetX: document.getElementById('offsetX'),
  offsetY: document.getElementById('offsetY'),
  addBtn: document.getElementById('addBtn'),
  saveBtn: document.getElementById('saveBtn'),
  clearBtn: document.getElementById('clearBtn'),
  previewArea: document.getElementById('previewArea'),
  objectsList: document.getElementById('objectsList')
};

let objects = []; // array of glitch-objects

function buildGlitchHTML(params){
  // returns HTML string for preview (inline styles + keyframes)
  const id = 'glitch-' + Math.random().toString(36).slice(2,9);
  const {
    txt, fontSize, mainColor, accent1, accent2, animDuration, offsetX, offsetY
  } = params;

  // simple glitch effect using layered spans and keyframes
  const css = `
  <style id="${id}-style">
  .${id}{position:relative;display:inline-block;font-weight:800;font-size:${fontSize}px;color:${mainColor};padding:4px}
  .${id} .slice{position:absolute;left:0;top:0}
  .${id} .slice.a{clip-path:inset(0 0 66% 0);transform:translate(${offsetX}px,${offsetY}px);color:${accent1};mix-blend-mode:screen;animation:glitch-a ${animDuration}s infinite linear}
  .${id} .slice.b{clip-path:inset(34% 0 0 0);transform:translate(${-offsetX}px,${-offsetY}px);color:${accent2};mix-blend-mode:screen;animation:glitch-b ${animDuration}s infinite linear}
  @keyframes glitch-a {
    0%{transform:translate(${offsetX}px,${offsetY}px)}
    30%{transform:translate(${offsetX + 6}px,${offsetY - 2}px)}
    60%{transform:translate(${offsetX - 3}px,${offsetY + 3}px)}
    100%{transform:translate(${offsetX}px,${offsetY}px)}
  }
  @keyframes glitch-b {
    0%{transform:translate(${-offsetX}px,${-offsetY}px)}
    30%{transform:translate(${-offsetX - 6}px,${-offsetY + 2}px)}
    60%{transform:translate(${-offsetX + 3}px,${-offsetY - 3}px)}
    100%{transform:translate(${-offsetX}px,${-offsetY}px)}
  }
  </style>`;

  const html = `
  ${css}
  <span class="${id} glitch-sample" aria-hidden="true">
    <span class="base">${escapeHtml(txt)}</span>
    <span class="slice a">${escapeHtml(txt)}</span>
    <span class="slice b">${escapeHtml(txt)}</span>
  </span>`;

  return html;
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, (m)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m]);
}

function updatePreview(){
  const p = {
    txt: form.txt.value,
    fontSize: Number(form.fontSize.value) || 48,
    mainColor: form.mainColor.value || '#111',
    accent1: form.accent1.value || '#ff0040',
    accent2: form.accent2.value || '#00e7ff',
    animDuration: Number(form.animDuration.value) || 2,
    offsetX: Number(form.offsetX.value) || 4,
    offsetY: Number(form.offsetY.value) || 0
  };
  form.previewArea.innerHTML = buildGlitchHTML(p);
}

['txt','fontSize','mainColor','accent1','accent2','animDuration','offsetX','offsetY'].forEach(id=>{
  document.getElementById(id).addEventListener('input', updatePreview);
});

updatePreview();

function renderObjectsList(){
  form.objectsList.innerHTML = '';
  objects.forEach((o, idx)=>{
    const li = document.createElement('li');
    li.innerHTML = `<strong>${escapeHtml(o.txt)}</strong> — size:${o.fontSize}px, duration:${o.animDuration}s
      <button data-idx="${idx}" class="btn-insert" style="margin-left:8px">Вставити прев'ю</button>
      <button data-idx="${idx}" class="btn-delete" style="margin-left:6px;background:#c33;color:#fff;border:0;padding:4px 6px;border-radius:4px">X</button>
    `;
    form.objectsList.appendChild(li);
  });
  // attach handlers
  document.querySelectorAll('.btn-insert').forEach(b=>{
    b.addEventListener('click', e=>{
      const idx = Number(e.currentTarget.dataset.idx);
      form.previewArea.innerHTML = buildGlitchHTML(objects[idx]);
    });
  });
  document.querySelectorAll('.btn-delete').forEach(b=>{
    b.addEventListener('click', e=>{
      const idx = Number(e.currentTarget.dataset.idx);
      objects.splice(idx,1);
      renderObjectsList();
    });
  });
}

form.addBtn.addEventListener('click', ()=>{
  const p = {
    txt: form.txt.value || 'GLITCH',
    fontSize: Number(form.fontSize.value) || 56,
    mainColor: form.mainColor.value || '#111',
    accent1: form.accent1.value || '#ff0040',
    accent2: form.accent2.value || '#00e7ff',
    animDuration: Number(form.animDuration.value) || 2,
    offsetX: Number(form.offsetX.value) || 4,
    offsetY: Number(form.offsetY.value) || 0
  };
  objects.push(p);
  renderObjectsList();
});

form.clearBtn.addEventListener('click', ()=>{
  objects = [];
  renderObjectsList();
  updatePreview();
});

// Save to server (async)
form.saveBtn.addEventListener('click', async ()=>{
  try{
    const body = { objects };
    const res = await fetch('/api/objects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if(res.ok){
      alert('Дані збережено на сервері.');
    } else {
      console.error(data);
      alert('Помилка збереження');
    }
  }catch(err){
    console.error(err);
    alert('Помилка збереження (мережа)');
  }
});
