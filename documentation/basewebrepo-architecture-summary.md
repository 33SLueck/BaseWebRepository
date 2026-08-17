# BaseWebRepo Architecture Summary

Dieses Dokument fasst den aktuellen konzeptionellen Stand des BaseWebRepo zusammen. Es dient als Referenz für die nächsten Entwicklungstage und soll helfen, frühe Architekturentscheidungen bewusst zu treffen, bevor sich technische Muster zu stark verfestigen.

## Ziel dieses Dokuments

Das BaseWebRepo soll nicht nur ein Frontend-Startprojekt sein, sondern ein belastbares Fundament für Business-Websites, spätere Shop-Templates und gegebenenfalls weiterführende Webanwendungen. Deshalb müssen UI-System, Motion, State-Management, Serverlogik, Caching, Sicherheit und Deployment früh gemeinsam betrachtet werden.

Die Grundidee bleibt dabei server-first: Im Next.js App Router laufen Server Components standardmäßig auf dem Server, während Client Components gezielt und sparsam eingesetzt werden sollten. Diese Trennung ist wichtig, weil sie Performance, Bundle-Größe und Zustandsarchitektur direkt beeinflusst.

## Architekturprinzipien

Für die weitere Arbeit gelten aktuell folgende Leitlinien:

- Das Repository bleibt vorerst ein strukturiertes Single-Repo, wird aber so aufgebaut, dass eine spätere Monorepo-Migration möglich bleibt.
- Core-UI, Motion, Datenzugriff, API und Dokumentation werden als getrennte Verantwortungsbereiche gedacht.
- State-Management wird strikt zwischen Server State, Client UI State und URL State unterschieden.
- Sicherheits- und Infrastrukturthemen wie CSP, Nonce und Docker werden nicht auf das Projektende verschoben, sondern früh mitgedacht.

Diese Prinzipien wurden gewählt, weil spätere Umbauten in genau diesen Bereichen besonders teuer sind. Strukturfehler bei State, Security oder Projektgrenzen wirken sich meist auf viele Dateien gleichzeitig aus und sind später deutlich schwerer zu korrigieren.

## Komponenten-Roadmap

Die Komponentenbibliothek wird in Ebenen gedacht, damit zuerst die eigentliche Grundlage stabil wird und erst danach Spezialfälle folgen.

### Core UI

Diese Komponenten bilden die erste Pflichtschicht:

- `Button`
- `Heading`
- `Text`
- `Link`
- `Icon`
- `Container`
- `Section`
- `Stack`
- `Grid`
- `Divider`
- `Badge`
- `Card`

Diese Gruppe ist essenziell, weil nahezu alle späteren Marketing-, Formular- und Commerce-Bausteine darauf aufbauen.

### Form und Feedback

Die zweite Schicht umfasst:

- `Input`
- `Textarea`
- `Select`
- `Checkbox`
- `RadioGroup`
- `Switch`
- `Label`
- `Field`
- `FormMessage`
- `Alert`
- `Spinner`
- `Skeleton`
- `EmptyState`

Diese Ebene ist wichtig, weil Form- und Feedback-Komponenten früh Accessibility-, Validation- und Zustandsregeln standardisieren.

### Navigation und Content

Die dritte Schicht umfasst:

- `Header`
- `NavLink`
- `MobileNav`
- `Drawer`
- `Tabs`
- `Accordion`
- `Breadcrumbs`
- `Pagination`
- `Footer`
- `Hero`
- `FeatureList`
- `Testimonial`
- `CTASection`
- `FAQ`
- `PricingCard`

Diese Komponenten sind besonders relevant für Business-Websites, One-Pager und verkaufbare Kundentemplates.

### Commerce und Advanced Patterns

Für spätere Shop- und Premium-Fälle werden zusätzlich eingeplant:

- `ProductCard`
- `ProductGallery`
- `Price`
- `Rating`
- `QuantitySelector`
- `MiniCart`
- `CartSummary`
- `CheckoutSteps`
- `FilterPanel`
- `SortSelect`
- `Carousel`
- `Marquee` als Pattern-Komponente

`Carousel` wird als erweiterte Standardkomponente eingeordnet, `Marquee` dagegen eher als bewusstes Motion-/Marketing-Pattern. Diese Unterscheidung wurde gewählt, weil nicht jeder wiederkehrende visuelle Effekt automatisch Teil der Grundbibliothek sein sollte.

## Motion-Strategie

Framer Motion wird aktuell nicht als pauschale Grundabhängigkeit für jede UI-Komponente verstanden. Ein globales Muster wie `isAnimated` auf Core-Components wurde bewusst verworfen, weil Animation in der Praxis mehr als nur ein boolescher Zustand ist und zusätzliche Fragen zu Triggern, Varianten, Reduced Motion und Timing mitbringt.

Stattdessen gilt vorerst dieses Modell:

- Core-Components bleiben standardmäßig statisch.
- Einfache Attention Styles wie CTA-Glow, Pulse oder Fade werden zunächst per CSS oder Tailwind umgesetzt.
- Komplexere Bewegungsmuster kommen später in eine eigene Motion-Ebene, etwa `components/motion/`.
- Mögliche Motion-Bausteine wären `MotionFade`, `MotionSlideUp`, `MotionStagger` und `MotionPresence`.

Diese Lösung wurde gewählt, weil Mikroanimationen mit CSS meist leichter, robuster und einfacher in einer Designsystem-Basis zu pflegen sind. Framer Motion soll dort eingesetzt werden, wo Zustandswechsel, Viewport-Trigger, gestaffelte Bewegungen oder Enter-/Exit-Animationen echten Mehrwert bieten.

### Reduced Motion

Bewegung darf nie voraussetzen, dass alle Nutzer dieselbe Toleranz für Animation haben. Deshalb muss `prefers-reduced-motion` von Anfang an als Standard berücksichtigt werden, besonders bei Carousels, Marquees, Hero-Reveals und anderen nicht essenziellen Bewegungen.

## State-Management mit Zustand

Zustand wird als sinnvolle Lösung für gezielten Client-State eingeordnet. Im App Router ersetzt es jedoch nicht die server-first Grundarchitektur, sondern ergänzt sie nur dort, wo lokaler oder globaler Client-State wirklich sinnvoll ist.

### Geeignete Einsatzfelder für Zustand

- UI-Shell-State wie Mobile Navigation, Drawer, Modal oder Tabs.
- Cart-State für spätere Shop-Funktionen.
- Temporäre Checkout- oder Wizard-Zustände.
- Clientseitige Präferenzen und UI-bezogene Filterzustände.

### Nicht als Primärlösung gedacht

Zustand soll nicht die Hauptquelle für CMS-Daten, Produktlisten, SEO-Inhalte oder allgemeine Serverdaten werden. Diese Daten sollten weiterhin über Server Components, `fetch`, Route Handlers oder andere servernahe Mechanismen geladen werden.

### Konsequenz für die Struktur

Ein späterer Ordner wie `src/stores/` ist sinnvoll, aber die Anzahl globaler Stores sollte bewusst klein beginnen. Diese Entscheidung wurde gewählt, um die Vorteile von Zustand zu nutzen, ohne erneut in ein überzentralisiertes Client-State-Modell zurückzufallen.

## Caching und Datenfluss

Das Projekt soll sich an der Caching-Logik des App Routers orientieren. Next.js unterstützt dafür serverseitiges Datenladen, Revalidierung und tag-basierte Invalidierung über Funktionen wie `revalidateTag`, wodurch Daten gezielt erneuert werden können, ohne das gesamte Projekt unnötig dynamisch zu machen.

### Geplante Grundregeln

- Marketing- und CMS-Daten möglichst statisch oder mit Revalidate-Zeiten laden.
- Shop-, Preis- und Bestandsdaten differenziert behandeln und bei Bedarf gezielt invalidieren.
- Nutzer- oder requestabhängige Daten nicht blind cachen.
- Dynamische Logik nur dort einsetzen, wo sie wirklich notwendig ist.

Diese Regeln wurden gewählt, weil sie Performance, Skalierbarkeit und technische Klarheit miteinander verbinden. Gerade im App Router ist die Frage, was statisch, revalidierbar oder dynamisch ist, ein Kernteil der Architektur.

## Server Components, API und Backend-Nähe

BaseWebRepo wird nicht als reines Frontend-Projekt verstanden. Neben UI und Styles muss die Struktur auch servernahe Logik und APIs sauber aufnehmen können.

Aktuell wird dafür dieses Modell bevorzugt:

1. Server Components für read-heavy Inhalte wie Marketing-Seiten, CMS-Daten und Produktlisten.
2. Route Handlers für API-Endpunkte, Integrationen, Webhooks und serverseitige Spezialfälle.
3. Server Actions für direkte Mutationen aus Formularen und interaktiven Flows, sofern sie sinnvoll zum Use Case passen.

Diese Schichtung wurde gewählt, weil sie die Fähigkeiten des App Routers nutzt, ohne alles künstlich über klassische REST-Muster oder globalen Client-State zu lösen.

## Docker und lokale Infrastruktur

Docker ist aktuell noch nicht integriert, wird aber als wichtiges nächstes Infrastrukturthema eingeordnet. Ein früher Docker-Ansatz schafft reproduzierbare lokale Umgebungen und erleichtert spätere Erweiterungen um Datenbank, Caching-Layer oder Suchdienste.

Der bevorzugte Ansatz ist derzeit:

- `Dockerfile` für die Next.js-Anwendung.
- `docker-compose.yml` oder `compose.yaml` für lokale Orchestrierung.
- Optional vorbereitbare Services für spätere Erweiterungen, etwa Postgres oder Redis.
- Klare Trennung zwischen Development- und Production-Setup.

Diese Entscheidung wurde gewählt, weil Docker Compose für ein wachsendes Solo-Projekt genug Struktur bietet, ohne sofort in eine schwerere Orchestrierungslogik wechseln zu müssen.

## Monorepo-Frage

Aktuell bleibt BaseWebRepo ein Single-Repo. Gleichzeitig wird die Monorepo-Frage bewusst früh betrachtet, weil eine spätere Umstellung tief in Paketgrenzen, Build-Prozesse, Docker, Imports und Tooling eingreifen würde.

### Wann ein Monorepo sinnvoll werden könnte

Ein Monorepo wird besonders relevant, wenn mittelfristig mehrere Apps oder Pakete entstehen, zum Beispiel:

- `web`
- `shop`
- `admin`
- geteilte Pakete wie `ui`, `config`, `eslint-config`, `tsconfig`, `utils`

### Aktuelle Entscheidung

Noch keine Umstellung, aber die bestehende Struktur soll so diszipliniert bleiben, dass eine spätere Migration möglich ist. Dazu gehören klare Verantwortungsgrenzen, wenig Querimporte und eine saubere Trennung von UI, Datenzugriff und App-spezifischer Logik.

## CSP, Nonce und Sicherheit

Eine strikte Content Security Policy wird als wichtiges Architekturthema eingestuft und nicht auf das Projektende verschoben. Next.js dokumentiert CSP mittlerweile ausdrücklich, und nonce-basierte Ansätze sind besonders relevant, wenn eine starke Schutzwirkung gegen XSS angestrebt wird.

### Warum das Thema früh wichtig ist

- CSP beeinflusst das Zusammenspiel von Rendering, Skripten und Drittanbietern.
- Eine strikte Policy verträgt sich nicht automatisch mit allen Standardmustern, besonders wenn Tailwind, externe Skripte oder Inline-Verhalten beteiligt sind.
- Ein späterer Umbau ist aufwendig, weil Sicherheitsregeln dann bereits mit Layout, Tooling und Integrationen verwoben sind.

### Aktuelle Folgerung

- CSP soll früh konzeptionell mitgedacht werden.
- Nonce-Strategie pro Request ist ein relevantes Zielbild.
- Drittanbieter-Skripte müssen später bewusst inventarisiert werden.
- Sicherheitsniveau, Rendering-Strategie und Developer Experience müssen gemeinsam betrachtet werden.

## Themen mit hoher Priorität

Die folgenden Punkte sollten zeitnah entschieden oder zumindest konkret vorbereitet werden:

| Thema            | Status                    | Nächste Richtung                                     |
| ---------------- | ------------------------- | ---------------------------------------------------- |
| Komponentenbasis | Aktiv in Arbeit           | Core UI weiter aufbauen und dokumentieren.           |
| Motion-Strategie | Vorläufig entschieden     | CSS zuerst, Framer Motion später als eigene Ebene.   |
| Zustand          | Grundsätzlich befürwortet | Kleine gezielte Stores statt globalem Datenlager.    |
| Docker           | Offen                     | Compose-basierten Startansatz definieren.            |
| Monorepo         | Beobachtungsthema         | Früh evaluieren, noch nicht umstellen.               |
| CSP/Nonce        | Wichtig, noch offen       | Früh als Sicherheitsarchitektur planen.              |
| Caching          | Leitlinien vorhanden      | Pro Datenart präziser festlegen.                     |
| API/Serverlogik  | Konzeptionell gesetzt     | Route Handlers und Server Components sauber trennen. |

## Vorläufiges Fazit

Das BaseWebRepo hat bereits ein belastbares technisches Fundament, befindet sich aber noch bewusst in einer frühen Architekturphase. Genau deshalb ist jetzt der richtige Moment, Querschnittsthemen wie State, Motion, Sicherheit, Docker und mögliche Repostruktur strategisch zu ordnen, bevor sie stillschweigend in Einzellösungen auseinanderlaufen.

Die zentrale Richtung lautet derzeit: server-first, klar getrennte Verantwortungsbereiche, kleine bewusste Client-State-Inseln, Motion als eigene Ebene statt globaler Boolean-Props und Sicherheits- sowie Infrastrukturthemen früh mitdenken. Diese Leitplanken sollen helfen, das Repository sowohl für zukünftige Templates als auch für neue Einstiegspersonen nachvollziehbar weiterzuentwickeln.
