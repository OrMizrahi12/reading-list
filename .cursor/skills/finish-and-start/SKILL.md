---
name: finish-and-start
description: >-
  Finish the current book and start the next from Want. Use only when the user
  types /finish-and-start.
disable-model-invocation: true
---

# Finish and Start

Run this workflow only when the user invokes `/finish-and-start`.

## Book shape

Each book has exactly: `title`, `author`, `note`. Shelf is determined by which array holds the book in `DEFAULT_SHELVES` (`want`, `reading`, or `finished` in `src/app.js`).

Never invent a rating, stars, or a finished date. Never add extra fields.

## Workflow

1. **Read shelf data** from `DEFAULT_SHELVES` in `src/app.js`.

2. **Identify the finished book**
   - Use the title the user names in the same message as `/finish-and-start`.
   - If they name no title and exactly one book is on Reading, use that book.
   - If ambiguous, ask which Reading book they finished before editing.

3. **Move finished book to Finished**
   - Remove it from `reading`.
   - Append it to `finished`.
   - Replace `note` with a one-line what-stuck note — what stayed with you after finishing. Use the existing `note` field only.

4. **Start the next book**
   - Take the **first** book in `want` (index 0).
   - Remove it from `want` and append it to `reading`.
   - Replace `note` with a one-line started-today note — why you're picking it up now. Use the existing `note` field only.
   - If `want` is empty, finish step 3 only and tell the user Want is empty.

5. **Save** by editing `DEFAULT_SHELVES` in `src/app.js`. Preserve array order within each shelf. Do not commit unless asked.

## Note style

- One line each. No ratings, stars, or finished dates.
- Finished: what stuck — a feeling, image, or idea that lingered.
- Started: why today — what pulled you to open it now.

## Examples

**Finished note (what stuck):**
```json
{ "title": "The Left Hand of Darkness", "author": "Ursula K. Le Guin", "note": "Trust built slowly across the ice still sits with me." }
```

**Started note (today):**
```json
{ "title": "Piranesi", "author": "Susanna Clarke", "note": "Starting today — a quiet house and tides I've been saving for a free weekend." }
```

**Bad — extra fields or invented metadata:**
```json
{ "title": "Klara and the Sun", "author": "Kazuo Ishiguro", "note": "Loved it.", "rating": 5, "finishedDate": "2026-03-01" }
```
