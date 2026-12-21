create table profiles(id uuid primary key references auth.users on delete cascade, nom text, prenom text, telephone text, email text,
  role text not null default 'client', actif boolean not null default true);
create table services(id bigint generated always as identity primary key, nom text not null, categorie text not null, prix numeric not null check(prix>=0), description text, photo text);
create table reservations(id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references profiles on delete cascade,
  service_id bigint not null references services, debut timestamptz not null check (extract(epoch from debut)::bigint % 3600 = 0),
  statut text not null default 'en_attente' check(statut in ('en_attente','validee','annulee')));
-- Règle 1 : un créneau ne peut être réservé qu'une fois
create unique index creneau_unique on reservations(service_id, debut) where statut <> 'annulee';

create function is_admin() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and role='admin' and actif) $$;

create function sync_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into profiles(id,email,nom,prenom) values(new.id,new.email,new.raw_user_meta_data->>'nom',new.raw_user_meta_data->>'prenom')
  on conflict(id) do update set email=excluded.email;
  return new;
end $$;
create trigger on_user after insert or update of email on auth.users for each row execute function sync_user();

create function proteger_profil() returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and not is_admin() then new.role=old.role; new.actif=old.actif; end if;
  return new;
end $$;
create trigger t_profil before update on profiles for each row execute function proteger_profil();

-- Règle 2 : annulation par le client jusqu'à 24 h avant
create function proteger_resa() returns trigger language plpgsql as $$
begin
  if not is_admin() then
    if new.statut<>'annulee' or new.debut<>old.debut or new.service_id<>old.service_id or new.user_id<>old.user_id then raise exception 'Modification non autorisée'; end if;
    if old.debut - now() < interval '24 hours' then raise exception 'Annulation impossible à moins de 24 h'; end if;
  end if;
  return new;
end $$;
create trigger t_resa before update on reservations for each row execute function proteger_resa();

alter table profiles enable row level security;
alter table services enable row level security;
alter table reservations enable row level security;
create policy p_lire on profiles for select using(id=auth.uid() or is_admin());
create policy p_maj on profiles for update using(id=auth.uid() or is_admin());
create policy s_lire on services for select using(true);
create policy s_admin on services for all using(is_admin()) with check(is_admin());
create policy r_lire on reservations for select using(user_id=auth.uid() or is_admin());
create policy r_creer on reservations for insert with check(user_id=auth.uid() and statut='en_attente' and debut>now()
  and exists(select 1 from profiles where id=auth.uid() and actif));
create policy r_maj on reservations for update using(user_id=auth.uid() or is_admin());

insert into services(nom,categorie,prix,description) values
('Chambre double','Hôtel',400,'Chambre pour deux personnes'),('Coupe et brushing','Beauté',120,'Séance d''une heure'),('Terrain de padel','Sport',200,'Location d''une heure');
grant usage on schema public to anon, authenticated;
grant select on public.services to anon;
grant select, insert, update, delete on public.services to authenticated;
grant select, insert, update on public.reservations to authenticated;
grant select, update on public.profiles to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
