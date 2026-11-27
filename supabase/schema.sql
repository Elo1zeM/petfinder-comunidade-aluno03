-- PetFinder Comunidade | Aluno 03
-- Tabela com nome exclusivo para não conflitar com outros projetos do Supabase.
-- Execute este script no SQL Editor.

create table if not exists public.petfinder_alertas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  nome_pet text not null,
  status text default 'Perdido',
  foto_base64 text,
  latitude float8,
  longitude float8,
  especie text,
  descricao text,
  bairro text,
  cidade text,
  created_at timestamptz not null default now()
);

alter table public.petfinder_alertas enable row level security;

create policy "petfinder_alertas_select_authenticated"
on public.petfinder_alertas for select
to authenticated
using (true);

create policy "petfinder_alertas_insert_owner"
on public.petfinder_alertas for insert
to authenticated
with check (auth.uid() = user_id);

create policy "petfinder_alertas_update_owner"
on public.petfinder_alertas for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "petfinder_alertas_delete_owner"
on public.petfinder_alertas for delete
to authenticated
using (auth.uid() = user_id);
