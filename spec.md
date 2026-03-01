# Happy Birthday Afreen

## Current State

A single-page React frontend with:
- Marriage proposal theme ("Will you be my wife?")
- Floating hearts background animation (pink emojis)
- A "Yes 💍" button with pulsing glow and a fleeing "No" button
- On "Yes", a celebration screen with a meme image and message
- Fonts: Fraunces, Playfair Display, Crimson Pro
- Pink/rose color palette (OKLCH tokens)
- Framer Motion transitions between screens

## Requested Changes (Diff)

### Add
- Confetti animation on "Yes ❤️" click (colorful canvas-based confetti particles raining from the top)
- Emotional caption below the birthday heading: "I pray to God and hope that on your next birthday, you would be with me… if Allah does any miracle 🤲✨"
- A playful question line: "Will we both look good together? 😌❤️"
- Background: soft pink and purple gradient (add purple hues alongside existing pink)

### Modify
- Top heading: change to "Happy Birthday Afreen 🎂❤️" (single heading with emojis, no separate italic name line)
- Yes button label: "Yes ❤️" (was "Yes 💍")
- No button label: "No 😏" (was "No")
- No button behavior: moves to a random position on hover/mousemove (keep existing flee logic, ensure it works with new label)
- "Good Choice" screen text: "Good Choice ❤️😎" as the heading (was "Good choice ❤️")
- Meme image: use newly generated `/assets/generated/good-choice-meme.dim_500x400.png`
- Remove marriage proposal text ("Will you be my wife? 💕", "My love, my world, my everything —") — replace with the new question
- Remove the 💍 ring emoji from the card decorative top element and from Yes button
- Celebration screen warm message: update to reflect the birthday/prayer theme instead of marriage theme

### Remove
- The separate italic "Afreen" `<h2>` element (merged into single `<h1>`)
- "My love, my world, my everything —" caption
- "Will you be my wife? 💕" text
- Ring emoji (💍) decorative elements

## Implementation Plan

1. Update `index.css`:
   - Add purple to the color palette tokens (secondary hue shift toward purple ~290–310)
   - Add `@keyframes confetti-fall` animation for confetti particles
   - Update background gradient tokens to include purple tones
   - Add `.confetti-particle` CSS class

2. Update `App.tsx`:
   - Change heading to "Happy Birthday Afreen 🎂❤️" as a single `<h1>`
   - Add emotional caption paragraph below heading
   - Replace proposal question with "Will we both look good together? 😌❤️"
   - Update Yes button label to "Yes ❤️"
   - Update No button label to "No 😏"
   - Add `Confetti` component: canvas or DOM-based confetti triggered on Yes click
   - Update celebration heading to "Good Choice ❤️😎"
   - Update meme image src to `/assets/generated/good-choice-meme.dim_500x400.png`
   - Update warm message to be birthday/prayer themed
   - Update background gradient to include soft purple alongside pink
