# AzubiKompass

**Lerntypenermittler · Wissens-Detektiv · Sokratischer Lernbegleiter**

Moderne Web-Anwendung für Ausbildungsbetriebe und Auszubildende zur kontinuierlichen Ermittlung und nachhaltigen Verbesserung von Fachkenntnissen **vor**, **während** und **zum Ende** der Ausbildung.

## Kernfunktionen

1. **Lerntypenermittler (4 Lerntypen nach Frederic Vester)**
   - 12 alltagsnahe Ausbildungssituationen ermitteln das individuelle 4-Kanal-Profil (*Visuell*, *Auditiv*, *Haptisch/Motorisch*, *Kommunikativ/Kognitiv*) inkl. Mischtyp-Erkennung.
   - Liefert konkrete Langzeit-Merkstrategien und einen 1 · 3 · 7 · 21-Tage-Wiederholungsplan.

2. **Material-Studio & Aufgabengenerator**
   - Lokaler Upload von **PDF**, **TXT** und **Markdown** (inkl. clientseitiger PDF-Textextraktion via `pdfjs-dist`) sowie Direkteingabe von Fachtexten.
   - 9 vorkonfigurierte Demo-Module für alle 3 Ausbildungsphasen (*Vor*, *Während*, *Ende*).
   - **Integrierter Offline-Aufgabengenerator** + optionaler **KI-Modus (BYOK)** mit eigenem Gemini-, OpenAI- oder Custom-API-Key.

3. **Wissens-Detektiv & Adaptives Training (Fördern & Fordern)**
   - Deckt Wissenslücken priorisiert nach Relevanz im aktuellen Lernstadium auf.
   - Abwechslungsreiche Aufgabenformate: Verständnis-Check, Kontext-Lückentext, Ablauf-Sortierung und Praxistransfer-Reflexion.
   - **Sokratisches Prinzip – strikt ohne direkte Lösungen:** Bei Fehlern oder Unsicherheit werden niemals Musterlösungen angezeigt, sondern 3 freischaltbare Hilfestufen (Denkimpuls → Material-Fährte → Vester-Lernanregung inkl. Vorlese-Funktion für Auditive).
   - **Forder-Challenges:** Schalten sich bei sicher beherrschten Themen automatisch frei.

4. **Lernbegleiter**
   - Persönlicher Nacharbeits-Plan pro Wissenslücke mit lerntypgerechten Checklisten, eigenen Lernnotizen und Transfer-Challenges.

5. **Schnittstellenfähige grafische Auswertungen (SVG & PNG + JSON/CSV)**
   - 4 eigenständige, standardkonforme Vektorgrafiken (`.svg`) und hochauflösende Retina-Grafiken (`.png`, 2x/3x, wahlweise mit transparentem Hintergrund):
     - Gesamt-Auswertungsbogen (Executive Infographic `1200 × 820`)
     - Lerntypen-Profil nach Vester (`820 × 470`)
     - Wissensstand-Verlauf über alle 3 Phasen (`820 × 480`)
     - Wissens-Detektiv Kompetenz- & Lückenmatrix (`880 px`)
   - Zusätzlich strukturierter **JSON**- (`azubikompass.report.v1`) und **CSV**-Export für LMS-, HR- und BI-Schnittstellen (ohne Aufgabenlösungen).

## Lokaler Start

```bash
npm install
npm run dev
```

Für das Produktions-Bundle (auf jedem statischen Webserver hostbar):

```bash
npm run build
npm run preview
```
