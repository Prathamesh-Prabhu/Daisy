---
name: Daisy
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#c9c4d8'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#928ea1'
  outline-variant: '#484555'
  surface-tint: '#c9bfff'
  primary: '#c9bfff'
  on-primary: '#2e009c'
  primary-container: '#917eff'
  on-primary-container: '#28008a'
  inverse-primary: '#5d3fe0'
  secondary: '#fff9ef'
  on-secondary: '#3a3000'
  secondary-container: '#ffdb3c'
  on-secondary-container: '#725f00'
  tertiary: '#00dce7'
  on-tertiary: '#00373a'
  tertiary-container: '#00a0a9'
  on-tertiary-container: '#002f32'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e5deff'
  primary-fixed-dim: '#c9bfff'
  on-primary-fixed: '#1a0063'
  on-primary-fixed-variant: '#441cc8'
  secondary-fixed: '#ffe16d'
  secondary-fixed-dim: '#e9c400'
  on-secondary-fixed: '#221b00'
  on-secondary-fixed-variant: '#544600'
  tertiary-fixed: '#70f6ff'
  tertiary-fixed-dim: '#00dce7'
  on-tertiary-fixed: '#002022'
  on-tertiary-fixed-variant: '#004f53'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  display-lg:
    fontFamily: Epilogue
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Epilogue
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Epilogue
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
  body-base:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '500'
    lineHeight: 22px
  label-caps:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '800'
    lineHeight: 14px
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 32px
  bento-gap: 12px
---

## Brand & Style

The design system embodies **Expressive Utility**, a philosophy that merges the high-performance focus of developer tools with the vibrant, self-expressive energy of Gen Z digital culture. Drawing heavily from **Neo-Brutalism**, the aesthetic rejects traditional softness in favor of raw, honest layouts characterized by thick strokes, high-contrast surfaces, and solid depth.

The UI should feel like a "Digital Garden" that is both structured and playful. It prioritizes immediate glanceability through a **Bento Grid** layout, organizing information into distinct, tactile modules. The emotional response should be one of "Focused Energy"—a space that feels as professional as a high-end IDE but as personal as a curated social feed. Dark mode is the default state, appealing to power users who spend significant time behind screens.

## Colors

The palette is anchored by **Electric Purple** and **Daisy Yellow**, used strategically to draw attention to primary actions and active states. 

- **Primary:** Electric Purple (#7B61FF) is the workhorse for interactive elements, progress indicators, and brand accents.
- **Secondary:** Daisy Yellow (#FFD700) acts as a high-energy "Alert" or "Highlight" color, used for critical deadlines, active timers, or the core of the brand glyph.
- **Neutral/Background:** The default experience uses **Deep Obsidian (#0D0D0D)** to provide a void-like canvas that makes vibrant accents pop. For the light mode alternative, use **Off-White (#F5F5F5)** with pure black borders.
- **Functional Accents:** Utilize specific tints for categorization—Emerald for study, Rose for personal, and Royal Blue for institutional tasks.

## Typography

The system utilizes a dual-font strategy to balance utility with personality. 

**Plus Jakarta Sans** serves as the functional backbone. It is used for all UI controls, body text, and labels. Its soft curves provide a necessary counterpoint to the sharp, neo-brutalist borders, ensuring the interface remains approachable.

**Epilogue** is used for "Expressive Headers." Its geometric, slightly eccentric weights give the "Digital Garden" its character. Use this font for large display titles, section headings, and bento-card titles.

For data-heavy areas, use **Plus Jakarta Sans** with tabular lining figures to ensure vertical alignment of numbers in timers and lists. All uppercase labels should have increased letter spacing (0.1em) for maximum readability at small sizes.

## Layout & Spacing

This design system uses a **Fluid Bento Grid** model. Content is organized into modular "cells" that reflow based on screen width. 

- **Grid:** On desktop, use a 12-column grid. On mobile, transition to a single-column stack.
- **Bento Modules:** Cards should span varying column counts (e.g., a "Now" card spanning 8 columns and a "Stats" card spanning 4).
- **Rhythm:** A strict 4px baseline grid governs all spacing. Use 12px or 16px gaps between bento cards to maintain the "chunked" neo-brutalist look.
- **Margins:** Container padding is generous (24px-32px) to let the heavy borders "breathe" against the background.

## Elevation & Depth

In line with Neo-Brutalist principles, this system rejects ambient, blurred shadows. Depth is communicated through **Solid Block Shadows** and **Thick Borders**.

- **Borders:** Every container, card, and button must have a solid border. 
    - Desktop: 2px or 3px.
    - Mobile: 2px.
    - Border Color: Always pure black (#000000) or high-contrast white (#FFFFFF) depending on the theme.
- **Shadows:** Use "Hard Shadows"—solid offsets with 100% opacity and 0 blur. 
    - Default state: 4px x 4px offset.
    - Hover state: 6px x 6px offset with a slight scale-up (1.02x).
    - Active/Pressed state: 0px x 0px offset (element "pushes" into the page).
- **Layers:** Use tonal separation for background hierarchy (e.g., #0D0D0D for the base and #18181B for card surfaces).

## Shapes

The shape language is "Soft-Brutalist." While the borders and shadows are aggressive, the corners are slightly rounded to prevent the UI from feeling hostile.

- **Base Radius:** 6px-8px for cards and large buttons.
- **Small Radius:** 4px for input fields and chips.
- **Interactive Elements:** Checkboxes are circular (20px) to provide a distinct visual anchor against the rectangular grid.

## Components

### Buttons
Buttons are tactile and "squishy." They feature a 2px black border and a solid block shadow. Primary buttons use **Electric Purple** with white text; secondary buttons use **Daisy Yellow** with black text. On hover, the shadow grows; on click, the button shifts down and right by 4px to meet its shadow.

### Bento Cards
The primary container. Cards should have a left-edge category color bar (4px wide) to provide a quick color-coded reference for task types. Include a 1px internal divider for header/content separation within the card.

### Inputs & Form Fields
Fields use a solid off-black background in dark mode with a 2px border. Labels are always positioned above the field in **Label-Caps** typography. The focus state replaces the border color with **Electric Purple**.

### Progress Bars
Utilize a "thick track" (12px height) with a 2px border. The fill should be a solid color (Primary Purple) with no gradients.

### Chips & Tags
Pill-shaped with a 1px border. Use low-opacity versions of category colors for the background and high-contrast text for legibility.