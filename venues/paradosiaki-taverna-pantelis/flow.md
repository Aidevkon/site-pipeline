# Παραδοσιακή Ταβέρνα «Παντελής» — Page & booking flow

Sitemap and user path. Every arrow is a real link on the site; there is no
dead end and no form.

## Sitemap

```mermaid
flowchart LR
    Home["/"] --> Menu["/menu"]
    Home --> Story["/story"]
    Home --> Private["/private"]
    Home --> Contact["/contact"]
    Home --> Reserve["/reserve"]
    Menu --> Reserve
    Story --> Menu
    Private --> Reserve
    Contact --> Reserve
    Reserve --> Phone{"☎ tel:+302795022683"}
    Header["Header (all pages)"] -.-> Home
    Header -.-> Menu
    Header -.-> Story
    Header -.-> Private
    Header -.-> Contact
    Header -.-> Reserve
    Footer["Footer (all pages)"] -.-> Contact
    Footer -.-> IG["instagram.com/tavernapantelis"]
```

## Guest path — first visit

```mermaid
flowchart TD
    A["Google or Instagram"] --> B["Landing /"]
    B --> C{"Τι ψάχνει;"}
    C -->|Φαγητό| D["/menu"]
    C -->|Η ιστορία| E["/story"]
    C -->|Εκδήλωση| F["/private"]
    C -->|Πού / πότε| G["/contact"]
    C -->|Κράτηση| H["/reserve"]
    D --> H
    E --> D
    F --> H
    G --> H
    H --> I["Κλήση στο 2795 022683"]
    I --> J["Επιβεβαίωση από τον ιδιοκτήτη"]
```

## Return visit — booking intent

```mermaid
flowchart LR
    A["Repeat visitor"] --> H["/reserve"]
    H --> I["☎ 2795 022683"]
    I --> J["Τραπέζι"]
    M["Menu update"] -.-> D["/menu"]
```

## No-form principle

There is no `<form>`, no online booking, no calendar widget. Every action ends
in a `tel:` link or an Instagram DM — the two channels the owner actually
answers. The contact page documents what to say on the phone (day, time,
people, callback number) so the call is short.
