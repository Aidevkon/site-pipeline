# Η Παλιά Βυτίνα — Page & booking flow

Sitemap and guest path. Phone-first booking, no form, two eras.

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
    Reserve --> Phone{"☎ tel:+302745022190"}
    Header["Header (all pages)"] -.-> Home
    Header -.-> Menu
    Header -.-> Story
    Header -.-> Private
    Header -.-> Contact
    Header -.-> Reserve
    Footer["Footer (all pages)"] -.-> Contact
```

## Guest path — first visit

```mermaid
flowchart TD
    A["Google / Athinorama / word of mouth"] --> B["Landing /"]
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
    H --> I["Κλήση στο 27450 22190"]
    I --> J["Επιβεβαίωση από τον ιδιοκτήτη"]
```

## Seasonality — the same site, two skins

```mermaid
flowchart LR
    Date{"Μήνας;"} -->|Νοέμβριος–Μάρτιος| Winter["data-era=winter · τζάκι, κρασί, αργοψήσιμο"]
    Date -->|Απρίλιος–Οκτώβριος| Summer["data-era=summer · βεράντα, σαλάτες, δροσιά"]
    Winter --> Comp["Ίδια components, αλλαγμένα tokens"]
    Summer --> Comp
```

## Return visit — booking intent

```mermaid
flowchart LR
    A["Επισκέπτης που ξανάρχεται"] --> H["/reserve"]
    H --> I["☎ 27450 22190"]
    I --> J["Τραπέζι"]
```

## No-form principle

Same as every venue in this pipeline: no `<form>`, no online booking, no
calendar. Every action ends in `tel:`. The season changes the wall colour and
the featured dishes, never the booking path.
