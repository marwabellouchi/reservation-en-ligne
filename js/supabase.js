// Clés publiques (Settings > API). Ne jamais mettre la clé service_role ici.
const db = supabase.createClient('https://jnxjjincqfdalhxubbms.supabase.co', 'sb_publishable_HF06pI5m3krYDyI5PkYxiw_TLDEsBhb');
let moi = null;
const $ = s => document.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const msg = t => $('#msg').textContent = t || '';
const date = d => new Date(d).toLocaleString('fr-FR', {dateStyle:'medium', timeStyle:'short'});
const vue = html => $('#app').innerHTML = html;
const form = (id, fn) => $(id).onsubmit = e => { e.preventDefault(); fn(Object.fromEntries(new FormData(e.target))); };
async function run(q, ok) {
  const { data, error } = await q;
  if (error) { msg(error.code === '42501' ? 'Action refusée : choisissez une date future.' : error.code === '23505' ? 'Ce créneau est déjà occupé.' : error.message); return null; }
  msg(ok); return data ?? true;
}
