# BaseWebRepo Primitives

Dieses Dokument beschreibt die 16 Grundbausteine von BaseWebRepo. Es dient als Referenz für Implementierung, Nutzung und spätere Erweiterung. Der Fokus liegt darauf, die Komponenten nicht nur als Code, sondern als wiederverwendbare Design-System-Bausteine zu verstehen.

## Ziel der Primitive-Schicht

Primitives sind die kleinsten wiederverwendbaren UI-Bausteine im System. Sie bilden die Grundlage für spätere Pattern-Komponenten, Layout-Screens und komplexere Features.

Die Schicht ist bewusst klein gehalten, damit sie langfristig stabil bleibt und nicht zu früh mit Spezialfällen überladen wird.

## Grundregeln

- Semantische Namen statt rein visueller Benennungen.
- Wiederkehrende Use Cases als offizielle API modellieren.
- Accessibility immer mitdenken, nicht nachträglich anhängen.
- Jede Primitive bekommt eine sichtbare Demo auf der `/ui`-Seite.

## Die 16 Primitives

1. Button
2. Heading
3. Text
4. Link
5. Icon
6. Container
7. Section
8. Stack
9. Grid
10. Divider
11. Badge
12. Card
13. Alert
14. Input
15. Select
16. Checkbox

## 1. Button

### Zweck

Der Button ist die primäre Interaktionskomponente im System. Er wird für Aktionen, Bestätigungen und klare Call-to-Actions verwendet.

### Wann verwenden

- Für auslösende Aktionen.
- Für Form-Submit.
- Für primäre und sekundäre Entscheidungen.

### Wann nicht verwenden

- Für Navigation, dafür Link.
- Für reine Darstellung ohne Interaktion.

### Wichtige Props

- `variant`
- `size`
- `leadingIcon`
- `trailingIcon`
- `isLoading`
- `fullWidth`

### Usage

```tsx
<Button variant="primary" leadingIcon={<Icon icon={Plus} />}>
  Create
</Button>
```

### Accessibility

Buttons brauchen einen sichtbaren Focus-State, einen sinnvollen Disabled-Zustand und bei icon-only Nutzung einen zugänglichen Namen.

---

## 2. Heading

### Zweck

Heading bildet Seiten- und Inhaltsstruktur semantisch korrekt ab.

### Wann verwenden

- Für Hierarchie in Inhalten.
- Für Section-Titel.
- Für Seitenüberschriften.

### Wichtige Props

- `level`
- `size`
- `className`

### Usage

```tsx
<Heading level={2} size="2xl">
  Layout Primitives
</Heading>
```

### Accessibility

Heading-Level sollen die Dokumentstruktur sinnvoll abbilden und nicht nur visuell gewählt werden.

---

## 3. Text

### Zweck

Text ist das Basis-Primitive für Fließtext, Hilfetext und kleinere Beschreibungen.

### Wann verwenden

- Für Body Copy.
- Für sekundäre Beschreibungen.
- Für kleine Kontexttexte.

### Wann nicht verwenden

- Für Überschriften.
- Für Button-Label-Styling.

### Wichtige Props

- `as`
- `variant`
- `size`

### Usage

```tsx
<Text size="sm" className="text-muted-foreground">
  Kurzer Beschreibungstext für eine Komponente.
</Text>
```

---

## 4. Link

### Zweck

Link ist für Navigation und Verweise zuständig, nicht für Aktionen.

### Wann verwenden

- Für Seitenwechsel.
- Für Inline-Verweise.
- Für externe Navigation.

### Wann nicht verwenden

- Für Submit- oder Toggle-Aktionen.
- Für Buttons im Link-Look.

### Wichtige Props

- `href`
- `external`
- `variant`
- `asChild`

### Usage

```tsx
<Link href="/components">Komponentenübersicht</Link>
```

### Accessibility

Link-Text soll klar benennen, wohin der Link führt.

---

## 5. Icon

### Zweck

Icon kapselt ein visuelles Symbol als wiederverwendbares UI-Element.

### Wann verwenden

- In Buttons.
- In Links.
- Als Statussymbol.
- Für dekorative oder informative Symbole.

### Wichtige Props

- `icon`
- `size`
- `decorative`

### Usage

```tsx
<Icon icon={ArrowRight} size={16} />
```

### Accessibility

Dekorative Icons sollen für Screenreader verborgen sein, informative Icons brauchen Kontext.

---

## 6. Container

### Zweck

Container begrenzt Breite und hält Inhalte optisch zusammen.

### Wann verwenden

- Für Seitenbreite.
- Für zentrierte Inhalte.
- Für Content-Blöcke mit definierten Max-Breiten.

### Wichtige Props

- `size`
- `border`
- `className`

### Usage

```tsx
<Container size="lg">
  <Heading level={2}>Titel</Heading>
</Container>
```

---

## 7. Section

### Zweck

Section strukturiert Seiten in logisch getrennte Blöcke.

### Wann verwenden

- Für Seitenabschnitte.
- Für semantische Blöcke.
- Für Header-, Footer- oder Aside-Bereiche.

### Wichtige Props

- `as`
- `spacing`
- `tone`

### Usage

```tsx
<Section as="section" spacing="lg">
  <Heading level={2}>Section Title</Heading>
</Section>
```

---

## 8. Stack

### Zweck

Stack organisiert Inhalte vertikal oder horizontal mit konsistentem Abstand.

### Wann verwenden

- Für Formgruppen.
- Für Inhaltslisten.
- Für einfache lineare Layouts.

### Wichtige Props

- `direction`
- `gap`
- `align`
- `justify`
- `wrap`

### Usage

```tsx
<Stack gap="md">
  <Heading level={3}>Titel</Heading>
  <Text>Beschreibung</Text>
</Stack>
```

---

## 9. Grid

### Zweck

Grid ist die mehrspaltige Layout-Primitive für responsive Strukturen.

### Wann verwenden

- Für Kartenlisten.
- Für Feature-Blöcke.
- Für responsives Spaltenlayout.

### Wichtige Props

- `columns`
- `responsiveColumns`
- `gap`
- `align`
- `justify`

### Usage

```tsx
<Grid responsiveColumns={{ initial: 1, md: 2, lg: 3 }} gap="md">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</Grid>
```

---

## 10. Divider

### Zweck

Divider trennt Inhalte visuell und hilft bei der Strukturierung.

### Wann verwenden

- Zwischen Inhaltsblöcken.
- In Formularen.
- In Listen und Panels.

### Wichtige Props

- `orientation`
- `tone`
- `decorative`

### Usage

```tsx
<Divider />
```

---

## 11. Badge

### Zweck

Badge ist ein kompaktes Label für Status, Kategorie oder kurze Hinweise.

### Wann verwenden

- Für Status.
- Für neue Inhalte.
- Für kleine Labels.

### Wichtige Props

- `variant`
- `size`

### Usage

```tsx
<Badge variant="secondary">Beta</Badge>
```

---

## 12. Card

### Zweck

Card ist ein einfacher Container für zusammengehörige Inhalte und Aktionen.

### Wann verwenden

- Für Content-Teaser.
- Für kompakte Informationsblöcke.
- Für kleine Aktionseinheiten.

### Wichtige Props

- `as`
- `variant`
- `padding`

### Usage

```tsx
<Card>
  <Heading level={4}>Card Title</Heading>
  <Text size="sm">Kurze Beschreibung.</Text>
</Card>
```

---

## 13. Alert

### Zweck

Alert zeigt wichtige Hinweise, Warnungen oder Fehlermeldungen an.

### Wann verwenden

- Für Systemmeldungen.
- Für Erfolg, Warnung oder Fehler.
- Für nicht-blockierende Hinweise.

### Wann nicht verwenden

- Für normale Fließtext-Hinweise.
- Für ausschließlich dekorative Callouts.

### Wichtige Props

- `variant`
- `title`
- `description`
- `icon`

### Usage

```tsx
<Alert variant="warning" title="Hinweis">
  Bitte prüfe deine Eingabe.
</Alert>
```

---

## 14. Input

### Zweck

Input ist das Basisfeld für Texteingaben.

### Wann verwenden

- Für Formulare.
- Für Suchfelder.
- Für kurze Texteingaben.

### Wichtige Props

- `label`
- `placeholder`
- `error`
- `disabled`

### Usage

```tsx
<Input label="E-Mail" placeholder="name@domain.de" />
```

---

## 15. Select

### Zweck

Select erlaubt die Auswahl aus einer Liste vordefinierter Optionen.

### Wann verwenden

- Für Listen mit festen Werten.
- Für Filter.
- Für Formulare mit Auswahlentscheidungen.

### Wichtige Props

- `options`
- `label`
- `error`
- `disabled`

### Usage

```tsx
<Select label="Land" options={[...]} />
```

---

## 16. Checkbox

### Zweck

Checkbox dient für binäre Auswahlzustände oder Mehrfachauswahl.

### Wann verwenden

- Für Einwilligungen.
- Für Filter.
- Für mehrere unabhängige Optionen.

### Wichtige Props

- `checked`
- `defaultChecked`
- `label`
- `disabled`

### Usage

```tsx
<Checkbox label="Ich stimme zu" />
```

---

## Demo auf der UI-Seite

Jede Primitive soll auf `/ui` in einem klaren Demo-Block erscheinen.

### Pflichtmuster

- Standardzustand.
- Varianten.
- Größen, wenn relevant.
- Zustände wie disabled oder loading, wenn relevant.
- Semantische Sonderfälle.
- Realistische Usage-Beispiele.

---

## Erweiterungsregeln

Neue Props werden nur aufgenommen, wenn sie wirklich wiederkehrend sind.
Visuelle Sonderfälle bleiben zunächst Demo-Beispiele und werden nur dann Teil der API, wenn sie sich im Projekt bewähren.
