-- =============================================================
-- Study Buddy — Seed Data
-- Works with both PostgreSQL and SQLite.
-- Run AFTER schema creation.
--
-- Provides:
--   • 1 admin user     (admin@studybuddy.local / password)
--   • 1 demo student   (student@studybuddy.local / password)
--   • 1 course         from course.config.js (content block below is generated)
--   • 1 module per chapter, 1 lab record per lab activity (generated)
--   • 2 enrollments    both demo users enrolled in the course
--   • 2 entitlements   student gets access to all labs
--
-- IMPORTANT: Replace password hashes before production use.
-- Hashes below are bcrypt rounds=10 of "password" (the well-known
-- sample hash; it is NOT "changeme123"). server.js refuses to start in production
-- while these accounts exist.
-- Generate fresh hashes:  node -e "require('bcryptjs').hash('yourpassword',10).then(console.log)"
-- =============================================================


-- =============================================================
-- USERS
-- =============================================================

INSERT INTO users (id, email, display_name, password_hash, role, is_active, settings_json)
VALUES
  (
    'u-admin-0000-0000-000000000001',
    'admin@studybuddy.local',
    'Study Buddy Admin',
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password
    'admin',
    1,
    '{}'
  ),
  (
    'u-demo-0000-0000-000000000002',
    'student@studybuddy.local',
    'Demo Student',
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password
    'student',
    1,
    '{"fontSize":"15","fontFamily":"system","lineHeight":"1.6","theme":"default","reduceMotion":"0","boldText":"0","underlineLinks":"0"}'
  );


-- =============================================================
-- COURSES
-- =============================================================

-- @@BEGIN content@@
INSERT INTO courses (id, slug, exam_code, title, description, vendor, version, chapter_count, passing_score, is_active)
VALUES (
  'c-linuxplus-006-000000000001',
  'linuxplus',
  'XK0-006',
  'CompTIA Linux+',
  'Study Buddy for CompTIA Linux+ (XK0-006): 12 chapters covering all 29 exam objectives, labs, flashcards, chapter quizzes and a practice exam.',
  'CompTIA',
  'V8',
  12,
  72.00,
  1
);

INSERT INTO modules (id, course_id, slug, title, sort_order, topic_count, flashcard_count, quiz_question_count, is_active)
VALUES
  ('m-ch1-0000-0000-000000000001', 'c-linuxplus-006-000000000001', 'ch1', 'Linux Foundations and the Boot Process', 1, 5, 11, 6, 1),
  ('m-ch2-0000-0000-000000000002', 'c-linuxplus-006-000000000001', 'ch2', 'Devices, Kernel Modules and Storage', 2, 6, 12, 6, 1),
  ('m-ch3-0000-0000-000000000003', 'c-linuxplus-006-000000000001', 'ch3', 'Network Configuration', 3, 5, 10, 6, 1),
  ('m-ch4-0000-0000-000000000004', 'c-linuxplus-006-000000000001', 'ch4', 'Shell Operations, Backup and Virtualization', 4, 5, 12, 6, 1),
  ('m-ch5-0000-0000-000000000005', 'c-linuxplus-006-000000000001', 'ch5', 'Files, Accounts and Processes', 5, 6, 12, 6, 1),
  ('m-ch6-0000-0000-000000000006', 'c-linuxplus-006-000000000001', 'ch6', 'Software, systemd and Containers', 6, 6, 12, 6, 1),
  ('m-ch7-0000-0000-000000000007', 'c-linuxplus-006-000000000001', 'ch7', 'Access Control, Logging and Firewalls', 7, 6, 12, 6, 1),
  ('m-ch8-0000-0000-000000000008', 'c-linuxplus-006-000000000001', 'ch8', 'Hardening, Cryptography and Compliance', 8, 7, 14, 7, 1),
  ('m-ch9-0000-0000-000000000009', 'c-linuxplus-006-000000000001', 'ch9', 'Automation, Orchestration and Shell Scripting', 9, 6, 13, 6, 1),
  ('m-ch10-0000-0000-0000000000010', 'c-linuxplus-006-000000000001', 'ch10', 'Python, Git and Responsible AI', 10, 5, 12, 5, 1),
  ('m-ch11-0000-0000-0000000000011', 'c-linuxplus-006-000000000001', 'ch11', 'Monitoring and System Troubleshooting', 11, 5, 11, 5, 1),
  ('m-ch12-0000-0000-0000000000012', 'c-linuxplus-006-000000000001', 'ch12', 'Network, Security and Performance Troubleshooting', 12, 5, 12, 5, 1);

INSERT INTO labs (id, module_id, activity_id, title, lab_type, instructions, max_score, passing_score, sort_order, is_active)
VALUES
  ('l-ch1-01', 'm-ch1-0000-0000-000000000001', 'ch1-lab-fhs', 'Where Does It Live?', 'click-match', 'Click a card, then click the directory it belongs in.', 100, 70, 1, 1),
  ('l-ch1-02', 'm-ch1-0000-0000-000000000001', 'ch1-lab-boot', 'Order the Boot Process', 'click-order', 'Put the stages in the order they happen, from power-on to login.', 100, 70, 2, 1),
  ('l-ch1-03', 'm-ch1-0000-0000-000000000001', 'ch1-lab-fill', 'Boot and Distribution Terms', 'fill-blank', 'Type the missing word. Answers are case-insensitive.', 100, 70, 3, 1),
  ('l-ch2-01', 'm-ch2-0000-0000-000000000002', 'ch2-lab-tools', 'Match the Storage Tool to its Job', 'click-match', 'Click a command, then click what it does.', 100, 70, 1, 1),
  ('l-ch2-02', 'm-ch2-0000-0000-000000000002', 'ch2-lab-lvm', 'Build a New LVM Volume', 'click-order', 'Order the steps to turn a new disk into a mounted logical volume.', 100, 70, 2, 1),
  ('l-ch2-03', 'm-ch2-0000-0000-000000000002', 'ch2-lab-fill', 'Devices and Storage Commands', 'fill-blank', 'Type the command or word. Answers are case-insensitive.', 100, 70, 3, 1),
  ('l-ch3-01', 'm-ch3-0000-0000-000000000003', 'ch3-lab-tools', 'Pick the Right Network Tool', 'click-match', 'Click a task, then click the tool you would use.', 100, 70, 1, 1),
  ('l-ch3-02', 'm-ch3-0000-0000-000000000003', 'ch3-lab-nmcli', 'Set a Static Address with nmcli', 'click-order', 'Order the steps.', 100, 70, 2, 1),
  ('l-ch3-03', 'm-ch3-0000-0000-000000000003', 'ch3-lab-fill', 'Network Files and Commands', 'fill-blank', 'Type the missing file or command.', 100, 70, 3, 1),
  ('l-ch4-01', 'm-ch4-0000-0000-000000000004', 'ch4-lab-redirect', 'Match the Redirection', 'click-match', 'Click an operator, then click what it does.', 100, 70, 1, 1),
  ('l-ch4-02', 'm-ch4-0000-0000-000000000004', 'ch4-lab-backup', 'Choose the Backup Tool', 'click-match', 'Click a task, then click the best tool.', 100, 70, 2, 1),
  ('l-ch4-03', 'm-ch4-0000-0000-000000000004', 'ch4-lab-fill', 'Shell and Virtualization Commands', 'fill-blank', 'Type the missing command or option.', 100, 70, 3, 1),
  ('l-ch5-01', 'm-ch5-0000-0000-000000000005', 'ch5-lab-signals', 'Match the Signal', 'click-match', 'Click a description, then click the signal.', 100, 70, 1, 1),
  ('l-ch5-02', 'm-ch5-0000-0000-000000000005', 'ch5-lab-nice', 'Order by Scheduling Priority', 'click-order', 'Order the nice values from highest CPU priority to lowest.', 100, 70, 2, 1),
  ('l-ch5-03', 'm-ch5-0000-0000-000000000005', 'ch5-lab-fill', 'Accounts and Processes', 'fill-blank', 'Type the missing command or file.', 100, 70, 3, 1),
  ('l-ch6-01', 'm-ch6-0000-0000-000000000006', 'ch6-lab-pkg', 'RPM or Debian Command?', 'click-match', 'Click a task, then click the command that does it.', 100, 70, 1, 1),
  ('l-ch6-02', 'm-ch6-0000-0000-000000000006', 'ch6-lab-systemctl', 'systemctl Verbs', 'click-match', 'Click a goal, then click the verb.', 100, 70, 2, 1),
  ('l-ch6-03', 'm-ch6-0000-0000-000000000006', 'ch6-lab-fill', 'Containers and systemd', 'fill-blank', 'Type the missing word.', 100, 70, 3, 1),
  ('l-ch7-01', 'm-ch7-0000-0000-000000000007', 'ch7-lab-aaa', 'Authentication, Authorization or Accounting?', 'click-match', 'Click a technology, then click the function it mainly provides.', 100, 70, 1, 1),
  ('l-ch7-02', 'm-ch7-0000-0000-000000000007', 'ch7-lab-firewalld', 'Open HTTPS Permanently with firewalld', 'click-order', 'Order the steps.', 100, 70, 2, 1),
  ('l-ch7-03', 'm-ch7-0000-0000-000000000007', 'ch7-lab-fill', 'Logging and Firewall Terms', 'fill-blank', 'Type the missing word.', 100, 70, 3, 1),
  ('l-ch8-01', 'm-ch8-0000-0000-000000000008', 'ch8-lab-bits', 'Match the Permission Feature', 'click-match', 'Click a requirement, then click the feature that meets it.', 100, 70, 1, 1),
  ('l-ch8-02', 'm-ch8-0000-0000-000000000008', 'ch8-lab-selinux', 'Fix an SELinux Label Permanently', 'click-order', 'Order the steps to troubleshoot and fix a wrong file context.', 100, 70, 2, 1),
  ('l-ch8-03', 'm-ch8-0000-0000-000000000008', 'ch8-lab-fill', 'Hardening and Crypto Commands', 'fill-blank', 'Type the missing command or word.', 100, 70, 3, 1),
  ('l-ch9-01', 'm-ch9-0000-0000-000000000009', 'ch9-lab-tools', 'Match the Automation Tool', 'click-match', 'Click a description, then click the tool.', 100, 70, 1, 1),
  ('l-ch9-02', 'm-ch9-0000-0000-000000000009', 'ch9-lab-tests', 'Bash Test Operators', 'click-match', 'Click an operator, then click what it tests.', 100, 70, 2, 1),
  ('l-ch9-03', 'm-ch9-0000-0000-000000000009', 'ch9-lab-fill', 'Scripting and Orchestration', 'fill-blank', 'Type the missing symbol or word.', 100, 70, 3, 1),
  ('l-ch10-01', 'm-ch10-0000-0000-0000000000010', 'ch10-lab-git', 'Order a Feature-Branch Workflow', 'click-order', 'Order the Git steps to publish a change from a new branch.', 100, 70, 1, 1),
  ('l-ch10-02', 'm-ch10-0000-0000-0000000000010', 'ch10-lab-python', 'Python Data Types', 'click-match', 'Click a value, then click its type.', 100, 70, 2, 1),
  ('l-ch10-03', 'm-ch10-0000-0000-0000000000010', 'ch10-lab-fill', 'Python, Git and AI', 'fill-blank', 'Type the missing word.', 100, 70, 3, 1),
  ('l-ch11-01', 'm-ch11-0000-0000-0000000000011', 'ch11-lab-sl', 'SLA, SLO or SLI?', 'click-match', 'Click a statement, then click the term it describes.', 100, 70, 1, 1),
  ('l-ch11-02', 'm-ch11-0000-0000-0000000000011', 'ch11-lab-symptom', 'Match the Symptom to the First Check', 'click-match', 'Click a symptom, then click the first command you would run.', 100, 70, 2, 1),
  ('l-ch11-03', 'm-ch11-0000-0000-0000000000011', 'ch11-lab-fill', 'Troubleshooting Commands', 'fill-blank', 'Type the missing word.', 100, 70, 3, 1),
  ('l-ch12-01', 'm-ch12-0000-0000-0000000000012', 'ch12-lab-metric', 'Read the Performance Metric', 'click-match', 'Click a symptom, then click the resource that is the bottleneck.', 100, 70, 1, 1),
  ('l-ch12-02', 'm-ch12-0000-0000-0000000000012', 'ch12-lab-net', 'Troubleshoot "Server Unreachable" Bottom-Up', 'click-order', 'Order the checks from the lowest layer to the highest.', 100, 70, 2, 1),
  ('l-ch12-03', 'm-ch12-0000-0000-0000000000012', 'ch12-lab-fill', 'Troubleshooting Tools', 'fill-blank', 'Type the missing command.', 100, 70, 3, 1);

INSERT INTO course_enrollments (id, user_id, course_id, enrolled_by, is_active)
VALUES
  ('e-admin-sx-0000000000001', 'u-admin-0000-0000-000000000001', 'c-linuxplus-006-000000000001', 'u-admin-0000-0000-000000000001', 1),
  ('e-demo-sx-00000000000001', 'u-demo-0000-0000-000000000002',  'c-linuxplus-006-000000000001', 'u-admin-0000-0000-000000000001', 1);

INSERT INTO user_lab_entitlements (id, user_id, lab_id, granted_by)
SELECT 'ent-demo-' || l.id, 'u-demo-0000-0000-000000000002', l.id, 'u-admin-0000-0000-000000000001'
FROM labs l
WHERE l.module_id IN ('m-ch1-0000-0000-000000000001', 'm-ch2-0000-0000-000000000002', 'm-ch3-0000-0000-000000000003', 'm-ch4-0000-0000-000000000004', 'm-ch5-0000-0000-000000000005', 'm-ch6-0000-0000-000000000006', 'm-ch7-0000-0000-000000000007', 'm-ch8-0000-0000-000000000008', 'm-ch9-0000-0000-000000000009', 'm-ch10-0000-0000-0000000000010', 'm-ch11-0000-0000-0000000000011', 'm-ch12-0000-0000-0000000000012');
-- @@END content@@
