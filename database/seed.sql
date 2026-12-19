-- ShopNow E-Commerce Seed Data (French / MAD)
-- Safe to run multiple times (uses INSERT IGNORE / ON DUPLICATE KEY UPDATE)

USE shopnow_db;

-- -----------------------------------------------------
-- Store Settings (single configuration row)
-- -----------------------------------------------------
INSERT INTO store_settings (
  id, store_name, shipping_fee, currency, contact_email, contact_phone, contact_address
) VALUES (
  1,
  'ShopNow',
  30.00,
  'MAD',
  'contact@shopnow.ma',
  '+212 5 22 45 67 89',
  '120 Boulevard d''Anfa, Casablanca, Maroc'
)
ON DUPLICATE KEY UPDATE
  store_name = VALUES(store_name),
  currency = VALUES(currency);

-- -----------------------------------------------------
-- Categories
-- -----------------------------------------------------
INSERT INTO categories (id, name, description) VALUES
  (1, 'Smartphones & Tablettes', 'Téléphones intelligents dernière génération, tablettes tactiles et accessoires mobiles.'),
  (2, 'Ordinateurs & Bureautique', 'PC portables performants, écrans haute résolution et équipements de bureau.'),
  (3, 'Audio & Casques', 'Casques sans fil, écouteurs Bluetooth, barres de son et enceintes portables.'),
  (4, 'Montres & Objets Connectés', 'Montres intelligentes, bracelets fitness et accessoires connectés au quotidien.'),
  (5, 'Gaming & Périphériques', 'Claviers mécaniques, souris gamer, manettes et écrans haute fréquence.'),
  (6, 'Accessoires & Chargeurs', 'Chargeurs rapides GaN, batteries externes, câbles USB-C et hubs multiports.')
ON DUPLICATE KEY UPDATE
  description = VALUES(description);

-- -----------------------------------------------------
-- Products
-- -----------------------------------------------------
INSERT INTO products (
  id, category_id, name, description, price, stock, image, is_active, is_featured
) VALUES
  (
    1, 1,
    'Smartphone Galaxy Nova X12 256 Go',
    'Écran AMOLED 6,7 pouces 120 Hz, triple capteur photo 108 MP, batterie 5000 mAh avec charge rapide 67 W et compatibilité 5G. Idéal pour la photo, le streaming et le multitâche.',
    4299.00, 18, '/uploads/products/smartphone-nova-x12.svg', 1, 1
  ),
  (
    2, 1,
    'Tablette ProTab 11 Pouces Wi-Fi 128 Go',
    'Tablette légère en aluminium avec écran 2K antireflet, 8 Go de RAM, processeur octa-core rapide et autonomie de 12 heures pour vos cours, réunions et loisirs.',
    2850.00, 12, '/uploads/products/tablette-protab-11.svg', 1, 0
  ),
  (
    3, 2,
    'PC Portable UltraBook Slim 15.6" i5 / 16 Go / 512 Go SSD',
    'Ordinateur portable fin et silencieux équipé d''un processeur Intel Core i5, 16 Go de RAM DDR4, SSD NVMe 512 Go et écran Full HD IPS. Parfait pour les études, le développement et le télétravail.',
    6490.00, 9, '/uploads/products/ultrabook-slim-15.svg', 1, 1
  ),
  (
    4, 2,
    'Écran Bureau IPS 27 Pouces QHD 75 Hz',
    'Moniteur 27 pouces QHD (2560x1440) à bords fins avec technologie anti-scintillement, filtre lumière bleue et ports HDMI / DisplayPort pour un confort visuel optimal.',
    2190.00, 14, '/uploads/products/ecran-ips-27.svg', 1, 0
  ),
  (
    5, 3,
    'Casque Sans Fil Studio ANC Pro',
    'Casque audio Bluetooth 5.3 avec réduction active du bruit (ANC), autonomie jusqu''à 40 heures, coussinets à mémoire de forme et microphone HD intégré.',
    890.00, 25, '/uploads/products/casque-anc-pro.svg', 1, 1
  ),
  (
    6, 3,
    'Écouteurs Bluetooth AirPulse True Wireless',
    'Écouteurs intra-auriculaires compacts avec boîtier de charge USB-C, résistance à l''eau IPX5, commandes tactiles et son stéréo immersif.',
    420.00, 34, '/uploads/products/ecouteurs-airpulse.svg', 1, 0
  ),
  (
    7, 4,
    'Montre Connectée FitWatch AMOLED',
    'Montre intelligente avec écran AMOLED 1,43 pouce, suivi cardiaque 24/7, SpO2, GPS intégré, appels Bluetooth et étanchéité 5 ATM.',
    749.00, 20, '/uploads/products/montre-fitwatch.svg', 1, 1
  ),
  (
    8, 4,
    'Bracelet Sport ActiveBand 8',
    'Bracelet connecté léger avec plus de 100 modes sportifs, suivi du sommeil, notifications smartphone et batterie longue durée jusqu''à 14 jours.',
    329.00, 4, '/uploads/products/bracelet-activeband.svg', 1, 0
  ),
  (
    9, 5,
    'Clavier Mécanique RGB Compact TKL',
    'Clavier mécanique format TKL (sans pavé numérique) avec switches rouges réactifs, châssis aluminium, rétroéclairage RGB personnalisable et câble USB-C tressé.',
    580.00, 15, '/uploads/products/clavier-mecanique-rgb.svg', 1, 1
  ),
  (
    10, 5,
    'Souris Gamer Optique Sans Fil 16000 DPI',
    'Souris ergonomique ultra-légère 65g avec capteur optique haute précision, 6 boutons programmables et double connexion 2.4 GHz / USB-C.',
    390.00, 3, '/uploads/products/souris-gamer-pro.svg', 1, 0
  ),
  (
    11, 6,
    'Chargeur Rapide GaN 65W Double Port USB-C',
    'Adaptateur secteur compact technologie GaN 65W compatible Power Delivery pour recharger simultanément votre ordinateur portable et votre smartphone en toute sécurité.',
    249.00, 40, '/uploads/products/chargeur-gan-65w.svg', 1, 0
  ),
  (
    12, 6,
    'Batterie Externe PowerBank 20000 mAh 22.5W',
    'Batterie de secours haute capacité avec affichage numérique du pourcentage, 2 ports USB-A et 1 port USB-C bidirectionnel pour voyager sereinement.',
    299.00, 0, '/uploads/products/powerbank-20000.svg', 1, 0
  )
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  price = VALUES(price),
  image = VALUES(image),
  is_active = VALUES(is_active),
  is_featured = VALUES(is_featured);
