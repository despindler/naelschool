-- Generated with php scripts/seed.php. Import after schema.sql.
SET NAMES utf8mb4;
START TRANSACTION;

INSERT INTO subjects (code, name) VALUES
    ('french', 'Französisch')
ON DUPLICATE KEY UPDATE code = code;

INSERT INTO units (subject_code, code, title, language_code, translation_language) VALUES
    ('french', 'maison', 'La maison', 'fr', 'de-CH')
ON DUPLICATE KEY UPDATE code = code;

INSERT INTO vocabulary (subject_code, unit_code, word_key, book, goal, position_no, expression, translation) VALUES
    ('french', 'maison', 'maison', 'core', 1, 1, 'la maison', 'das Haus'),
    ('french', 'maison', 'appartement', 'core', 1, 2, 'un appartement', 'eine Wohnung'),
    ('french', 'maison', 'cuisine', 'core', 1, 3, 'la cuisine', 'die Küche'),
    ('french', 'maison', 'salon', 'core', 1, 4, 'le salon', 'das Wohnzimmer'),
    ('french', 'maison', 'chambre', 'core', 1, 5, 'la chambre', 'das Zimmer, das Schlafzimmer'),
    ('french', 'maison', 'toilettes', 'core', 1, 6, 'les toilettes (f pl), le WC', 'die Toilette, das WC'),
    ('french', 'maison', 'bains', 'core', 1, 7, 'la salle de bains', 'das Badezimmer'),
    ('french', 'maison', 'etage', 'core', 1, 8, 'un étage', 'ein Stockwerk'),
    ('french', 'maison', 'rdc', 'core', 1, 9, 'le rez-de-chaussée', 'das Erdgeschoss'),
    ('french', 'maison', 'sous_sol', 'core', 1, 10, 'le sous-sol', 'das Untergeschoss'),
    ('french', 'maison', 'premier', 'core', 1, 11, 'J’habite au premier étage.', 'Ich wohne im ersten Stock.'),
    ('french', 'maison', 'deuxieme', 'core', 1, 12, 'Tu habites au deuxième étage.', 'Du wohnst im zweiten Stock.'),
    ('french', 'maison', 'troisieme', 'core', 1, 13, 'Il habite au troisième étage.', 'Er wohnt im dritten Stock.'),
    ('french', 'maison', 'travailler', 'core', 1, 14, 'travailler', 'arbeiten'),
    ('french', 'maison', 'pharmacie', 'core', 1, 15, 'Je travaille à la pharmacie.', 'Ich arbeite in der Apotheke.'),
    ('french', 'maison', 'sur', 'core', 2, 16, 'sur', 'auf'),
    ('french', 'maison', 'sous', 'core', 2, 17, 'sous', 'unter'),
    ('french', 'maison', 'dans', 'core', 2, 18, 'dans', 'in'),
    ('french', 'maison', 'milieu', 'core', 2, 19, 'au milieu de', 'in der Mitte von'),
    ('french', 'maison', 'a', 'core', 2, 20, 'à', 'in, an, zu, bei'),
    ('french', 'maison', 'devant', 'core', 2, 21, 'devant', 'vor'),
    ('french', 'maison', 'derriere', 'core', 2, 22, 'derrière', 'hinter'),
    ('french', 'maison', 'entre', 'core', 2, 23, 'entre … et', 'zwischen … und'),
    ('french', 'maison', 'haut', 'core', 2, 24, 'en haut', 'oben'),
    ('french', 'maison', 'bas', 'core', 2, 25, 'en bas', 'unten'),
    ('french', 'maison', 'porte', 'core', 3, 26, 'la porte', 'die Türe'),
    ('french', 'maison', 'fenetre', 'core', 3, 27, 'la fenêtre', 'das Fenster'),
    ('french', 'maison', 'lit', 'core', 3, 28, 'le lit', 'das Bett'),
    ('french', 'maison', 'table', 'core', 3, 29, 'la table', 'der Tisch'),
    ('french', 'maison', 'chaise', 'core', 3, 30, 'la chaise', 'der Stuhl'),
    ('french', 'maison', 'etagere', 'core', 3, 31, 'une étagère', 'ein Gestell'),
    ('french', 'maison', 'armoire', 'core', 3, 32, 'une armoire', 'ein Schrank'),
    ('french', 'maison', 'fauteuil', 'core', 3, 33, 'le fauteuil', 'der Sessel'),
    ('french', 'maison', 'tapis', 'core', 3, 34, 'le tapis', 'der Teppich'),
    ('french', 'maison', 'commode', 'core', 3, 35, 'la commode', 'die Kommode'),
    ('french', 'maison', 'plante', 'core', 3, 36, 'la plante', 'die Pflanze'),
    ('french', 'maison', 'affiche', 'core', 3, 37, 'une affiche', 'ein Poster'),
    ('french', 'maison', 'gauche_lampe', 'core', 3, 38, 'à gauche de la lampe', 'links von der Lampe'),
    ('french', 'maison', 'gauche_piano', 'core', 3, 39, 'à gauche du piano', 'links vom Klavier'),
    ('french', 'maison', 'droite_etagere', 'core', 3, 40, 'à droite de l’étagère', 'rechts vom Gestell'),
    ('french', 'maison', 'sejour', 'plus', 1, 41, 'le séjour (le salon)', 'das Wohnzimmer'),
    ('french', 'maison', 'manger', 'plus', 1, 42, 'la salle à manger', 'das Esszimmer'),
    ('french', 'maison', 'amis', 'plus', 1, 43, 'la chambre d’amis', 'das Gästezimmer'),
    ('french', 'maison', 'buanderie', 'plus', 1, 44, 'la buanderie', 'die Waschküche'),
    ('french', 'maison', 'grenier', 'plus', 1, 45, 'le grenier', 'der Estrich'),
    ('french', 'maison', 'combien', 'plus', 2, 46, 'Combien de pièces a ta maison ?', 'Wie viele Zimmer hat dein Haus?'),
    ('french', 'maison', 'qui', 'plus', 2, 47, 'Qui habite avec toi ?', 'Wer wohnt mit dir?'),
    ('french', 'maison', 'ou', 'plus', 2, 48, 'Où est ta chambre ?', 'Wo ist dein Zimmer?'),
    ('french', 'maison', 'quel', 'plus', 2, 49, 'À quel étage est la chambre d’amis ?', 'Auf welchem Stockwerk ist das Gästezimmer?'),
    ('french', 'maison', 'rideau', 'plus', 3, 50, 'le rideau', 'der Vorhang'),
    ('french', 'maison', 'bibliotheque', 'plus', 3, 51, 'la bibliothèque', 'das Büchergestell'),
    ('french', 'maison', 'corbeille', 'plus', 3, 52, 'la corbeille à papier', 'der Papierkorb')
ON DUPLICATE KEY UPDATE word_key = word_key;

INSERT INTO exercises (subject_code, unit_code, kind, exercise_key, position_no, payload) VALUES
    ('french', 'maison', 'placement', '01', 1, '{"id":"01","floor":2,"room":"left","item":"chaise","place":"next","anchor":"armoire","options":["chaise","plante","fauteuil","lampe"]}'),
    ('french', 'maison', 'placement', '02', 2, '{"id":"02","floor":1,"room":"right","item":"plante","place":"right","anchor":"etagere","options":["lampe","chaise","plante","tapis"]}'),
    ('french', 'maison', 'placement', '03', 3, '{"id":"03","floor":0,"room":"left","item":"fauteuil","place":"left","anchor":"piano","options":["chaise","fauteuil","lampe","plante"]}'),
    ('french', 'maison', 'placement', '04', 4, '{"id":"04","floor":3,"room":"right","item":"tapis","place":"right","anchor":"lit","options":["corbeille","plante","chaise","tapis"]}'),
    ('french', 'maison', 'placement', '05', 5, '{"id":"05","floor":-1,"room":"right","item":"corbeille","place":"left","anchor":"lampe","options":["fauteuil","chaise","corbeille","plante"]}'),
    ('french', 'maison', 'placement', '06', 6, '{"id":"06","floor":1,"room":"left","item":"lampe","place":"on","anchor":"table","options":["tapis","lampe","plante","corbeille"]}'),
    ('french', 'maison', 'placement', '07', 7, '{"id":"07","floor":3,"room":"left","item":"tapis","place":"under","anchor":"table","options":["tapis","plante","lampe","corbeille"]}'),
    ('french', 'maison', 'placement', '08', 8, '{"id":"08","floor":-1,"room":"left","item":"chaise","place":"between","anchor":"pair","options":["lampe","plante","fauteuil","chaise"]}'),
    ('french', 'maison', 'placement', '09', 9, '{"id":"09","floor":2,"room":"right","item":"plante","place":"on","anchor":"table","options":["plante","tapis","lampe","corbeille"]}'),
    ('french', 'maison', 'placement', '10', 10, '{"id":"10","floor":0,"room":"right","item":"corbeille","place":"under","anchor":"table","options":["lampe","plante","corbeille","tapis"]}'),
    ('french', 'maison', 'placement', '11', 11, '{"id":"11","floor":0,"room":"right","item":"lampe","place":"next","anchor":"fauteuil","options":["corbeille","plante","chaise","lampe"]}'),
    ('french', 'maison', 'placement', '12', 12, '{"id":"12","floor":-1,"room":"left","item":"plante","place":"between","anchor":"pair","options":["lampe","plante","chaise","fauteuil"]}'),
    ('french', 'maison', 'placement', '13', 13, '{"id":"13","floor":2,"room":"left","item":"corbeille","place":"right","anchor":"commode","options":["corbeille","tapis","lampe","chaise"]}'),
    ('french', 'maison', 'placement', '14', 14, '{"id":"14","floor":1,"room":"right","item":"fauteuil","place":"left","anchor":"armoire","options":["chaise","lampe","fauteuil","plante"]}'),
    ('french', 'maison', 'placement', '15', 15, '{"id":"15","floor":3,"room":"left","item":"chaise","place":"left","anchor":"table","options":["corbeille","chaise","lampe","fauteuil"]}')
ON DUPLICATE KEY UPDATE exercise_key = exercise_key;

COMMIT;
