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

## Turkish writing guide

Turkish text is written directly in Turkish for a Turkish defence-industry engineer, not translated
from the English. The English and Turkish strings carry the same facts; they do not need the same
sentence structure, order or length. A Turkish reader should never be able to tell which language
came first.

### Register

- Prose, instructions, objectives, hints, explanations, empty states and toasts: polite plural
  (`siz`): "Bir tespit seçin", "Olaylar sekmesini açın", "…görebilirsiniz". Never mix `sen` and `siz`.
- Buttons and menu commands: the short verb stem, as Turkish software does: "Kaydet", "Başlat",
  "Duraklat", "Sıfırla", "Dışa aktar".
- Headings, tab and column names: noun phrases, not sentences ("İz geçmişi", "Ölçülen parametreler").
- Page and feature names keep their capitalisation ("Canlı Radar", "Olay Denetçisi"); everything
  else is sentence case.

### What reads as translated, and what to write instead

- English clause order kept as is. Turkish puts the verb last and the known thing first:
  "Tespitlerin oluşturduğu onaylı izi seç" → "Tespitlerden oluşan onaylı izi seçin".
- Passive with an agent ("…tarafından tutulur", "…tarafından üretilir"). Write it active:
  "Hedefi en az bir onaylı iz izler".
- Stacked possessives and "-mak için" chains. Split the sentence or reorder it.
- Literal English verbs: "keşfet" (explore), "kavra" (grasp), "göz at", "deneyimle", "sahip olmak"
  for "have". Prefer "inceleyin", "görün", "karşılaştırın", "… vardır / bulunur".
- A leading "bir" on every noun (English "a/an"). Use it only when it means "one" or "any".
- "Bu", "şu" starting every sentence (English "This …"). Name the thing instead.
- Explaining with English-shaped similes. Use the comparison a Turkish engineer would use.

### Grammar details

- Suffixes after IDs, codes and acronyms take an apostrophe and follow how the last part is read
  aloud in Turkish: `SCN-07'de`, `TRACK_LOST olayını`, `PRI'ı`, `SNR'ı`, `DTK'yı`, `RF'yi`,
  `J/N'yi`, `T+00:40'ta`. When unsure, put the code before a noun ("TRACK_LOST olayı") so the
  suffix lands on a Turkish word.
- Interpolated values: build the whole sentence around the value so the suffix does not depend on
  it ("Süre: 30 s", "30 s sürer"), or attach the suffix to a following Turkish noun.
- Decimal comma in prose ("1,5 km"); readouts and data keep the decimal point as recorded.
- Units after a space: "40 km", "13 µs", "3050 MHz", "15 dB".

## Terminology (use consistently)

Turkish defence-industry usage. Write the Turkish term; add the English acronym in parentheses the
first time it appears in a text where the reader will meet the acronym on screen.

| English | Türkçe |
| --- | --- |
| target | hedef |
| detection | tespit |
| detection probability / false alarm probability | tespit olasılığı (Pd) / yanlış alarm olasılığı (Pfa) |
| false alarm | yanlış alarm |
| CFAR | sabit yanlış alarm oranı (CFAR) |
| threshold | eşik |
| track | iz |
| tracking / tracker | iz takibi / iz takipçisi |
| track initiation / confirmation | iz başlatma / iz onayı |
| tentative / confirmed / coasting / lost / dropped (track) | geçici / onaylı / kör takip / kayıp / düşürüldü |
| association / gate | ilişkilendirme / ilişkilendirme kapısı |
| association ambiguity | ilişkilendirme belirsizliği |
| unresolved targets | ayrıştırılamayan hedefler |
| innovation (Kalman) | yenilik (ölçüm artığı) |
| prediction / estimate | kestirim |
| clutter (ground / sea) | kargaşa (yer kargaşası / deniz kargaşası) |
| multipath | çok yollu yayılım |
| terrain masking | arazi maskelemesi |
| range / bearing / azimuth | menzil / kerteriz / semt |
| range resolution | menzil çözünürlüğü |
| radial velocity | radyal hız |
| beam / beamwidth / main lobe / sidelobe | hüzme / hüzme genişliği / ana lob / yan lob |
| scan / scan period / dwell | tarama / tarama periyodu / hüzme kalış süresi |
| pulse / pulse width | darbe / darbe genişliği (PW) |
| pulse repetition interval / frequency | darbe tekrarlama aralığı (PRI) / darbe tekrarlama frekansı (PRF) |
| PRI type: fixed / jittered / staggered | sabit / titreşimli / kademeli |
| pulse descriptor word (PDW) | darbe tanımlama kelimesi (DTK) |
| time / angle of arrival | varış zamanı (TOA) / geliş açısı (AOA) |
| signal-to-noise ratio / jam-to-noise ratio | sinyal-gürültü oranı (SNR) / karıştırma-gürültü oranı (J/N) |
| radar cross section | radar kesit alanı (RKA) |
| ground truth / simulation truth | gerçek durum / simülasyon gerçeği |
| electronic warfare (EW) | elektronik harp (EH) |
| electronic support (ES) | elektronik destek (ED) |
| electronic attack (EA) | elektronik taarruz (ET) |
| electronic protection (EP) | elektronik koruma (EK) |
| emitter / emitter track | yayıcı / yayıcı izi |
| passive receiver | pasif alıcı |
| deinterleaving | darbe ayrıştırma |
| identification / library match score | tanımlama / kütüphane eşleşme puanı |
| frequency agility / agile emitter | frekans çevikliği / frekans çevik yayıcı |
| jammer / jamming | karıştırıcı / karıştırma |
| noise / barrage / spot / deception jamming | gürültü / baraj / nokta / aldatma karıştırması |
| self-protection jammer (SPJ) | öz koruma karıştırıcısı |
| stand-off jammer (SOJ) | uzak mesafe karıştırıcısı |
| escort jammer | refakat karıştırıcısı |
| jamming strobe | karıştırma strobu |
| burn-through (range) | burn-through menzili: radar yankısının karıştırmayı yendiği menzil |
| scenario / session / seed | senaryo / oturum / tohum |
| replay / live | yeniden oynatma / canlı |
| event | olay |
| inspector | denetçi |
| debrief | görev değerlendirmesi |
| objective (training) | görev — never "hedef", which means a radar target |
| fault injection / anomaly | hata enjeksiyonu / anomali |
| settings / parameter | ayarlar / parametre |
| tick / live head / recorded head | adım / canlı uç / kayıt |
| run (of a scenario) | koşum |
| filter (α-β, Kalman, clutter) | filtre |
| coast limit | kör takip sınırı |
| unambiguous range / range folding | belirsizliksiz menzil / menzil katlanması |
| track ID swap | iz kimliği karışması |
| track coverage / fragmentation | iz kapsaması / iz parçalanması |
| beam opportunity | hüzme fırsatı |
| merged detection | birleşik tespit |
| off-boresight angle | bakış ekseninden sapma açısı |
| PDW-style record, PDW record | DTK kaydı |
| payload / endpoint (developer pages) | payload / endpoint |
| generator defect (deliberately broken data) | kusur (keep "hata" for injected faults) |
| inferred / inference | çıkarsanmış / çıkarsama |
| illustrative | temsili |
| legend | lejant |
| fixed-wing / rotary-wing / surface vessel / UAV | sabit kanatlı / döner kanatlı / su üstü gemisi / İHA |
| heading / speed | rota / sürat |
| mission (operational sense) | operasyonel ihtiyaç — "görev" stays the training objective |
| countermeasure | karşı tedbir |
| check your understanding | Bilgi kontrolü (heading); anlama soruları (the questions) |
| lesson / Foundations (course) / part | ders / Temel Eğitim / bölüm |
| carrier frequency / wavelength / band | taşıyıcı frekans (RF) / dalga boyu / bant |
| pulse amplitude | darbe genliği (PA) |
| duty cycle | görev çevrimi |
| intrapulse modulation / linear FM (chirp) / phase coding | darbe içi modülasyon / doğrusal frekans modülasyonu (LFM) / faz kodlama |
| pulse compression | darbe sıkıştırma |
| PDW stream | DTK akışı |
| direction finding (DF) | yön bulma (DF) |
| geolocation / triangulation | konumlandırma / kerteriz kesiştirme |
| time difference of arrival (TDOA) | varış zamanı farkı (TDOA) |
| baseline / error ellipse | baz hattı / hata elipsi |
| radar warning receiver (RWR) / threat | radar ikaz alıcısı (RWR) / tehdit |
| search / acquisition / track / guidance (radar mode) | arama / yakalama / takip / güdüm |
| range gate pull-off (RGPO) / false target | menzil kapısı çalma (RGPO) / sahte hedef |
| jam-to-signal ratio (J/S) / effective radiated power (ERP) | karıştırma/sinyal oranı (J/S) / etkin yayılan güç (ERP) |

Keep these acronyms as they are: PPI, I/Q, PRF, PRI, SNR, RCS (RKA in prose), AOA, TOA, RF,
PW, PA, LFM, J/N, CFAR, SPJ, SOJ, M-of-N (write "N taramada M" in prose).
