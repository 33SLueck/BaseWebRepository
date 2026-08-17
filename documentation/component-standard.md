# Component Standard for BaseWebRepo

Dieses Dokument definiert den Standard für neue UI-Components im BaseWebRepo. Es dient gleichzeitig als Arbeitsanweisung für die Entwicklung und als Orientierung für neue Einstiegspersonen im Projekt. Gute Design-System-Dokumentation beschreibt nicht nur _was_ gebaut wurde, sondern auch _warum_ eine Lösung gewählt wurde, damit Entscheidungen später nachvollziehbar bleiben.

## Ziel des Standards

Neue Components sollen in diesem Repository nicht ad hoc entstehen, sondern nach einem festen, wiederholbaren Muster. Diese Vorgehensweise wurde gewählt, weil ein skalierbares UI-System vor allem dann stabil bleibt, wenn API, Accessibility, Dateistruktur, Demo-Darstellung und Erweiterungsregeln früh konsistent dokumentiert werden.

Der Standard soll drei Probleme gleichzeitig lösen:

- Er schafft Konsistenz zwischen bestehenden und neuen Components.
- Er erklärt die Begründung hinter der Lösung, damit neue Entwicklerinnen und Entwickler nicht nur kopieren, sondern verstehen.
- Er reduziert spätere Umbauten, weil typische Fragen zu Props, Varianten, Accessibility und Demos bereits im Standard beantwortet werden.

## Grundprinzipien

Jede neue Component folgt denselben Grundprinzipien. Diese Prinzipien wurden bewusst gewählt, weil Komponenten in einem Basis-Repository nicht nur für einen einzelnen Screen, sondern für viele spätere Projekte geeignet sein müssen.

### 1. Semantische API statt rein visueller API

Props sollen in erster Linie die Funktion oder den Anwendungsfall beschreiben, nicht nur das Aussehen. Deshalb sind Bezeichnungen wie `primary`, `secondary` oder `ghost` sinnvoller als reine Farbnamen wie `red`, `green` oder `blue`, weil sie die Rolle der Komponente im Interface ausdrücken.

Diese Entscheidung wurde gewählt, weil semantische APIs langlebiger sind. Farben, Themes und Markenauftritte können sich ändern, die funktionale Rolle einer Komponente bleibt meist stabiler.

### 2. Wiederkehrende Use Cases als explizite Props

Häufige Nutzungsmuster sollen als offizielle Props modelliert werden, statt dauerhaft über freie `className`-Overrides oder uneinheitliche Children-Komposition gelöst zu werden. Eine gute Component-API ist vorhersagbar und bildet wiederkehrende Fälle bewusst ab.

Diese Regel wurde gewählt, weil sie Konsistenz schafft. Wenn ein Use Case sicher mehrfach vorkommt, ist eine klare Prop wie `isLoading` oder `fullWidth` robuster als zehn leicht unterschiedliche Einzelimplementierungen im Codebestand.

### 3. Component-spezifische Props dürfen nicht in das DOM geleakt werden

Eigene Props wie `leadingIcon`, `trailingIcon`, `isLoading` oder `fullWidth` müssen innerhalb der React-Komponente verarbeitet und dürfen nicht unkontrolliert per `{...props}` auf native DOM-Elemente weitergegeben werden. React warnt ausdrücklich vor unbekannten Props auf DOM-Elementen.

Diese Regel wurde gewählt, weil sie technische Sauberkeit und korrekte DOM-Ausgabe sicherstellt. Interne API-Details gehören in die Component-Logik und nicht als ungültige Attribute in das gerenderte HTML.

### 4. Accessibility ist Pflicht, nicht Zusatz

Accessibility-Anforderungen werden nicht nachträglich ergänzt, sondern sind Teil des Component-Standards. Dokumentation für Design-Systeme sollte Interaktionen und Zugänglichkeitsregeln explizit festhalten, damit die Komponente auch außerhalb des ursprünglichen Entstehungskontexts korrekt verwendet wird.

Diese Regel wurde gewählt, weil visuell funktionierende Components nicht automatisch zugänglich sind. Besonders Sonderfälle wie Loading-Zustände oder icon-only Buttons brauchen klare Regeln, um für Tastatur- und Screenreader-Nutzung verständlich zu bleiben.

### 5. Jede Component braucht eine Demo auf der UI-Seite

Neue Components werden nicht nur implementiert, sondern zusätzlich auf der internen UI-Demo-Seite sichtbar gemacht. Dokumentationsseiten sollen klare Beispiele, Zustände und Nutzungskontexte zeigen, statt nur abstrakte API-Tabellen aufzulisten.

Diese Regel wurde gewählt, weil eine Demo-Seite schneller zeigt, ob eine Komponente in realen Zuständen wirklich robust ist. Varianten, Größen, Disabled-State, Loading, Full Width oder Icon-Kombinationen werden dort direkt vergleichbar.

## Standardstruktur für neue Components

Jede neue Component soll nach derselben Grundstruktur aufgebaut werden. Diese Struktur wurde gewählt, weil sie Styling, Typisierung und Render-Logik voneinander trennt und dadurch die Wartbarkeit erhöht.

```txt
components/
└── ui/
    └── component-name/
        ├── component-name.styles.ts
        ├── component-name.types.ts
        ├── component-name.tsx
        └── index.ts
```

### component-name.styles.ts

Diese Datei enthält Variantenlogik, Klassenkomposition und Design-System-Zuweisungen, zum Beispiel über `cva`. Die Auslagerung wurde gewählt, damit Styling-Entscheidungen zentral gepflegt werden können und nicht zwischen Type-Definition und Render-Logik verstreut sind.

### component-name.types.ts

Diese Datei enthält exportierte Typen und Prop-Definitionen. Die Trennung wurde gewählt, damit Typen unabhängig von der Implementierung wiederverwendet, getestet und leichter gelesen werden können.

### component-name.tsx

Diese Datei enthält die eigentliche React-Komponente. Die Trennung wurde gewählt, damit Render-Logik, interne Zustandsbehandlung und DOM-Ausgabe klar an einem Ort liegen.

### index.ts

Diese Datei re-exportiert die öffentliche API des Components. Die Auslagerung wurde gewählt, damit Importpfade stabil und konsistent bleiben, auch wenn sich die interne Dateistruktur später ändert.

## Pflichtfragen vor jeder neuen Component

Bevor eine neue Component in das Repository aufgenommen wird, sollen diese Fragen beantwortet werden:

1. Welches Problem löst die Component?
2. Ist sie wiederverwendbar oder nur lokal für einen einzelnen Screen gedacht?
3. Welche Props sind wirklich wiederkehrend und deshalb Teil der offiziellen API?
4. Welche visuell interessanten Fälle gehören nur in die Demo und nicht in die API?
5. Welche Accessibility-Anforderungen sind Pflicht?

Diese Fragen wurden gewählt, weil ein Basis-Repository sonst schnell mit einmaligen Sonderlösungen gefüllt wird. Der Standard soll verhindern, dass zu früh zu viele Props oder Varianten eingeführt werden, die später kaum wiederverwendet werden.

## Regeln für Props

### Props aufnehmen, wenn der Use Case sicher wiederkehrt

Eine Prop soll dann aufgenommen werden, wenn sie einen klaren, wiederkehrenden Anwendungsfall modelliert. Beispiele dafür sind bei Buttons `leadingIcon`, `trailingIcon`, `isLoading` und `fullWidth`, weil diese Muster in echten Interfaces regelmäßig auftreten.

Diese Regel wurde gewählt, weil solche Props die API verständlicher machen. Sie reduzieren inkonsistente Einzellösungen und erzeugen ein klareres gemeinsames Vokabular im Projekt.

### Props nicht aufnehmen, wenn sie nur Demo oder Theme-Experiment sind

Eine Prop soll _nicht_ aufgenommen werden, wenn sie nur eine visuelle Spielart oder ein einmaliger Showcase ist. RGB-Farbbeispiele auf der Demo-Seite sind sinnvoll als Testfläche, aber keine belastbare semantische API für den produktiven Button.

Diese Regel wurde gewählt, damit die Core-API klein und stabil bleibt. Visuelle Tests dürfen explorativ sein, die öffentliche Component-API sollte dagegen bewusst reduziert bleiben.

### Keine doppelte Wahrheitsquelle bei Typen

Wenn Varianten bereits über eine zentrale Variantenlogik wie `cva` definiert sind, sollen `variant` und `size` in den Props daraus abgeleitet werden, statt dieselben Werte manuell ein zweites Mal als Union auszuschreiben.

Diese Regel wurde gewählt, weil doppelte Typquellen leicht auseinanderlaufen. Eine einzige Quelle für Varianten reduziert Pflegeaufwand und Inkonsistenzen.

## Accessibility-Checkliste

Jede interaktive Component muss vor der Dokumentation mindestens diese Punkte erfüllen:

- Sichtbarer Focus-State per Tastatur.
- Sinnvoller zugänglicher Name bei icon-only Nutzung, zum Beispiel über `aria-label`.
- Verständlicher Disabled- oder Loading-State.
- Keine invaliden DOM-Props auf nativen Elementen.

Diese Checkliste wurde gewählt, weil gerade primitive UI-Components wie Buttons in fast jedem Screen verwendet werden. Fehler auf dieser Ebene verbreiten sich sonst durch das ganze Projekt.

## Demo-Pflicht auf der `/ui`-Seite

Jede neue Component bekommt eine sichtbare Darstellung auf der internen Demo-Seite. Diese Demo soll nicht nur die Standardansicht zeigen, sondern die wichtigsten realen Nutzungskontexte dokumentieren.

Für neue Components sollen nach Möglichkeit mindestens diese Blöcke geprüft werden:

- Varianten
- Größen
- Zustände
- Sonderfälle
- Accessibility-relevante Fälle
- gegebenenfalls Showcase-Fälle, wenn sie bewusst _nicht_ Teil der API sind

Diese Struktur wurde gewählt, weil neue Entwicklerinnen und Entwickler dadurch direkt sehen, welche Fälle offiziell unterstützt sind und welche nur experimentell oder illustrativ gemeint sind.

## Beispiel: Button

Der Button ist die erste Referenz-Component in diesem Repository. Er wurde als Startpunkt gewählt, weil er klein genug für einen klaren Standard ist, aber gleichzeitig viele typische Anforderungen eines UI-Primitives bündelt: Varianten, Größen, Zustände, Icons, Loading, Full Width und Accessibility.

### Dateistruktur

```txt
components/
└── ui/
    └── button/
        ├── button.styles.ts
        ├── button.types.ts
        ├── button.tsx
        └── index.ts
```

Diese Struktur wurde gewählt, weil der Button dadurch nicht als einzelne Datei endet, sondern direkt als Muster für weitere Components dient.

### Button-API

| Prop           | Typ                                   | Zweck                                         | Warum diese Lösung gewählt wurde                                                                                        |
| -------------- | ------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `variant`      | `'primary' \| 'secondary' \| 'ghost'` | Semantische Rollen des Buttons                | Rollen sind langlebiger als reine Farbbenennungen und dadurch stabiler für spätere Themes.                              |
| `size`         | `'sm' \| 'md' \| 'lg'`                | Steuerung der Dichte und visuellen Größe      | Größen sind ein wiederkehrender Standardfall und sollten zentral statt per Einzelklassen gesteuert werden.              |
| `leadingIcon`  | `React.ReactNode`                     | Icon vor dem Label                            | Führende Icons sind ein häufiger Use Case und als Prop konsistenter als freie Children-Reihenfolge.                     |
| `trailingIcon` | `React.ReactNode`                     | Icon nach dem Label                           | Nachgestellte Icons kommen regelmäßig für CTA-Richtungen oder Navigationshinweise vor.                                  |
| `isLoading`    | `boolean`                             | Zeigt Ladezustand und deaktiviert Interaktion | Loading ist ein wiederkehrender Zustand und sollte nicht manuell an mehreren Stellen unterschiedlich modelliert werden. |
| `fullWidth`    | `boolean`                             | Button nimmt die volle Breite ein             | Diese Darstellung kommt häufig in Formularen und CTA-Bereichen vor und verdient deshalb eine klare Prop.                |

### Warum `iconOnly` nicht als erste Pflicht-Prop eingeführt wurde

Icon-only Buttons werden unterstützt, aber zunächst nicht als eigene Kern-Prop modelliert. Diese Entscheidung wurde gewählt, weil icon-only eher ein Nutzungsmodus als eine eigenständige visuelle Variante ist und zusätzliche Accessibility-Regeln mitbringt.

Stattdessen wird icon-only aktuell aus dem Zusammenspiel von fehlendem Textinhalt und vorhandenem Icon abgeleitet. Dadurch bleibt die API kleiner, ohne den Use Case auszuschließen.

### Warum RGB nicht Teil der Button-API ist

Die RGB-Darstellungen auf der Demo-Seite dienen bewusst nur als Showcase. Diese Lösung wurde gewählt, weil Farbnamen keine stabile semantische Rolle beschreiben und deshalb nicht automatisch Teil der produktiven API werden sollten.

Damit bleibt der Button als Primitive generisch genug für verschiedene spätere Themes, Markenfarben und Template-Arten innerhalb des BaseWebRepo.

### Implementierungsregeln für den Button

Der Button soll diese Regeln erfüllen:

- Component-spezifische Props werden vor dem Spread destructured und nicht an das native `<button>` weitergegeben.
- `isLoading` deaktiviert die Interaktion und setzt einen verständlichen Ladezustand.
- Bei icon-only Nutzung muss ein zugänglicher Name vorhanden sein, zum Beispiel über `aria-label`.
- `fullWidth` wird über eine klar definierte Layout-Klasse umgesetzt und nicht durch ad hoc Styles pro Aufrufstelle.

Diese Regeln wurden gewählt, damit der Button in verschiedenen Templates konsistent bleibt und trotzdem für neue Entwicklerinnen und Entwickler leicht lesbar ist.

## Vorlage für neue Components

Die folgende Struktur soll für jedes neue Component-Dokument übernommen werden:

```md
# Component Name

## Zweck

Beschreibt, welches Problem die Component löst und warum sie wiederverwendbar ist.

## Warum diese Lösung gewählt wurde

Erklärt die gestalterische und technische Begründung hinter der API und Struktur.

## Dateistruktur

Listet die zugehörigen Dateien und ihre Aufgaben auf.

## Props

Dokumentiert jede Prop inklusive Begründung, warum sie Teil der API ist.

## Varianten und Zustände

Zeigt, welche offiziell unterstützt werden und warum.

## Accessibility

Dokumentiert Focus-State, Labels, Tastaturnutzung und Sonderregeln.

## Demo auf der UI-Seite

Listet die Pflichtblöcke auf, die auf `/ui` gezeigt werden müssen.

## Do / Don't

Beschreibt gewünschte und unerwünschte Verwendung.
```

Diese Vorlage wurde gewählt, weil sie nicht nur eine API beschreibt, sondern zusätzlich den Entscheidungsweg sichtbar macht. Genau das macht ein Dokument für neue Einstiegspersonen wirklich selbsterklärend.

## Do / Don't

| Do                                            | Warum                                                    |
| --------------------------------------------- | -------------------------------------------------------- |
| Semantische Props bevorzugen                  | Sie bleiben stabiler als rein visuelle Benennungen.      |
| Wiederkehrende Use Cases explizit modellieren | Das erhöht Konsistenz und Lesbarkeit.                    |
| Accessibility mitdokumentieren                | Sonst wird sie in der Wiederverwendung leicht vergessen. |
| Jede Component auf `/ui` sichtbar machen      | So werden Schwächen früh erkennbar.                      |

| Don't                                              | Warum                                            |
| -------------------------------------------------- | ------------------------------------------------ |
| Demo-Fälle vorschnell in die Core-API übernehmen   | Das bläht die API unnötig auf.                   |
| Eigene Props ungefiltert auf DOM-Elemente spreaden | Das erzeugt React-Warnungen und unsauberes HTML. |
| Varianten doppelt typisieren                       | Das führt leicht zu Inkonsistenzen.              |
| Accessibility nur implizit behandeln               | Neue Entwickler sehen sonst die Regeln nicht.    |

## Verwendung im Repository

Dieses Dokument ist der Ausgangspunkt für weitere Component-Dokumentationen im BaseWebRepo. Bei jeder neuen Component soll geprüft werden, welche Teile direkt übernommen werden können und wo eine projektspezifische Ergänzung nötig ist.

Die wichtigste Regel lautet: Nicht nur die finale Lösung dokumentieren, sondern immer auch die Begründung. Diese Entscheidung wurde gewählt, weil das Repository langfristig nicht nur Codebasis, sondern auch Lern- und Referenzsystem für neue Einstiegspersonen sein soll.
