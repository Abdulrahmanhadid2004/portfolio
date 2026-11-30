import { esc, safeUrl, t, tr, applyLanguage, loadPortfolio } from './common.js';

const data = await loadPortfolio();
applyLanguage(data);
const name = tr(data.settings, 'name');
document.title = `${t('allProjects')} — ${name}`;
document.getElementById('owner').textContent = name;

const rows = [...data.projects].sort((a, b) => String(b.year).localeCompare(String(a.year)));
document.getElementById('rows').innerHTML = rows.map(p => {
  const link = safeUrl(p.liveUrl) || safeUrl(p.repoUrl);
  const host = link ? new URL(link).hostname.replace(/^www\./, '') : '';
  return `<tr>
    <td class="yr">${esc(p.year)}</td>
    <td class="tt"><a href="/#project-${p.id}">${esc(tr(p, 'title'))}</a></td>
    <td class="hide-sm">${esc(tr(p, 'client'))}</td>
    <td class="hide-sm"><ul class="tags">${(p.tags || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></td>
    <td>${link ? `<a href="${esc(link)}" target="_blank" rel="noopener" dir="ltr">${esc(host)} ↗</a>` : '—'}</td>
  </tr>`;
}).join('') || `<tr><td colspan="5" class="muted">${esc(t('noProjects'))}</td></tr>`;
