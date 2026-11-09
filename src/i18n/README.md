# Localization (English / Turkish)

The UI language is a user setting (`settings.locale`, top-bar EN/TR switch and Settings → Language).
The first visit follows the browser language. Switching re-mounts the shell, so every view re-renders.

## What is translated and what is not

Translated: all UI text, page and scenario content, glossary, quiz, documentation text, toasts,
validation messages, chart titles and axis labels.

Not translated (data contracts, identical in both languages):

- IDs (`TRK-0001`, `EVT-000123`, `EMT-001`, `SCN-03`), event types (`TRACK_LOST`), field names
  (`rangeM`, `truth.source`), enum values in records (`confirmed`, `clutter`, `lfm`), config paths
  (`tracking.coastLimitScans`), API paths, request/response bodies and API error messages.
- Stored event `message` strings and exported files. Turkish display text for events is rebuilt from
  type and payload (`content/events.ts`).
- Units and number formatting: decimals use a dot in both languages, matching records and exports.

When an enum value is shown to the user as a label (for example a track state badge), show a
translated label, but keep filtering and storage on the English value.

## Pattern

Each module declares its own messages next to the code that uses them:

```ts
import { messages, useMessages } from "@/i18n";

const M = messages({
  en: { title: "Event Inspector", shown: (n: number) => `${n} events` },
  tr: { title: "Olay Denetçisi", shown: (n: number) => `${n} olay` },
});

function Page() {
  const m = useMessages(M);
  return <h1>{m.title}</h1>;
}
```

- The Turkish object must have the same keys as the English one; a missing key is a type error.
- Use functions for interpolation. Do not concatenate translated fragments into sentences.
- Outside React (store actions, toasts, lib helpers) use `msg(M)` or `L("en", "tr")`.
- Larger content (scenarios, glossary, quiz, page intents, events) lives in `src/i18n/content/`.

## Terminology (use consistently)

| English | Türkçe |
| --- | --- |
| target | hedef |
| detection | tespit |
| track | iz |
| tracking / tracker | iz takibi / iz takipçisi |
| tentative / confirmed / coasting / lost / dropped (track) | geçici / onaylı / kör takip / kayıp / düşürüldü |
| clutter | kargaşa |
| false alarm | yanlış alarm |
| probability of detection | tespit olasılığı (Pd) |
| range / bearing | menzil / kerteriz |
| radial velocity | radyal hız |
| beam / beamwidth | hüzme / hüzme genişliği |
| scan / scan period | tarama / tarama periyodu |
| pulse width | darbe genişliği |
| association / gate | ilişkilendirme / ilişkilendirme kapısı |
| innovation | inovasyon |
| ground truth / simulation truth | gerçek / simülasyon gerçeği |
| emitter | yayıcı |
| emitter track | yayıcı izi |
| jammer / jamming | karıştırıcı / karıştırma |
| jamming strobe | karıştırma strobu |
| burn-through | burn-through (karıştırmayı aşma) |
| sidelobe | yan lob |
| frequency agility | frekans çevikliği |
| electronic warfare (EW) | elektronik harp (EH) |
| electronic support (ES) | elektronik destek (ED) |
| electronic attack (EA) | elektronik taarruz (ET) |
| electronic protection (EP) | elektronik koruma (EK) |
| deinterleaving | darbe ayrıştırma |
| identification | tanımlama |
| passive receiver | pasif alıcı |
| scenario / session / seed | senaryo / oturum / tohum |
| replay / live | yeniden oynatma / canlı |
| event | olay |
| inspector | denetçi |
| debrief | görev değerlendirmesi |
| objective (training) | görev — never "hedef", which means a radar target |
| fault / anomaly | hata / anomali |
| settings / parameter | ayarlar / parametre |

Keep these acronyms as they are: PPI, PDW, I/Q, PRF, PRI, SNR, RCS (RKA in prose), AOA, TOA, RF,
PW, PA, LFM, J/N, M-of-N (write "N'de M" in prose).
