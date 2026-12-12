# LinuxPlusStudyBuddy (CompTIA Linux+ XK0-006)

A new course app built on the shared engine in `H:\COURSES\CompTIA\CourseTemplate` (see `CourseTemplate/docs/TEMPLATE.md`
and `H:\COURSES\CompTIA\UNIFY_COURSES_PLAN.md`). It was built on 2026-12-10 and is **not committed yet**: the folder has
an empty git repository (`git init`, nothing staged). This file is the plan for finishing it.

`H:\COURSES\CompTIA\LinuxPlusCourse` is a different thing: a clone of a third-party GitHub repo of lab notes
(thomasthaddeus/Linux_Cmd_CS340). It was left untouched and nothing from it was copied here.

Rules for this folder:
- Never commit or deploy `materials/` or `content/private/`. Books and question PDFs are copyrighted.
- Practice questions come from a question set the owner provides. Don't call it a "question dump".
- Never edit engine files here; the list is in `CourseTemplate/scripts/template-lib.js`. Change them in CourseTemplate,
  bump its version, then sync.
- Course-owned files: `course.config.js`, `content/src/`, `content/study-spa/quiz_data_full.js`,
  `content/study-spa/quiz_images/`, `tests/course/`, `README.md`, `nodemon.json`, this file.
- Local port: `npm run dev` listens on 3101 with CORS_ORIGIN http://localhost:3101 (both set in `nodemon.json`; server.js does not read `.env`), so it can run beside
  the other course apps on 3001. For `npm start`, set PORT=3101 in the shell. `.env` has PORT/LMS_PORT 3101, IMPORTER_PORT 3103.

## What is here (2026-12-10)

- **Exam:** XK0-006 ("Linux+ V8"), launched July 2025; XK0-005 retired in English on 2026-01-13.
  5 domains: System Management 23%, Services and User Management 20%, Security 18%,
  Automation, Orchestration, and Scripting 17%, Troubleshooting 22%. Up to 90 questions, 90 minutes, 720/900.
- **Outline:** `content/src/meta.js` has all 29 official objectives with condensed bullets. Numbering and titles were
  checked against the official XK0-006 objectives v4.0 PDF, now in the Library (`Library/XK0-006/objectives.md`): all match.
- **Lessons:** 12 chapters, all **original text written for this course** (no book text, so no copyright issue):
  67 topics, 48 scenarios, 36 labs, 143 flashcards, 70 chapter quiz questions and 64 practice questions with
  per-option explanations. 67 acronyms, terminology built from the flashcards.

  | Chapter | Objectives |
  |---|---|
  | 1 Linux Foundations and the Boot Process | 1.1 |
  | 2 Devices, Kernel Modules and Storage | 1.2, 1.3 |
  | 3 Network Configuration | 1.4 |
  | 4 Shell Operations, Backup and Virtualization | 1.5, 1.6, 1.7 |
  | 5 Files, Accounts and Processes | 2.1, 2.2, 2.3 |
  | 6 Software, systemd and Containers | 2.4, 2.5, 2.6 |
  | 7 Access Control, Logging and Firewalls | 3.1, 3.2 |
  | 8 Hardening, Cryptography and Compliance | 3.3, 3.4, 3.5, 3.6 |
  | 9 Automation, Orchestration and Shell Scripting | 4.1, 4.2 |
  | 10 Python, Git and Responsible AI | 4.3, 4.4, 4.5 |
  | 11 Monitoring and System Troubleshooting | 5.1, 5.2 |
  | 12 Network, Security and Performance Troubleshooting | 5.3, 5.4, 5.5 |

- **Provided practice set:** `quiz_data_full.js`, 227 of the 257 questions (228 before the second review) in `Library/XK0-005/questions.csv`
  (an **XK0-005** set), mapped by keyword to the XK0-006 domains, with 63 exhibit images in `quiz_images/`.
  Converter and report: `H:\COURSES\CompTIA\_port-kits\linuxplus\` (`lxp-bank.py`, `bank-report.json`).
  - 29 dropped: 3 drag-and-drop/simulation items with no key, 1 with image-only options, 6 whose exhibit is missing,
    4 vendor-product (Check Point) questions that are not Linux+, and 15 with no defensible answer.
  - 21 answer keys changed after review, where the community vote disagreed and the key was wrong
    (17, 26, 30, 40, 46, 60, 68, 69, 88, 109, 126, 128, 133, 137, 138, 141, 142, 143, 148, 163, 167).
  - Answer positions rebalanced per domain; Q62 and Q219 had small text repairs.
  - **Second review (2026-12-11)**, report in `_port-kits/linuxplus/question-review-2026-12-10.md`, applied in
    `lxp-bank.py` (OVERRIDE/POSTDROP/SPLITOPT/FIXOPT/FIXSTEM/NOTE) without moving any other question's answer position:
    keys changed for 49 and 202; key options repaired for 39, 69, 103, 109, 161, 211, 223; 139's merged options split;
    stems rewritten for 5, 16, 17, 19, 26, 122, 134, 141, 176, 224; OCR typos fixed in about 30 more; 107 dropped
    (exhibit missing), so the set now has **227**. The 78 "source explanations" were only page images of the source
    site (shown as raw `![Diagram ...]` text); they are removed. 21 reviewed questions now carry a written explanation.
- **Template:** synced from CourseTemplate's working tree, which now records `template-v6` (2026-12-10: adds the practice
  quiz "Questions to include" choice: All, Not seen yet, Got wrong, Not seen + got wrong). v5 and v6 are still
  uncommitted in CourseTemplate, the same as Server+. With v6: 264 of 266 tests pass in the cloud (same open explanations check).
- **Tests:** in the cloud container 271 of 273 pass and 1 fails (the provided-set explanations check, see Open items);
  the git private-files check skips there and passes on this folder (run on the device, 6/6).
  Browser check: renders, 292 practice questions load, no JS errors.

## Steps to finish

1. Commit template-v5 and template-v6 in CourseTemplate (tags `template-v5`, `template-v6`), then re-run the sync so this folder records a committed version:
   ```
   cd ../CourseTemplate
   node scripts/sync-template.js ../LinuxPlusStudyBuddy --apply
   ```
   The first sync needed `--force`: in a repository with no commits, the dirty-files check reports the untracked
   course files (content/, course.config.js) as engine changes. Once the first commit exists, it is not needed.
2. Run `npm install` and `npm test` (in the cloud container; the device VM has no npm network access).
3. Create a private GitHub repository (for example `servcomtt/LinuxPlusStudyBuddy`), commit, push, and turn on
   GitHub Pages (Actions). Add a `CNAME` file if it gets a custom domain. No Vercel.

## Open items

- **Failing test:** `bank-quality` "every non-key option has its own explanation" fails for the provided set:
  21 of 227 questions have a written explanation of the correct answer, none has per-option wrong-answer notes, and
  206 have only the answer line (npm test on 2026-12-11: 293 of 294 pass, this is the one failure). Write explanations (correct + one per wrong option) to clear it, as for Cloud+ and Server+.
- **XK0-005 set for an XK0-006 exam:** the provided questions predate XK0-006. Topics new in XK0-006 (Python, AI,
  SLA/SLO/SLI and monitoring, OpenTofu, Netplan, nftables) are covered only by the original chapter questions.
  Get an XK0-006 question set if you have one, and add it under `Library/XK0-006/`.
- **Domain mapping** of the provided set is by keyword; a few questions may sit in a neighbouring domain.
- **Library sources (added 2026-12-10):** the XK0-006 objectives v4.0 and a CompTIA Linux+ XK0-006 study guide (610 pages)
  are in `Library/_sources/XK0-006/` and converted to `Library/XK0-006/` and `Library/XK0-006_LinuxPlus-StudyGuide/`; XK0-005
  is marked retired in `library_config.json`. The guide was used only to check coverage: small additions were made
  (LVM scan/activate/remove commands, backtick substitution, alias/unalias, awk OFS, ssh-add, fail2ban-client, snmpget/snmpwalk,
  ptp4l, LLM training risk of public AI models). None of its text is in the app.
- **Dion Training study notes:** `materials/Dion Training CompTIA+Linux++Study+Guide.pdf` (XK0-005, 245 pages, copied from
  OneDrive on 2026-12-10, ignored by git). Used only as a reference: it was compared with the lessons, which led to
  three small additions (udev in ch2, wget in ch3, ext4 backup superblocks in ch11). None of its text is in the app.
  Its XK0-005-only topics (localization, printing) are not on XK0-006 and were left out.
- **Template bug found:** the dashboard's "Total Chapters" card is hard-coded to 8 in the template's `index.html`
  (outside the generated regions), so this 12-chapter course shows 8. Server+ (12 chapters) and Cloud+ are affected too.
  Fix it in CourseTemplate, not here.
- **Copyright check of exhibits:** the 63 images in `quiz_images/` come from the provided question PDF, like the
  other courses' exhibits. Decide whether they may be published on a public Pages site.
