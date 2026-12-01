// P.A Nation — Boîtier d'alarme (modèle 3D paramétrique)
// À imprimer en 3D. Ouvrir dans OpenSCAD (gratuit) pour ajuster puis exporter en .STL.
// Licence MIT — © 2026 P.A Nation · Prosper
// THINK BEYOND. CREATE DIFFERENTLY. BUILD YOUR LEGACY.

// ---- Dimensions (mm) : ajuster à la taille réelle de la carte ESP32 + batterie ----
longueur = 90;   // intérieur
largeur  = 60;
hauteur  = 32;
paroi    = 2.4;  // épaisseur des murs
marque   = "P.A NATION"; // texte gravé sur le couvercle

// ---- Base (boîte ouverte sur le dessus) ----
module base() {
  difference() {
    // coque extérieure
    roundedBox(longueur + 2*paroi, largeur + 2*paroi, hauteur + paroi, 4);
    // creux intérieur
    translate([0,0,paroi])
      roundedBox(longueur, largeur, hauteur + 1, 3);
    // fente d'aération / passage de câble
    translate([ (longueur)/2 - 2, 0, hauteur/2 ])
      cube([paroi*3, 10, 6], center=true);
  }
}

// ---- Couvercle avec la marque gravée ----
module couvercle() {
  difference() {
    roundedBox(longueur + 2*paroi, largeur + 2*paroi, paroi, 4);
    // texte gravé (marque)
    translate([0,0,paroi/2])
      linear_extrude(height = paroi)
        text(marque, size = 8, halign = "center", valign = "center", font = "Arial:style=Bold");
  }
}

// ---- Utilitaire : boîte à coins arrondis ----
module roundedBox(x, y, z, r) {
  linear_extrude(height = z)
    offset(r = r) offset(delta = -r)
      square([x, y], center = true);
}

// ---- Disposition pour l'impression : base + couvercle côte à côte ----
base();
translate([0, largeur + 25, 0]) couvercle();
