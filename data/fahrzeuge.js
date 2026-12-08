/*
  Fahrzeuge im Verein
  ===================
  Reihenfolge hier = Reihenfolge der Karten auf der Seite.

  bild       – Foto (leer lassen = gezeichneter Buggy)
  bildFit    – "cover" (Foto füllt den Rahmen) oder "contain" (ganzes Foto, weißer Rahmen)
  bildPos    – Bildausschnitt bei "cover", z. B. "60% 55%"
  bildQuelle – Bildnachweis, wird klein im Foto angezeigt

  Hinweis: Die Fotos sind Herstellerfotos. Für die öffentliche Seite am besten die Erlaubnis
  der Hersteller/Importeure holen oder durch eigene Fotos ersetzen.
*/
window.RCTS_FAHRZEUGE = {
  xray:   { name: "XRAY",   modell: "XB8E'26",             beschreibung: "1/8 Electric Off-Road Car", chips: ["1:8", "Elektro", "4WD"],       farbe: "#80d040",
            bild: "assets/fahrzeuge/xray-xb8e-26.jpg", bildFit: "cover", bildPos: "50% 60%", bildQuelle: "Foto: XRAY",
            fahrbild: "assets/fahrzeuge/fahrt-xray.png" },
  sworkz: { name: "SWORKz", modell: "S35-5e",              beschreibung: "1/8 ECO Buggy Pro Kit",     chips: ["1:8", "Elektro", "4WD"],       farbe: "#eeebe2",
            bild: "assets/fahrzeuge/sworkz-s35-5e.webp", bildFit: "contain", bildQuelle: "Foto: SWORKz",
            fahrbild: "assets/fahrzeuge/fahrt-sworkz.png" },
  kyosho: { name: "Kyosho", modell: "Inferno MP10e",       beschreibung: "1/8 EP 4WD Racing Buggy",   chips: ["1:8", "Elektro", "4WD"],       farbe: "#c98a4b",
            bild: "assets/fahrzeuge/kyosho-inferno-mp10e.webp", bildFit: "contain", bildQuelle: "Foto: Kyosho",
            fahrbild: "assets/fahrzeuge/fahrt-kyosho.png" },
  arrma:  { name: "ARRMA",  modell: "TYPHON 6S TLR Tuned", beschreibung: "1/8 4WD BLX Buggy",         chips: ["1:8", "Elektro", "4WD", "6S"], farbe: "#5fa8e0",
            bild: "assets/fahrzeuge/arrma-typhon-6s-tlr.jpg", bildFit: "cover", bildPos: "62% 58%", bildQuelle: "Foto: ARRMA",
            fahrbild: "assets/fahrzeuge/fahrt-arrma.png" }
};
