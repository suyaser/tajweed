---
description: Interview the owner and write docs/ux/<page>.md
argument-hint: <page>
---
Write the UX brief for **$ARGUMENTS**.

1. Read `docs/DESIGN.md`, `docs/ux/_template.md`, `docs/02-product-spec.md`, and the page's current code (web
   `src/screens/`, Flutter `mobile/lib/screens/`) if it exists. Fill everything those already answer.
2. Ask the owner at most 6 questions, in one AskUserQuestion round where possible, only on what is still open:
   goal, primary action, the states that apply, content. Never invent a design decision; leave a `TODO(owner)`.
3. Write `docs/ux/$ARGUMENTS.md` from the template, Status: draft.
4. Run the `ux-critic` agent on it; fold in what holds, list what you rejected and why.
5. ✋ Stop: show the brief and ask for approval. On yes, set Status: approved (date).
