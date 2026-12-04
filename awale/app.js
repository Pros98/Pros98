/* Awalé Koulango — P.A Nation. Plateau 3D + village animé (three.js, MIT). */
import * as THREE from '../assets/vendor/three/three.module.js';

const A = window.Awale;
const $ = (id) => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------------- Textes FR / EN ---------------- */
const T = {
  fr: {
    menu: 'Menu', tag: "Un voyage à travers la Côte d'Ivoire, graine après graine. 30 villages, 30 adversaires, une légende à écrire.", adv: 'Commencer mon aventure', quick: 'Partie rapide', twoS: 'À deux', rulesShort: 'Règles',
    path: 'Parcours du village', freeT: 'Partie libre', easy: 'Facile', mid: 'Moyen', hard: 'Difficile', two: '2 joueurs', mPlay: 'Partie ordinateur', mPlaySub: "Joue contre l'ordinateur", mTwo: 'Partie à deux', mTwoSub: 'Sur le même appareil', mStory: 'Mode Histoire', mStorySub: "30 niveaux · tour de la Côte d'Ivoire", mOnline: 'En ligne', mOnlineSub: 'Avec un ami', mSettings: 'Réglages', mBack: '← Retour', cpuT: 'Choisis la difficulté',
    resume: 'Reprendre', rules_t: 'Règles du jeu', more: 'Mes autres créations', classic: 'Version classique',
    priv: 'Confidentialité', free: 'Gratuit · sans pub · sans compte',
    you: 'Toi', cpu: 'Ordinateur', p1: 'Joueur 1', p2: 'Joueur 2', yourTurn: 'À toi de jouer', thinking: 'Réflexion…',
    turnOf: 'Au tour de ', win: 'Victoire ! 🎉', lose: "L'ordinateur gagne", draw: 'Match nul', wins: ' gagne ! 🎉',
    cap: 'Prise de ', seeds: ' graines', lvlWin: 'Niveau réussi ! ⭐', lvlLose: 'Presque ! Essaie encore.', next: 'Niveau suivant',
    retry: 'Rejouer', again: 'Nouvelle partie', toMenu: 'Menu', allDone: 'Champion de la grande région du Gontougo ! 👑',
    level: 'Niveau', locked: 'Verrouillé', sndOn: 'Son activé', sndOff: 'Son coupé',
    lv: ["Kong", "Tabagne", "Hérébo", "Gouméré", "Sandégué", "Transua", "Assuéfry", "Koun-Fao", "Tanda", "Sorobango", "Laoudi-Ba", "Bondoukou", "Nassian", "Téhini", "Bouna", "Bondoukou", "Tabagne", "Sakassou", "Amanvi", "Odienné", "Touba", "Adzopé", "Séguéla", "Yamoussoukro", "Mankono", "Agboville", "Korhogo", "Abengourou", "Abidjan", "Gontougo"],
    opp: ["Mahama", "Adingra", "Akoua", "Kouakou", "Kouadio", "Kobenan", "Kouassi", "Tanti Akishi", "Kouman", "Ama", "Yao", "Nanan Kouamé", "Sié", "Palé", "Nanan Bounkani", "Koffi", "Yeboua", "Konin", "Nanan Adjoumani", "Drissa", "Moussa", "Achi", "Yaya", "Kouamé", "Bamba", "Yapi", "Bema", "Yao", "Koko", "Nanan Gontougo"],
    title: ["Le sage de Kong", "Le malin du marché", "La reine des semailles rapides", "Le pêcheur patient", "Le planteur d'igname", "Le conteur", "Le jeune champion de l'école", "La tantie du maquis", "Le sage forgeron", "La tisserande", "Le gardien des traditions", "Le Grand Maître du Gontougo", "Le pisteur de la Comoé", "Le veilleur du parc", "Le roi koulango de Bouna", "L'enfant du vendredi", "Le Baoulé de Tabagne", "La cour de Sakassou", "Chef abron d'Amanvi", "L'or d'Odienné", "Le gardien de Touba", "Le maître de la forêt", "Le diamant de Séguéla", "Le fils de Yamoussoukro", "Le patriarche de Mankono", "Le joueur d'Agboville", "Le Nordiste de Korhogo", "Le prince d'Abengourou", "Le petit prodige d'Abidjan", "La grande compétition du Gontougo"],
    story: ["Mahama vient du nom Muhammad, porté chez les peuples musulmans du Nord. À Kong, la cité des lettrés, il t'accueille à l'ombre de la grande mosquée pour ta toute première partie.", "Commerçant rusé, il compte plus vite que tout le monde et ne laisse jamais passer une bonne affaire.", "Elle sème si vite qu'on voit à peine ses mains. Gare à ceux qui la croient distraite !", "Au bord de l'eau, il a appris à attendre le bon moment. Il ne se presse jamais.", "Ses champs d'igname sont les plus beaux de Sandégué : il prépare ses coups comme ses récoltes, longtemps à l'avance.", "Il raconte une histoire à chaque coup… pendant que ses graines avancent en silence.", "Premier de sa classe, il rêve de battre tous les anciens du Gontougo.", "Dans son maquis, rien n'est gratuit : chaque graine se paie ! Elle ne fait jamais crédit.", "Au rythme de son marteau, il réfléchit longtemps et frappe juste.", "Elle tisse ses coups comme ses pagnes : fil après fil, sans un seul faux pas.", "Il connaît toutes les règles anciennes et ne pardonne aucune erreur.", "Le plus fort joueur de tout le Gontougo. Le vaincre ouvre la route du Nord, vers le royaume de Bouna.", "À la lisière du parc de la Comoé, il lit le jeu comme les traces des animaux sur le sable.", "Gardien de la grande savane, il protège les éléphants et ne laisse passer aucune graine sans la compter.", "Sur le trône du plus ancien royaume du pays, le maître de Bouna attend les champions. Le vaincre, c'est entrer dans la légende.", "Chez les Akan, Koffi est le garçon né un vendredi. À Bondoukou, la vieille cité abron et dioula, il défend l'honneur du nom.", "Yeboua est un prénom baoulé. Installé à Tabagne, en pays abron du Gontougo, il a appris l'awalé au marché.", "Konin est un prénom akan. Il t'attend sur le plateau de Sakassou, la capitale historique des Baoulé.", "Chef issu du royaume abron, c'est le plus grand joueur d'Amanvi. Les voyageurs aguerris viennent mesurer leur jeu au sien.", "Drissa vient d'Idris (Idrissa), répandu chez les Mandingues musulmans. À Odienné, le pays malinké aux mines d'or, il compte vite et juste.", "Moussa, c'est Moïse (Musa) chez les Mandingues. Dans les collines de Touba, au Bafing, il garde chaque grain comme un trésor.", "Achi est un prénom attié (akyé). À Adzopé, au cœur de la forêt du Sud, il joue à l'ombre des grands arbres.", "Yaya vient de Yahya, un nom porté chez les musulmans mandingues. À Séguéla, au pays du diamant, il taille son jeu avec précision.", "Kouamé (Kwamé) est, chez les Akan, le garçon né un samedi. À Yamoussoukro, la capitale baoulé, il joue près du lac aux caïmans sacrés.", "Bamba est un grand nom mandingue du Nord. À Mankono, en pays malinké, il joue comme un ancien qui a tout vu.", "Yapi est un prénom akan du Sud. À Agboville, en pays abbey, au milieu des plantations, il tend ses pièges sous les grands arbres.", "Bema est un nom porté dans le Nord. À Korhogo, la grande ville du pays sénoufo, il défend ses graines avec rigueur.", "Yao, chez les Akan, est le garçon né un jeudi. À Abengourou, la cité royale agni, il joue devant la cour du roi.", "Koko n'a que douze ans, mais à Abidjan, la grande ville, il bat déjà les adultes. Ne te fie pas à son âge.", "La grande finale. Les meilleurs de toute la région du Gontougo se réunissent. Pour être sacré champion, il faut vaincre le plus fort de tous."],
    trait: ["Patient : parfait pour apprendre.", "Gourmand : il prend toujours la plus grosse prise du moment.", "Rapide : elle joue presque sans attendre.", "Prudent : il garde ses graines à l'abri.", "Prévoyant : il voit 3 coups à l'avance.", "Bavard : il commente toute la partie.", "Ambitieux : il attaque sans relâche.", "Dure en affaires : elle ne rate aucune prise.", "Réfléchi : il prend son temps pour frapper fort.", "Précise : presque aucune erreur.", "Redoutable : il calcule très loin.", "Le plus fort : il calcule le plus loin de tous.", "Pisteur : il anticipe chacun de tes coups.", "Infranchissable : il défend ses graines comme un rempart.", "Légendaire : il calcule plus loin que tous les maîtres.", "Fier : il joue pour l'honneur du nom.", "Patient : il attend ton erreur.", "Royal : il ne cède pas un grain.", "Maître patient : il calcule loin et attend ta moindre faute.", "Vif : il saisit chaque occasion.", "Tenace : il défend sans faillir.", "Rusé : il tend des pièges patients.", "Précis : il ne gaspille aucun grain.", "Posé : il garde son calme en toute position.", "Solide : il ne se laisse pas presser.", "Patient : il laisse venir, puis frappe.", "Rigoureux : il calcule chaque rangée.", "Royal : il défend son trône.", "Prodige : jeune, mais presque imbattable.", "Champion : il a battu tout le monde avant toi."],
    fact: ["Kong fut la capitale d'un empire marchand dioula fondé en 1710 par Seku Ouattara ; sa Grande Mosquée de style soudanais est inscrite au patrimoine mondial de l'UNESCO.", "Selon la tradition, les symboles adinkra portent le nom du roi gyaman Nana Kofi Adinkra ; chez les Abron de Bondoukou, Adingra reste un nom de la lignée royale.", "Akua (Akoua) est un prénom akan donné à une fille née un mercredi.", "Gouméré, aussi appelée Gombélé, est une sous-préfecture du département de Bondoukou.", "Les Akan du Ghana, de Côte d'Ivoire et du Togo donnent souvent un prénom selon le jour et l'ordre de naissance.", "Chez les Fanti du Ghana, un garçon né un mardi s'appelle Kobena.", "Kwaku (Kouakou) est, chez les Akan, le prénom d'un garçon né un mercredi.", "Amanvi et Tabagne sont voisins : Tabagne se trouve à environ 8 km à l'est d'Amanvi.", "Dans la commune de Tanda, les poissons sacrés de Bokoré font partie des sites visités lors du Festival du Zanzan. Amanvi, elle, est une sous-préfecture du département de Tanda.", "La mosquée de style soudanais de Sorobango fait partie des huit mosquées du Nord ivoirien inscrites au patrimoine mondial de l'UNESCO en 2021.", "Hérébo, village de la sous-préfecture de Gouméré, se trouve à environ 9 km d'Amanvi.", "Surnommée « la ville aux mille mosquées », Bondoukou (à environ 420 km au nord-est d'Abidjan) abrite notamment la maison de l'explorateur Binger et le Musée des Arts et des Traditions.", "Nassian est l'un des quatre départements de la région du Bounkani, aux portes du parc national de la Comoé.", "Le parc national de la Comoé, à cheval sur le Bounkani, est la plus grande aire protégée de Côte d'Ivoire et un site du patrimoine mondial de l'UNESCO.", "Bouna est la capitale historique du royaume koulango, reconnu comme le plus ancien royaume de Côte d'Ivoire : il a fêté ses 400 ans en 2024. La ville est le berceau du peuple koulango.", "Chez les Akan (Abron, Agni, Baoulé…), on nomme l'enfant selon son jour de naissance : Koffi, c'est le garçon né un vendredi.", "Yeboua est un prénom baoulé ; les Baoulé, venus du pays ashanti au XVIIIᵉ siècle, forment l'un des grands peuples akan de Côte d'Ivoire.", "Sakassou est la capitale historique du royaume baoulé, celui de la reine Abla Pokou puis d'Akoua Bony.", "Amanvi, terre du royaume abron, a donné au pays un grand serviteur : le ministre d'État Kobenan Kouassi Adjoumani, né ici en 1963. Un clin d'œil d'Amanvi à l'un de ses fils.", "Odienné, capitale du royaume du Kabadougou fondé par Vakaba Touré, est réputée pour sa grande mosquée et ses mines d'or voisines.", "Touba est le chef-lieu de la région du Bafing, en pays malinké, dans l'ouest montagneux de la Côte d'Ivoire.", "Adzopé est le chef-lieu de la région de la Mé, au cœur du pays attié (akyé), en zone forestière du sud ivoirien.", "Séguéla, chef-lieu de la région du Worodougou, est au cœur de la zone diamantifère de la Côte d'Ivoire.", "Yamoussoukro, capitale politique de la Côte d'Ivoire en pays baoulé, est célèbre pour sa basilique et ses lacs aux caïmans sacrés.", "Mankono, chef-lieu de la région du Béré, est une terre malinké de l'ancien pays du Koyara, au contact des Gouro.", "Agboville, chef-lieu de la région de l'Agnéby-Tiassa, est au cœur du pays abbey, en zone forestière du sud ivoirien.", "Korhogo, capitale du pays sénoufo et plus grande ville du Nord ivoirien, tire son nom d'un mot sénoufo signifiant « héritage ».", "Abengourou, « cité royale de la paix », est la capitale du royaume agni de l'Indénié, dont la cour royale est toujours active.", "Abidjan, capitale économique de la Côte d'Ivoire, est l'une des plus grandes métropoles d'Afrique de l'Ouest, bâtie autour de la lagune Ébrié.", "Le Gontougo, dont Bondoukou est la capitale, est une région du nord-est ivoirien, carrefour des mondes akan, dioula et koulango."],
    greet: 'Bonjour, viens jouer avec moi !', challenge: 'Défi', legend: 'Personnages imaginaires inspirés des prénoms et de la région ; les faits culturels sont vérifiés.', face: 'Affronter', factT: 'Le saviez-vous ?', traitT: 'Particularité',
    friend: 'Ton ami', onlineT: 'En ligne avec un ami', create: 'Créer une partie', join: 'Rejoindre', codeL: 'Code à 6 chiffres', yourCode: 'Ton code de partie', waiting: "En attente de ton ami… Donne-lui ce code.", share: 'Partager le lien', copied: 'Lien copié', connecting: 'Connexion…', connected: 'Ami connecté ! La partie commence.', lost: "Ton ami s'est déconnecté.", badCode: 'Code introuvable ou partie déjà pleine.', netErr: 'Connexion impossible pour le moment. Vérifie Internet et réessaie.', friendTurn: 'Au tour de ton ami', youWin: 'Tu gagnes ! 🎉', friendWins: 'Ton ami gagne', cancel: 'Annuler', onlineNote: 'Connexion directe entre vos deux appareils. Aucune donnée personnelle, aucun compte.',
    welcome: 'Bienvenue à', hint: 'Conseil', hintT: "Conseil de l'ancien", tapAgain: 'Touche encore pour jouer', lands: 'Dernière graine', willCap: 'Prise : +',
    opts: 'Réglages', preview: 'Aperçu du coup', on: 'Oui', off: 'Non', amb: 'Ambiance', auto: 'Auto', day: 'Jour', night: 'Nuit', freePlace: 'Bondoukou', music: 'Musique',
    rules: ["Chaque joueur a 6 trous (toi : la rangée de ton côté). On commence avec 4 graines par trou.",
      "Choisis un de tes trous : ses graines sont semées une à une dans le sens inverse des aiguilles d'une montre.",
      "Si la dernière graine tombe chez l'adversaire et fait 2 ou 3 graines, tu les prends, ainsi que les trous adverses précédents qui font 2 ou 3.",
      'Avec 12 graines ou plus, on saute le trou de départ.',
      "On ne peut pas prendre toutes les graines de l'adversaire d'un coup (la prise est alors annulée).",
      "Si l'adversaire n'a plus de graines, tu dois jouer un coup qui lui en donne.",
      'Le premier à 25 graines gagne. Si plus personne ne peut nourrir l’autre, chacun garde les graines de son camp.']
  },
  en: {
    menu: 'Menu', tag: 'A journey across Côte d\'Ivoire, seed by seed. 30 villages, 30 opponents, a legend to write.', adv: 'Start my adventure', quick: 'Quick game', twoS: 'Two players', rulesShort: 'Rules',
    path: 'Village journey', freeT: 'Free play', easy: 'Easy', mid: 'Medium', hard: 'Hard', two: '2 players', mPlay: 'Play vs computer', mPlaySub: 'Play against the computer', mTwo: 'Two players', mTwoSub: 'On the same device', mStory: 'Story mode', mStorySub: "30 levels · tour of Côte d'Ivoire", mOnline: 'Online', mOnlineSub: 'With a friend', mSettings: 'Settings', mBack: '← Back', cpuT: 'Choose difficulty',
    resume: 'Resume', rules_t: 'How to play', more: 'More of my creations', classic: 'Classic version',
    priv: 'Privacy', free: 'Free · no ads · no account',
    you: 'You', cpu: 'Computer', p1: 'Player 1', p2: 'Player 2', yourTurn: 'Your turn', thinking: 'Thinking…',
    turnOf: 'Turn: ', win: 'You win! 🎉', lose: 'The computer wins', draw: 'Draw', wins: ' wins! 🎉',
    cap: 'Captured ', seeds: ' seeds', lvlWin: 'Level complete! ⭐', lvlLose: 'So close! Try again.', next: 'Next level',
    retry: 'Play again', again: 'New game', toMenu: 'Menu', allDone: 'Champion of the greater Gontougo region! 👑',
    level: 'Level', locked: 'Locked', sndOn: 'Sound on', sndOff: 'Sound off',
    lv: ["Kong", "Tabagne", "Hérébo", "Gouméré", "Sandégué", "Transua", "Assuéfry", "Koun-Fao", "Tanda", "Sorobango", "Laoudi-Ba", "Bondoukou", "Nassian", "Téhini", "Bouna", "Bondoukou", "Tabagne", "Sakassou", "Amanvi", "Odienné", "Touba", "Adzopé", "Séguéla", "Yamoussoukro", "Mankono", "Agboville", "Korhogo", "Abengourou", "Abidjan", "Gontougo"],
    opp: ["Mahama", "Adingra", "Akoua", "Kouakou", "Kouadio", "Kobenan", "Kouassi", "Auntie Akishi", "Kouman", "Ama", "Yao", "Nanan Kouamé", "Sié", "Palé", "Nanan Bounkani", "Koffi", "Yeboua", "Konin", "Nanan Adjoumani", "Drissa", "Moussa", "Achi", "Yaya", "Kouamé", "Bamba", "Yapi", "Bema", "Yao", "Koko", "Nanan Gontougo"],
    title: ["The sage of Kong", "The market trickster", "The queen of fast sowing", "The patient fisherman", "The yam farmer", "The storyteller", "The young school champion", "The maquis auntie", "The wise blacksmith", "The weaver", "The keeper of traditions", "The Grand Master of Gontougo", "The Comoé tracker", "The park watchman", "The Koulango king of Bouna", "The Friday child", "The Baoulé of Tabagne", "The court of Sakassou", "Abron chief of Amanvi", "The gold of Odienné", "The guardian of Touba", "The master of the forest", "The diamond of Séguéla", "The son of Yamoussoukro", "The patriarch of Mankono", "The player of Agboville", "The northerner of Korhogo", "The prince of Abengourou", "The little prodigy of Abidjan", "The great Gontougo championship"],
    story: ["Mahama comes from the name Muhammad, borne among the Muslim peoples of the North. In Kong, the city of scholars, he welcomes you in the shade of the great mosque for your very first game.", "A crafty trader, he counts faster than anyone and never misses a good deal.", "She sows so fast you can barely see her hands. Beware if you think she's distracted!", "By the water, he learned to wait for the right moment. He never hurries.", "His yam fields are the finest in Sandégué: he plans his moves like his harvests, long in advance.", "He tells a story with every move… while his seeds advance in silence.", "Top of his class, he dreams of beating every elder in Gontougo.", "In her maquis nothing is free: every seed has a price! She never gives credit.", "To the beat of his hammer, he thinks long and strikes true.", "She weaves her moves like her cloth: thread by thread, without a single slip.", "He knows every old rule and forgives no mistake.", "The strongest player in all Gontougo. Beating him opens the road north, to the kingdom of Bouna.", "At the edge of Comoé park, he reads the game like animal tracks in the sand.", "Guardian of the great savanna, he protects the elephants and lets no seed pass uncounted.", "On the throne of the country's oldest kingdom, the master of Bouna awaits champions. To beat him is to enter legend.", "Among the Akan, Koffi is the boy born on a Friday. In Bondoukou, the old Abron and Dyula city, he defends the honour of the name.", "Yeboua is a Baoulé name. Settled in Tabagne, in the Abron country of Gontougo, he learned awalé at the market.", "Konin is an Akan name. He awaits you on the Sakassou plateau, the historic capital of the Baoulé.", "An Abron chief, the greatest player in Amanvi. Seasoned travellers come to measure their game against his.", "Drissa comes from Idris (Idrissa), common among Muslim Mandinka. In Odienné, the Malinké land of gold mines, he counts fast and true.", "Moussa is Moses (Musa) among the Mandinka. In the hills of Touba, in Bafing, he guards every seed like a treasure.", "Achi is an Attié (Akyé) name. In Adzopé, deep in the southern forest, he plays in the shade of the great trees.", "Yaya comes from Yahya, a name borne among Muslim Mandinka. In Séguéla, the diamond country, he cuts his game with precision.", "Kouamé (Kwamé) is, among the Akan, the boy born on a Saturday. In Yamoussoukro, the Baoulé capital, he plays by the lake of sacred caimans.", "Bamba is a great Mandinka name of the North. In Mankono, in Malinké country, he plays like an elder who has seen it all.", "Yapi is a southern Akan name. In Agboville, in Abbey country, amid the plantations, he lays his traps under the great trees.", "Bema is a name borne in the North. In Korhogo, the great city of Senufo country, he defends his seeds with rigour.", "Yao, among the Akan, is the boy born on a Thursday. In Abengourou, the Agni royal city, he plays before the king's court.", "Koko is only twelve, but in Abidjan, the big city, he already beats the adults. Don't be fooled by his age.", "The grand final. The best players of the whole Gontougo region gather. To be crowned champion, you must beat the strongest of all."],
    trait: ["Patient: perfect for learning.", "Greedy: always takes the biggest capture available.", "Fast: plays almost without waiting.", "Careful: keeps his seeds safe.", "Far-sighted: sees 3 moves ahead.", "Chatty: comments on the whole game.", "Ambitious: attacks relentlessly.", "Tough bargainer: never misses a capture.", "Thoughtful: takes his time to strike hard.", "Precise: almost no mistakes.", "Formidable: calculates very far ahead.", "The strongest: calculates further than anyone.", "Tracker: he anticipates your every move.", "Impassable: he defends his seeds like a rampart.", "Legendary: he calculates further than any master.", "Proud: he plays for the honour of the name.", "Patient: he waits for your mistake.", "Royal: he yields not a single seed.", "Patient master: he calculates far ahead and waits for your slightest mistake.", "Sharp: he seizes every chance.", "Tenacious: he defends without fail.", "Cunning: he lays patient traps.", "Precise: he wastes no seed.", "Composed: he stays calm in any position.", "Solid: he won't be rushed.", "Patient: he lets you come, then strikes.", "Rigorous: he counts every row.", "Royal: he defends his throne.", "Prodigy: young, but almost unbeatable.", "Champion: he has beaten everyone before you."],
    fact: ["Kong was the capital of a Dyula merchant empire founded in 1710 by Seku Ouattara; its Sudanese-style Grand Mosque is a UNESCO World Heritage Site.", "By tradition, the adinkra symbols bear the name of the Gyaman king Nana Kofi Adinkra; among the Abron of Bondoukou, Adingra remains a name of the royal line.", "Akua (Akoua) is an Akan name given to a girl born on a Wednesday.", "Gouméré, also called Gombélé, is a sub-prefecture of the Bondoukou department.", "The Akan of Ghana, Côte d'Ivoire and Togo often name children after the day and order of their birth.", "Among the Fante of Ghana, a boy born on a Tuesday is named Kobena.", "Among the Akan, Kwaku (Kouakou) is the name of a boy born on a Wednesday.", "Amanvi and Tabagne are neighbours: Tabagne lies about 8 km east of Amanvi.", "In the Tanda commune, the sacred fish of Bokoré are among the sites visited during the Zanzan Festival. Amanvi is a sub-prefecture of the Tanda department.", "The Sudanese-style mosque of Sorobango is one of the eight mosques of northern Côte d'Ivoire inscribed on the UNESCO World Heritage List in 2021.", "Hérébo, a village of the Gouméré sub-prefecture, lies about 9 km from Amanvi.", "Nicknamed “the city of a thousand mosques”, Bondoukou (about 420 km north-east of Abidjan) is home to explorer Binger's house and the Museum of Arts and Traditions.", "Nassian is one of the four departments of the Bounkani region, at the gates of Comoé National Park.", "Comoé National Park, straddling Bounkani, is the largest protected area in Côte d'Ivoire and a UNESCO World Heritage Site.", "Bouna is the historic capital of the Koulango kingdom, recognised as the oldest kingdom in Côte d'Ivoire: it celebrated 400 years in 2024. The town is the cradle of the Koulango people.", "Among the Akan (Abron, Agni, Baoulé…), children are named after their day of birth: Koffi is the boy born on a Friday.", "Yeboua is a Baoulé name; the Baoulé, who came from the Ashanti country in the 18th century, are one of the great Akan peoples of Côte d'Ivoire.", "Sakassou is the historic capital of the Baoulé kingdom, that of Queen Abla Pokou and then Akoua Bony.", "Amanvi, land of the Abron kingdom, gave the country a great public servant: Minister of State Kobenan Kouassi Adjoumani, born here in 1963. A nod from Amanvi to one of its sons.", "Odienné, capital of the Kabadougou kingdom founded by Vakaba Touré, is known for its great mosque and nearby gold mines.", "Touba is the seat of the Bafing region, in Malinké country, in the mountainous west of Côte d'Ivoire.", "Adzopé is the seat of La Mé region, in the heart of the Attié (Akyé) country, in the forest zone of southern Côte d'Ivoire.", "Séguéla, seat of the Worodougou region, lies at the heart of Côte d'Ivoire's diamond zone.", "Yamoussoukro, the political capital of Côte d'Ivoire in Baoulé country, is famous for its basilica and its lakes of sacred caimans.", "Mankono, seat of the Béré region, is a Malinké land of the old Koyara country, bordering the Gouro.", "Agboville, seat of the Agnéby-Tiassa region, lies in the heart of Abbey country, in the forest zone of southern Côte d'Ivoire.", "Korhogo, capital of Senufo country and the largest city of northern Côte d'Ivoire, takes its name from a Senufo word meaning “heritage”.", "Abengourou, the “royal city of peace”, is the capital of the Agni kingdom of Indénié, whose royal court is still active.", "Abidjan, the economic capital of Côte d'Ivoire, is one of the largest metropolises in West Africa, built around the Ébrié lagoon.", "Gontougo, whose capital is Bondoukou, is a region of north-eastern Côte d'Ivoire, a crossroads of the Akan, Dyula and Koulango worlds."],
    greet: 'Hello, come and play with me!', challenge: 'Challenge', legend: 'Imaginary characters inspired by local names and the region; cultural facts are verified.', face: 'Take the challenge', factT: 'Did you know?', traitT: 'Trait',
    friend: 'Your friend', onlineT: 'Online with a friend', create: 'Create a game', join: 'Join', codeL: '6-digit code', yourCode: 'Your game code', waiting: 'Waiting for your friend… Give them this code.', share: 'Share link', copied: 'Link copied', connecting: 'Connecting…', connected: 'Friend connected! The game starts.', lost: 'Your friend disconnected.', badCode: 'Code not found or game already full.', netErr: 'Unable to connect right now. Check your internet and try again.', friendTurn: "Your friend's turn", youWin: 'You win! 🎉', friendWins: 'Your friend wins', cancel: 'Cancel', onlineNote: 'Direct connection between your two devices. No personal data, no account.',
    welcome: 'Welcome to', hint: 'Hint', hintT: "Elder's advice", tapAgain: 'Tap again to play', lands: 'Last seed', willCap: 'Capture: +',
    opts: 'Settings', preview: 'Move preview', on: 'On', off: 'Off', amb: 'Mood', auto: 'Auto', day: 'Day', night: 'Night', freePlace: 'Bondoukou', music: 'Music',
    rules: ['Each player owns 6 pits (you: the row on your side). Each pit starts with 4 seeds.',
      'Pick one of your pits: its seeds are sown one by one, counter-clockwise.',
      "If your last seed lands on the opponent's side and makes 2 or 3, you capture them — and the previous opponent pits with 2 or 3 too.",
      'With 12 seeds or more, the starting pit is skipped.',
      "You can't capture all of the opponent's seeds at once (the capture is cancelled).",
      'If your opponent has no seeds, you must play a move that gives them some.',
      'First to 25 seeds wins. If nobody can feed the other, each keeps the seeds on their side.']
  }
};
/* Accueil en koulango : à remplir avec la phrase exacte fournie par le créateur (aucune traduction inventée). */
const GREET_KOULANGO = '';
const LINES = {
  fr: { cpuCap: ['Ces graines sont à moi !', 'Merci pour le cadeau !', "Tu ne l'as pas vue venir, celle-là !"], youCap: ['Bien joué !', 'Aïe… tu apprends vite !', 'Je vais m\'en souvenir !'], tale: ['Écoute bien cette histoire…', 'Patience, mon ami.', "Une graine après l'autre, on remplit le grenier."], cpuWin: 'Reviens quand tu veux, je t\'attends !', youWin: (v) => `Bravo ! ${v} s'incline devant toi.`,
    adj: {
      greet: 'Akwaba à Amanvi ! Jouons — et je t\'apprendrai un peu des nôtres.',
      praise: ['Bien joué, mon enfant !', "Ah ! L'œil d'un vrai joueur.", 'Un coup digne de la cour du chef.', 'Tu apprends vite. Continue.'],
      teach: [
        "Chez les Abron, on dit : une seule main ne ramasse pas la farine. Joue avec patience.",
        "Les Akan nomment l'enfant selon son jour : Kouassi, né un dimanche ; Kouadio, un lundi.",
        "L'awalé enseigne la vie : la graine que tu sèmes revient un jour dans ton grenier.",
        "Le royaume abron est né du grand Gyaman. Ici, le jeu se joue avec honneur.",
        "Chez les Akan, l'or et la parole se pèsent avec soin. Pèse donc ton coup.",
        "Le tabouret d'or des Akan n'est pas un siège : c'est l'âme du peuple.",
        "Un bon chef, comme un bon joueur, sait attendre le bon moment."
      ]
    } },
  en: { cpuCap: ['These seeds are mine!', 'Thanks for the gift!', "You didn't see that one coming!"], youCap: ['Well played!', 'Ouch… you learn fast!', "I'll remember that!"], tale: ['Listen to this story…', 'Patience, my friend.', 'One seed at a time fills the granary.'], cpuWin: 'Come back any time, I\'ll be waiting!', youWin: (v) => `Well done! ${v} bows to you.`,
    adj: {
      greet: 'Akwaba to Amanvi! Let\'s play — and I\'ll teach you a little of ours.',
      praise: ['Well played, my child!', 'Ah! The eye of a true player.', "A move worthy of the chief's court.", 'You learn fast. Keep going.'],
      teach: [
        "Among the Abron we say: one hand alone cannot gather the flour. Play with patience.",
        "The Akan name a child by the day of birth: Kouassi, born on a Sunday; Kouadio, on a Monday.",
        "Awalé teaches life: the seed you sow returns one day to your granary.",
        "The Abron kingdom was born of the great Gyaman. Here the game is played with honour.",
        "Among the Akan, gold and words are weighed with care. So weigh your move.",
        "The Akan golden stool is no mere seat: it is the soul of the people.",
        "A good chief, like a good player, waits for the right moment."
      ]
    } }
};
const ADJ_LVL = 18;  // niveau Nanan Adjoumani (parlant)
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function say(text) { if (mode.kind !== 'level' || !text) return; const b = $('say'); b.innerHTML = `<b>${t().opp[mode.lvl]}</b>${text}`; b.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => (b.hidden = true), 2600); }
const DEPTH = [1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8, 8, 9, 10, 8, 9, 9, 9, 9, 10, 10, 9, 9, 9, 9, 10, 10, 10, 10];
/* style de chaque adversaire : g = gourmand (plus grosse prise), w = délai de réflexion (ms), r = part de coups au hasard */
const STYLE = [{ w: 700, r: .35 }, { g: 1, w: 550 }, { w: 220 }, { w: 900 }, { w: 650 }, { w: 650, talk: 1 }, { w: 380 }, { g: 1, w: 500 }, { w: 1100 }, { w: 700 }, { w: 800 }, { w: 900 }, { w: 950 }, { g: 1, w: 850 }, { w: 1000 }, { w: 800 }, { w: 900 }, { w: 850 }, { w: 950 }, { g: 1, w: 800 }, { w: 1000 }, { w: 900 }, { w: 850 }, { w: 900 }, { w: 1000 }, { w: 900 }, { w: 950 }, { w: 900 }, { w: 700 }, { w: 1100 }];
const LAST = DEPTH.length - 1;
let L = (() => {
  try { const q = (new URLSearchParams(location.search).get('lang') || '').slice(0, 2); if (q) return q === 'fr' ? 'fr' : 'en'; } catch (e) {}
  const s = store.get('pa-lang', null); if (s === 'fr' || s === 'en') return s;
  return (navigator.language || 'fr').startsWith('fr') ? 'fr' : 'en';
})();
const t = () => T[L];

/* ---------------- Son (synthétisé, aucun fichier) ---------------- */
let soundOn = store.get('awk-sound', true), actx = null;
function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } } if (actx && actx.state === 'suspended') actx.resume(); return actx; }
function tone(f, d, type, vol, when) {
  if (!soundOn) return; const a = ac(); if (!a) return;
  const t0 = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f * 0.6, t0 + d);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + d + 0.02);
}
const sfx = {
  tok: () => { tone(520 + Math.random() * 160, 0.09, 'triangle', 0.16); tone(180, 0.05, 'sine', 0.08); },
  cap: () => { [660, 880, 1100].forEach((f, i) => tone(f, 0.18, 'sine', 0.12, i * 0.07)); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.14, i * 0.12)); },
  lose: () => { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.12, i * 0.14)); }
};

/* ---------------- Musique traditionnelle (balafon + percussions, 100% synthétisée, aucun fichier) ---------------- */
let musicOn = store.get('awk-music', true), musicTimer = null, nextNoteTime = 0, musStep = 0;
const musicActive = () => soundOn && musicOn;
/* gamme pentatonique (fa pentatonique), proche du balafon ouest-africain */
const PENT = [349.23, 392.00, 440.00, 523.25, 587.33, 698.46];
function balafon(f, when, dur, vol) {
  if (!musicActive()) return; const a = ac(); if (!a) return; const t0 = a.currentTime + Math.max(0, when);
  [1, 2.76, 5.4].forEach((mult, i) => {
    const o = a.createOscillator(), g = a.createGain(), v = (vol || 0.07) * [1, 0.32, 0.1][i];
    o.type = 'sine'; o.frequency.value = f * mult;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.5) * [1, .6, .4][i]);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + (dur || 0.5) + 0.05);
  });
}
function mdrum(f, when, vol, type) {
  if (!musicActive()) return; const a = ac(); if (!a) return; const t0 = a.currentTime + Math.max(0, when);
  const o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f * .5, t0 + .12);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || .12, t0 + .005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + .18);
  o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + .22);
}
const MUS_STEP = 0.235; // feel 6/8, berceur
const MEL = [0, 2, 4, 2, 3, 4, 5, 4, 2, 0, 2, -1, 1, 2, 0, -1];
function scheduleMusic() {
  if (!musicActive()) { musicTimer = null; return; }
  const a = ac(); if (!a) { musicTimer = setTimeout(scheduleMusic, 300); return; }
  while (nextNoteTime < a.currentTime + 0.3) {
    const when = nextNoteTime - a.currentTime, n = MEL[musStep % MEL.length];
    if (n >= 0) balafon(PENT[n], when, 0.5, 0.065);
    if (musStep % 6 === 0) mdrum(92, when, 0.12);
    else if (musStep % 3 === 0) mdrum(165, when, 0.06, 'triangle');
    musStep++; nextNoteTime += MUS_STEP;
  }
  musicTimer = setTimeout(scheduleMusic, 120);
}
function startMusic() { if (musicTimer || !musicActive()) return; const a = ac(); if (!a) return; nextNoteTime = a.currentTime + 0.12; scheduleMusic(); }
function stopMusic() { if (musicTimer) { clearTimeout(musicTimer); musicTimer = null; } }
addEventListener('pointerdown', function go() { if (musicActive()) startMusic(); }, { once: true });

/* ---------------- Rendu ---------------- */
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf2cf9a, 24, 95);
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (repeat) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(repeat[0], repeat[1]); }
  return tx;
}
let rs = 1234567; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);

/* Ciel en dégradé + soleil */
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x4f8fd6) }, mid: { value: new THREE.Color(0xa9cde8) }, hor: { value: new THREE.Color(0xffd59a) } },
  vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 top,mid,hor;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.18?mix(mid,top,smoothstep(.18,.75,h)):mix(hor,mid,smoothstep(-.02,.18,h));gl_FragColor=vec4(c,1.);}'
}));
scene.add(sky);
const sunDir = new THREE.Vector3(-0.55, 0.42, -0.72).normalize();
const sun = new THREE.Sprite(new THREE.SpriteMaterial({
  map: canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(.18, 'rgba(255,232,170,1)'); gr.addColorStop(.4, 'rgba(255,200,120,.45)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }),
  depthWrite: false, fog: false, transparent: true
}));
sun.position.copy(sunDir).multiplyScalar(250); sun.scale.set(70, 70, 1); scene.add(sun);

/* Lumières */
scene.add(new THREE.HemisphereLight(0xfff0d6, 0x7a5532, 1.25));
const light = new THREE.DirectionalLight(0xffdcaa, 2.7);
light.position.set(-9, 16, 7);
light.castShadow = true;
light.shadow.mapSize.set(2048, 2048);
Object.assign(light.shadow.camera, { left: -10, right: 10, top: 8, bottom: -8, near: 1, far: 50 });
light.shadow.bias = -0.0004; light.shadow.normalBias = 0.02;
scene.add(light);

/* Sol de savane */
const groundTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#b98a4e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = rnd(); g.fillStyle = v < .5 ? 'rgba(120,84,40,.18)' : v < .8 ? 'rgba(214,176,112,.2)' : 'rgba(120,140,60,.22)'; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 2 + rnd() * 5); }
}, [40, 40]);
const ground = new THREE.Mesh(new THREE.CircleGeometry(260, 64), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

/* Cour en terre battue, balayée autour de la natte */
{
  const courtTex = canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, w * .1, w / 2, h / 2, w / 2); gr.addColorStop(0, '#caa06a'); gr.addColorStop(.75, '#c0935c'); gr.addColorStop(1, 'rgba(185,138,78,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,80,40,.10)'; g.lineWidth = 2; for (let k = 0; k < 90; k++) { const a = rnd() * 6.28, r = 60 + rnd() * 170; g.beginPath(); g.arc(w / 2, h / 2, r, a, a + .25 + rnd() * .4); g.stroke(); } });
  const court = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ map: courtTex, roughness: 1, transparent: true }));
  court.rotation.x = -Math.PI / 2; court.position.y = .006; court.receiveShadow = true; scene.add(court);
}
/* Natte tressée sous le plateau */
const matTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#d8b06a'; g.fillRect(0, 0, w, h);
  const cols = ['#c49345', '#e6c784', '#a8742f', '#d8b06a', '#7c3f1d'];
  for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 16) { g.fillStyle = cols[((x / 16 + y / 8) | 0) % 2 ? 0 : 1]; g.fillRect(x + ((y / 8) % 2 ? 8 : 0), y, 14, 7); }
  g.fillStyle = '#7c3f1d'; for (const yy of [18, h - 26]) g.fillRect(0, yy, w, 8);
  g.fillStyle = '#2f6b4a'; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 16, 46); g.lineTo(x + 32, 34); g.fill(); }
});
const mat = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), new THREE.MeshStandardMaterial({ map: matTex, roughness: .95 }));
mat.rotation.x = -Math.PI / 2; mat.position.y = 0.012; mat.receiveShadow = true; scene.add(mat);

/* ---------------- Plateau sculpté ---------------- */
const PIT_R = 0.62, DX = 1.56, ROWZ = 0.98, STORE_X = 5.78, STORE_A = 0.74, STORE_B = 1.95, DEPTH_P = 0.38;
const BW = 14.2, BD = 5.4, BR = 1.3, THICK = 0.5, BEV = 0.12, LIFT = 0.12;
const TOP = LIFT + BEV + THICK + BEV;            // hauteur du dessus du plateau
const pitPos = [];
for (let i = 0; i < 12; i++) pitPos.push(i < 6 ? new THREE.Vector3(-3.9 + i * DX, TOP, ROWZ) : new THREE.Vector3(3.9 - (i - 6) * DX, TOP, -ROWZ));
const storePos = [new THREE.Vector3(STORE_X, TOP, 0), new THREE.Vector3(-STORE_X, TOP, 0)];

const woodTex = canvasTex(1024, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a8642c'); gr.addColorStop(.5, '#8c4f22'); gr.addColorStop(1, '#a3602a');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 220; k++) {
    const y0 = rnd() * h, a = 2 + rnd() * 6, f = 0.004 + rnd() * 0.01, ph = rnd() * 6;
    g.strokeStyle = rnd() < .55 ? `rgba(60,28,8,${.08 + rnd() * .18})` : `rgba(230,170,110,${.05 + rnd() * .12})`;
    g.lineWidth = .6 + rnd() * 2.2; g.beginPath();
    for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x * f + ph) * a + Math.sin(x * f * 3.1 + ph) * a * .3);
    g.stroke();
  }
  for (let k = 0; k < 6; k++) { const x = rnd() * w, y = rnd() * h; for (let r = 4; r < 26; r += 3) { g.strokeStyle = 'rgba(55,25,6,.2)'; g.beginPath(); g.ellipse(x, y, r * 2.2, r, 0, 0, 7); g.stroke(); } }
});
woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(1 / BW, 1 / BD * 0.55); woodTex.offset.set(.5, .5);
const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: .55, metalness: 0 });
const innerMat = new THREE.MeshStandardMaterial({ color: 0x241003, roughness: .9, side: THREE.BackSide });

/* Silhouette du plateau — varie selon le niveau (les trous restent fixes) */
function boardOutline(s, v) {
  const W = BW, D = BD, x = -W / 2, y = -D / 2;
  if (v === 1) {                         // stade : extrémités en demi-cercle
    const r = D / 2;
    s.moveTo(x + r, y); s.lineTo(x + W - r, y);
    s.absarc(x + W - r, y + r, r, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(x + r, y + D);
    s.absarc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5, false);
  } else if (v === 2) {                   // bords biseautés (hexagone allongé)
    const c = 1.5;
    s.moveTo(x + c, y); s.lineTo(x + W - c, y); s.lineTo(x + W, y + c);
    s.lineTo(x + W, y + D - c); s.lineTo(x + W - c, y + D); s.lineTo(x + c, y + D);
    s.lineTo(x, y + D - c); s.lineTo(x, y + c); s.closePath();
  } else if (v === 3) {                   // tonneau : longs côtés légèrement bombés
    const r = 1.1, b = 0.55;
    s.moveTo(x + r, y);
    s.quadraticCurveTo(0, y - b, x + W - r, y);
    s.quadraticCurveTo(x + W, y, x + W, y + r);
    s.lineTo(x + W, y + D - r);
    s.quadraticCurveTo(x + W, y + D, x + W - r, y + D);
    s.quadraticCurveTo(0, y + D + b, x + r, y + D);
    s.quadraticCurveTo(x, y + D, x, y + D - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
  } else {                               // 0 : rectangle arrondi (par défaut)
    const r = BR;
    s.moveTo(x + r, y); s.lineTo(x + W - r, y); s.quadraticCurveTo(x + W, y, x + W, y + r);
    s.lineTo(x + W, y + D - r); s.quadraticCurveTo(x + W, y + D, x + W - r, y + D);
    s.lineTo(x + r, y + D); s.quadraticCurveTo(x, y + D, x, y + D - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  }
}
const BOARD_TINTS = [0xffffff, 0xcf9f78, 0xb98a66, 0xe6c196, 0x9c7356];
let board = null, boardVariant = -1;
function buildBoard(k) {
  woodMat.color.setHex(BOARD_TINTS[((k % BOARD_TINTS.length) + BOARD_TINTS.length) % BOARD_TINTS.length]);
  const v = ((k % 4) + 4) % 4;
  if (board && boardVariant === v) return;   // géométrie reconstruite seulement si la forme change
  boardVariant = v;
  const s = new THREE.Shape(); boardOutline(s, v);
  for (const p of pitPos) { const h = new THREE.Path(); h.absarc(p.x, -p.z, PIT_R, 0, Math.PI * 2, true); s.holes.push(h); }
  for (const p of storePos) { const h = new THREE.Path(); h.absellipse(p.x, -p.z, STORE_A, STORE_B, 0, Math.PI * 2, true, 0); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: THICK, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelSegments: 4, curveSegments: 40 });
  g.rotateX(-Math.PI / 2);
  if (board) { board.geometry.dispose(); board.geometry = g; }
  else { board = new THREE.Mesh(g, woodMat); board.position.y = LIFT + BEV; board.castShadow = true; board.receiveShadow = true; scene.add(board); }
}
buildBoard(0);
/* Bols creusés */
const bowlGeo = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
function bowl(p, rx, rz) { const m = new THREE.Mesh(bowlGeo, innerMat); m.position.copy(p); m.scale.set(rx, DEPTH_P * (rx > 1 ? 1.25 : 1), rz); m.receiveShadow = true; scene.add(m); }
pitPos.forEach((p) => bowl(p, PIT_R, PIT_R));
storePos.forEach((p) => bowl(p, STORE_A, STORE_B));
/* Lisière sombre autour de chaque creux : le trou se détache nettement du bois */
const rimMat = new THREE.MeshBasicMaterial({ color: 0x1a0d03, transparent: true, opacity: .34, depthWrite: false });
const rimGeo = new THREE.RingGeometry(PIT_R - .02, PIT_R + .12, 48); rimGeo.rotateX(-Math.PI / 2);
pitPos.forEach((p) => { const m = new THREE.Mesh(rimGeo, rimMat); m.position.copy(p).y += .004; m.renderOrder = 1; scene.add(m); });
const rimGeoS = new THREE.RingGeometry(1, 1.12, 56); rimGeoS.rotateX(-Math.PI / 2);
storePos.forEach((p) => { const m = new THREE.Mesh(rimGeoS, rimMat); m.position.copy(p).y += .004; m.scale.set(STORE_A, 1, STORE_B); m.renderOrder = 1; scene.add(m); });
/* Pieds */
for (const x of [-5.6, 5.6]) for (const z of [-1.7, 1.7]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.32, .4, LIFT + BEV + .02, 16), woodMat); f.position.set(x, (LIFT + BEV) / 2, z); f.castShadow = true; scene.add(f); }
/* Motif gravé (losanges dorés) le long des bords */
{
  const gm = new THREE.MeshStandardMaterial({ color: 0xe2b252, roughness: .35, metalness: .55 });
  const dg = new THREE.OctahedronGeometry(0.09, 0); dg.scale(1.6, .25, 1);
  for (let k = 0; k < 13; k++) for (const z of [-BD / 2 + .36, BD / 2 - .36]) { const d = new THREE.Mesh(dg, gm); d.position.set(-4.2 + k * .7, TOP + .005, z); scene.add(d); }
}

/* Anneaux de sélection */
const ringGeo = new THREE.TorusGeometry(PIT_R + .07, .032, 12, 64); ringGeo.rotateX(Math.PI / 2);
const rings = pitPos.map((p) => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0, depthWrite: false })); m.position.copy(p).y += .02; scene.add(m); return m; });

/* ---------------- Graines ---------------- */
const seedGeo = new THREE.SphereGeometry(0.164, 24, 16); seedGeo.scale(1, 0.78, 0.9);
/* Graines « pierres polies » : plus brillantes, palette contrastée, et une très légère auto-illumination
   pour qu'elles restent lisibles même au fond d'un creux à l'ombre. */
const seedMats = ['#f2ead6', '#e8d4a4', '#dab67e', '#c89a5f', '#d7ccb4'].map((c) => {
  const col = new THREE.Color(c);
  return new THREE.MeshStandardMaterial({ color: col, roughness: .24, metalness: .06, emissive: col.clone().multiplyScalar(.16) });
});
const seeds = []; // {m, loc, rot}
const HAND = 14;
const contents = Array.from({ length: 15 }, () => []);
for (let s = 0; s < 48; s++) {
  const m = new THREE.Mesh(seedGeo, seedMats[s % seedMats.length]);
  m.castShadow = true; m.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); scene.add(m);
  seeds.push({ m, loc: -1, jit: [rnd() - .5, rnd() - .5] });
}
function slotPos(loc, k, out) {
  out = out || new THREE.Vector3();
  if (loc === HAND) { const c = handPos; const a = k * 2.4, r = .1 + .05 * Math.sqrt(k); return out.set(c.x + Math.cos(a) * r, c.y + (k % 5) * .05, c.z + Math.sin(a) * r); }
  const isStore = loc >= 12, c = isStore ? storePos[loc - 12] : pitPos[loc];
  const per = isStore ? 22 : 9, layer = Math.floor(k / per), i = k % per;
  let rx, rz;
  if (isStore) { const col = i % 3, row = Math.floor(i / 3); rx = (col - 1) * .32 + (layer % 2) * .12; rz = (row - 3) * .44 + (layer % 2) * .2; }
  else if (i === 0) { rx = 0; rz = 0; }
  else { const a = (i - 1) / 8 * Math.PI * 2 + layer * .4; rx = Math.cos(a) * .32; rz = Math.sin(a) * .32; }
  const s = seeds[contents[loc][k]] || { jit: [0, 0] };
  rx += s.jit[0] * .05; rz += s.jit[1] * .05;
  const A_ = isStore ? STORE_A : PIT_R, B_ = isStore ? STORE_B : PIT_R;
  const u = Math.min(.96, Math.hypot(rx / A_, rz / B_));
  const depth = DEPTH_P * (isStore ? 1.25 : 1) * Math.sqrt(1 - u * u);
  return out.set(c.x + rx, TOP - depth + .095 + layer * .17, c.z + rz);
}
const handPos = new THREE.Vector3();

/* Petites animations (interpolations) */
const tweens = [];
function fly(id, to, dur, arc) {
  const s = seeds[id];
  if (s.loc >= 0) { const a = contents[s.loc]; const ix = a.lastIndexOf(id); if (ix >= 0) a.splice(ix, 1); }
  contents[to].push(id); s.loc = to;
  const from = s.m.position.clone(), k = contents[to].length - 1;
  return new Promise((res) => tweens.push({ s, from, to, k, t0: performance.now(), dur: RM ? 1 : dur, arc: arc == null ? .9 : arc, res }));
}
function updateTweens(dt, now) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const w = tweens[i];
    const p = Math.min(1, (now - w.t0) / w.dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const end = slotPos(w.to, w.k);
    w.s.m.position.lerpVectors(w.from, end, e); w.s.m.position.y += Math.sin(p * Math.PI) * w.arc;
    w.s.m.rotation.x += dt * 6 * (1 - p);
    if (p >= 1) { tweens.splice(i, 1); w.res(); }
  }
}
function placeAll() { for (let loc = 0; loc < 15; loc++) contents[loc].forEach((id, k) => slotPos(loc, k, seeds[id].m.position)); }
function resetSeeds(state) {
  tweens.length = 0; contents.forEach((a) => (a.length = 0)); let id = 0;
  const put = (loc, n) => { for (let k = 0; k < n; k++) { contents[loc].push(id); seeds[id].loc = loc; id++; } };
  for (let i = 0; i < 12; i++) put(i, state.pits[i]);
  put(12, state.store[0]); put(13, state.store[1]);
  placeAll();
}

/* ---------------- Village animé ---------------- */
const village = new THREE.Group(); scene.add(village);
const anim = [];   // fonctions (time, dt)
const clay = new THREE.MeshStandardMaterial({ color: 0xb8743d, roughness: .95 });
const clay2 = new THREE.MeshStandardMaterial({ color: 0xd4a15e, roughness: .95 });
const thatch = new THREE.MeshStandardMaterial({ color: 0xcaa257, roughness: 1, flatShading: true });
const thatchD = new THREE.MeshStandardMaterial({ color: 0x9b7432, roughness: 1, flatShading: true });
const dark = new THREE.MeshStandardMaterial({ color: 0x2b170a, roughness: 1 });
const leaf = new THREE.MeshStandardMaterial({ color: 0x4f8a3a, roughness: .9, flatShading: true });
const leaf2 = new THREE.MeshStandardMaterial({ color: 0x6aa04a, roughness: .9, flatShading: true });
const bark = new THREE.MeshStandardMaterial({ color: 0x8b7462, roughness: 1, flatShading: true });
const palmBark = new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 1, flatShading: true });
const frondMat = new THREE.MeshStandardMaterial({ color: 0x5f9a3c, roughness: .85, side: THREE.DoubleSide, flatShading: true });
const at = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];

function hut(r, a, s, square) {
  const g = new THREE.Group(); const [x, z] = at(r, a); g.position.set(x, 0, z); g.scale.setScalar(s);
  g.rotation.y = -a - Math.PI / 2 + (rnd() - .5) * .5;
  const wall = new THREE.Mesh(square ? new THREE.BoxGeometry(3, 1.9, 3) : new THREE.CylinderGeometry(1.6, 1.72, 1.9, 22), rnd() < .5 ? clay : clay2);
  wall.position.y = .95; g.add(wall);
  const band = new THREE.Mesh(square ? new THREE.BoxGeometry(3.04, .18, 3.04) : new THREE.CylinderGeometry(1.63, 1.66, .18, 22), thatchD); band.position.y = 1.2; g.add(band);
  const roof = new THREE.Mesh(square ? new THREE.ConeGeometry(2.6, 2.1, 4, 3) : new THREE.ConeGeometry(2.35, 2.2, 22, 3), thatch);
  roof.position.y = 2.95; if (square) roof.rotation.y = Math.PI / 4; g.add(roof);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.22, .6, 8), thatchD); tip.position.y = 4.25; g.add(tip);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(.75, 1.25), dark); door.position.set(0, .63, square ? 1.52 : 1.69); g.add(door);
  village.add(g); return g;
}
function granary(r, a) {
  const g = new THREE.Group(); const [x, z] = at(r, a); g.position.set(x, 0, z);
  for (const [px, pz] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, .9, 6), palmBark); p.position.set(px, .45, pz); g.add(p); }
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.85, .7, 1.4, 14), clay2); b.position.y = 1.6; g.add(b);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.3, 14, 2), thatch); roof.position.y = 2.9; g.add(roof);
  village.add(g);
}
function baobab(r, a, s) {
  const g = new THREE.Group(); const [x, z] = at(r, a); g.position.set(x, 0, z); g.scale.setScalar(s);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.9, 6.5, 14, 3), bark); trunk.position.y = 3.25; g.add(trunk);
  const crown = new THREE.Group(); crown.position.y = 6.2; g.add(crown);
  for (let k = 0; k < 7; k++) {
    const an = k / 7 * Math.PI * 2, br = new THREE.Mesh(new THREE.CylinderGeometry(.18, .4, 3.2, 7), bark);
    br.position.set(Math.cos(an) * .9, 1, Math.sin(an) * .9); br.rotation.set(Math.sin(an) * .9, 0, -Math.cos(an) * .9); crown.add(br);
    const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25 + rnd() * .5, 1), k % 2 ? leaf : leaf2);
    lf.position.set(Math.cos(an) * 2.3, 2.3 + rnd() * .5, Math.sin(an) * 2.3); lf.scale.y = .7; crown.add(lf);
  }
  village.add(g);
  anim.push((tm) => { crown.rotation.z = Math.sin(tm * .6 + a) * .02; crown.rotation.x = Math.cos(tm * .5 + a) * .015; });
}
function palm(r, a, h) {
  const g = new THREE.Group(); const [x, z] = at(r, a); g.position.set(x, 0, z); g.rotation.y = rnd() * 6;
  const sway = new THREE.Group(); g.add(sway);
  const seg = 9, lean = .5 + rnd() * .5; let top = new THREE.Vector3();
  for (let k = 0; k < seg; k++) {
    const y = k / seg * h, off = Math.pow(k / seg, 2) * lean * 2.2;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(.2 - k * .008, .24 - k * .008, h / seg + .05, 8), palmBark);
    s.position.set(off, y + h / seg / 2, 0); s.rotation.z = -Math.pow(k / seg, 1) * lean * .45; sway.add(s); top.set(off, y + h / seg, 0);
  }
  const crown = new THREE.Group(); crown.position.copy(top); sway.add(crown);
  for (let k = 0; k < 9; k++) {
    const fg = new THREE.PlaneGeometry(.75, 3.4, 1, 8), p = fg.attributes.position;
    for (let v = 0; v < p.count; v++) { const yy = (p.getY(v) + 1.7) / 3.4; p.setZ(v, -yy * yy * 1.5); p.setX(v, p.getX(v) * (1 - yy * .85)); }
    fg.translate(0, 1.7, 0); fg.computeVertexNormals();
    const f = new THREE.Mesh(fg, frondMat); f.rotation.set(-.9 - rnd() * .35, k / 9 * Math.PI * 2, 0, 'YXZ'); crown.add(f);
  }
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), palmBark); c.position.set(Math.cos(k * 1.6) * .25, -.15, Math.sin(k * 1.6) * .25); crown.add(c); }
  village.add(g);
  const ph = rnd() * 6;
  anim.push((tm) => { sway.rotation.z = Math.sin(tm * .9 + ph) * .035; crown.rotation.y = Math.sin(tm * .7 + ph) * .08; crown.rotation.x = Math.sin(tm * 1.3 + ph) * .04; });
}
function tree(r, a, s) {
  const g = new THREE.Group(); const [x, z] = at(r, a); g.position.set(x, 0, z); g.scale.setScalar(s);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.22, .35, 2.4, 7), bark); tr.position.y = 1.2; g.add(tr);
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + rnd() * .4, 1), k % 2 ? leaf : leaf2); c.position.set((rnd() - .5) * 1.4, 2.9 + rnd() * .8, (rnd() - .5) * 1.4); g.add(c); }
  village.add(g);
}
/* Cases autour du plateau (anneau complet : visible en paysage comme en portrait) */
const huts = [[17, 3.75, 1.15], [21, 4.2, 1.3, 1], [16, 4.75, 1], [21, 5.25, 1.2], [17, 5.85, 1.05, 1], [19, .35, 1.15], [22, 1.0, 1.25], [17, 1.65, 1], [21, 2.45, 1.2, 1], [16.5, 3.05, .95], [26, 4.5, 1.1], [27, .7, 1.15]];
huts.forEach(([r, a, s, q]) => hut(r, a, s, q));
granary(14, 4.45); granary(14.5, 1.3); granary(14, 5.5); granary(13.5, 3.35 + .45);
baobab(26, 4.0, 1.3); baobab(28, 1.5, 1.15); baobab(30, 5.6, 1.1);
[[13, 3.95, 7.5], [15, 5.0, 9], [13, .75, 8], [15.5, 2.1, 8.5], [24, 3.3, 10], [25, 5.65, 10], [24, .05, 9], [18, 2.75, 8.5], [19, 4.45, 9.5], [12, 5.45, 7.5]].forEach(([r, a, h]) => palm(r, a, h));
for (let k = 0; k < 18; k++) tree(40 + rnd() * 35, rnd() * Math.PI * 2, .9 + rnd() * .9);
/* Collines lointaines */
for (let k = 0; k < 14; k++) {
  const hm = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({ color: k % 2 ? 0x8f9a5c : 0x7b8a55, roughness: 1, flatShading: true }));
  const [x, z] = at(120 + rnd() * 30, k / 14 * Math.PI * 2 + rnd() * .3); hm.position.set(x, -4, z); hm.scale.set(30 + rnd() * 25, 10 + rnd() * 10, 22 + rnd() * 15); village.add(hm);
}
/* Touffes d'herbe */
{
  const gg = new THREE.ConeGeometry(.12, .7, 4); gg.translate(0, .35, 0);
  const im = new THREE.InstancedMesh(gg, new THREE.MeshStandardMaterial({ color: 0x9a9a45, roughness: 1, flatShading: true }), 420);
  const o = new THREE.Object3D();
  for (let k = 0; k < 420; k++) { const [x, z] = at(11 + rnd() * 50, rnd() * Math.PI * 2); o.position.set(x, 0, z); o.rotation.set((rnd() - .5) * .5, rnd() * 6, (rnd() - .5) * .5); o.scale.setScalar(.6 + rnd() * .9); o.updateMatrix(); im.setMatrixAt(k, o.matrix); }
  village.add(im);
}
/* Feu de cuisine + fumée */
{
  const [fx, fz] = at(13.5, 3.35); const fire = new THREE.Group(); fire.position.set(fx, 0, fz); village.add(fire);
  for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1.1, 6), palmBark); l.rotation.set(Math.PI / 2, 0, k * 1.05); l.position.y = .1; fire.add(l); }
  for (let k = 0; k < 8; k++) { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(.18), bark); st.position.set(Math.cos(k * .8) * .65, .08, Math.sin(k * .8) * .65); fire.add(st); }
  const fl = new THREE.Mesh(new THREE.ConeGeometry(.32, .9, 10), new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: .9 })); fl.position.y = .5; fire.add(fl);
  const fl2 = new THREE.Mesh(new THREE.ConeGeometry(.18, .6, 8), new THREE.MeshBasicMaterial({ color: 0xffe27a })); fl2.position.y = .42; fire.add(fl2);
  const pl = new THREE.PointLight(0xff9a40, 6, 8, 2); pl.position.y = 1; fire.add(pl);
  const pot = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 10, 0, 7, .5, 2.4), dark); pot.position.y = 1.0; fire.add(pot);
  const smokeTex = canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(240,235,225,.85)'); gr.addColorStop(1, 'rgba(240,235,225,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const puffs = [];
  for (let k = 0; k < 18; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 })); sp.userData.t = k / 18; fire.add(sp); puffs.push(sp); }
  anim.push((tm, dt) => {
    const f = 1 + Math.sin(tm * 17) * .08 + Math.sin(tm * 29) * .06; fl.scale.set(1, f, 1); fl2.scale.set(1, 2 - f, 1); pl.intensity = 5 + Math.sin(tm * 23) * 1.2;
    for (const sp of puffs) { sp.userData.t = (sp.userData.t + dt * .12) % 1; const u = sp.userData.t; sp.position.set(Math.sin(u * 5 + tm * .3) * .4 + u * 1.5, 1.3 + u * 7, u * .8); sp.scale.setScalar(.6 + u * 2.6); sp.material.opacity = Math.sin(u * Math.PI) * .45; }
  });
}
/* Nuages */
const clouds = [];
for (let k = 0; k < 9; k++) {
  const c = new THREE.Group(); const cm = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x554433, fog: false, flatShading: true });
  for (let j = 0; j < 6; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 + rnd() * 1.6, 1), cm); b.position.set(j * 2.2 - 5, rnd() * 1.2, (rnd() - .5) * 2.5); b.scale.y = .62; c.add(b); }
  const [x, z] = at(70 + rnd() * 50, rnd() * Math.PI * 2); c.position.set(x, 32 + rnd() * 14, z); c.scale.setScalar(.9 + rnd() * .8); village.add(c); clouds.push(c);
}
anim.push((tm, dt) => { for (const c of clouds) { c.position.x += dt * 1.1; if (c.position.x > 130) c.position.x = -130; } });
/* Oiseaux */
for (let k = 0; k < 7; k++) {
  const b = new THREE.Group(), bm = new THREE.MeshBasicMaterial({ color: 0x2a2018, side: THREE.DoubleSide, fog: true });
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.25, 0, 0, .25, 1.3, 0, 0], 3));
  const w1 = new THREE.Mesh(wg, bm), w2 = new THREE.Mesh(wg, bm); w2.scale.x = -1; b.add(w1, w2);
  const body = new THREE.Mesh(new THREE.SphereGeometry(.18, 6, 4), bm); body.scale.z = 2.2; b.add(body);
  village.add(b);
  const R = 18 + rnd() * 22, H = 14 + rnd() * 8, sp = (.08 + rnd() * .07) * (k % 2 ? 1 : -1), ph = rnd() * 6, fl = 7 + rnd() * 4;
  anim.push((tm) => { const an = tm * sp + ph; b.position.set(Math.cos(an) * R, H + Math.sin(tm * .7 + ph) * 1.5, Math.sin(an) * R); b.rotation.y = -an + (sp > 0 ? 0 : Math.PI); const f = Math.sin(tm * fl + ph) * .7; w1.rotation.z = f; w2.rotation.z = -f; });
}
/* Poules qui picorent */
for (let k = 0; k < 4; k++) {
  const g = new THREE.Group(); const wm = new THREE.MeshStandardMaterial({ color: k % 2 ? 0xf3efe6 : 0xa0532a, roughness: .9 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(.32, 12, 10), wm); body.scale.set(1, .85, 1.25); body.position.y = .45; g.add(body);
  const head = new THREE.Group(); head.position.set(0, .7, .38); g.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), wm));
  const comb = new THREE.Mesh(new THREE.BoxGeometry(.04, .12, .16), new THREE.MeshStandardMaterial({ color: 0xd22d2d })); comb.position.y = .14; head.add(comb);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.05, .14, 6), new THREE.MeshStandardMaterial({ color: 0xf0b030 })); beak.rotation.x = Math.PI / 2; beak.position.z = .15; head.add(beak);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.16, .35, 6), wm); tail.position.set(0, .62, -.38); tail.rotation.x = -.8; g.add(tail);
  for (const lx of [-.1, .1]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .3, 5), beak.material); lg.position.set(lx, .15, 0); g.add(lg); }
  village.add(g);
  const R = 13.5 + k * 1.4, base = 3.1 + k * .55, ph = rnd() * 6;
  anim.push((tm) => {
    const walk = Math.sin(tm * .12 + ph) * .35, an = base + walk; g.position.set(Math.cos(an) * R, 0, Math.sin(an) * R);
    g.rotation.y = -an + (Math.cos(tm * .12 + ph) > 0 ? Math.PI : 0);
    const peck = Math.max(0, Math.sin(tm * 3.2 + ph * 3)); head.position.y = .7 - peck * .35; head.position.z = .38 + peck * .12;
  });
}

/* ---------------- Un paysage par niveau (villages et villes du Gontougo) ---------------- */
const decor = new THREE.Group(); scene.add(decor);
const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .9 }, o || {}));
const banco = M(0xb27a4a), bancoD = M(0x8a5a32), beam = M(0x5a3a1e), white = M(0xf2efe6), tin = M(0x9aa3ad, { metalness: .5, roughness: .45 }), water = M(0x3f8fb8, { roughness: .15, metalness: .2, transparent: true, opacity: .88 });
const LM_A = 5.5, LM_R = 22;              // zone du monument (construite à cet angle ; orientée ensuite par monA)
let monA = LM_A;                          // angle-monde réel du monument, recalculé selon l'orientation (voir fit)
const place = (o, r, a, rotFace) => { const [x, z] = at(r, a); o.position.set(x, 0, z); o.rotation.y = rotFace === false ? 0 : -a - Math.PI / 2; decor.add(o); return o; };
function box(w, h, d, m, x, y, z) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x || 0, (y || 0) + h / 2, z || 0); b.castShadow = true; return b; }
/* Mosquée de style soudanais : terre, poutres en saillie, contreforts coiffés de pinacles */
function sudaneseMosque(scale) {
  const g = new THREE.Group(); g.scale.setScalar(scale || 1);
  g.add(box(11, 5, 7, banco));
  for (let k = 0; k < 7; k++) { const x = -5 + k * 1.66, c = new THREE.Mesh(new THREE.CylinderGeometry(.22, .55, 7, 6), bancoD); c.position.set(x, 3.5, 3.6); g.add(c); const tip = new THREE.Mesh(new THREE.ConeGeometry(.24, .9, 6), bancoD); tip.position.set(x, 7.4, 3.6); g.add(tip); }
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(.9, 2.1, 12, 4), banco); tower.rotation.y = Math.PI / 4; tower.position.set(-3.5, 6, 0); g.add(tower);
  const tTip = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.6, 4), bancoD); tTip.rotation.y = Math.PI / 4; tTip.position.set(-3.5, 12.8, 0); g.add(tTip);
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.4, 8.5, 4), banco); t2.rotation.y = Math.PI / 4; t2.position.set(3.8, 4.25, -1); g.add(t2);
  for (let k = 0; k < 60; k++) { const b2 = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1.1, 5), beam); const onTower = k < 24; b2.rotation.z = Math.PI / 2;
    if (onTower) { const lv = (k % 6) * 1.7 + 1.5, side = Math.floor(k / 6) % 4, rr = 2.1 - lv * .1; b2.position.set(-3.5 + [rr, -rr, 0, 0][side], lv, [0, 0, rr, -rr][side]); if (side > 1) b2.rotation.set(Math.PI / 2, 0, 0); }
    else { b2.rotation.set(Math.PI / 2, 0, 0); b2.position.set(-5.2 + ((k - 24) % 12) * .95, 1.6 + Math.floor((k - 24) / 12) * 1.1, 3.8); }
    g.add(b2); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function cityHouse(w, d, col) { const g = new THREE.Group(); g.add(box(w, 2.6, d, M(col))); const roof = new THREE.Mesh(new THREE.BoxGeometry(w + .5, .12, d + .5), tin); roof.position.y = 2.7; roof.rotation.z = .06; g.add(roof); g.add(box(.8, 1.6, .05, M(0x3a2a1a), 0, 0, d / 2 + .03)); return g; }
function umbrella(col1, col2) { const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 4.2, 6), beam); pole.position.y = 2.1; g.add(pole);
  const top = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1, 12, 1, true), M(col1, { side: THREE.DoubleSide })); top.position.y = 4.3; g.add(top);
  const fr = new THREE.Mesh(new THREE.CylinderGeometry(2.42, 2.42, .45, 12, 1, true), M(col2, { side: THREE.DoubleSide })); fr.position.y = 3.6; g.add(fr); return g; }
function drum(h, r, col) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .75, h, 14), M(col)); b.position.y = h / 2; b.castShadow = true; g.add(b); const sk = new THREE.Mesh(new THREE.CircleGeometry(r, 14), M(0xe8d6b0)); sk.rotation.x = -Math.PI / 2; sk.position.y = h + .01; g.add(sk); return g; }
function stall(col) { const g = new THREE.Group(); g.add(box(2.4, .9, 1.2, M(0x8a5a32))); const par = umbrella(col, 0xffffff); par.scale.setScalar(.55); g.add(par);
  for (let k = 0; k < 5; k++) { const y = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), M(0x8a5a32)); y.scale.set(1.6, .8, .8); y.position.set(-.8 + k * .4, 1.05, (k % 2) * .3 - .15); g.add(y); } return g; }
function canoe() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 5, 10, 1, false, 0, Math.PI), M(0x6a4422, { side: THREE.DoubleSide })); c.rotation.set(Math.PI / 2, 0, Math.PI); c.position.y = .3; g.add(c); return g; }
function stool() { const g = new THREE.Group(); g.add(box(.8, .12, .5, M(0x6a4422), 0, .45, 0)); g.add(box(.5, .45, .3, M(0x5a3a1e))); return g; }
function flag() { const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 6, 6), white); pole.position.y = 3; g.add(pole);
  ['#f77f00', '#ffffff', '#009e60'].forEach((c, k) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(.7, 1.4), M(new THREE.Color(c).getHex(), { side: THREE.DoubleSide })); s.position.set(.35 + k * .7, 5.2, 0); g.add(s); }); return g; }
function acacia(scale) { /* acacia à cime plate (savane soudanaise) */
  const g = new THREE.Group(); g.scale.setScalar(scale || 1);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .34, 3.4, 6), palmBark); tr.position.y = 1.7; g.add(tr);
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.0, .6, 12), leaf); c1.position.y = 3.6; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.2, .5, 12), leaf2); c2.position.y = 4.05; g.add(c2);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
function grassTuft(col) {
  const g = new THREE.Group(); const c = col || 0x8fae55;
  for (let k = 0; k < 5; k++) { const bl = new THREE.Mesh(new THREE.ConeGeometry(.05, .45 + rnd() * .35, 4), M(c)); bl.position.set((rnd() - .5) * .35, (.22 + rnd() * .18), (rnd() - .5) * .35); bl.rotation.z = (rnd() - .5) * .5; g.add(bl); }
  return g;
}
function elephant(scale) {
  const g = new THREE.Group(); g.scale.setScalar(scale || 1); const gray = M(0x8a8f98), gray2 = M(0x7a7f88);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), gray); body.scale.set(1.7, 1.15, 1.05); body.position.y = 1.55; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.72, 10, 8), gray); head.position.set(1.75, 1.7, 0); g.add(head);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.14, .24, 1.7, 6), gray); trunk.position.set(2.35, .95, 0); trunk.rotation.z = .7; g.add(trunk);
  [[-.85, .62], [-.85, -.62], [.95, .62], [.95, -.62]].forEach(([dx, dz]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.24, .2, 1.25, 6), gray); l.position.set(dx, .62, dz); g.add(l); });
  [1, -1].forEach((s) => { const ear = new THREE.Mesh(new THREE.CircleGeometry(.6, 10), new THREE.MeshStandardMaterial({ color: 0x7a7f88, side: THREE.DoubleSide, roughness: .9 })); ear.position.set(1.35, 1.75, s * .6); ear.rotation.y = s * .55; g.add(ear); });
  [1, -1].forEach((s) => { const tk = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, .5, 5), white); tk.position.set(2.15, 1.25, s * .18); tk.rotation.set(.3, 0, .5); g.add(tk); });
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
const lights = [];
function stringLights(from, to, n) { for (let k = 0; k <= n; k++) { const u = k / n, b = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshStandardMaterial({ color: [0xffd36b, 0xff6a6a, 0x7ae0ff, 0x9dff7a][k % 4], emissive: [0xffd36b, 0xff6a6a, 0x7ae0ff, 0x9dff7a][k % 4], emissiveIntensity: 1.6 })); b.position.lerpVectors(from, to, u); b.position.y -= Math.sin(u * Math.PI) * .6; decor.add(b); lights.push(b); } }
/* palettes : ciel (haut, milieu, horizon), brume, lumière, teinte du sol */
const THEMES = [
  { sky: [0x4a86c0, 0xe0c890, 0xffdc8a], fog: 0xe8cf98, li: [0xffe2a8, 2.8], gr: 0xd8bb70 },   // niveau 1 — Mahama · Kong : savane soudanaise
  { sky: [0x3f86e0, 0x9fd0f0, 0xfff0c8], fog: 0xeedfb8, li: [0xfff4dc, 3.0], gr: 0xfff2e0 },   // Tabagne : matin de marché
  { sky: [0x4a90d0, 0xb0e0c8, 0xf0f0c0], fog: 0xd8e6c0, li: [0xfff0d0, 2.6], gr: 0xc8dca0 },   // Hérébo : palmeraie verte
  { sky: [0x4a7ec8, 0xa8c8e0, 0xffc890], fog: 0xf0c8a0, li: [0xffd0a0, 2.5], gr: 0xe8e0c0 },   // Gouméré : bord de l'eau
  { sky: [0x2f7ad8, 0x9cc8f0, 0xfff6d8], fog: 0xf2e2bc, li: [0xffffff, 3.1], gr: 0xffd8b0 },   // Sandégué : plein midi
  { sky: [0x3a3a7a, 0xd97a5a, 0xffa040], fog: 0xe09060, li: [0xff9a50, 2.0], gr: 0xffc8a0 },   // Transua : coucher de soleil
  { sky: [0x4f8fd6, 0xb8dcf0, 0xfff4d0], fog: 0xeee4c8, li: [0xfff6e0, 2.9], gr: 0xf0f0d8 },   // Assuéfry : matin d'école
  { sky: [0x2a2a60, 0x8a5a8a, 0xff9a6a], fog: 0xb07a80, li: [0xffb080, 1.6], gr: 0xd8b8b0 },   // Koun-Fao : soirée au maquis
  { sky: [0x5a8ec8, 0xb8cce0, 0xf8d8a8], fog: 0xe8d4b0, li: [0xffe0b0, 2.6], gr: 0xffffff },   // Tanda : ville l'après-midi
  { sky: [0x7aa0c8, 0xd8c8a8, 0xf0c090], fog: 0xe8c898, li: [0xffd8a0, 2.4], gr: 0xffe0c0 },   // Sorobango : ciel d'harmattan
  { sky: [0x5a6ab0, 0xf0b0a0, 0xffd0a0], fog: 0xe8c0b0, li: [0xffc8a8, 2.2], gr: 0xf8e8d8 },   // Laoudi-Ba : aube
  { sky: [0x4a5ea8, 0xe8a070, 0xffb860], fog: 0xe8a878, li: [0xffb070, 2.3], gr: 0xffe8d0 },   // Bondoukou : soir doré
  { sky: [0x3f86d8, 0xbcd8e8, 0xffe6b0], fog: 0xf0dcae, li: [0xfff2d0, 2.9], gr: 0xf0d49a },   // Nassian : savane aux portes du parc
  { sky: [0x4a8ec8, 0xaad0b8, 0xffdca0], fog: 0xe8d6a8, li: [0xffe6b8, 2.7], gr: 0xd8cc90 },   // Téhini : parc de la Comoé, fin d'après-midi
  { sky: [0x3a4a9a, 0xd98a4a, 0xffc040], fog: 0xe8b070, li: [0xffc070, 2.4], gr: 0xffe0b0 },   // Bouna : cour royale, soleil majestueux
  { sky: [0x3f7fd0, 0xbcd0e8, 0xffe0b0], fog: 0xecd6b0, li: [0xfff0d0, 2.8], gr: 0xe8d0a0 },   // Koffi · Bondoukou : cité dorée
  { sky: [0x3f86d8, 0xa9d3e2, 0xeaf2e0], fog: 0xd8e2c8, li: [0xfff4e0, 2.9], gr: 0x9fb46a },   // Yeboua · Tabagne : village vert
  { sky: [0x4472c4, 0xc7a0d8, 0xffd98a], fog: 0xe6cdb0, li: [0xffe6c0, 2.7], gr: 0xcbb87a },   // Konin · Sakassou : cour baoulé
  { sky: [0x4f8fd6, 0xa9cde8, 0xffd59a], fog: 0xf2cf9a, li: [0xffdcaa, 2.7], gr: 0xffffff },   // niveau 19 — Nanan Adjoumani · Amanvi : après-midi doré
  { sky: [0x3f8ad8, 0xd0d0b0, 0xffd880], fog: 0xe8d8a0, li: [0xfff0c0, 3.0], gr: 0xe0c888 },   // Drissa · Odienné : nord doré
  { sky: [0x3f7ec8, 0xa8c0b0, 0xffd090], fog: 0xd8d0a0, li: [0xffe6b0, 2.7], gr: 0xaeb878 },   // Moussa · Touba : collines du Bafing
  { sky: [0x4a8ea0, 0x8fc0a0, 0xdceec0], fog: 0x9fc89a, li: [0xeaffd8, 2.5], gr: 0x5f8a3e },   // Achi · Adzopé : forêt attié
  { sky: [0x4a86c0, 0xd8c088, 0xffdc8a], fog: 0xe6cc94, li: [0xffe2a8, 2.9], gr: 0xd0b86a },   // Yaya · Séguéla : savane du Worodougou
  { sky: [0x3f86d8, 0xaed0e0, 0xffe6c0], fog: 0xd8e0d0, li: [0xfff2e0, 2.9], gr: 0xb8c078 },   // Kouamé · Yamoussoukro : lac aux caïmans
  { sky: [0x3f80cc, 0xb0c898, 0xffd890], fog: 0xdcd4a0, li: [0xffe8b0, 2.8], gr: 0xaeb06a },   // Bamba · Mankono : pays malinké
  { sky: [0x4a8ea0, 0x9fc8a8, 0xe0f0c8], fog: 0xa8cca0, li: [0xeaffd8, 2.6], gr: 0x6a9a46 },   // Yapi · Agboville : forêt et plantations
  { sky: [0x4a8ad0, 0xd8c890, 0xffd070], fog: 0xe4d098, li: [0xffecb0, 3.0], gr: 0xd8c074 },   // Bema · Korhogo : pays sénoufo
  { sky: [0x4472c4, 0xc0a8c0, 0xffd8a0], fog: 0xd8c8b0, li: [0xffe6c0, 2.7], gr: 0x9aa860 },   // Yao · Abengourou : cour royale agni
  { sky: [0x2a3f7a, 0x5a7ab0, 0xe0b870], fog: 0xb0b0c0, li: [0xdce0f0, 2.4], gr: 0x8a8f98 },   // Koko · Abidjan : métropole moderne
  { sky: [0x3a4fa0, 0xd98a4a, 0xffc84a], fog: 0xe8b878, li: [0xffcc78, 2.5], gr: 0xffe4b0 }    // Finale · Gontougo : grande compétition
];
let themeIdx = 0;
const groundMat = ground.material;
function hideNear(on) { village.children.forEach((o) => { const r = Math.hypot(o.position.x, o.position.z); if (r < 12 || r > 40) return; let a = Math.atan2(o.position.z, o.position.x); if (a < 0) a += Math.PI * 2; const d = Math.abs(((a - LM_A + Math.PI * 3) % (Math.PI * 2)) - Math.PI); o.visible = !(on && d < .55); }); }
function buildDecor(k) {
  while (decor.children.length) decor.remove(decor.children[0]); lights.length = 0; decorAnim.length = 0;
  let lm = true;
  buildBoard(k);   // forme + teinte du plateau selon le niveau
  /* touffes d'herbe au loin (côté opposé au monument) — enrichit chaque paysage */
  for (let i = 0; i < 14; i++) { const a = LM_A + Math.PI + (i - 7) * .42 + rnd() * .25; place(grassTuft(0x93ab57), 16 + rnd() * 7, a, false); }
  if (k === 0) { /* Niveau 1 — Mahama · Kong : la grande mosquée soudanaise */
    place(sudaneseMosque(1.5), LM_R + 1, LM_A);
    place(sudaneseMosque(.7), LM_R - 7, LM_A + .5);
    [[-.45, 4, 3, 0xcaa36a], [.45, 4.5, 3.5, 0xba8a4a], [-.6, 3.5, 3, 0xd8b878]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R - 4, LM_A + da));
    for (let i = 0; i < 2; i++) place(stall([0xc08a3a, 0x8a6a2a][i]), LM_R - 9, LM_A - .2 + i * .4);
    for (let i = 0; i < 18; i++) place(grassTuft(0xcabd78), 15 + rnd() * 8, LM_A + Math.PI * (rnd() - .5), false);
  } else if (k === 1) { /* Tabagne : jour de marché */
    [0xe74c3c, 0xf1c40f, 0x27ae60, 0x2980b9, 0x8e44ad, 0xe67e22, 0x16a085].forEach((c, i) => place(stall(c), 20 + (i % 2) * 3, LM_A - .45 + i * .15));
    for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8, 0, Math.PI * 2, .3, 2.4), M(0x9a5a2a)); p.scale.y = 1.2; place(p, 17.5, LM_A - .4 + i * .1, false).position.y = .6; }
  } else if (k === 2) { /* Hérébo : la palmeraie */
    for (let i = 0; i < 9; i++) { const g = new THREE.Group(); place(g, 0, 0, false); palmInto(g, 20 + (i % 3) * 4, LM_A - .5 + i * .12, 8 + (i % 4)); }
  } else if (k === 3) { /* Gouméré : la rivière et les pirogues */
    const riv = new THREE.Mesh(new THREE.PlaneGeometry(120, 9), water); riv.rotation.x = -Math.PI / 2; riv.position.y = .03; const rg = new THREE.Group(); rg.add(riv); place(rg, 26, LM_A);
    [[-.12, .2], [.05, -.3], [.18, .5]].forEach(([da, rot]) => { const c = canoe(); c.rotation.y = rot; place(c, 25, LM_A + da, false); });
    for (let i = 0; i < 30; i++) { const r = new THREE.Mesh(new THREE.ConeGeometry(.08, 1.4, 4), leaf2); place(r, 21 + rnd() * 1.5, LM_A - .6 + i * .04, false).position.y = .7; }
    decorAnim.push((tm) => { riv.material.opacity = .82 + Math.sin(tm * 1.5) * .05; });
  } else if (k === 4) { /* Sandégué : les champs d'igname */
    for (let rr = 0; rr < 4; rr++) for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(.7, .9, 8), M(0x8a5a32)); place(m, 18 + rr * 2.2, LM_A - .35 + i * .07, false); const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.2, 4), beam); const s2 = place(st, 18 + rr * 2.2, LM_A - .35 + i * .07, false); s2.position.y = 1.1; s2.rotation.z = .2; }
  } else if (k === 5) { /* Transua : la veillée du conteur */
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, s = stool(); const [x, z] = at(LM_R - 8, LM_A); s.position.set(x + Math.cos(a) * 2.8, 0, z + Math.sin(a) * 2.8); s.rotation.y = -a; decor.add(s); }
    const [fx, fz] = at(LM_R - 8, LM_A); const fl = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.4, 10), new THREE.MeshBasicMaterial({ color: 0xff9a30 })); fl.position.set(fx, .7, fz); decor.add(fl);
    const pl = new THREE.PointLight(0xff9a40, 14, 14, 2); pl.position.set(fx, 1.6, fz); decor.add(pl);
    decorAnim.push((tm) => { fl.scale.y = 1 + Math.sin(tm * 18) * .12; pl.intensity = 12 + Math.sin(tm * 23) * 3; });
  } else if (k === 6) { /* Assuéfry : l'école et le terrain */
    const sc = new THREE.Group(); sc.add(box(14, 3, 4, M(0xf0e6d0))); const rf = new THREE.Mesh(new THREE.BoxGeometry(14.6, .2, 4.8), tin); rf.position.y = 3.1; sc.add(rf);
    for (let i = 0; i < 6; i++) sc.add(box(1, 1.8, .05, M(0x2f6fb0), -5.8 + i * 2.3, .3, 2.03)); place(sc, LM_R, LM_A); place(flag(), LM_R - 5, LM_A + .2, false);
    [-1, 1].forEach((sd) => { const gl = new THREE.Group(); gl.add(box(.12, 2, .12, white, -1.5)); gl.add(box(.12, 2, .12, white, 1.5)); gl.add(box(3.1, .12, .12, white, 0, 2)); place(gl, LM_R - 10 + sd * 4, LM_A - .35); });
  } else if (k === 7) { /* Koun-Fao : le maquis */
    const kq = new THREE.Group(); kq.add(box(5, 2.8, 3, M(0xe8c070))); const rf = new THREE.Mesh(new THREE.BoxGeometry(5.6, .2, 3.6), tin); rf.position.y = 2.9; kq.add(rf); place(kq, LM_R - 2, LM_A);
    for (let i = 0; i < 4; i++) { const t2 = new THREE.Group(); t2.add(box(1.2, .8, 1.2, M(0xc0392b))); [-.9, .9].forEach((dx) => t2.add(box(.45, .45, .45, M(0x2980b9), dx))); place(t2, LM_R - 7 + (i % 2) * 2, LM_A - .25 + i * .15); }
    const [ax, az] = at(LM_R - 9, LM_A - .35), [bx, bz] = at(LM_R - 9, LM_A + .35); stringLights(new THREE.Vector3(ax, 3.2, az), new THREE.Vector3(bx, 3.2, bz), 14);
    decorAnim.push((tm) => lights.forEach((b, i) => (b.material.emissiveIntensity = 1.2 + Math.sin(tm * 3 + i) * .6)));
  } else if (k === 8) { /* Tanda : la ville, la forge et les poissons sacrés de Bokoré */
    [[0, 6, 4, 0xe8d8b8], [-.2, 5, 4, 0xd8a878], [.2, 5.5, 4, 0xc8d8e0], [-.38, 4.5, 3.5, 0xf0c8a0], [.36, 4.5, 3.5, 0xe0e0c8]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R + 2, LM_A + da));
    const pond = new THREE.Mesh(new THREE.CircleGeometry(4, 32), water); pond.rotation.x = -Math.PI / 2; pond.position.y = .04; const pg = new THREE.Group(); pg.add(pond); place(pg, LM_R - 10, LM_A - .15, false);
    const fish = []; for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), M(0xff8a3a, { emissive: 0x3a1a05 })); f.scale.set(1.8, .5, .8); pg.add(f); fish.push(f); }
    decorAnim.push((tm) => fish.forEach((f, i) => { const a = tm * (.4 + i * .07) + i; f.position.set(Math.cos(a) * (1.2 + i * .4), .12, Math.sin(a) * (1.2 + i * .4)); f.rotation.y = -a - Math.PI / 2; }));
    const forge = new THREE.Group(); forge.add(box(2.2, 1, 1.6, M(0x4a3a30))); const glow = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff7a20 })); glow.position.y = 1.1; forge.add(glow); place(forge, LM_R - 9, LM_A + .3);
    decorAnim.push((tm) => glow.scale.setScalar(1 + Math.sin(tm * 9) * .15));
  } else if (k === 9) { /* Sorobango : la mosquée de style soudanais (patrimoine mondial UNESCO) */
    place(sudaneseMosque(1.25), LM_R + 2, LM_A);
  } else if (k === 10) { /* Laoudi-Ba : le cercle des tam-tams sous le grand arbre */
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, d = drum(1.3 + (i % 3) * .4, .4, [0x6a3a1a, 0x7a4a22, 0x5a2a12][i % 3]); const [x, z] = at(LM_R - 7, LM_A); d.position.set(x + Math.cos(a) * 2.6, 0, z + Math.sin(a) * 2.6); decor.add(d); }
    const tr = new THREE.Group(); place(tr, 0, 0, false); baobabInto(tr, LM_R + 2, LM_A, 1.6);
  } else if (k === 11) { /* Bondoukou : la ville, ses mosquées et le musée */
    place(sudaneseMosque(1.05), LM_R + 4, LM_A + .12);
    [[-.32, 6, 4, 0xe8d8b8], [-.2, 5, 4, 0xd8a878], [.36, 5, 4, 0xc8d8e0], [.48, 4.5, 3.5, 0xf0c8a0], [-.45, 4.5, 3.5, 0xe0e0c8]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R - 3, LM_A + da));
    const mus = new THREE.Group(); mus.add(box(7, 3.2, 4, M(0xd8c098))); for (let i = 0; i < 5; i++) mus.add(box(.5, 3.2, .5, white, -3 + i * 1.5, 0, 2.1)); const rf = new THREE.Mesh(new THREE.BoxGeometry(7.6, .3, 4.8), M(0x8a3a1a)); rf.position.y = 3.35; mus.add(rf);
    place(mus, LM_R - 9, LM_A - .25); const sg = plank([L === 'fr' ? 'Musée des Arts et des Traditions' : 'Museum of Arts and Traditions'], 4.4, .6); sg.position.set(0, 3.9, 2.45); mus.add(sg);
  } else if (k === 12) { /* Nassian : la savane aux portes du parc de la Comoé */
    for (let i = 0; i < 7; i++) place(acacia(1 + (i % 3) * .28), 19 + (i % 3) * 3, LM_A - .55 + i * .17, false);
    for (let i = 0; i < 34; i++) place(grassTuft(0x9bb45e), 15 + rnd() * 12, LM_A - .7 + rnd() * 1.5, false);
    for (let i = 0; i < 4; i++) { const te = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.7, 7), M(0xb06a3a)); const o = place(te, 17 + rnd() * 5, LM_A - .5 + i * .22, false); o.position.y = .85; }
  } else if (k === 13) { /* Téhini : le parc national de la Comoé et ses éléphants */
    const riv = new THREE.Mesh(new THREE.PlaneGeometry(130, 7), water); riv.rotation.x = -Math.PI / 2; riv.position.y = .03; const rg = new THREE.Group(); rg.add(riv); place(rg, 31, LM_A);
    for (let i = 0; i < 6; i++) place(acacia(1.1 + (i % 2) * .3), 23 + (i % 3) * 3, LM_A - .6 + i * .2, false);
    for (let i = 0; i < 30; i++) place(grassTuft(0x8fae55), 14 + rnd() * 10, LM_A - .7 + rnd() * 1.5, false);
    const herd = []; for (let i = 0; i < 3; i++) { const e = elephant(.85 + i * .12); const base = LM_A - .28 + i * .22, r = 21 + i * 1.3; const [x, z] = at(r, base); e.position.set(x, 0, z); e.rotation.y = -base - Math.PI / 2; decor.add(e); herd.push({ e, base, r, ph: i * 2.1 }); }
    decorAnim.push((tm) => herd.forEach((h) => { const a = h.base + Math.sin(tm * .22 + h.ph) * .16; const [x, z] = at(h.r, a); h.e.position.set(x, Math.abs(Math.sin(tm * 1.8 + h.ph)) * .05, z); h.e.rotation.y = -a - Math.PI / 2; }));
    decorAnim.push((tm) => { riv.material.opacity = .82 + Math.sin(tm * 1.4) * .05; });
  } else if (k === 14) { /* Bouna : la cour royale du royaume koulango */
    const pal = new THREE.Group(); pal.add(box(12, 4, 6, banco)); const roof = new THREE.Mesh(new THREE.BoxGeometry(13, .6, 7), thatch); roof.position.y = 4.3; pal.add(roof);
    pal.add(box(12.2, .4, 6.2, M(0xd4af37, { metalness: .65, roughness: .28 }), 0, 3.5, 0)); pal.add(box(2, 3, .12, M(0x3a1e0a), 0, 0, 3.05)); place(pal, LM_R + 2, LM_A);
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.3, .5, 20), M(0x9a6a3a)); const dg = new THREE.Group(); dg.add(dais); place(dg, LM_R - 6, LM_A, false).position.y = .25;
    const thr = stool(); thr.scale.setScalar(1.9); thr.traverse((m) => { if (m.isMesh) m.material = M(0xd4af37, { metalness: .7, roughness: .3 }); }); const to = place(thr, LM_R - 6, LM_A, false); to.position.y = .5;
    const u = umbrella(0x7a1020, 0xd4af37); u.scale.setScalar(1.35); const uo = place(u, LM_R - 6, LM_A + .12, false); uo.position.y = .5;
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, d = drum(1.5 + (i % 3) * .4, .5, [0x6a3a1a, 0x7a4a22, 0x5a2a12][i % 3]); const [x, z] = at(LM_R - 11, LM_A); d.position.set(x + Math.cos(a) * 3.2, 0, z + Math.sin(a) * 3.2); decor.add(d); }
    [[-.42, 5, 4, 0xc89a5a], [.42, 5, 4, 0xb98a4a], [-.55, 4.5, 3.5, 0xd8b070]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R - 2, LM_A + da));
    place(flag(), LM_R - 9, LM_A - .32, false); place(flag(), LM_R - 9, LM_A + .32, false);
  } else if (k === 15) { /* Koffi · Bondoukou : la vieille cité, mosquée et marché */
    place(sudaneseMosque(1), LM_R, LM_A);
    for (let i = 0; i < 3; i++) place(stall([0xb5463a, 0x2f7d4f, 0xd9a441][i]), LM_R - 8, LM_A - .35 + i * .34);
    [[-.4, 4, 3, 0xcba36a], [.42, 4.5, 3.5, 0xb98a4a]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R - 3, LM_A + da));
    for (let i = 0; i < 20; i++) place(grassTuft(0xb6b060), 15 + rnd() * 8, LM_A + Math.PI * (rnd() - .5), false);
  } else if (k === 16) { /* Yeboua · Tabagne : cour de village abron */
    place(umbrella(0x1f6f3f, 0xf0d060), LM_R, LM_A, false);
    place(stool(), LM_R, LM_A - .08, false);
    place(drum(1.6, .5, 0x6a3a1a), LM_R + 1, LM_A + .22); place(drum(1.3, .42, 0x7a4a22), LM_R + 1, LM_A - .22);
    [[-.4, 4, 3, 0xc8a06a], [.42, 4.5, 3.5, 0xb88a4a]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R - 2, LM_A + da));
    palmInto(null, LM_R - 6, LM_A - .5, 5); palmInto(null, LM_R - 6, LM_A + .5, 5.5); baobabInto(null, LM_R + 3, LM_A - .6, 1.1);
    for (let i = 0; i < 18; i++) place(grassTuft(0x9fb45e), 15 + rnd() * 8, LM_A + Math.PI * (rnd() - .5), false);
  } else if (k === 17) { /* Konin · Sakassou : la cour royale baoulé */
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, .45, 20), M(0x9a6a3a)); const dg = new THREE.Group(); dg.add(dais); place(dg, LM_R, LM_A, false).position.y = .22;
    const thr = stool(); thr.scale.setScalar(1.7); thr.traverse((m) => { if (m.isMesh) m.material = M(0xd4af37, { metalness: .7, roughness: .3 }); }); place(thr, LM_R, LM_A, false).position.y = .45;
    const u = umbrella(0x7a1020, 0xd4af37); u.scale.setScalar(1.2); place(u, LM_R, LM_A + .1, false).position.y = .45;
    const [cx, cz] = at(LM_R - 5, LM_A);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, d = drum(1.4 + (i % 2) * .4, .48, [0x6a3a1a, 0x7a4a22][i % 2]); d.position.set(cx + Math.cos(a) * 2.6, 0, cz + Math.sin(a) * 2.6); decor.add(d); }
    [[-.42, 4.5, 3.5, 0xc89a5a], [.42, 4.5, 3.5, 0xb98a4a]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R - 3, LM_A + da));
    place(flag(), LM_R - 6, LM_A - .3, false); place(flag(), LM_R - 6, LM_A + .3, false);
  } else if (k === 18) { /* Niveau 19 — Nanan Adjoumani · Amanvi : la cour du chef abron */
    const pal = new THREE.Group(); pal.add(box(10, 3.4, 5, banco)); const roof = new THREE.Mesh(new THREE.BoxGeometry(11, .5, 6), thatch); roof.position.y = 3.6; pal.add(roof);
    pal.add(box(10.2, .3, 5.2, M(0xd4af37, { metalness: .6, roughness: .3 }), 0, 2.9, 0)); pal.add(box(1.6, 2.4, .1, M(0x3a1e0a), 0, 0, 2.55)); place(pal, LM_R, LM_A);
    const u = umbrella(0xc0392b, 0xd4af37); place(u, LM_R - 6, LM_A + .12, false);
    [[-1.2, 2.2], [0, 2.8], [1.2, 1.8]].forEach(([dx, h], i) => { const d = drum(h, .45, [0x6a3a1a, 0x7a4a22, 0x5a2a12][i]); place(d, LM_R - 7.5, LM_A - .1 + dx * .04, false); });
  } else if (k === 19) { /* Drissa · Odienné : le nord malinké et ses mines d'or */
    place(sudaneseMosque(1), LM_R, LM_A);
    for (let i = 0; i < 5; i++) place(acacia(1 + (i % 2) * .3), 20 + (i % 3) * 3, LM_A - .5 + i * .22, false);
    for (let i = 0; i < 4; i++) { const or = new THREE.Mesh(new THREE.ConeGeometry(.5, .5, 8), M(0xe8c23a, { metalness: .5, roughness: .4 })); const o = place(or, 16 + rnd() * 3, LM_A + Math.PI + (i - 2) * .3, false); o.position.y = .25; }
    for (let i = 0; i < 22; i++) place(grassTuft(0xd8c87a), 14 + rnd() * 9, LM_A + Math.PI * (rnd() - .5), false);
  } else if (k === 20) { /* Moussa · Touba : les collines du Bafing */
    for (let i = 0; i < 5; i++) { const hl = new THREE.Mesh(new THREE.ConeGeometry(6 + i * 2, 5 + i, 10), M([0x8a9a5a, 0x7a8a4e, 0x9aaa6a][i % 3])); const [x, z] = at(34 + i * 3, LM_A - .5 + i * .25); hl.position.set(x, 0, z); decor.add(hl); }
    place(sudaneseMosque(.9), LM_R, LM_A);
    for (let i = 0; i < 4; i++) place(acacia(1 + (i % 2) * .25), 20 + (i % 2) * 3, LM_A - .4 + i * .25, false);
    for (let i = 0; i < 20; i++) place(grassTuft(0x9fb060), 14 + rnd() * 9, LM_A + Math.PI * (rnd() - .5), false);
  } else if (k === 21) { /* Achi · Adzopé : la forêt attié */
    for (let i = 0; i < 10; i++) palmInto(null, 16 + (i % 4) * 2.5, LM_A - 1 + i * .22, 5 + rnd() * 2);
    for (let i = 0; i < 4; i++) baobabInto(null, 22 + (i % 2) * 3, LM_A - .6 + i * .4, 1 + rnd() * .4);
    for (let i = 0; i < 40; i++) place(grassTuft([0x3f7a2e, 0x4f8a3a, 0x5f9a46][i % 3]), 13 + rnd() * 11, LM_A - 1.2 + rnd() * 2.4, false);
  } else if (k === 22) { /* Yaya · Séguéla : la savane du diamant */
    place(sudaneseMosque(.9), LM_R, LM_A);
    for (let i = 0; i < 5; i++) place(acacia(1 + (i % 2) * .3), 20 + (i % 3) * 3, LM_A - .5 + i * .22, false);
    for (let i = 0; i < 5; i++) { const gm = new THREE.Mesh(new THREE.OctahedronGeometry(.35), M(0xbfe8ff, { metalness: .6, roughness: .15 })); const o = place(gm, 16 + rnd() * 3, LM_A + Math.PI + (i - 2) * .28, false); o.position.y = .4; }
    for (let i = 0; i < 20; i++) place(grassTuft(0xcdc27a), 14 + rnd() * 9, LM_A + Math.PI * (rnd() - .5), false);
  } else if (k === 23) { /* Kouamé · Yamoussoukro : le lac aux caïmans */
    const lake = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), water); lake.rotation.x = -Math.PI / 2; lake.position.y = .02; const lg = new THREE.Group(); lg.add(lake); place(lg, LM_R + 2, LM_A);
    const mon = new THREE.Group(); mon.add(box(6, 5, 6, M(0xf0ead8))); const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xe8dcc0)); dome.position.y = 5; mon.add(dome); place(mon, LM_R + 6, LM_A);
    const [lx, lz] = at(LM_R + 2, LM_A); const crocs = [];
    for (let i = 0; i < 3; i++) { const c = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, .4, .7), M(0x4f5a3a)); body.position.y = .2; c.add(body); const snout = new THREE.Mesh(new THREE.BoxGeometry(1, .3, .4), M(0x4f5a3a)); snout.position.set(1.4, .2, 0); c.add(snout); c.position.set(lx + (i - 1) * 4, .05, lz + (rnd() - .5) * 4); c.rotation.y = rnd() * 6; c.traverse((o) => { if (o.isMesh) o.castShadow = true; }); decor.add(c); crocs.push({ c, ph: i * 2 }); }
    decorAnim.push((tm) => crocs.forEach((o) => { o.c.position.y = .05 + Math.sin(tm + o.ph) * .02; }));
    for (let i = 0; i < 4; i++) palmInto(null, LM_R - 6, LM_A - .6 + i * .4, 5 + rnd());
    for (let i = 0; i < 14; i++) place(grassTuft(0xaebd70), 15 + rnd() * 7, LM_A + Math.PI * (rnd() - .5), false);
  } else if (k === 24) { /* Bamba · Mankono : le pays malinké */
    place(sudaneseMosque(1), LM_R, LM_A);
    for (let i = 0; i < 5; i++) place(acacia(1.1 + (i % 2) * .25), 20 + (i % 3) * 3, LM_A - .5 + i * .22, false);
    [[-.4, 4.5, 3.5, 0xc29a5a], [.42, 4, 3, 0xb48a4a]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R - 4, LM_A + da));
    for (let i = 0; i < 20; i++) place(grassTuft(0xa6b068), 14 + rnd() * 9, LM_A + Math.PI * (rnd() - .5), false);
  } else if (k === 25) { /* Yapi · Agboville : forêt et plantations */
    for (let i = 0; i < 9; i++) palmInto(null, 16 + (i % 4) * 2.5, LM_A - .9 + i * .22, 5 + rnd() * 2);
    for (let i = 0; i < 3; i++) baobabInto(null, 22 + (i % 2) * 3, LM_A - .5 + i * .45, 1 + rnd() * .4);
    place(cityHouse(4, 3, 0xb89a6a), LM_R - 3, LM_A - .35);
    for (let i = 0; i < 34; i++) place(grassTuft([0x3f7a2e, 0x4f8a3a][i % 2]), 13 + rnd() * 11, LM_A - 1 + rnd() * 2, false);
  } else if (k === 26) { /* Bema · Korhogo : le pays sénoufo */
    for (let i = 0; i < 3; i++) { const g2 = new THREE.Group(); g2.add(box(3, 2.4, 3, M([0xcaa06a, 0xbb9050, 0xd8b070][i % 3]))); const roof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.8, 10), thatch); roof.position.y = 3.3; g2.add(roof); place(g2, LM_R - 1 + i * 1.2, LM_A - .4 + i * .4); }
    baobabInto(null, LM_R + 3, LM_A - .5, 1.3); baobabInto(null, LM_R + 2, LM_A + .5, 1.1);
    for (let i = 0; i < 4; i++) place(acacia(1 + (i % 2) * .25), 20 + (i % 2) * 3, LM_A - .4 + i * .3, false);
    for (let i = 0; i < 20; i++) place(grassTuft(0xcdbd72), 14 + rnd() * 9, LM_A + Math.PI * (rnd() - .5), false);
  } else if (k === 27) { /* Yao · Abengourou : la cour royale agni */
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, .45, 20), M(0x8a5a2a)); const dg = new THREE.Group(); dg.add(dais); place(dg, LM_R, LM_A, false).position.y = .22;
    const thr = stool(); thr.scale.setScalar(1.7); thr.traverse((m) => { if (m.isMesh) m.material = M(0xd4af37, { metalness: .7, roughness: .3 }); }); place(thr, LM_R, LM_A, false).position.y = .45;
    const u = umbrella(0x14306a, 0xd4af37); u.scale.setScalar(1.2); place(u, LM_R, LM_A + .1, false).position.y = .45;
    const [cx, cz] = at(LM_R - 5, LM_A);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, d = drum(1.4 + (i % 2) * .4, .48, [0x6a3a1a, 0x7a4a22][i % 2]); d.position.set(cx + Math.cos(a) * 2.6, 0, cz + Math.sin(a) * 2.6); decor.add(d); }
    [[-.42, 4.5, 3.5, 0xc89a5a], [.42, 4.5, 3.5, 0xb98a4a]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R - 3, LM_A + da));
    place(flag(), LM_R - 6, LM_A - .3, false); place(flag(), LM_R - 6, LM_A + .3, false);
  } else if (k === 28) { /* Koko · Abidjan : la métropole moderne */
    const lag = new THREE.Mesh(new THREE.PlaneGeometry(60, 10), water); lag.rotation.x = -Math.PI / 2; lag.position.y = .02; const lgg = new THREE.Group(); lgg.add(lag); place(lgg, LM_R + 4, LM_A);
    for (let i = 0; i < 8; i++) { const h = 6 + (i % 4) * 3 + rnd() * 3; const t = new THREE.Mesh(new THREE.BoxGeometry(2.2, h, 2.2), M([0x3a4a66, 0x4a5a76, 0x2f3f5a, 0x5a6a86][i % 4], { metalness: .4, roughness: .3 })); const a = LM_A + (i - 4) * .14, [x, z] = at(LM_R + (i % 2) * 2, a); t.position.set(x, h / 2, z); t.castShadow = true; decor.add(t); }
    [[-.4, 4, 3, 0xcccccc], [.4, 4.5, 3.5, 0xbbbbbb]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R - 5, LM_A + da));
    for (let i = 0; i < 12; i++) place(grassTuft(0x8a9a6a), 15 + rnd() * 7, LM_A + Math.PI * (rnd() - .5), false);
  } else if (k === 29) { /* Finale · Gontougo : la grande arène du championnat */
    const u = umbrella(0x1f6f3f, 0xf0c040); u.scale.setScalar(1.6); place(u, LM_R, LM_A, false);
    const [cx, cz] = at(LM_R, LM_A);
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      const st = stool(); st.position.set(cx + Math.cos(a) * 5, 0, cz + Math.sin(a) * 5); st.rotation.y = -a; decor.add(st);
      const pg = new THREE.Group(), col = [0xb5463a, 0x2f7d4f, 0xd9a441, 0x3a5aa8, 0x8a3a8a][i % 5];
      const body = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 1.3, 8), M(col)); body.position.y = .65; pg.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 8), M(0x6a4a2a)); head.position.y = 1.5; pg.add(head);
      pg.position.set(cx + Math.cos(a) * 8, 0, cz + Math.sin(a) * 8); pg.traverse((o) => { if (o.isMesh) o.castShadow = true; }); decor.add(pg);
      const fl = flag(); fl.position.set(cx + Math.cos(a + .3) * 7, 0, cz + Math.sin(a + .3) * 7); decor.add(fl);
    }
    for (let i = 0; i < 4; i++) { const d = drum(1.6 + (i % 2) * .4, .5, [0x6a3a1a, 0x7a4a22][i % 2]); const a = i / 4 * Math.PI * 2; d.position.set(cx + Math.cos(a) * 3, 0, cz + Math.sin(a) * 3); decor.add(d); }
    [[-.5, 4.5, 3.5, 0xc89a5a], [.5, 4.5, 3.5, 0xb98a4a]].forEach(([da, w, d, c]) => place(cityHouse(w, d, c), LM_R - 6, LM_A + da));
    for (let i = 0; i < 16; i++) place(grassTuft(0xcfbf78), 15 + rnd() * 9, LM_A + Math.PI * (rnd() - .5), false);
  } else lm = false;
  hideNear(lm);
}
const decorAnim = [];
anim.push((tm, dt) => decorAnim.forEach((f) => f(tm, dt)));
function palmInto(g, r, a, h) { palm(r, a, h); decor.add(village.children.pop()); }
function baobabInto(g, r, a, s) { baobab(r, a, s); const p = village.children.pop(); decor.add(p); }
function applyTheme(k) {
  themeIdx = Math.max(0, Math.min(THEMES.length - 1, k)); const th = THEMES[themeIdx];
  if (groundMat) groundMat.color.set(th.gr);
  buildDecor(themeIdx); nightNow = null; applyAmbiance();
}

/* ---------------- Panneaux des villages (région du Gontougo) ---------------- */
const PLACES = ['Bondoukou', 'Amanvi', 'Tanda', 'Gouméré', 'Koun-Fao', 'Transua', 'Sandégué', 'Sorobango', 'Tabagne', 'Assuéfry', 'Kouassi-Datékro', 'Bouna', 'Nassian', 'Téhini'];
const plankSide = new THREE.MeshStandardMaterial({ color: 0x6e4220, roughness: .9 });
function signCanvas(lines, w, h, arrow) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9a6332'); gr.addColorStop(1, '#6f4220'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(40,18,4,${.08 + Math.random() * .12})`; g.lineWidth = 1 + Math.random() * 2; const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 6, w * .6, y - 6, w, y + 3); g.stroke(); }
  g.strokeStyle = '#3a1d08'; g.lineWidth = h * .06; g.strokeRect(h * .04, h * .04, w - h * .08, h - h * .08);
  g.fillStyle = '#ffe9b8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 4;
  const n = lines.length;
  lines.forEach((ln, i) => { let fs = (i === n - 1 ? .5 : .24) * h; g.font = `800 ${fs}px Georgia, serif`; while (g.measureText(ln).width > w * .86 && fs > 10) { fs -= 2; g.font = `800 ${fs}px Georgia, serif`; } g.fillText(ln, w / 2, n === 1 ? h / 2 : h * (i === n - 1 ? .62 : .27)); });
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
function plank(lines, width, height) {
  const tx = signCanvas(lines, 512, Math.round(512 * height / width));
  const face = new THREE.MeshStandardMaterial({ map: tx, roughness: .85 });
  return new THREE.Mesh(new THREE.BoxGeometry(width, height, .09), [plankSide, plankSide, plankSide, plankSide, face, face]);
}
const welcome = new THREE.Group(); scene.add(welcome);
for (const x of [-2.1, 2.1]) { const po = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, 2.7, 8), palmBark); po.position.set(x, 1.35, 0); po.castShadow = true; welcome.add(po); }
let welcomePlank = null;
function setWelcome(name) {
  if (welcomePlank) { welcome.remove(welcomePlank); welcomePlank.geometry.dispose(); welcomePlank.material[4].map.dispose(); }
  welcomePlank = plank([t().welcome, name], 4.6, 1.25); welcomePlank.position.y = 2.15; welcomePlank.castShadow = true; welcome.add(welcomePlank);
}
function signpost(x, z, rotY, names) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g);
  const po = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 2.9, 8), palmBark); po.position.y = 1.45; po.castShadow = true; g.add(po);
  g.userData.n = names; names.forEach((nm, k) => { const right = k % 2 === 0; const pl = plank([right ? nm + '  ➜' : '⬅  ' + nm], 2.3, .46); pl.position.set(right ? .95 : -.95, 2.55 - k * .58, .07); pl.rotation.y = (right ? -1 : 1) * .12; pl.castShadow = true; g.add(pl); });
  return g;
}
const postL = signpost(-8.4, -1.6, .35, ['Bondoukou', 'Tanda', 'Amanvi', 'Sorobango']);
const postR = signpost(8.4, -1.6, -.35, ['Gouméré', 'Koun-Fao', 'Transua', 'Sandégué']);
/* Anciens panneaux de noms de villes flottants : retirés pour un fond propre.
   La ville est déjà nommée par le panneau « Bienvenue à … » + le monument + le bandeau du haut. */

/* ---------------- Jour / nuit ---------------- */
const stars = (() => { const n = 900, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const u = rnd() * Math.PI * 2, v = .08 + rnd() * .92, r = 280; pos[k * 3] = Math.cos(u) * Math.sqrt(1 - v * v) * r; pos[k * 3 + 1] = v * r; pos[k * 3 + 2] = Math.sin(u) * Math.sqrt(1 - v * v) * r; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .9 })); pts.visible = false; scene.add(pts); return pts; })();
let ambiance = store.get('awk-amb', 'auto');
const hemi = scene.children.find((o) => o.isHemisphereLight);
function isNight() { if (ambiance === 'day') return false; if (ambiance === 'night') return true; const h = new Date().getHours(); return h >= 19 || h < 6; }
let nightNow = null, ambT = 0;
const lamp = new THREE.PointLight(0xffb060, 0, 22, 1.6); lamp.position.set(0, 4.2, 1.5); scene.add(lamp);
function applyAmbianceTick(now) { if (nightNow === null || now - ambT > 30000) { ambT = now; applyAmbiance(); } }
function applyAmbiance() {
  const n = isNight(); if (n === nightNow) return; nightNow = n;
  const U = sky.material.uniforms;
  if (n) {
    U.top.value.set(0x07102a); U.mid.value.set(0x15244a); U.hor.value.set(0x3b2f52); scene.fog.color.set(0x1b2140); scene.fog.near = 30; scene.fog.far = 130;
    hemi.color.set(0x9fb0e8); hemi.groundColor.set(0x3a2414); hemi.intensity = .7; light.color.set(0xb8c6ff); light.intensity = .8; lamp.intensity = 38;
    sun.material.color.set(0xdfe8ff); sun.scale.set(30, 30, 1); stars.visible = true; dark.emissive.set(0x5a2a08); renderer.toneMappingExposure = 1.2;
  } else {
    const th = THEMES[themeIdx]; U.top.value.set(th.sky[0]); U.mid.value.set(th.sky[1]); U.hor.value.set(th.sky[2]); scene.fog.color.set(th.fog); scene.fog.near = 24; scene.fog.far = 95;
    hemi.color.set(0xfff0d6); hemi.groundColor.set(0x7a5532); hemi.intensity = 1.25; light.color.set(th.li[0]); light.intensity = th.li[1]; lamp.intensity = 0;
    sun.material.color.set(0xffffff); sun.scale.set(70, 70, 1); stars.visible = false; dark.emissive.set(0x000000); renderer.toneMappingExposure = 1.05;
  }
}

/* Anneaux d'aperçu : où tombe la dernière graine, ce qui sera pris, et le conseil */
const mkRing = (c) => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })); m.scale.setScalar(1.12); m.visible = false; scene.add(m); return m; };
const landRing = mkRing(0xffffff), hintRing = mkRing(0x6dff9a), capRings = pitPos.map(() => mkRing(0xff5a3c));

/* ---------------- Caméra adaptée à l'écran ---------------- */
const target = new THREE.Vector3(); let portrait = false;
const corners = []; for (const x of [-BW / 2 - .2, BW / 2 + .2]) for (const y of [0, TOP + .9]) for (const z of [-BD / 2 - .2, BD / 2 + .2]) corners.push(new THREE.Vector3(x, y, z));
function hudBottom() { const r = $('top').getBoundingClientRect(); return r.bottom + 8; }
function fit() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
  camera.aspect = w / h; portrait = w / h < 0.85;
  const fl = me === 1 ? -1 : 1;
  const dir = portrait ? new THREE.Vector3(-0.62 * fl, 1, 0).normalize() : new THREE.Vector3(0, 0.74, fl).normalize();
  camera.up.set(portrait ? fl : 0, portrait ? 0 : 1, 0);
  camera.fov = portrait ? 44 : 38; camera.updateProjectionMatrix();
  /* Oriente le décor pour que le monument/village soit DERRIÈRE le plateau, dans le champ (léger décalage pour ne pas être caché par le panneau) */
  monA = Math.atan2(-dir.z, -dir.x); decor.rotation.y = LM_A - monA;
  /* le plateau occupe le bas de l'écran ; le haut montre le village et le ciel */
  const yTop = Math.min(1 - 2 * hudBottom() / h, portrait ? 0.56 : 0.58), yBot = -1 + 2 * (Math.max(14, h * .03)) / h, xm = portrait ? .92 : .9;
  target.set(0, TOP * .5, 0);
  const v = new THREE.Vector3();
  const ext = () => { let mnx = 9, mxx = -9, mny = 9, mxy = -9; for (const c of corners) { v.copy(c).project(camera); mnx = Math.min(mnx, v.x); mxx = Math.max(mxx, v.x); mny = Math.min(mny, v.y); mxy = Math.max(mxy, v.y); } return { mnx, mxx, mny, mxy }; };
  for (let pass = 0; pass < 3; pass++) {
    let lo = 6, hi = 90;
    for (let k = 0; k < 28; k++) {
      const d = (lo + hi) / 2; camera.position.copy(target).addScaledVector(dir, d); camera.lookAt(target); camera.updateMatrixWorld();
      const e = ext(); const ok = e.mnx > -xm && e.mxx < xm && (e.mxy - e.mny) < (yTop - yBot) * .97; ok ? (hi = d) : (lo = d);
    }
    camera.position.copy(target).addScaledVector(dir, hi); camera.lookAt(target); camera.updateMatrixWorld();
    const e = ext(), cy = (e.mxy + e.mny) / 2, want = (yTop + yBot) / 2;
    const upv = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const halfH = hi * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    target.addScaledVector(upv, (cy - want) * halfH * .9);
  }
  camFinal.copy(camera.position);
  /* panneau d'accueil : derrière le plateau, face à la caméra */
  postL.visible = false; postR.visible = false;   // panneaux directionnels masqués (ils s'emmêlaient avec le panneau d'accueil)
  if (portrait) { welcome.position.set(8.6 * fl, 0, 0); welcome.rotation.y = -Math.PI / 2 * fl; } else { welcome.position.set(0, 0, -5.3 * fl); welcome.rotation.y = fl > 0 ? 0 : Math.PI; }
  layoutButtons();
}
const camFinal = new THREE.Vector3(); let introT0 = performance.now(), tour = 0;

/* ---------------- Boutons de trous (accessibles) ---------------- */
const pitsDiv = $('pits'), pb = [], stLbl = [], cnt = [];
for (let i = 0; i < 12; i++) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pb'; b.innerHTML = '';
  b.addEventListener('pointerdown', (e) => (lastPtr = e.pointerType));
  b.addEventListener('click', () => {
    if (previewOn && lastPtr === 'touch' && armed !== i) { armed = i; hover = i; render(t().tapAgain); return; }
    armed = -1; human(i);
  });
  b.addEventListener('pointerenter', () => (hover = i)); b.addEventListener('pointerleave', () => { if (hover === i) hover = -1; });
  b.addEventListener('focus', () => (hover = i)); b.addEventListener('blur', () => { if (hover === i) hover = -1; });
  pitsDiv.appendChild(b); pb.push(b);
  const c = document.createElement('div'); c.className = 'cnt'; c.textContent = '4'; c.setAttribute('aria-hidden', 'true'); pitsDiv.appendChild(c); cnt.push(c);
}
for (let p = 0; p < 2; p++) { const d = document.createElement('div'); d.className = 'st'; pitsDiv.appendChild(d); stLbl.push(d); }
let hover = -1, armed = -1, lastPtr = 'mouse', previewOn = store.get('awk-preview', true), hintPit = -1, hintsLeft = 3;
function layoutButtons() {
  const v = new THREE.Vector3(), w = innerWidth, h = innerHeight;
  const sp = (p) => { v.copy(p).project(camera); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
  pitPos.forEach((p, i) => {
    const c = sp(p), ex = sp(p.clone().add(new THREE.Vector3(PIT_R, 0, 0))), ez = sp(p.clone().add(new THREE.Vector3(0, 0, PIT_R)));
    const rw = Math.max(Math.hypot(ex[0] - c[0], ex[1] - c[1]), Math.hypot(ez[0] - c[0], ez[1] - c[1]));
    const s = pb[i].style; s.left = c[0] + 'px'; s.top = c[1] + 'px'; s.width = s.height = Math.max(44, rw * 2.1) + 'px';
    const o = sp(p.clone().add(new THREE.Vector3(0, 0, (p.z > 0 ? 1 : -1) * (PIT_R + .36)))); cnt[i].style.left = o[0] + 'px'; cnt[i].style.top = o[1] + 'px';
  });
  storePos.forEach((p, k) => { const c = sp(p.clone().add(new THREE.Vector3((p.x > 0 ? 1 : -1) * (STORE_A + .5), 0, 0))); stLbl[k].style.left = c[0] + 'px'; stLbl[k].style.top = c[1] + 'px'; });
}

/* ---------------- Jeu ---------------- */
let st = A.newGame(), busy = false, mode = { kind: 'level', lvl: 0 }, last = -1, gen = 0, playing = false;
let progress = store.get('awk-progress', 0);  // nombre de niveaux réussis
let teachTick = 0;  // compteur pour les enseignements de Nanan Adjoumani
const isTwo = () => mode.kind === 'free' && mode.depth === '2p';
const isOnline = () => mode.kind === 'online';
let me = 0; // côté du joueur local (1 = invité en ligne)
const depth = () => (mode.kind === 'level' ? DEPTH[mode.lvl] : mode.depth);

let worker = null, wid = 0; const wq = {};
try { worker = new Worker('ai-worker.js'); worker.onmessage = (e) => { const f = wq[e.data.id]; if (f) { delete wq[e.data.id]; f(e.data.move); } }; worker.onerror = () => { worker = null; }; } catch (e) { worker = null; }
function think(s, d) {
  return new Promise((res) => {
    if (worker) { const id = ++wid; wq[id] = res; worker.postMessage({ id, state: s, depth: d }); setTimeout(() => { if (wq[id]) { delete wq[id]; res(A.bestMove(s, d)); } }, 8000); }
    else setTimeout(() => res(A.bestMove(s, d)), 30);
  });
}
const wait = (ms) => new Promise((r) => setTimeout(r, RM ? Math.min(ms, 60) : ms));

function names() { const x = t(); if (isOnline()) return me === 0 ? [x.you, x.friend] : [x.friend, x.you]; return isTwo() ? [x.p1, x.p2] : [x.you, mode.kind === 'level' ? x.opp[mode.lvl] : x.cpu]; }
function render(msgExtra) {
  setTimeout(updateHint, 0);
  const x = t(), two = isTwo(), ms = st.over ? [] : A.legalMoves(st), nm = names();
  for (let i = 0; i < 12; i++) {
    const n = st.pits[i], can = playing && !busy && ms.includes(i) && (two || st.turn === me);
    pb[i].disabled = !can; pb[i].classList.toggle('can', can);
    cnt[i].textContent = n; cnt[i].classList.toggle('can', can);
    pb[i].setAttribute('aria-label', (i < 6 ? nm[0] : nm[1]) + ' · ' + n);
  }
  stLbl[0].textContent = st.store[0]; stLbl[1].textContent = st.store[1];
  const op = 1 - me;
  $('s0').textContent = st.store[me]; $('s1').textContent = st.store[op];
  $('n0').textContent = nm[me]; $('n1').textContent = mode.kind === 'level' ? nm[1] + ' · ' + x.lv[mode.lvl] : nm[op];
  $('p0').classList.toggle('act', playing && !st.over && st.turn === me); $('p1').classList.toggle('act', playing && !st.over && st.turn === op);
  let m = '';
  if (!playing) m = '';
  else if (st.over) m = st.winner === -1 ? x.draw : two ? nm[st.winner] + x.wins : isOnline() ? (st.winner === me ? x.youWin : x.friendWins) : st.winner === 0 ? x.win : x.lose;
  else if (two) m = x.turnOf + nm[st.turn];
  else if (isOnline()) m = st.turn === me ? (busy ? '' : x.yourTurn) : x.friendTurn;
  else m = st.turn === 0 && !busy ? x.yourTurn : st.turn === 1 ? x.thinking : '';
  if (msgExtra) m = msgExtra;
  $('msg').textContent = m;
}
async function doMove(i) {
  const my = gen; busy = true; last = i; hintPit = -1; armed = -1; hover = -1; render();
  const r = A.play(st, i);
  /* on ramasse les graines du trou… */
  handPos.copy(pitPos[i]).y += 1.1;
  const taken = contents[i].slice();
  await Promise.all(taken.map((id, k) => wait(k * 18).then(() => fly(id, HAND, 260, .35))));
  if (my !== gen) return;
  /* …et on les sème une à une */
  const sowMs = Math.max(110, 240 - r.path.length * 9);
  for (const j of r.path) {
    handPos.lerp(pitPos[j].clone().setY(TOP + 1.1), .7);
    const id = contents[HAND][contents[HAND].length - 1];
    await fly(id, j, sowMs, .55); if (my !== gen) return; sfx.tok();
    st.pits[j]++; cnt[j].textContent = contents[j].length;
  }
  st = r.state;
  /* captures et fin de partie : on rapproche les graines de l'état final */
  if (mode.kind === 'level') {
    const humanMoved = stBefore && stBefore.turn === 0;
    if (r.captured.length) {
      if (mode.lvl === ADJ_LVL) say(humanMoved ? pick(LINES[L].adj.praise) : (Math.random() < .7 ? pick(LINES[L].cpuCap) : ''));
      else if (Math.random() < .7) say(pick(LINES[L][humanMoved ? 'youCap' : 'cpuCap']));
    } else if (mode.lvl === ADJ_LVL && humanMoved && ++teachTick % 3 === 0) {
      say(pick(LINES[L].adj.teach));
    }
  }
  if (r.captured.length) { sfx.cap(); r.captured.forEach((c) => { cnt[c].classList.remove('cap'); void cnt[c].offsetWidth; cnt[c].classList.add('cap'); }); }
  await sync(); if (my !== gen) return;
  busy = false;
  render(r.captured.length && !st.over ? t().cap + sumCap(r) + t().seeds : null);
  if (st.over) return finished();
}
function sumCap(r) { return r.state.store[1 - r.state.turn] - (stBefore ? stBefore.store[1 - r.state.turn] : 0); }
let stBefore = null;
async function sync() {
  const want = []; for (let i = 0; i < 12; i++) want.push(st.pits[i]); want.push(st.store[0], st.store[1]);
  const surplus = [];
  for (let loc = 0; loc < 14; loc++) while (contents[loc].length > want[loc]) surplus.push(contents[loc].pop());
  contents[HAND].forEach((id) => surplus.push(id)); contents[HAND].length = 0;
  surplus.forEach((id) => (seeds[id].loc = -1));
  const jobs = []; let k = 0;
  for (let loc = 0; loc < 14; loc++) while (contents[loc].length < want[loc] && surplus.length) { const id = surplus.shift(); jobs.push(wait(k++ * 45).then(() => fly(id, loc, 520, 1.3))); }
  await Promise.all(jobs);
}
async function human(i) {
  if (busy || st.over || !playing) return; if (!isTwo() && st.turn !== me) return;
  ac(); stBefore = A.clone(st);
  if (isOnline()) { net.send({ t: 'move', i, n: st.moves }); await doMove(i); return pumpRemote(); }
  await doMove(i);
  if (!isTwo()) cpuTurn();
}
async function cpuTurn() {
  const my = gen;
  while (!st.over && st.turn === 1 && my === gen) {
    const sty = mode.kind === 'level' ? STYLE[mode.lvl] : {};
    busy = true; render(); await wait(sty.w || 500);
    if (sty.talk && Math.random() < .5) say(pick(LINES[L].tale));
    let m;
    if (sty.g) { const ms = A.legalMoves(st); let best = -1, list = []; for (const c of ms) { const r = A.play(A.clone(st), c), g = r.state.store[1] - st.store[1]; if (g > best) { best = g; list = [c]; } else if (g === best) list.push(c); } m = best > 0 ? pick(list) : await think(A.clone(st), depth()); }
    else if (sty.r && Math.random() < sty.r) { m = pick(A.legalMoves(st)); }
    else m = await think(A.clone(st), depth());
    if (my !== gen) return;
    if (m < 0) break; stBefore = A.clone(st); await doMove(m);
  }
  if (my === gen) { busy = false; render(); }
}
function finished() {
  if (mode.kind === 'level') say(st.winner === 0 ? LINES[L].youWin(t().lv[mode.lvl]) : st.winner === 1 ? LINES[L].cpuWin : '');
  const x = t(), two = isTwo(); let text, a, b;
  if (two) { text = st.winner === -1 ? x.draw : names()[st.winner] + x.wins; a = [x.again, () => start(mode)]; b = [x.toMenu, openMenu]; sfx.win(); }
  else if (isOnline()) { const w = st.winner === me; w ? sfx.win() : sfx.lose(); text = st.winner === -1 ? x.draw : w ? x.youWin : x.friendWins; a = [x.again, () => { net.send({ t: 'again' }); start({ kind: 'online' }); }]; b = [x.toMenu, () => { net.close(); openMenu(); }]; }
  else if (st.winner === 0) {
    sfx.win();
    if (mode.kind === 'level') {
      if (mode.lvl + 1 > progress) { progress = mode.lvl + 1; store.set('awk-progress', progress); }
      buildLevels();
      if (mode.lvl < LAST) { text = x.lvlWin; a = [x.next, () => start({ kind: 'level', lvl: mode.lvl + 1 })]; }
      else { text = x.allDone; a = [x.again, () => start(mode)]; }
    } else { text = x.win; a = [x.again, () => start(mode)]; }
    b = [x.toMenu, openMenu];
  } else {
    sfx.lose(); text = st.winner === -1 ? x.draw : mode.kind === 'level' ? x.lvlLose : x.lose; a = [x.retry, () => start(mode)]; b = [x.toMenu, openMenu];
  }
  $('endB').hidden = false; $('endMsg').textContent = text; $('endA').textContent = a[0]; $('endB').textContent = b[0];
  $('endA').onclick = () => { $('end').hidden = true; a[1](); }; $('endB').onclick = () => { $('end').hidden = true; b[1](); };
  $('end').hidden = false; render(); setTimeout(() => $('endA').focus(), 50);
}
function start(m) {
  gen++; mode = m; st = A.newGame(); busy = false; last = -1; playing = true; stBefore = null; teachTick = 0;
  hintPit = -1; armed = -1; hintsLeft = m.kind === 'level' ? 3 : Infinity; updateHint();
  if (m.kind !== 'online') { me = 0; } remoteQ.length = 0; fit();
  setWelcome(m.kind === 'level' ? t().lv[m.lvl] : t().freePlace);
  applyTheme(m.kind === 'level' ? m.lvl : 11);
  $('end').hidden = true; closeMenu(); resetSeeds(st); render();
  if (m.kind === 'level') { const x = t(), k = m.lvl, ib = $('intro');
    ib.innerHTML = `<div class="av av${k % 6}" aria-hidden="true">${k === 11 || k === 18 ? '<i>👑</i>' : ''}${x.opp[k].replace('Nanan ', '').replace('Tanti ', '').replace('Auntie ', '').charAt(0)}</div><small>${x.challenge} ${k + 1} · ${x.lv[k]}</small><b>${x.opp[k]}</b><em>${x.title[k]}</em><span>${x.story[k]}</span><p class="tr"><strong>${x.traitT}</strong> ${x.trait[k]}</p><p class="ft"><strong>${x.factT}</strong> ${x.fact[k]}</p><button type="button" class="cta" id="faceBtn">${x.face}</button>`;
    ib.hidden = false; tour = performance.now(); $('faceBtn').onclick = () => { ib.hidden = true; tour = 0; fit(); introT0 = performance.now(); say(k === ADJ_LVL ? LINES[L].adj.greet : (L === 'fr' ? 'Akwaba ! À toi de commencer.' : 'Akwaba! You go first.')); }; setTimeout(() => $('faceBtn').focus(), 60);
  } else $('intro').hidden = true;
  window.__awk = { get state() { return st; }, get busy() { return busy; }, mode };
}

/* ---------------- En ligne : code à 6 chiffres ----------------
   Signalisation via le serveur public PeerJS (0.peerjs.com), puis connexion directe WebRTC
   entre les deux appareils. Aucune donnée personnelle n'est envoyée. */
const remoteQ = [];
const net = (() => {
  const HOST = 'wss://0.peerjs.com/peerjs', PFX = 'pa-awale-koulango-';
  const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }];
  let ws = null, pc = null, dc = null, hb = 0, myId = '', peerId = '', role = '', onState = () => {}, connId = '';
  const tok = () => Math.random().toString(36).slice(2, 12);
  function wsSend(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
  function signal(id) {
    return new Promise((res, rej) => {
      try { ws = new WebSocket(`${HOST}?key=peerjs&id=${encodeURIComponent(id)}&token=${tok()}&version=1.5.4`); } catch (e) { return rej('net'); }
      const to = setTimeout(() => rej('net'), 9000);
      ws.onmessage = (ev) => {
        let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.type === 'OPEN') { clearTimeout(to); hb = setInterval(() => wsSend({ type: 'HEARTBEAT' }), 5000); res(); }
        else if (m.type === 'ID-TAKEN') { clearTimeout(to); rej('taken'); }
        else if (m.type === 'ERROR') { clearTimeout(to); rej('net'); }
        else if (m.type === 'OFFER' || m.type === 'ANSWER' || m.type === 'CANDIDATE') onSignal(m);
        else if (m.type === 'EXPIRE' || m.type === 'LEAVE') { if (role === 'guest' && !dc) onState('bad'); }
      };
      ws.onerror = () => { clearTimeout(to); rej('net'); };
      ws.onclose = () => clearInterval(hb);
    });
  }
  function newPc() {
    pc = new RTCPeerConnection({ iceServers: ICE });
    pc.onicecandidate = (e) => { if (e.candidate) wsSend({ type: 'CANDIDATE', dst: peerId, payload: { candidate: e.candidate, type: 'data', connectionId: connId } }); };
    pc.onconnectionstatechange = () => { if (['failed', 'disconnected', 'closed'].includes(pc.connectionState)) onState('lost'); };
    pc.ondatachannel = (e) => setupDc(e.channel);
  }
  function setupDc(ch) {
    dc = ch;
    dc.onopen = () => { onState('open'); if (ws) { try { ws.close(); } catch (e) {} } };
    dc.onclose = () => onState('lost');
    dc.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } onMsg(m); };
  }
  async function onSignal(m) {
    try {
      if (m.type === 'OFFER' && role === 'host' && !pc) {
        peerId = m.src; connId = m.payload.connectionId; newPc();
        await pc.setRemoteDescription(m.payload.sdp); const ans = await pc.createAnswer(); await pc.setLocalDescription(ans);
        wsSend({ type: 'ANSWER', dst: peerId, payload: { sdp: pc.localDescription, type: 'data', connectionId: connId } });
      } else if (m.type === 'ANSWER' && pc && m.payload.connectionId === connId) await pc.setRemoteDescription(m.payload.sdp);
      else if (m.type === 'CANDIDATE' && pc && m.payload.candidate) await pc.addIceCandidate(m.payload.candidate);
    } catch (e) { onState('net'); }
  }
  let onMsg = () => {};
  return {
    get role() { return role; },
    async host(cb, msg) {
      onState = cb; onMsg = msg; role = 'host';
      for (let k = 0; k < 4; k++) { const code = String(Math.floor(100000 + Math.random() * 900000)); myId = PFX + code;
        try { await signal(myId); return code; } catch (e) { if (e !== 'taken') throw e; } }
      throw 'net';
    },
    async join(code, cb, msg) {
      onState = cb; onMsg = msg; role = 'guest'; myId = PFX + 'g' + tok(); peerId = PFX + code; connId = 'dc_' + tok();
      await signal(myId); newPc(); setupDc(pc.createDataChannel('awale', { ordered: true }));
      const off = await pc.createOffer(); await pc.setLocalDescription(off);
      wsSend({ type: 'OFFER', dst: peerId, payload: { sdp: pc.localDescription, type: 'data', connectionId: connId, label: 'awale', serialization: 'raw', reliable: true } });
      setTimeout(() => { if (!dc || dc.readyState !== 'open') onState('bad'); }, 15000);
    },
    send(o) { if (dc && dc.readyState === 'open') dc.send(JSON.stringify(o)); },
    close() { try { if (dc) dc.close(); } catch (e) {} try { if (pc) pc.close(); } catch (e) {} try { if (ws) ws.close(); } catch (e) {} clearInterval(hb); dc = pc = ws = null; role = ''; }
  };
})();
function netState(s) {
  const x = t(), box = $('onStatus');
  if (s === 'open') {
    box.textContent = x.connected; me = net.role === 'host' ? 0 : 1; start({ kind: 'online' }); render(x.connected);
    if (net.role === 'host') net.send({ t: 'hello', v: 1 });
  } else if (s === 'lost') { if (isOnline() && playing) { playing = false; render(x.lost); $('endMsg').textContent = x.lost; $('endA').textContent = x.toMenu; $('endA').onclick = () => { $('end').hidden = true; openMenu(); }; $('endB').hidden = true; $('end').hidden = false; } }
  else if (s === 'bad') { box.textContent = x.badCode; net.close(); }
  else if (s === 'net') { box.textContent = x.netErr; net.close(); }
}
function netMsg(m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'move' && Number.isInteger(m.i)) { remoteQ.push(m); pumpRemote(); }
  else if (m.t === 'again') start({ kind: 'online' });
}
async function pumpRemote() {
  while (remoteQ.length && !busy && isOnline() && !st.over && st.turn !== me) {
    const m = remoteQ.shift();
    if (m.n !== st.moves || !A.legalMoves(st).includes(m.i)) continue;   // coup invalide ou désynchronisé : ignoré
    stBefore = A.clone(st); await doMove(m.i);
  }
}
$('onCreate').addEventListener('click', async () => {
  const x = t(); net.close(); $('onStatus').textContent = x.connecting; $('onCode').hidden = true;
  try {
    const code = await net.host(netState, netMsg);
    $('onCodeV').textContent = code.slice(0, 3) + ' ' + code.slice(3); $('onCode').hidden = false; $('onStatus').textContent = x.waiting;
    $('onShare').onclick = async () => { const url = location.origin + location.pathname + '?join=' + code; try { if (navigator.share) await navigator.share({ title: 'Awalé Koulango', text: x.yourCode + ' : ' + code, url }); else { await navigator.clipboard.writeText(url); $('onStatus').textContent = x.copied; } } catch (e) {} };
  } catch (e) { $('onStatus').textContent = x.netErr; }
});
$('onJoin').addEventListener('click', async () => {
  const x = t(), code = ($('onIn').value || '').replace(/\D/g, '');
  if (code.length !== 6) { $('onIn').focus(); $('onStatus').textContent = x.codeL; return; }
  net.close(); $('onCode').hidden = true; $('onStatus').textContent = x.connecting;
  try { await net.join(code, netState, netMsg); } catch (e) { $('onStatus').textContent = x.netErr; }
});
$('onIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('onJoin').click(); });
try { const j = (new URLSearchParams(location.search).get('join') || '').replace(/\D/g, ''); if (j.length === 6) { $('onIn').value = j; setTimeout(() => $('onJoin').click(), 600); } } catch (e) {}

/* ---------------- Menu ---------------- */
function buildLevels() {
  const box = $('levels'), x = t(); box.innerHTML = '';
  $('legend').textContent = x.legend;
  $('greetK').textContent = GREET_KOULANGO; $('greetK').hidden = !GREET_KOULANGO; $('greetT').textContent = x.greet;
  x.lv.forEach((name, k) => {
    const b = document.createElement('button'); b.type = 'button';
    const open = k <= progress || k === ADJ_LVL; b.disabled = !open; b.classList.toggle('done', k < progress);
    b.innerHTML = `<b>${k < progress ? '⭐' : k === ADJ_LVL ? '👑' : open ? k + 1 : '🔒'}</b><small>${name}</small><small class="op">${x.opp[k]}</small>`;
    b.title = x.opp[k] + ' — ' + x.title[k];
    b.setAttribute('aria-label', `${x.level} ${k + 1} · ${name} · ${x.challenge} ${x.opp[k]}${open ? '' : ' · ' + x.locked}`);
    b.addEventListener('click', () => start({ kind: 'level', lvl: k })); box.appendChild(b);
  });
}
function openMenu() { $('menu').hidden = false; $('resume').hidden = !(playing && !st.over); render(); setTimeout(() => { const f = document.querySelector('#levels button:not(:disabled)'); if (f) f.focus(); }, 30); }
function closeMenu() { $('menu').hidden = true; }
document.querySelectorAll('[data-free]').forEach((b) => b.addEventListener('click', () => start({ kind: 'free', depth: b.dataset.free === '2p' ? '2p' : +b.dataset.free })));
$('resume').addEventListener('click', closeMenu);
$('menuBtn').addEventListener('click', openMenu);
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('menu').hidden) openMenu(); else if (playing && !st.over) closeMenu(); } });
function setLang(l) {
  L = l; store.set('pa-lang', l); const x = t(); document.documentElement.lang = l; $('lang').textContent = l === 'fr' ? 'EN' : 'FR';
  document.querySelectorAll('[data-t]').forEach((e) => { if (x[e.dataset.t]) e.textContent = x[e.dataset.t]; });
  $('rules').innerHTML = x.rules.map((r) => '<li>' + r + '</li>').join(''); buildLevels(); buildOpts(); render();
  setWelcome(mode.kind === 'level' ? x.lv[mode.lvl] : x.freePlace);
  $('snd').setAttribute('aria-label', soundOn ? x.sndOn : x.sndOff);
}
$('lang').addEventListener('click', () => setLang(L === 'fr' ? 'en' : 'fr'));
$('snd').addEventListener('click', () => { soundOn = !soundOn; store.set('awk-sound', soundOn); $('snd').textContent = soundOn ? '🔊' : '🔇'; $('snd').setAttribute('aria-label', soundOn ? t().sndOn : t().sndOff); if (soundOn) { sfx.tok(); startMusic(); } else stopMusic(); });
$('snd').textContent = soundOn ? '🔊' : '🔇';

/* ---------------- Conseil de l'ancien ---------------- */
function updateHint() {
  const b = $('hint'); if (!b) return;
  const can = playing && !st.over && !busy && (isTwo() || st.turn === me) && hintsLeft > 0;
  b.disabled = !can; $('hintN').textContent = hintsLeft === Infinity ? '∞' : hintsLeft; $('hintL').textContent = t().hint;
  b.setAttribute('aria-label', t().hintT); b.hidden = !playing || st.over;
}
$('hint').addEventListener('click', async () => {
  if (busy || st.over || !playing || hintsLeft <= 0) return; if (!isTwo() && st.turn !== me) return;
  const my = gen; $('hint').disabled = true; const m = await think(A.clone(st), 6); if (my !== gen || m < 0) return;
  hintPit = m; if (hintsLeft !== Infinity) hintsLeft--; updateHint(); sfx.tok();
});
/* ---------------- Réglages ---------------- */
function buildOpts() {
  const x = t(), box = $('opts'); if (!box) return;
  box.innerHTML = `<div class="optrow"><span>${x.preview}</span><button type="button" data-o="pv" class="${previewOn ? 'on' : ''}">${previewOn ? x.on : x.off}</button></div>
  <div class="optrow"><span>${x.music}</span><button type="button" data-o="mus" class="${musicOn ? 'on' : ''}">${musicOn ? x.on : x.off}</button></div>
  <div class="optrow"><span>${x.amb}</span>${['auto', 'day', 'night'].map((k) => `<button type="button" data-amb="${k}" class="${ambiance === k ? 'on' : ''}">${x[k]}</button>`).join('')}</div>`;
  box.querySelector('[data-o="pv"]').onclick = () => { previewOn = !previewOn; store.set('awk-preview', previewOn); buildOpts(); };
  box.querySelector('[data-o="mus"]').onclick = () => { musicOn = !musicOn; store.set('awk-music', musicOn); if (musicActive()) startMusic(); else stopMusic(); buildOpts(); };
  box.querySelectorAll('[data-amb]').forEach((b) => (b.onclick = () => { ambiance = b.dataset.amb; store.set('awk-amb', ambiance); nightNow = null; applyAmbiance(); buildOpts(); }));
}

/* ---------------- Boucle ---------------- */
let prev = performance.now(), time = 0, running = true;
function frame(now) {
  if (!running) return;
  const dt = Math.min(.05, (now - prev) / 1000); prev = now; time += RM ? dt * .25 : dt;
  for (const f of anim) f(time, RM ? dt * .25 : dt);
  updateTweens(dt, now);
  if (contents[HAND].length) contents[HAND].forEach((id, k) => { if (!tweens.some((w) => w.s === seeds[id])) seeds[id].m.position.lerp(slotPos(HAND, k), Math.min(1, dt * 12)); });
  const ms = playing && !busy && !st.over && (isTwo() || st.turn === me) ? A.legalMoves(st) : [];
  applyAmbianceTick(now);
  let pv = null;
  if (previewOn && hover >= 0 && ms.includes(hover)) { try { pv = A.sow(st, hover); } catch (e) { pv = null; } }
  const fade = (m, on, op) => { const tg = on ? op : 0; m.material.opacity += (tg - m.material.opacity) * Math.min(1, dt * 12); m.visible = m.material.opacity > .01; };
  const lastPit = pv && pv.path.length ? pv.path[pv.path.length - 1] : -1;
  if (lastPit >= 0) landRing.position.copy(pitPos[lastPit]).y += .03;
  fade(landRing, lastPit >= 0, .62 + Math.sin(time * 3) * .08);
  capRings.forEach((r, i) => { r.position.copy(pitPos[i]).y += .04; fade(r, !!pv && pv.captured.includes(i), .82 + Math.sin(time * 3) * .1); });
  if (hintPit >= 0) hintRing.position.copy(pitPos[hintPit]).y += .05;
  fade(hintRing, hintPit >= 0 && ms.includes(hintPit), .7 + Math.sin(time * 4) * .25);
  pitsDiv.style.visibility = tour > 0 || introT0 > 0 ? 'hidden' : '';
  if (tour > 0) { /* visite du paysage pendant la présentation de l'adversaire */
    const w = (now - tour) / 1000, sw = Math.sin(w * .25) * .35, [lx, lz] = at(LM_R, monA + sw * .4), [cx, cz] = at(9, monA + Math.PI + sw);
    camera.up.set(0, 1, 0); const fv = portrait ? 64 : 50; if (camera.fov !== fv) { camera.fov = fv; camera.updateProjectionMatrix(); }
    camera.position.set(cx, 5.5 + Math.sin(w * .3) * .8, cz); camera.lookAt(lx, portrait ? 5.5 : 4.5, lz);
  } else if (introT0 > 0) {
    const u = Math.min(1, (now - introT0) / 2600), e = 1 - Math.pow(1 - u, 3);
    const rel = camFinal.clone().sub(target), ang = (1 - e) * 1.1, len = rel.length() * (1 + (1 - e) * 1.4);
    rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), ang).setLength(len); rel.y += (1 - e) * 6;
    camera.position.copy(target).add(rel); camera.lookAt(target);
    if (u >= 1) { introT0 = 0; camera.position.copy(camFinal); camera.lookAt(target); }
  }
  rings.forEach((r, i) => {
    const on = ms.includes(i);
    // Repère épuré : trous jouables = anneau fin et discret ; survolé = anneau net ; coup de l'IA = bref éclat
    const target = on ? (hover === i ? .92 : .2) : (i === last && busy ? .6 : 0);
    r.material.opacity += (target - r.material.opacity) * Math.min(1, dt * 10);
    r.material.color.set(on ? (hover === i ? 0xffd36b : 0xe9c98a) : 0xffffff);
    r.scale.setScalar(hover === i && on ? 1.04 : 1);
    r.visible = r.material.opacity > .01;
  });
  /* les boutons/chiffres HTML suivent la caméra à chaque image : ils restent toujours pile sur les trous */
  if (!(tour > 0 || introT0 > 0)) { camera.updateMatrixWorld(); layoutButtons(); }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { prev = performance.now(); requestAnimationFrame(frame); } });
addEventListener('resize', fit);
if (window.visualViewport) visualViewport.addEventListener('resize', fit);

window.__dbg = { camera, target, fit, contents, seeds };
applyTheme(11); setLang(L); resetSeeds(st); fit(); buildLevels(); applyTheme(0); render();
requestAnimationFrame(frame);
requestAnimationFrame(() => $('load').classList.add('off'));
window.__awk = { get state() { return st; }, get busy() { return busy; }, mode };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
