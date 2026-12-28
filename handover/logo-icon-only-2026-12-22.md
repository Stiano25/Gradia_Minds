# App logo: icon only (22 Dec 2026)

Rule (Stiano): no app screen shows a logo that reads "Gradia Minds" (or "Gradia") as words next to the icon.

## The one component
`frontend/src/components/brand/Logo.tsx`. Its default is now the icon (`public/brand/gradia/mark-*.svg`), alt "Gradia Minds". The icon's shapes match `E:\Gradia Minds\Logos\icon-gradia-*.svg`. The lockup variants stay for the downloadable report only.

## Changed
| File | What |
|---|---|
| brand/Logo.tsx | default variant is the icon |
| pages/auth-ui/AuthFrame.tsx, auth-ui.css | sign in, learner ID, PIN and add-child: icon-and-word replaced |
| pages/landing/LoginParent.tsx, LoginLearnerFirstCard.tsx, pages/profiles/ProfilePicker.tsx, styles/stage.css, first-card.css | words lockup replaced, 34px high |
| components/admin/ui/AdminShell.tsx | icon only in both sidebar states and the drawer |
| App.tsx | loading icon has an accessible name |
| pages/learner/player/LessonPlayerPage.tsx, components/stage/DarkStage.tsx, styles/stage.css | lesson-not-found now uses the same dark "We can't find that page" stage as the other 404, inside the learner frame; GreenStage.tsx deleted (no other users) |
| styles/learner-states.css | loading screen fills the whole window |
| public/brand/favicon.svg, .ico, -16, -32, apple-touch-icon.png | copied from E:\Gradia Minds\Icons\Favicon |

The tab icon was the thicker "small mark" from the digital kit. The brand guidelines PDF (page 6) asks for the small mark under 24px; the newer exports in Icons\Favicon use the full icon. To switch back, revert the five favicon files.

## Not changed (for Stiano to decide)
- Marketing website (top bar, footer, About, Blog, Privacy): horizontal icon + "Gradia" (`pages/landing/gradia/GradiaLogo.tsx`).
- Downloadable parent report: horizontal icon + "Gradia Minds", in each page footer.
- Emails and WhatsApp messages: no logo image found.
- Dead files still holding a lockup (not reachable): pages/landing/sections/*, LoginParts.tsx.
