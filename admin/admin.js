const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeSrc = u => (/^\/uploads\/[\w.-]+$/.test(u) || /^https?:\/\//.test(u) ? u : '');

let schema, me;

// ---------- API ----------
async function api(path, { method = 'GET', body, raw, type } = {}) {
  const headers = { 'X-Requested-With': 'portfolio-admin' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (raw) headers['Content-Type'] = type;
  const res = await fetch(`/api${path}`, { method, headers, body: raw || (body !== undefined ? JSON.stringify(body) : undefined) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/auth/login') { showLogin(); throw new Error('Session expired. Please sign in again.'); }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function toast(msg, kind = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = msg;
  $('toasts').append(el);
  setTimeout(() => el.classList.add('out'), 2800);
  setTimeout(() => el.remove(), 3200);
}
const fail = err => toast(err.message || String(err), 'err');

// ---------- Icons ----------
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const icons = {
  home: ic('<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z"/>'),
  user: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  folder: ic('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>'),
  briefcase: ic('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>'),
  cap: ic('<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>'),
  bolt: ic('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>'),
  layers: ic('<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>'),
  award: ic('<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>'),
  quote: ic('<path d="M7 7h4v6H5v-2a4 4 0 0 1 2-4ZM15 7h4v6h-6v-2a4 4 0 0 1 2-4Z"/><path d="M5 13v4M13 13v4"/>'),
  mail: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  image: ic('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
  lock: ic('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
  grip: ic('<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>'),
  edit: ic('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>'),
  trash: ic('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  eye: ic('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: ic('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>'),
  upload: ic('<path d="M12 16V4m0 0-4 4m4-4 4 4M5 20h14"/>'),
  type: ic('<path d="M4 7V5h16v2M9 19h6M12 5v14"/>')
};

// ---------- Bilingual fields ----------
const expand = fields => fields.flatMap(f => f.i18n
  ? [{ ...f, lang: 'en' }, { ...f, key: `${f.key}_ar`, lang: 'ar', required: false }]
  : [f]);
const refLabel = r => r ? (r.name || r.title || `#${r.id}`) : '';

async function loadRefs(fields) {
  const refs = {};
  for (const f of fields) if (f.type === 'ref' && !refs[f.collection]) refs[f.collection] = await api(`/admin/${f.collection}`);
  return refs;
}

function fieldsHtml(fields, item = {}, refs = {}) {
  return fields.map(f => {
    if (!f.i18n) return fieldHtml(f, item[f.key], refs);
    const en = { ...f, lang: 'en' }, ar = { ...f, key: `${f.key}_ar`, lang: 'ar', required: false };
    return `<div class="i18n-pair">
      <div class="i18n-col">${fieldHtml(en, item[en.key], refs)}</div>
      <div class="i18n-col" dir="rtl" lang="ar">${fieldHtml(ar, item[ar.key], refs)}</div></div>`;
  }).join('');
}

// ---------- Routing ----------
const menuOrder = ['projects', 'experiences', 'experienceGroups', 'education', 'skills', 'services', 'certifications', 'testimonials'];
function routes() {
  const cols = Object.keys(schema.collections).sort((a, b) => menuOrder.indexOf(a) - menuOrder.indexOf(b));
  return [
    { path: '', label: 'Overview', icon: 'home', render: renderOverview },
    { path: 'profile', label: 'Profile & settings', icon: 'user', render: renderProfile },
    { path: 'texts', label: 'Site texts (EN / AR)', icon: 'type', render: renderTexts },
    { sep: 'Content' },
    ...cols.map(key => ({ path: key, label: schema.collections[key].label, icon: schema.collections[key].icon, render: () => renderCollection(key) })),
    { sep: 'Inbox & files' },
    { path: 'messages', label: 'Messages', icon: 'mail', render: renderMessages, badge: true },
    { path: 'media', label: 'Media library', icon: 'image', render: renderMedia },
    { path: 'account', label: 'Account', icon: 'lock', render: renderAccount }
  ];
}

function renderMenu(unread = 0) {
  const current = location.hash.replace(/^#\/?/, '').split('/')[0];
  $('menu').innerHTML = routes().map(r => r.sep
    ? `<p class="menu-sep">${r.sep}</p>`
    : `<a href="#/${r.path}" class="${r.path === current ? 'active' : ''}">${icons[r.icon]}<span>${r.label}</span>${r.badge && unread ? `<b class="pill">${unread}</b>` : ''}</a>`).join('');
}

async function refreshBadge() {
  try { renderMenu((await api('/admin/stats')).unread); } catch { /* ignore */ }
}

async function route() {
  const path = location.hash.replace(/^#\/?/, '').split('/')[0];
  const r = routes().find(x => x.path === path) || routes()[0];
  $('page-title').textContent = r.label;
  document.title = `${r.label} · Dashboard`;
  document.body.classList.remove('menu-open');
  renderMenu();
  $('view').innerHTML = '<div class="loading"><span></span></div>';
  try { await r.render(); } catch (e) { $('view').innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
  refreshBadge();
}

// ---------- Overview ----------
async function renderOverview() {
  const s = await api('/admin/stats');
  const max = Math.max(1, ...s.days.map(d => d.count));
  const week = s.days.slice(-7).reduce((a, d) => a + d.count, 0);
  const card = (label, value, href, icon) =>
    `<a class="stat" href="${href}"><span class="stat-icon">${icons[icon]}</span><span class="stat-label">${label}</span><strong>${value}</strong></a>`;
  $('view').innerHTML = `
    <div class="stat-grid">
      ${card('Visits · last 7 days', week, '#/', 'eye')}
      ${card('Unread messages', s.unread, '#/messages', 'mail')}
      ${card('Projects', s.counts.projects, '#/projects', 'folder')}
      ${card('Positions', s.counts.experiences, '#/experiences', 'briefcase')}
    </div>
    <div class="grid-2">
      <section class="panel">
        <header class="panel-head"><h2>Site visits</h2><span class="muted">Last 14 days · ${s.totalViews} all time</span></header>
        <div class="chart" role="img" aria-label="Daily visits for the last 14 days">
          ${s.days.map(d => `<div class="col" title="${d.day}: ${d.count} visits"><span class="val">${d.count || ''}</span><i style="height:${(d.count / max) * 100}%"></i><span class="lbl">${d.day.slice(8)}</span></div>`).join('')}
        </div>
      </section>
      <section class="panel">
        <header class="panel-head"><h2>Recent messages</h2><a class="link" href="#/messages">View all</a></header>
        ${s.recent.length ? `<ul class="mini-list">${s.recent.map(m => `<li class="${m.read ? '' : 'unread'}"><a href="#/messages/${m.id}"><strong>${esc(m.name)}</strong><span>${esc(m.subject || 'No subject')}</span><time>${esc(m.created_at.slice(0, 10))}</time></a></li>`).join('')}</ul>`
          : '<div class="empty small">No messages yet. They show up here when someone uses your contact form.</div>'}
      </section>
    </div>
    <section class="panel">
      <header class="panel-head"><h2>Content</h2></header>
      <div class="content-grid">
        ${Object.entries(schema.collections).map(([k, c]) => `<a class="content-tile" href="#/${k}">${icons[c.icon]}<span>${c.label}</span><b>${s.counts[k]}</b></a>`).join('')}
      </div>
    </section>`;
}

// ---------- Form builder ----------
function fieldHtml(f, value, refs = {}) {
  const req = f.required ? ' required' : '';
  const ph = f.placeholder && f.lang !== 'ar' ? ` placeholder="${esc(f.placeholder)}"` : '';
  const hint = f.hint && f.lang !== 'ar' ? `<small class="hint">${esc(f.hint)}</small>` : '';
  const langTag = f.lang ? `<b class="lang-tag">${f.lang === 'ar' ? 'عربي' : 'EN'}</b>` : '';
  const label = `<span class="label">${f.lang === 'ar' ? '' : esc(f.label)}${f.required ? ' <em>*</em>' : ''}${langTag}</span>`;
  const v = value ?? '';
  switch (f.type) {
    case 'ref':
      return `<label class="field">${label}<select name="${f.key}"><option value="">— None —</option>${(refs[f.collection] || [])
        .map(r => `<option value="${r.id}" ${String(r.id) === String(v) ? 'selected' : ''}>${esc(refLabel(r))}</option>`).join('')}</select>${hint}</label>`;
    case 'bool':
      return `<label class="field switch-field"><span class="switch"><input type="checkbox" name="${f.key}" ${v ? 'checked' : ''}><span></span></span>${esc(f.label)}</label>`;
    case 'textarea': case 'longtext':
      return `<label class="field">${label}<textarea name="${f.key}" rows="${f.type === 'longtext' ? 9 : 3}"${req}${ph}>${esc(v)}</textarea>${hint}</label>`;
    case 'list':
      return `<label class="field">${label}<textarea name="${f.key}" rows="4"${req}${ph}>${esc((v || []).join('\n'))}</textarea>${hint}</label>`;
    case 'tags':
      return `<div class="field" data-tags="${f.key}">${label}<div class="tag-input"><span class="tag-list">${(v || []).map(tagChip).join('')}</span><input placeholder="Type and press Enter" aria-label="${esc(f.label)}"></div>${hint}</div>`;
    case 'select':
      return `<label class="field">${label}<select name="${f.key}"${req}><option value="">—</option>${f.options.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${hint}</label>`;
    case 'range':
      return `<label class="field">${label}<div class="range"><input type="range" name="${f.key}" min="${f.min}" max="${f.max}" value="${Number(v) || 0}"><output>${Number(v) || 0}%</output></div></label>`;
    case 'color':
      return `<label class="field">${label}<div class="color"><input type="color" name="${f.key}" value="${esc(v || '#5eead4')}"><code>${esc(v || '#5eead4')}</code></div></label>`;
    case 'image': case 'file':
      return `<div class="field" data-upload="${f.key}" data-kind="${f.type}">${label}<input type="hidden" name="${f.key}" value="${esc(v)}"><div class="upload-box">${uploadPreview(v, f.type)}</div>${hint}</div>`;
    case 'images':
      return `<div class="field" data-gallery="${f.key}">${label}<div class="gallery-box">${(v || []).map(galleryThumb).join('')}<label class="add-thumb">${icons.plus}<input type="file" accept="image/*" multiple hidden></label></div>${hint}</div>`;
    default: {
      const type = { url: 'url', email: 'email', month: 'month' }[f.type] || 'text';
      return `<label class="field">${label}<input type="${type}" name="${f.key}" value="${esc(v)}"${req}${ph}>${hint}</label>`;
    }
  }
}
const tagChip = t => `<span class="chip" data-v="${esc(t)}">${esc(t)}<button type="button" aria-label="Remove ${esc(t)}">×</button></span>`;
const galleryThumb = src => `<div class="thumb" data-src="${esc(src)}"><img src="${esc(safeSrc(src))}" alt=""><button type="button" aria-label="Remove">×</button></div>`;
function uploadPreview(v, kind) {
  const accept = kind === 'image' ? 'image/*' : 'application/pdf';
  const preview = v ? (kind === 'image' ? `<img src="${esc(safeSrc(v))}" alt="">` : `<a class="file-link" href="${esc(safeSrc(v))}" target="_blank" rel="noopener">${icons.folder} ${esc(v.split('/').pop())}</a>`) : '';
  return `${preview}<div class="upload-actions">
    <label class="btn btn-ghost btn-sm">${icons.upload}${v ? 'Replace' : 'Upload'}<input type="file" accept="${accept}" hidden></label>
    ${v ? '<button type="button" class="btn btn-ghost btn-sm danger" data-remove>Remove</button>' : ''}
    ${kind === 'image' ? '<span class="muted small">or paste a URL:</span><input class="url-in" type="url" placeholder="https://…">' : ''}
  </div>`;
}

async function uploadFile(file) {
  const out = await api('/admin/upload', { method: 'POST', raw: file, type: file.type });
  return out.url;
}

function wireForm(form, fields) {
  form.querySelectorAll('input[type=range]').forEach(r => r.addEventListener('input', () => { r.nextElementSibling.textContent = `${r.value}%`; }));
  form.querySelectorAll('input[type=color]').forEach(c => c.addEventListener('input', () => { c.nextElementSibling.textContent = c.value; }));

  form.querySelectorAll('[data-tags]').forEach(box => {
    const input = box.querySelector('input'), list = box.querySelector('.tag-list');
    const add = () => {
      input.value.split(',').map(s => s.trim()).filter(Boolean).forEach(v => {
        if (![...list.children].some(c => c.dataset.v === v)) list.insertAdjacentHTML('beforeend', tagChip(v));
      });
      input.value = '';
    };
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
      if (e.key === 'Backspace' && !input.value) list.lastElementChild?.remove();
    });
    input.addEventListener('blur', add);
    list.addEventListener('click', e => { if (e.target.matches('button')) e.target.parentElement.remove(); });
  });

  form.querySelectorAll('[data-upload]').forEach(box => {
    const hidden = box.querySelector('input[type=hidden]'), kind = box.dataset.kind, area = box.querySelector('.upload-box');
    const set = v => { hidden.value = v; area.innerHTML = uploadPreview(v, kind); };
    area.addEventListener('change', async e => {
      if (e.target.matches('input[type=file]') && e.target.files[0]) {
        try { area.classList.add('busy'); set(await uploadFile(e.target.files[0])); toast('Uploaded'); }
        catch (err) { fail(err); } finally { area.classList.remove('busy'); }
      } else if (e.target.matches('.url-in') && e.target.value) set(e.target.value.trim());
    });
    area.addEventListener('click', e => { if (e.target.closest('[data-remove]')) set(''); });
  });

  form.querySelectorAll('[data-gallery]').forEach(box => {
    const area = box.querySelector('.gallery-box');
    area.addEventListener('change', async e => {
      if (!e.target.files?.length) return;
      const adder = area.querySelector('.add-thumb');
      for (const file of e.target.files) {
        try { adder.insertAdjacentHTML('beforebegin', galleryThumb(await uploadFile(file))); } catch (err) { fail(err); }
      }
      e.target.value = '';
    });
    area.addEventListener('click', e => { if (e.target.matches('.thumb button')) e.target.parentElement.remove(); });
  });
  void fields;
}

function readForm(form, fields) {
  const out = {};
  for (const f of expand(fields)) {
    if (f.type === 'tags') out[f.key] = [...form.querySelectorAll(`[data-tags="${f.key}"] .chip`)].map(c => c.dataset.v);
    else if (f.type === 'images') out[f.key] = [...form.querySelectorAll(`[data-gallery="${f.key}"] .thumb`)].map(t => t.dataset.src);
    else if (f.type === 'bool') out[f.key] = form.elements[f.key].checked;
    else if (f.type === 'list') out[f.key] = form.elements[f.key].value.split('\n').map(s => s.trim()).filter(Boolean);
    else out[f.key] = form.elements[f.key].value;
  }
  return out;
}

// ---------- Drawer (create / edit) ----------
let drawerSubmit = null;
async function openDrawer({ title, fields, item = {}, onSave, showVisible = true }) {
  let refs;
  try { refs = await loadRefs(fields); } catch (err) { return fail(err); }
  $('drawer-title').textContent = title;
  const form = $('drawer-form');
  form.innerHTML = fieldsHtml(fields, item, refs) + '<button type="submit" hidden></button>';
  wireForm(form, fields);
  $('drawer-visible').checked = item.visible !== false;
  $('drawer-visible').closest('.switch').hidden = !showVisible;
  $('drawer').hidden = false;
  requestAnimationFrame(() => $('drawer').classList.add('open'));
  setTimeout(() => form.querySelector('input:not([type=hidden]),textarea,select')?.focus(), 50);
  drawerSubmit = async e => {
    e.preventDefault();
    const missing = fields.find(f => f.required && !String(readForm(form, [f])[f.key] ?? '').trim());
    if (missing) return toast(`${missing.label} is required`, 'err');
    const btn = $('drawer-save');
    btn.disabled = true;
    try { await onSave({ ...readForm(form, fields), visible: $('drawer-visible').checked }); closeDrawer(); }
    catch (err) { fail(err); } finally { btn.disabled = false; }
  };
}
function closeDrawer() {
  $('drawer').classList.remove('open');
  setTimeout(() => { $('drawer').hidden = true; $('drawer-form').innerHTML = ''; }, 200);
  drawerSubmit = null;
}
$('drawer-form').addEventListener('submit', e => drawerSubmit?.(e));
$('drawer').addEventListener('click', e => { if (e.target.closest('[data-close-drawer]')) closeDrawer(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('drawer').hidden) closeDrawer(); });

// ---------- Collections ----------
function cell(item, key, field, refs) {
  const v = item[key];
  if (field?.type === 'ref') return esc(refLabel((refs[field.collection] || []).find(r => String(r.id) === String(v))) || '—');
  if (field?.type === 'bool') return v ? '<span class="tag on">Yes</span>' : '<span class="muted">—</span>';
  if (field?.type === 'range') return `<div class="meter"><i style="width:${Number(v) || 0}%"></i></div><span class="small muted">${v}%</span>`;
  return esc(v || '—');
}

async function renderCollection(key) {
  const c = schema.collections[key];
  const items = await api(`/admin/${key}`);
  const refs = await loadRefs(c.fields);
  const fieldMap = Object.fromEntries(c.fields.map(f => [f.key, f]));
  const thumbKey = c.fields.find(f => f.type === 'image')?.key;

  $('view').innerHTML = `
    ${c.intro ? `<p class="intro">${esc(c.intro)}</p>` : ''}
    <div class="toolbar">
      <input class="search" type="search" placeholder="Search ${esc(c.label.toLowerCase())}…" aria-label="Search">
      <span class="muted small">${items.length} item${items.length === 1 ? '' : 's'} · drag rows to reorder</span>
      <div class="grow"></div>
      <button class="btn btn-primary" id="add">${icons.plus} New ${esc(c.singular.toLowerCase())}</button>
    </div>
    ${items.length ? `<div class="panel table-wrap"><table class="table">
      <thead><tr><th class="w-grip"></th>${c.columns.map(k => `<th>${esc(fieldMap[k]?.label || k)}</th>`).join('')}<th class="w-actions"></th></tr></thead>
      <tbody id="rows">${items.map(it => `<tr draggable="true" data-id="${it.id}" class="${it.visible ? '' : 'hidden-row'}">
        <td class="grip" title="Drag to reorder">${icons.grip}</td>
        ${c.columns.map((k, i) => `<td>${i === 0 ? `<div class="first-cell">${thumbKey ? (safeSrc(it[thumbKey]) ? `<img src="${esc(safeSrc(it[thumbKey]))}" alt="">` : '<span class="noimg"></span>') : ''}<strong>${esc(it[k])}</strong>${it.visible ? '' : '<span class="tag">Hidden</span>'}</div>` : cell(it, k, fieldMap[k], refs)}</td>`).join('')}
        <td class="actions">
          <button class="icon-btn" data-act="toggle" title="${it.visible ? 'Hide from site' : 'Show on site'}">${it.visible ? icons.eye : icons.eyeOff}</button>
          <button class="icon-btn" data-act="edit" title="Edit">${icons.edit}</button>
          <button class="icon-btn danger" data-act="delete" title="Delete">${icons.trash}</button>
        </td></tr>`).join('')}</tbody></table></div>`
      : `<div class="empty"><span class="empty-icon">${icons[c.icon]}</span><h3>No ${esc(c.label.toLowerCase())} yet</h3><p>Add your first ${esc(c.singular.toLowerCase())} and it will appear on your site.</p></div>`}`;

  const save = async (data, id) => {
    if (id) await api(`/admin/${key}/${id}`, { method: 'PUT', body: data });
    else await api(`/admin/${key}`, { method: 'POST', body: data });
    toast(id ? 'Changes saved' : `${c.singular} added`);
    renderCollection(key);
  };
  $('add').onclick = () => openDrawer({ title: `New ${c.singular.toLowerCase()}`, fields: c.fields, onSave: d => save(d) });

  const tbody = $('rows');
  if (!tbody) return;
  document.querySelector('.search').addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    tbody.querySelectorAll('tr').forEach(tr => { tr.hidden = !tr.textContent.toLowerCase().includes(q); });
  });

  tbody.addEventListener('click', async e => {
    const btn = e.target.closest('[data-act]'), tr = e.target.closest('tr');
    if (!tr) return;
    const item = items.find(i => i.id === Number(tr.dataset.id));
    const act = btn?.dataset.act || (e.target.closest('.grip') ? null : 'edit');
    try {
      if (act === 'edit') openDrawer({ title: `Edit ${c.singular.toLowerCase()}`, fields: c.fields, item, onSave: d => save(d, item.id) });
      if (act === 'toggle') { await api(`/admin/${key}/${item.id}`, { method: 'PUT', body: { ...item, visible: !item.visible } }); toast(item.visible ? 'Hidden from site' : 'Now visible'); renderCollection(key); }
      if (act === 'delete' && confirm(`Delete "${item[c.columns[0]]}"? This can't be undone.`)) {
        await api(`/admin/${key}/${item.id}`, { method: 'DELETE' }); toast('Deleted'); renderCollection(key);
      }
    } catch (err) { fail(err); }
  });

  // Drag to reorder
  let dragging;
  tbody.addEventListener('dragstart', e => { dragging = e.target.closest('tr'); dragging.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
  tbody.addEventListener('dragover', e => {
    e.preventDefault();
    const over = e.target.closest('tr');
    if (!over || over === dragging) return;
    const r = over.getBoundingClientRect();
    over[e.clientY > r.top + r.height / 2 ? 'after' : 'before'](dragging);
  });
  tbody.addEventListener('dragend', async () => {
    dragging?.classList.remove('dragging');
    const ids = [...tbody.children].map(tr => Number(tr.dataset.id));
    try { await api(`/admin/${key}/reorder`, { method: 'POST', body: { ids } }); toast('Order saved'); } catch (err) { fail(err); }
  });
}

// ---------- Profile ----------
async function renderProfile() {
  const s = await api('/admin/settings');
  const all = schema.settings.flatMap(g => g.fields);
  $('view').innerHTML = `<form id="profile-form" class="profile" novalidate>
    ${schema.settings.map(g => `<section class="panel"><header class="panel-head"><h2>${esc(g.group)}</h2></header>
      <div class="form-grid">${fieldsHtml(g.fields, s)}</div></section>`).join('')}
    <div class="sticky-save"><span class="muted small">Changes go live as soon as you save.</span><button class="btn btn-primary" type="submit">Save profile</button></div>
  </form>`;
  const form = $('profile-form');
  wireForm(form, all);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    try { await api('/admin/settings', { method: 'PUT', body: readForm(form, all) }); toast('Profile saved'); }
    catch (err) { fail(err); }
  });
}

// ---------- Site texts ----------
async function renderTexts() {
  const { groups, values } = await api('/admin/texts');
  $('view').innerHTML = `<p class="intro">Every fixed word on your site — menu items, headings, buttons, form labels. Leave a box empty to use the default shown in grey.</p>
    <form id="texts-form">
    ${groups.map(g => `<section class="panel"><header class="panel-head"><h2>${esc(g.group)}</h2></header>
      <div class="texts-table">
        <div class="texts-head"><span>EN</span><span dir="rtl">عربي</span></div>
        ${g.items.map(it => `<div class="texts-row" data-key="${esc(it.key)}">
          <input data-lang="en" value="${esc(values[it.key]?.en || '')}" placeholder="${esc(it.en)}" aria-label="${esc(it.key)} English">
          <input data-lang="ar" dir="rtl" lang="ar" value="${esc(values[it.key]?.ar || '')}" placeholder="${esc(it.ar)}" aria-label="${esc(it.key)} Arabic">
        </div>`).join('')}
      </div></section>`).join('')}
    <div class="sticky-save"><span class="muted small">Empty boxes use the default text.</span><button class="btn btn-primary" type="submit">Save texts</button></div>
  </form>`;
  $('texts-form').addEventListener('submit', async e => {
    e.preventDefault();
    const body = {};
    document.querySelectorAll('.texts-row').forEach(row => {
      body[row.dataset.key] = { en: row.querySelector('[data-lang=en]').value, ar: row.querySelector('[data-lang=ar]').value };
    });
    try { await api('/admin/texts', { method: 'PUT', body }); toast('Texts saved'); } catch (err) { fail(err); }
  });
}

// ---------- Messages ----------
async function renderMessages() {
  const list = await api('/admin/messages');
  const openId = Number(location.hash.split('/')[2]) || list[0]?.id;
  if (!list.length) {
    $('view').innerHTML = `<div class="empty"><span class="empty-icon">${icons.mail}</span><h3>Inbox is empty</h3><p>Messages sent from your site's contact form will appear here.</p></div>`;
    return;
  }
  const show = async id => {
    const m = list.find(x => x.id === id);
    if (!m) return;
    if (!m.read) { m.read = true; api(`/admin/messages/${id}`, { method: 'PATCH', body: { read: true } }).then(refreshBadge).catch(() => {}); }
    document.querySelectorAll('.inbox-list li').forEach(li => {
      li.classList.toggle('active', Number(li.dataset.id) === id);
      if (Number(li.dataset.id) === id) li.classList.remove('unread');
    });
    const subject = m.subject || 'Your message';
    $('msg').innerHTML = `<header class="msg-head"><div><h2>${esc(m.subject || 'No subject')}</h2>
        <p><strong>${esc(m.name)}</strong> · <a class="link" href="mailto:${esc(m.email)}">${esc(m.email)}</a></p>
        <time class="muted small">${esc(new Date(m.created_at.replace(' ', 'T') + 'Z').toLocaleString())}</time></div>
        <div class="msg-actions">
          <a class="btn btn-primary btn-sm" href="mailto:${esc(m.email)}?subject=${encodeURIComponent('Re: ' + subject)}">Reply</a>
          <button class="btn btn-ghost btn-sm" data-unread>Mark unread</button>
          <button class="btn btn-ghost btn-sm danger" data-del>Delete</button></div></header>
      <div class="msg-body">${esc(m.body).replace(/\n/g, '<br>')}</div>`;
    $('msg').querySelector('[data-unread]').onclick = async () => {
      await api(`/admin/messages/${id}`, { method: 'PATCH', body: { read: false } }); m.read = false;
      document.querySelector(`.inbox-list li[data-id="${id}"]`).classList.add('unread'); refreshBadge(); toast('Marked as unread');
    };
    $('msg').querySelector('[data-del]').onclick = async () => {
      if (!confirm('Delete this message?')) return;
      await api(`/admin/messages/${id}`, { method: 'DELETE' }); toast('Message deleted'); location.hash = '#/messages'; renderMessages();
    };
  };
  $('view').innerHTML = `<div class="inbox panel">
    <ul class="inbox-list">${list.map(m => `<li data-id="${m.id}" class="${m.read ? '' : 'unread'}"><button>
      <span class="row"><strong>${esc(m.name)}</strong><time>${esc(m.created_at.slice(5, 10))}</time></span>
      <span class="subj">${esc(m.subject || 'No subject')}</span><span class="prev">${esc(m.body.slice(0, 90))}</span></button></li>`).join('')}</ul>
    <article class="msg" id="msg"></article></div>`;
  document.querySelector('.inbox-list').addEventListener('click', e => {
    const li = e.target.closest('li');
    if (li) { history.replaceState(null, '', `#/messages/${li.dataset.id}`); show(Number(li.dataset.id)); }
  });
  show(openId);
}

// ---------- Media ----------
async function renderMedia() {
  const files = await api('/admin/uploads');
  const kb = n => n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`;
  $('view').innerHTML = `
    <div class="toolbar"><span class="muted small">${files.length} file${files.length === 1 ? '' : 's'}</span><div class="grow"></div>
      <label class="btn btn-primary">${icons.upload} Upload files<input type="file" id="media-up" multiple accept="image/*,application/pdf" hidden></label></div>
    ${files.length ? `<ul class="media-grid">${files.map(f => `<li>
      <div class="media-prev">${f.url.endsWith('.pdf') ? `<span class="pdf">PDF</span>` : `<img src="${esc(f.url)}" alt="" loading="lazy">`}</div>
      <div class="media-meta"><span class="small muted">${kb(f.size)}</span>
        <button class="icon-btn" data-copy="${esc(f.url)}" title="Copy link">⧉</button>
        <button class="icon-btn danger" data-del="${esc(f.url.split('/').pop())}" title="Delete">${icons.trash}</button></div></li>`).join('')}</ul>`
      : `<div class="empty"><span class="empty-icon">${icons.image}</span><h3>No files yet</h3><p>Images you upload in any form are stored here too.</p></div>`}`;
  $('media-up').addEventListener('change', async e => {
    for (const f of e.target.files) { try { await uploadFile(f); } catch (err) { fail(err); } }
    toast('Upload complete'); renderMedia();
  });
  $('view').querySelector('.media-grid')?.addEventListener('click', async e => {
    const copy = e.target.closest('[data-copy]'), del = e.target.closest('[data-del]');
    if (copy) { await navigator.clipboard.writeText(location.origin + copy.dataset.copy); toast('Link copied'); }
    if (del && confirm('Delete this file? Anything using it will show a broken image.')) {
      await api(`/admin/uploads/${encodeURIComponent(del.dataset.del)}`, { method: 'DELETE' }); toast('File deleted'); renderMedia();
    }
  });
}

// ---------- Account ----------
function renderAccount() {
  $('view').innerHTML = `<section class="panel narrow"><header class="panel-head"><h2>Change password</h2><span class="muted small">${esc(me.email)}</span></header>
    <form id="pw-form" class="form-grid one">
      <label class="field"><span class="label">Current password</span><input type="password" name="current" required autocomplete="current-password"></label>
      <label class="field"><span class="label">New password</span><input type="password" name="next" required minlength="8" autocomplete="new-password"><small class="hint">At least 8 characters.</small></label>
      <label class="field"><span class="label">Confirm new password</span><input type="password" name="confirm" required autocomplete="new-password"></label>
      <div><button class="btn btn-primary">Update password</button></div>
    </form></section>`;
  $('pw-form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target.elements;
    if (f.next.value !== f.confirm.value) return toast('New passwords do not match', 'err');
    try { await api('/admin/password', { method: 'POST', body: { current: f.current.value, next: f.next.value } }); e.target.reset(); toast('Password updated'); }
    catch (err) { fail(err); }
  });
}

// ---------- Boot ----------
function showLogin() {
  $('app').hidden = true; $('login').hidden = false;
  $('login-form').elements.email.focus();
}
async function showApp() {
  if (!schema) schema = await api('/admin/schema');
  $('login').hidden = true; $('app').hidden = false;
  $('user-email').textContent = me.email;
  route();
}

$('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target.elements;
  $('login-error').textContent = '';
  try { me = await api('/auth/login', { method: 'POST', body: { email: f.email.value, password: f.password.value } }); f.password.value = ''; showApp(); }
  catch (err) { $('login-error').textContent = err.message; }
});
$('logout').onclick = async () => { await api('/auth/logout', { method: 'POST' }); me = null; showLogin(); };
$('menu-toggle').onclick = () => document.body.classList.toggle('menu-open');
$('scrim').onclick = () => document.body.classList.remove('menu-open');
window.addEventListener('hashchange', () => { if (me) route(); });

try { me = await api('/auth/me'); showApp(); } catch { showLogin(); }
