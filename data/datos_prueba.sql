
-- VaperMCF — Datos de prueba

-- Ejecutar después de que Hibernate haya creado el esquema
-- (spring.jpa.hibernate.ddl-auto=create o update)



-- 1. CATEGORÍAS  (tabla: categoria)

INSERT INTO categoria (nombre_categoria, descripcion) VALUES
    ('Vaporizadores',   'Dispositivos de vapeo personales y mods'),
    ('Líquidos',        'E-líquidos, sales de nicotina y bases'),
    ('Accesorios',      'Resistencias, algodón, baterías y más'),
    ('Kits Completos',  'Kits todo-en-uno para principiantes');


-- 2. PRODUCTOS  (tabla: producto)

INSERT INTO producto (id_categoria, nombre, descripcion, precio, image_url, stock) VALUES
    (1, 'Vaper Pod Pro 3000', 'Pod compacto con batería de 3000 mAh y pantalla OLED.',          29.99, 'img/pod_pro.jpg',       15),
    (1, 'Vaper Box Mod 220W',  'Mod regulable hasta 220W con modo temperatura y bypass.',         54.90, 'img/vaper_fresa.jpg',       8),
    (1, 'Vaper Pen Slim',      'Bolígrafo vaporizador ultrafino, ideal para sales de nicotina.',  19.95, 'img/liquido2.jpg',      20),
    (2, 'Líquido Mango Ice',   'E-líquido 50ml sabor mango con toque mentolado. 0mg nicotina.',   8.50, 'img/liquido.jpg',     50),
    (3, 'Resistencias Mesh x5','Pack de 5 resistencias mesh 0.2Ω compatibles con Box Mod 220W.',  7.50, 'img/resistencia.jpg',  30),
	
	(2, 'Legendary 50ML - Killo Vaper', 'Una mezcla de sabores a partir de Ron Añejo, Naranja y Cola.', 12.10, 'img/roncola.jpg',       5),
    (2, 'Pacharán 10ML - Herrera',  'Pacharán es un líquido cuyo aroma ha sido extraído de las Endrinas del Norte de España, con un toque de Hielo, lo que lo hace muy fresco y además sabroso.',         5.10, 'img/pacharan.jpg',       8),
    (2, 'Dear Donut 10ML Artisan Selection - Drops',      'Ideal en la mañana con el café, o en la tarde como merienda. Y si eres muy goloso, no te resistas, vapealo todo el día.',  9.95, 'img/donut.jpg',      2),
    (2, 'DRACULA 10ML', 'Revive la leyenda del clásico Helado Drácula con estas sales de nicotina. Disfruta hasta la última gota de su relleno de vainilla y sorbete de fresa, recubiertos de una misteriosa capa refrescante de helado de cola.',   9.99, 'img/dracula.jpg',    1),
    (2, 'Chorizo 10ML',    'Un sabor intenso y atrevido inspirado en el auténtico chorizo: notas ahumadas, especiadas y llenas de carácter que convierten cada calada en una experiencia única y explosiva..',                    12.00, 'img/chorizo.jpg',          3),
	
    (4, 'Kit Iniciación Pod',  'Kit completo: pod + 2 resistencias + cable USB-C + manual.',     34.95, 'img/vaper_desechable_arandanos.jpg',       10);


-- 3. USUARIO DE PRUEBA  
-- Contraseña: "test1234" 

INSERT INTO usuario (email, nombre, contrasenia, fecha_creacion) VALUES
    ('admin@vapermcf.es',  'Admin',        'admin1234',  NOW()),
    ('prueba@vapermcf.es', 'Usuario Test', 'test1234',   NOW());

-- 4. CARRITO vacío para cada usuario  (tabla: carrito)
-- El id de usuario empieza en 1 (admin) y 2 (prueba)

INSERT INTO carrito (usuario_id, fecha_actualizacion) VALUES
    (1, NOW()),
    (2, NOW());


-- 5. LISTA DE DESEOS vacía para cada usuario

INSERT INTO lista_deseados (id_usuario, fecha_creacion) VALUES
    (1, NOW()),
    (2, NOW());


-- 6. RESEÑAS de ejemplo  


INSERT INTO resena (producto_id, usuario_id, calificacion, comentario, fecha) VALUES
    (1, 2, 5, 'Increíble relación calidad-precio. La batería dura todo el día.', NOW()),
    (1, 2, 4, 'Muy buen pod, aunque el sabor podría mejorar con resistencias mesh.', NOW()),
    (4, 2, 5, 'El mango ice es el mejor líquido que he probado. Totalmente recomendado.', NOW());
