# Design: Eden1 Coaching Hub

An app a team opens during prep, between scrims and on a phone. Clarity and speed come first.

## References (given by the client)
- **strats.gg/valorant/lineups**, the UX model. A left panel holds the map, "Change map" opens in place, filters sit under it, the result fills the rest.
- **tricks.gg**, the look. Neutral graphite, white main button, large calm titles, map photography as the only decoration.
- **valoplant.gg**, the editor. Tools on one side, agents on the other, the map as large as the window allows.

## Palette (Tailwind tokens in `tailwind.config.ts`)
| Token | Hex | Role | On ground |
|---|---|---|---|
| ground / panel / raised / lifted | #15171A #1C1F23 #262A30 #313640 | page, surface, control, hover | |
| ink / soft / muted | #F2F3F5 #C6CBD2 #9BA3AE | titles, reading text, secondary text | 16:1, 11:1, 7:1 |
| brand | #FF4655 | logo, active navigation | 5.6:1 |
| atk / def | #FF9270 #55CDB8 | attack, defense | > 8:1 |
| win / loss / warn | #6BD08A #FF7480 #F1BC58 | results, errors, points to fix | > 6:1 |

A side or a result is always written as a word too. Colour alone never carries meaning.

## Type
- **Archivo**, slightly condensed: titles, map names, scores, round numbers.
- **Hanken Grotesk**: everything that is read. 16px body, 14px minimum for useful text, sentence case.

## Shape and motion
- Radius 16 for panels, 10 for controls, 7 for chips. Borders separate, no card shadows.
- Motion is feedback only (100 to 180 ms) and is off with `prefers-reduced-motion`.

## Do not bring back
Monospace labels, `// comment` kickers, letter-spaced capitals, coloured bars on card edges, emoji icons, neon yellow, outline text.

## Behaviour worth knowing
- `TeamGate` asks for the team code in place, so a shared link opens the right page after unlocking. It remembers the team for 7 days, like the server cookie.
- The admin code is asked once per tab ("Coach mode"), not at each action. Deletions always ask for confirmation.
- The server checks it too: the right code opens a signed 12 hour cookie (`lib/admin-session.ts`), and without it every write answers 403. Players save their own availability without it.
- No native `alert`, `confirm` or `prompt`: use `Dialog` or `Confirm`. Only closing the tab shows the browser's own message, which cannot be replaced.
- Strat editor: clicking a drawing selects it, and `SelectionBar` holds everything that can be changed on it. A strat can have several steps (`step` on each shape, absent for the first one). The drawing in progress is kept in `localStorage`.
- Fundamentals shows one topic at a time. Content is keyed by topic id in `app/fundamentals/page.tsx`, the order and the one-line idea live in `lib/data/fundamentals-nav.ts`.
- Strat coordinates are stored in a 680 × 680 space. The canvas scales, the data does not change.
- Canvas images go through `/_next/image` so the PNG export is never blocked by the browser.
