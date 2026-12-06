-- Datos de ejemplo para que el catálogo no se vea vacío mientras consigues tus
-- primeros negocios reales. Corre esto UNA SOLA VEZ en el SQL Editor de Supabase.
--
-- Para quitar un negocio de ejemplo cuando ya no lo necesites: entra al panel
-- admin (/admin/panel.html) y dale "Eliminar" — borra el negocio y sus
-- productos automáticamente.
--
-- Las 5 cuentas de ejemplo usan la contraseña: demo1234

insert into businesses (slug, name, category, description, logo_url, phone, address, email, password_hash)
values
  ('el-fogon-de-dona-rosa', 'El Fogón de Doña Rosa', 'Restaurante',
   'Comida casera mexicana, guisos del día y antojitos recién hechos.',
   'https://picsum.photos/seed/el-fogon-de-dona-rosa/300/300', '555-0101', 'Av. Juárez 45, Centro',
   'demo-restaurante@mercadolocal.test', '5349a293cbd7c2784f341b572dbf7d09$b913c5c039bcfac48ce858bd696d93a2813b963789cbdd7300b549b88472e74f'),
  ('bella-luna-spa', 'Bella Luna Spa', 'Estética',
   'Cortes, color y tratamientos faciales en un ambiente relajante.',
   'https://picsum.photos/seed/bella-luna-spa/300/300', '555-0102', 'Calle Hidalgo 12',
   'demo-estetica@mercadolocal.test', '5349a293cbd7c2784f341b572dbf7d09$b913c5c039bcfac48ce858bd696d93a2813b963789cbdd7300b549b88472e74f'),
  ('pan-caliente', 'Pan Caliente', 'Panadería',
   'Pan dulce y salado recién horneado todos los días desde las 7am.',
   'https://picsum.photos/seed/pan-caliente/300/300', '555-0103', 'Calle Morelos 88',
   'demo-panaderia@mercadolocal.test', '5349a293cbd7c2784f341b572dbf7d09$b913c5c039bcfac48ce858bd696d93a2813b963789cbdd7300b549b88472e74f'),
  ('moda-urbana', 'Moda Urbana', 'Ropa',
   'Ropa casual y urbana para toda la familia, nuevas colecciones cada mes.',
   'https://picsum.photos/seed/moda-urbana/300/300', '555-0104', 'Plaza Centro, Local 7',
   'demo-ropa@mercadolocal.test', '5349a293cbd7c2784f341b572dbf7d09$b913c5c039bcfac48ce858bd696d93a2813b963789cbdd7300b549b88472e74f'),
  ('tornillos-y-mas', 'Tornillos y Más', 'Ferretería',
   'Herramientas, materiales de construcción y todo para el hogar.',
   'https://picsum.photos/seed/tornillos-y-mas/300/300', '555-0105', 'Av. Independencia 230',
   'demo-ferreteria@mercadolocal.test', '5349a293cbd7c2784f341b572dbf7d09$b913c5c039bcfac48ce858bd696d93a2813b963789cbdd7300b549b88472e74f')
on conflict (slug) do nothing;

insert into products (business_id, name, description, price, image_url, category, stock)
values
  ((select id from businesses where slug = 'el-fogon-de-dona-rosa'), 'Tacos al pastor (orden)', 'Con piña, cebolla y cilantro, 5 piezas', 75, 'https://picsum.photos/seed/pastor/500/500', 'Antojitos', 30),
  ((select id from businesses where slug = 'el-fogon-de-dona-rosa'), 'Pozole rojo', 'Pozole de cerdo con todos sus ingredientes', 95, 'https://picsum.photos/seed/pozole/500/500', 'Platillos', 20),
  ((select id from businesses where slug = 'el-fogon-de-dona-rosa'), 'Agua de horchata', 'Litro de agua fresca del día', 40, 'https://picsum.photos/seed/horchata/500/500', 'Bebidas', 25),

  ((select id from businesses where slug = 'bella-luna-spa'), 'Corte y peinado', 'Incluye lavado y secado', 180, 'https://picsum.photos/seed/corte/500/500', 'Cabello', 15),
  ((select id from businesses where slug = 'bella-luna-spa'), 'Manicure spa', 'Manicure con exfoliación e hidratación', 150, 'https://picsum.photos/seed/manicure/500/500', 'Uñas', 15),
  ((select id from businesses where slug = 'bella-luna-spa'), 'Masaje relajante (60 min)', 'Masaje de cuerpo completo', 350, 'https://picsum.photos/seed/masaje/500/500', 'Spa', 10),

  ((select id from businesses where slug = 'pan-caliente'), 'Concha de vainilla', 'Pieza recién horneada', 15, 'https://picsum.photos/seed/concha/500/500', 'Pan dulce', 50),
  ((select id from businesses where slug = 'pan-caliente'), 'Bolillo artesanal', 'Paquete de 5 piezas', 20, 'https://picsum.photos/seed/bolillo/500/500', 'Pan salado', 60),
  ((select id from businesses where slug = 'pan-caliente'), 'Pastel de tres leches', 'Rebanada individual', 45, 'https://picsum.photos/seed/tresleches/500/500', 'Pasteles', 20),

  ((select id from businesses where slug = 'moda-urbana'), 'Playera básica', 'Algodón 100%, varios colores', 180, 'https://picsum.photos/seed/playera/500/500', 'Playeras', 40),
  ((select id from businesses where slug = 'moda-urbana'), 'Jeans slim fit', 'Corte entallado, tallas 28-36', 450, 'https://picsum.photos/seed/jeans/500/500', 'Pantalones', 25),
  ((select id from businesses where slug = 'moda-urbana'), 'Chamarra de mezclilla', 'Clásica, forro de algodón', 650, 'https://picsum.photos/seed/chamarra/500/500', 'Chamarras', 15),

  ((select id from businesses where slug = 'tornillos-y-mas'), 'Taladro inalámbrico 20V', 'Incluye batería y cargador', 899, 'https://picsum.photos/seed/taladro/500/500', 'Herramientas', 10),
  ((select id from businesses where slug = 'tornillos-y-mas'), 'Caja de herramientas 50 piezas', 'Set básico para el hogar', 399, 'https://picsum.photos/seed/caja-herramientas/500/500', 'Herramientas', 15),
  ((select id from businesses where slug = 'tornillos-y-mas'), 'Pintura vinílica 1L', 'Varios colores disponibles', 120, 'https://picsum.photos/seed/pintura/500/500', 'Materiales', 30);
