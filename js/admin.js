async function admin() {
  if (moi?.role !== 'admin') return catalogue();
  const [s, r, u] = await Promise.all([run(db.from('services').select('*').order('nom')),
    run(db.from('reservations').select('*, services(nom,prix), profiles(email)').order('debut')), run(db.from('profiles').select('*').order('email'))]);
  if (!s || !r || !u) return;
  const actives = r.filter(x => x.statut !== 'annulee');
  const b = (a, id, t) => `<button data-a="${a}" data-id="${id}">${t}</button>`;
  vue(`<h2>Statistiques</h2><p>${actives.length} réservations actives, ${actives.reduce((t, x) => t + +x.services.prix, 0)} DH (simulés), ${u.length} comptes.</p>
  <h2>Ajouter un service</h2><form id="s">${['nom','categorie','prix','description','photo'].map(k => `<input name="${k}" placeholder="${k === 'photo' ? 'URL photo' : k}" ${k === 'prix' ? 'type="number" min="0"' : ''} ${k === 'photo' ? '' : 'required'}>`).join('')}<button>Ajouter</button></form>
  ${s.map(x => `<div class="row">${esc(x.nom)}, ${x.prix} DH ${b('prix', x.id, 'Modifier le prix')}${b('suppr', x.id, 'Supprimer')}</div>`).join('')}
  <h2>Réservations</h2>${r.map(x => `<div class="row">${esc(x.profiles.email)}, ${esc(x.services.nom)}, ${date(x.debut)} (${x.statut}) ${b('valider', x.id, 'Valider')}${b('annuler', x.id, 'Annuler')}${b('deplacer', x.id, 'Déplacer')}</div>`).join('')}
  <h2>Utilisateurs</h2>${u.map(x => `<div class="row">${esc(x.email)} ${b('actif', x.id, x.actif ? 'Désactiver' : 'Activer')}</div>`).join('')}`);
  form('#s', async f => { if (await run(db.from('services').insert(f))) admin(); });
  const maj = (t, id, v) => db.from(t).update(v).eq('id', id);
  const actions = {
    prix: id => { const p = prompt('Nouveau prix (DH)'); return p && maj('services', id, {prix:p}); },
    suppr: id => confirm('Supprimer ce service ?') && db.from('services').delete().eq('id', id),
    valider: id => maj('reservations', id, {statut:'validee'}),
    annuler: id => maj('reservations', id, {statut:'annulee'}),
    deplacer: id => { const d = prompt('Nouvelle date (AAAA-MM-JJTHH:00)'); return d && maj('reservations', id, {debut:d + '+01:00'}); },
    actif: id => maj('profiles', id, {actif:!u.find(x => x.id === id).actif})
  };
  document.querySelectorAll('[data-a]').forEach(el => el.onclick = async () => {
    const q = actions[el.dataset.a](el.dataset.id);
    if (q && await run(q)) admin();
  });
}
async function router() {
  msg('');
  const { data:{ session } } = await db.auth.getSession();
  moi = session ? (await db.from('profiles').select('*').eq('id', session.user.id).single()).data : null;
  $('#nav').innerHTML = `<a href="#">Catalogue</a>` + (moi ? `<a href="#profil">Profil</a>${moi.role === 'admin' ? '<a href="#admin">Admin</a>' : ''}<a href="#sortir">Déconnexion</a>` : '<a href="#connexion">Connexion</a>');
  const h = location.hash.slice(1);
  if (h === 'sortir') { await db.auth.signOut(); location.hash = ''; return; }
  if (h === 'connexion') return connexion();
  if (h === 'profil' && moi) return profil();
  if (h === 'admin') return admin();
  catalogue();
}
db.auth.onAuthStateChange(e => { if (e === 'PASSWORD_RECOVERY') setTimeout(() => { const p = prompt('Nouveau mot de passe (8 caractères min.)'); if (p) run(db.auth.updateUser({password:p}), 'Mot de passe modifié.'); }); });
window.onhashchange = router; router();
