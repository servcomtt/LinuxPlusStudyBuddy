'use strict';
// course.config.js — everything that makes this app ONE course: CompTIA Linux+ (XK0-006).
// The engine (server, routes, scripts, tests, index.html outside generated regions) is synced from CourseTemplate;
// this file and content/src/ are never overwritten by a sync. After editing, run: node scripts/build-content.js
module.exports = {
  // Template version this course's engine files were last synced from (written by scripts/sync-template.js).
  templateVersion: 'template-v10',

  // Identity
  slug: 'linuxplus',
  storagePrefix: 'linuxplus',      // never change after learners have used the app
  name: 'CompTIA Linux+',
  shortName: 'Linux+',
  examCode: 'XK0-006',
  vendor: 'CompTIA',
  description: 'Study Buddy for CompTIA Linux+ (XK0-006): 12 chapters covering all 29 exam objectives, labs, flashcards, chapter quizzes and a practice exam.',

  // Practice exam simulation (XK0-006: up to 90 questions, 90 minutes, 720 on a 100-900 scale)
  exam: {
    maxQuestions: 90,
    minutes: 90,
    passPct: 77,
  },

  codeLabs: { skulpt: false },

  ai: { topicArea: 'Linux system administration' },

  seed: {
    courseId: 'c-linuxplus-006-000000000001',
    version: 'V8',
    passingScore: 72,
  },

  outline: { chapters: 12, domains: 5, objectives: 29 },
  contentMinimums: { topics: 5, scenarios: 4, labs: 3, flashcards: 10, quiz: 5, practiceBank: 60 },

  // Provided-set items whose options differ only in punctuation (dd if= vs --if=, "; then" vs " then", nice -15 vs -n 15):
  bankQuality: { bestAnswer: [], duplicateSentence: [], duplicateOption: [1006, 1062, 1089, 1096, 1098, 1231], hyphenSpace: [] },
};
