const el = id => document.getElementById(id);
let config, token;
async function api(path, options = {}) {
  const response = await fetch(config.url + path, {...options, headers:{
    apikey:config.key, 'Content-Type':'application/json', ...(token ? {Authorization:'Bearer '+token} : {})
  }});
  if (!response.ok) throw new Error('Yêu cầu thất bại ('+response.status+').');
  return response.json();
}
el('login').onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const response = await fetch('/api/config');
    if (!response.ok) throw new Error('Chưa kết nối được Supabase.');
    config = await response.json();
    const session = await api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});
    token = session.access_token;
    const rows = await api('/rest/v1/companies?select=id,name&order=name');
    el('companies').replaceChildren(...rows.map(row=>new Option(row.name,row.id)));
    form.reset();
    form.hidden = true;
    el('workspace').hidden = false;
    el('choose').disabled = !rows.length;
    el('status').textContent = rows.length ? 'Vui lòng chọn công ty.' : 'Tài khoản chưa được cấp quyền vào công ty.';
  } catch(error) { token = undefined; el('status').textContent = error.message; }
  finally { button.disabled = false; }
};
el('choose').onclick = () => { el('status').textContent = 'Công ty đang chọn: '+el('companies').selectedOptions[0].text; };
el('logout').onclick = async () => { try { await fetch(config.url+'/auth/v1/logout',{method:'POST',headers:{apikey:config.key,Authorization:'Bearer '+token}}); } finally { location.reload(); } };
