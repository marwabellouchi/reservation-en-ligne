function connexion() {
  vue(`<h2>Connexion</h2><form id="c"><input name="email" type="email" placeholder="Email" required>
  <input name="password" type="password" placeholder="Mot de passe" minlength="8" required><button>Se connecter</button></form>
  <button id="oubli">Mot de passe oublié</button>
  <h2>Créer un compte</h2><form id="i"><input name="nom" placeholder="Nom" required><input name="prenom" placeholder="Prénom" required>
  <input name="email" type="email" placeholder="Email" required><input name="password" type="password" placeholder="Mot de passe (8 min.)" minlength="8" required><button>S'inscrire</button></form>`);
  form('#c', async f => { if (await run(db.auth.signInWithPassword(f))) location.hash = ''; });
  form('#i', f => run(db.auth.signUp({email:f.email, password:f.password, options:{data:{nom:f.nom, prenom:f.prenom}, emailRedirectTo:location.origin}}), 'Confirmez votre compte avec le lien reçu par email.'));
  $('#oubli').onclick = () => { const e = $('#c').email.value; e ? run(db.auth.resetPasswordForEmail(e, {redirectTo:location.origin}), 'Email envoyé.') : msg('Saisissez votre email.'); };
}
async function profil() {
  const h = await run(db.from('reservations').select('*, services(nom)').eq('user_id', moi.id).order('debut'));
  if (!h) return;
  vue(`<h2>Mon profil</h2><form id="p">${['nom','prenom','telephone','email'].map(k => `<input name="${k}" placeholder="${k}" value="${esc(moi[k])}">`).join('')}<button>Enregistrer</button></form>
  <h2>Mes réservations</h2>${h.map(r => `<div class="row">${esc(r.services.nom)}, ${date(r.debut)} (${r.statut})
  ${r.statut !== 'annulee' ? `<button data-id="${r.id}">Annuler</button>` : ''}</div>`).join('') || 'Aucune réservation.'}`);
  form('#p', async f => {
    const {email, ...infos} = f;
    if (!await run(db.from('profiles').update(infos).eq('id', moi.id), 'Profil enregistré.')) return;
    Object.assign(moi, infos);
    if (email !== moi.email) run(db.auth.updateUser({email}), 'Confirmez le changement par email.');
  });
  document.querySelectorAll('[data-id]').forEach(b => b.onclick = async () => {
    if (await run(db.from('reservations').update({statut:'annulee'}).eq('id', b.dataset.id))) profil();
  });
}
