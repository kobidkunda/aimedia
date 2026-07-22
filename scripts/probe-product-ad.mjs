const base = 'http://127.0.0.1:3000';
let cookieJar = '';
function storeCookies(headers) {
  const raw = headers.getSetCookie ? headers.getSetCookie() : [];
  for (const cookie of raw) cookieJar = (cookieJar ? cookieJar + '; ' : '') + cookie.split(';')[0];
}
async function req(path, init = {}) {
  const response = await fetch(`${base}${path}`, {
    redirect: 'manual',
    ...init,
    headers: { ...(cookieJar ? { cookie: cookieJar } : {}), ...(init.headers || {}) },
  });
  storeCookies(response.headers);
  const text = await response.text();
  return { status: response.status, body: text, headers: response.headers };
}
const signIn = await req('/api/auth/sign-in/email', {
  method: 'POST',
  headers: { 'content-type': 'application/json', accept: 'application/json', origin: base, referer: base + '/login' },
  body: JSON.stringify({ email: 'admin@iss.media', password: 'admin-secure-password-2026', rememberMe: false }),
});
console.log('sign-in', signIn.status);
const projects = await req('/api/projects');
console.log('projects', projects.status, projects.body.slice(0, 300));
const list = JSON.parse(projects.body);
const draft = await req('/api/product-ad/drafts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ projectId: list.projects?.[0]?.id }) });
console.log('create draft', draft.status, draft.body.slice(0, 400));
