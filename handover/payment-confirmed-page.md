# Payment confirmed / free trial started page (design A, "The child")

Branch `feat/payment-confirmed-page`, off `feat/app-redesign-review`.

## Changed
- `frontend/src/pages/parent/PlanConfirmed.tsx` and `frontend/src/styles/plan-confirmed.css` (new): the screen.
- `frontend/src/pages/parent/Plans.tsx`: renders it instead of the tick-and-confetti screen. No change to payment, trial or polling code.
- `frontend/src/components/avatars/index.tsx`: new `avatarLayers()` (background and character as separate layers). `Avatar` is unchanged.
- `frontend/public/fonts/encode-sans-latin-wght-normal.woff2`: the names use weight 800.

## Children without a drawn avatar
Their first initial stands where the character would. Old animal avatars use their animal art.

## For the payment code owner (not changed)
1. In `Plans.tsx`, the subscription read after a successful M-Pesa payment is thrown away: setting `success` cleans up the polling effect, so `if (active)` is false. The new screen reads the subscription itself, but the plan list's own state stays old until a reload.
2. `is_trial` can stay true after paying during a trial (see decisions-to-answer in project files). The screen treats it as a trial only when there is no plan.

## Not tested
A real phone and the live backend (API calls were mocked).
