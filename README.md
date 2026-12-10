# Linux+ Study Buddy (CompTIA Linux+ XK0-006)

Exam-prep app for CompTIA Linux+ XK0-006: 12 chapters covering all 29 exam objectives, with topics, scenarios,
labs, flashcards, chapter quizzes, a 64-question original practice bank and the owner's provided practice set.
It runs on the shared Study Buddy engine from `../CourseTemplate`; see `CLAUDE.md` for how this folder is organised.

```bash
npm install
node scripts/build-content.js && npm run check:question-sync && npm test
npm run dev   # http://localhost:3001
```

Deploys to GitHub Pages through `.github/workflows/pages.yml`. Never commit `materials/` or `content/private/`.
