function reserver(s) {
  if (!moi) { location.hash = 'connexion'; return; }
  vue(`<h2>${esc(s.nom)}</h2><form id="r"><label>Date et heure (heure pleine) <input name="debut" type="datetime-local" step="3600" required></label>
  <p>Paiement simulé de ${s.prix} DH. Aucune carte réelle n'est demandée.</p><button>Payer (simulation) et réserver</button></form>`);
  form('#r', async f => {
    if (await run(db.from('reservations').insert({service_id:s.id, debut:new Date(f.debut).toISOString()}), 'Réservation enregistrée.')) await profil();
  });
}
