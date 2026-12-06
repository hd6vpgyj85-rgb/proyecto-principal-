create table if not exists businesses (
  id bigint generated always as identity primary key,
  slug text unique not null,
  name text not null,
  category text not null,
  description text not null default '',
  logo_url text not null default '',
  phone text not null default '',
  address text not null default '',
  email text unique not null,
  password_hash text not null,
  active boolean not null default true,
  whatsapp text not null default '',
  schedule text not null default '',
  delivery_info text not null default '',
  complaints_info text not null default '',
  links text not null default '',
  created_at timestamptz not null default now()
);

-- Por si la tabla ya existía de antes de agregar estos campos.
alter table businesses add column if not exists whatsapp text not null default '';
alter table businesses add column if not exists schedule text not null default '';
alter table businesses add column if not exists delivery_info text not null default '';
alter table businesses add column if not exists complaints_info text not null default '';
alter table businesses add column if not exists links text not null default '';

create table if not exists products (
  id bigint generated always as identity primary key,
  business_id bigint not null references businesses(id) on delete cascade,
  name text not null,
  description text not null default '',
  price numeric not null,
  image_url text not null default '',
  category text not null default '',
  stock integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_business on products(business_id);
create index if not exists idx_products_category on products(category);
create index if not exists idx_products_active on products(active);

create table if not exists reviews (
  id bigint generated always as identity primary key,
  business_id bigint not null references businesses(id) on delete cascade,
  author_name text not null default 'Anónimo',
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_business on reviews(business_id);

-- El backend accede siempre con la service_role key (nunca con la anon/publishable),
-- así que le damos acceso total a las tablas de esta app.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Bucket público para logos e imágenes de producto. "public" hace que las URLs
-- se puedan ver directo en el navegador sin autenticación.
insert into storage.buckets (id, name, public)
values ('mercado-local', 'mercado-local', true)
on conflict (id) do nothing;
