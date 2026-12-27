// Paste-run in two browser tabs' consoles (or through a browser tool), after build + push.
// 1. On this repo's GitHub page:  window.name = JSON.stringify(await load('<commit sha>'))   (a branch name can serve old files)
// 2. Same tab, at aliaraghimd.org/wp-admin/ while signed in:  await publish(JSON.parse(window.name))
// Creates or updates one child page per finished tool, then the hub. Existing feedback form blocks are kept.
async function load(branch) {
  const get = async f => { const r = await fetch(`/aliaraghi1965/POCDecision/raw/${branch}/website/icu-rn/dist/${f}`, { cache: 'no-store' }); if (!r.ok) throw new Error(f + ' ' + r.status); return r.text(); };
  const pages = JSON.parse(await get('pages.json'));
  for (const p of pages) p.html = await get(p.slug + '.html');
  return { hub: await get('hub.html'), pages };
}
async function publish({ hub, pages }, hubId = 493) {
  const nonce = await (await fetch('/wp-admin/admin-ajax.php?action=rest-nonce')).text();
  const headers = { 'X-WP-Nonce': nonce, 'Content-Type': 'application/json' };
  const api = async (u, b) => { const r = await fetch('/wp-json/wp/v2/pages' + u, b ? { method: 'POST', headers, body: JSON.stringify(b) } : { headers }); const j = await r.json(); if (!r.ok) throw new Error(`${u} ${r.status} ${j.message}`); return j; };
  const raw = (await api(`/${hubId}?context=edit`)).content.raw;
  const at = raw.indexOf('<!-- wp:details'); if (at < 0) throw new Error('feedback form not found on hub');
  const form = raw.slice(at), out = [];
  const kids = await api(`?parent=${hubId}&status=any&per_page=100&context=edit`);
  for (const p of pages) {
    const old = kids.find(k => k.slug === p.slug), content = p.html.trim() + '\n\n' + form;
    if (old && old.content.raw === content) { out.push([old.id, p.slug, 'unchanged']); continue; }
    const r = await api(old ? `/${old.id}` : '', { status: 'publish', parent: hubId, slug: p.slug, title: p.title, excerpt: p.excerpt, content });
    out.push([r.id, r.slug, r.status, r.content.raw === content]);
  }
  const r = await api(`/${hubId}`, { content: hub.trim() + '\n\n' + form });
  out.push([r.id, 'hub', r.status, r.content.raw.startsWith(hub.trim())]);
  return out;
}
