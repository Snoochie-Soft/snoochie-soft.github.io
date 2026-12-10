---
name: Snoochie Soft
description: An independent record label whose catalogue is its apps: chartreuse ground, cobalt ink, numbered sleeves.
colors:
  chartreuse-ground: "#d4f03c"
  cobalt-ink: "#161a12"
  cobalt-ink-soft: "#2f3a1c"
  cobalt-field: "#23271d"
  cobalt-deep: "#181b13"
  on-field: "#eef3dc"
  on-field-soft: "#b9c2a0"
  liner-card: "#f6fbe0"
  liner-ink-soft: "#4a5530"
  focus-orange: "#c2410c"
  phone-frame: "#0d0f0a"
  night-ground: "#1b1e16"
  night-ink: "#d4f03c"
  night-field: "#272b21"
  night-deep: "#111309"
  night-card: "#2a2f22"
  night-focus: "#ff7a3d"
typography:
  display:
    fontFamily: "Unbounded, Arial Rounded MT Bold, sans-serif"
    fontSize: "clamp(32px, min(3.3vw, 5.6vh), 50px)"
    fontWeight: 900
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Unbounded, Arial Rounded MT Bold, sans-serif"
    fontSize: "clamp(30px, 3.6vw, 52px)"
    fontWeight: 900
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Unbounded, Arial Rounded MT Bold, sans-serif"
    fontSize: "clamp(20px, 1.8vw, 26px)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "11.5px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.03em"
rounded:
  sleeve: "4px"
  face: "6px"
  chip: "6px"
  card: "8px"
  icon: "13px"
  pill: "999px"
spacing:
  gutter: "clamp(16px, 3.4vw, 48px)"
  section: "clamp(64px, 8vw, 112px)"
  gap-sm: "8px"
  gap-md: "12px"
  gap-lg: "22px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt-ink}"
    textColor: "{colors.chartreuse-ground}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
    height: "48px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.cobalt-ink}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
  sleeve-card:
    rounded: "{rounded.sleeve}"
    size: "clamp(116px, min(10.2vw, 17vh), 172px)"
  liner-card:
    backgroundColor: "{colors.liner-card}"
    textColor: "{colors.cobalt-ink}"
    rounded: "{rounded.card}"
    padding: "24px 26px"
  field-band:
    backgroundColor: "{colors.cobalt-field}"
    textColor: "{colors.on-field}"
    padding: "clamp(56px, 7vw, 96px) clamp(16px, 3.4vw, 48px)"
  lang-chip:
    backgroundColor: "{colors.chartreuse-ground}"
    textColor: "{colors.cobalt-ink}"
    rounded: "{rounded.chip}"
    padding: "10px 11px"
---

# Design System: Snoochie Soft

<!-- impeccable:design-map -->
Name: Snoochie Soft
Colors: primary: chartreuse-ground #d4f03c; secondary: cobalt-field #23271d; neutral: liner-card #f6fbe0; accent: focus-orange #c2410c; primary: cobalt-ink #161a12; neutral: phone-frame #0d0f0a
Fonts: Unbounded (display, headline, title); Schibsted Grotesk (body); Martian Mono (label)
Spacing: gutter clamp(16px, 3.4vw, 48px), section clamp(64px, 8vw, 112px), gap-sm 8px, gap-md 12px, gap-lg 22px
Radius: sleeve 4px, face 6px, chip 6px, card 8px, icon 13px, pill 999px
North Star: "The Record Label Catalogue"
Rules:
- The Two-Colour Chrome Rule. Site chrome uses chartreuse and cobalt only; other hues appear solely inside a release's own sleeve colours.
- The Pop-On-Cobalt Rule. Chartreuse as text or outline appears on cobalt bands; on the chartreuse ground the same role is played by cobalt ink.
- The Mono Is Paperwork Rule. Martian Mono carries numbers, credits, captions and stickers, not sentences.
- The Heavy Display Rule. Unbounded is used at 700 to 900 with negative tracking; never light, never for body copy.
- The Desk Light Rule. Shadows fall straight down, are blurred, and use negative spread; objects look placed, not floating UI.
- The Own-World Rule. An app's sub-page may carry the app's own visual world: its palette, fonts and signature move (Mossy, Nibbo, Pug Bubble Dig and Offline Audio Transcriber do).
Elevation:
- Sleeve rest: 0 1px 0 rgba(var(--shadow),.25), 0 18px 30px -16px rgba(var(--shadow),.7)
- Face / hero sleeve: 0 2px 0 rgba(var(--shadow),.18), 0 30px 60px -24px rgba(var(--shadow),.65)
- Phone: 0 22px 34px -18px rgba(0,0,0,.7)
- Menu: 0 18px 40px -12px rgba(var(--shadow),.55)
Don't:
- Don't replace the catalogue with an equal-card grid plus hero.
- Don't introduce a third chrome hue; colour belongs to sleeves.
- Don't use Unbounded for body text or Martian Mono for sentences.
- Don't use hard offset shadows; shadows are blurred with negative spread.
- Don't use Cyrillic/Russian content anywhere on the site.
Do:
- Do give every release a three-colour sleeve (c1, c2, c3) in catalogue.json.
- Do show apps through real screenshots in the 3px #0d0f0a bezel.
- Do keep all text on ground in cobalt ink and on cobalt bands in On Field / On Field Soft.
- Do use the gutter variable and clamp-based section spacing for new blocks.
- (+2 more)
Full: .impeccable/design-full.md (read a section when you need its detail)
