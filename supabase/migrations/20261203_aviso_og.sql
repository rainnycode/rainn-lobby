-- 3 dic: nuevo texto del agradecimiento KILLPIN (Rubén)
create or replace function public.crear_perfil()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_kim boolean;
begin
  select exists (select 1 from public.signups s where lower(trim(s.email)) = lower(trim(new.email))) into v_kim;
  insert into public.perfiles (id, nombre, gotas, aviso)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
          case when v_kim then 20 else 0 end,
          case when v_kim then 'Peleaste contra Kingpin, eres un OG. ¡Gracias por estar desde los inicios de rainn! +20 gotas' end);
  if v_kim then insert into public.misiones_hechas (user_id, mision_id) values (new.id, 'bienvenida_kingpin'); end if;
  return new;
end $$;
revoke all on function public.crear_perfil() from public, anon;
update public.perfiles set aviso = 'Peleaste contra Kingpin, eres un OG. ¡Gracias por estar desde los inicios de rainn! +20 gotas'
  where aviso = 'Por haber peleado contra Kingpin te has ganado 20 gotas';
