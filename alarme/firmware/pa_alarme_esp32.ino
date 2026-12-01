/*
  P.A Nation — Alarme de voiture (firmware de maquette)
  ------------------------------------------------------
  Cerveau : ESP32. À TESTER SUR TABLE UNIQUEMENT (étape 2/3 du concept).
  Ne JAMAIS brancher sur une vraie voiture sans un professionnel agréé.

  Ce que fait ce croquis :
   - lit un capteur de choc/vibration ;
   - deux modes : SIRÈNE (bruyant) ou SILENCIEUX (discret) ;
   - en mode silencieux, il n'émet AUCUN son et signale l'alerte
     (ici par la liaison série ; plus tard : notification au téléphone
     via Bluetooth/Wi-Fi/GSM) ;
   - en mode sirène, il déclenche le buzzer via un relais.

  Licence MIT — © 2026 P.A Nation · Prosper
  THINK BEYOND. CREATE DIFFERENTLY. BUILD YOUR LEGACY.
*/

// ---- Broches (à adapter au câblage réel de la maquette) ----
const int PIN_CHOC   = 34;  // capteur de choc / vibration (entrée)
const int PIN_RELAIS = 26;  // relais qui commande la sirène (sortie)
const int PIN_LED    = 2;   // LED interne (témoin)

// ---- Réglages ----
bool modeSilencieux = false;   // false = sirène, true = discret
const unsigned long DUREE_SIRENE = 15000; // ms : durée max de la sirène
const int SEUIL_CHOC = 1;      // niveau déclencheur (capteur numérique)

// ---- État ----
bool armee = false;
bool alarmeEnCours = false;
unsigned long debutAlarme = 0;

void setup() {
  Serial.begin(115200);
  pinMode(PIN_CHOC, INPUT);
  pinMode(PIN_RELAIS, OUTPUT);
  pinMode(PIN_LED, OUTPUT);
  digitalWrite(PIN_RELAIS, LOW);
  Serial.println("P.A Nation - Alarme prete.");
  Serial.println("Commandes serie : a=armer, d=desarmer, s=mode silencieux on/off, t=test choc");
  armer();
}

void loop() {
  // Commandes de test par liaison série (remplacera plus tard l'app téléphone)
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'a') armer();
    else if (c == 'd') desarmer();
    else if (c == 's') { modeSilencieux = !modeSilencieux; Serial.print("Mode silencieux : "); Serial.println(modeSilencieux ? "ON" : "OFF"); }
    else if (c == 't') declencher(); // simuler une effraction
  }

  // Détection réelle du choc
  if (armee && !alarmeEnCours && digitalRead(PIN_CHOC) >= SEUIL_CHOC) {
    declencher();
  }

  // Gestion de la sirène (mode bruyant), avec arrêt automatique
  if (alarmeEnCours && !modeSilencieux && millis() - debutAlarme > DUREE_SIRENE) {
    stopSirene();
  }
}

void armer() {
  armee = true; alarmeEnCours = false; digitalWrite(PIN_RELAIS, LOW);
  Serial.println(modeSilencieux ? "ARMEE (silencieux)" : "ARMEE (sirene)");
  // bip de confirmation seulement si NON silencieux
  if (!modeSilencieux) bip();
}

void desarmer() {
  armee = false; stopSirene();
  Serial.println("DESARMEE");
}

void declencher() {
  if (!armee) return;
  alarmeEnCours = true; debutAlarme = millis(); digitalWrite(PIN_LED, HIGH);

  if (modeSilencieux) {
    // --- L'AVANTAGE DU SILENCE ---
    // Aucun son, aucun signe. On prévient discrètement le proprietaire.
    // Ici : message serie. Plus tard : notification telephone + position GPS.
    Serial.println("ALERTE_DISCRETE: mouvement suspect. Proprietaire prevenu en secret.");
    // (Le proprietaire decide ensuite d'appeler la police depuis l'app.)
  } else {
    // --- Mode sirene : on fait fuir ---
    Serial.println("ALARME: sirene !");
    digitalWrite(PIN_RELAIS, HIGH); // sirene ON
  }
}

void stopSirene() {
  alarmeEnCours = false; digitalWrite(PIN_RELAIS, LOW); digitalWrite(PIN_LED, LOW);
}

void bip() {
  digitalWrite(PIN_RELAIS, HIGH); delay(80); digitalWrite(PIN_RELAIS, LOW);
}
