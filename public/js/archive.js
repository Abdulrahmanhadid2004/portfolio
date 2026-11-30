import { esc, safeUrl, t, applyLanguage, loadPortfolio } from './common.js';

const data = await loadPortfolio();
applyLanguage(data.settings);
document.title = `${t('allProjects')} — ${data.settings.name || ''}`;
document.getElementById('owner').textContent = data.settings.name || t('back');

const rows = [...data.projects].sort((a, b) => String(b.year).localeCompare(String(a.year)));
document.getElementById('rows').innerHTML = rows.map(p => {
  const link = safeUrl(p.liveUrl) || safeUrl(p.repoUrl);
  const host = link ? new URL(link).hostname.replace(/^www\./, '') : '';
  return `<tr>
    <td class="yr">${esc(p.year)}</td>
    <td class="tt"><a href="/#project-${p.id}">${esc(p.title)}</a></td>
    <td class="hide-sm">${esc(p.client)}</td>
    <td class="hide-sm"><ul class="tags">${(p.tags || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></td>
    <td>${link ? `<a href="${esc(link)}" target="_blank" rel="noopener" class="ext">${esc(host)} ↗</a>` : '—'}</td>
  </tr>`;
}).join('') || `<tr><td colspan="5" class="muted">${esc(t('noProjects'))}</td></tr>`;
