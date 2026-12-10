'use strict';
// Chapter 10 — Python, Git and Responsible AI (objectives 4.3, 4.4, 4.5). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'Python Fundamentals for Administrators',
      paragraphs: [
        `Python is installed on almost every distribution and is the language of many admin tools, including Ansible. Use <strong>Python 3</strong> (<code>python3 --version</code>); Python 2 is end-of-life. Python uses <strong>indentation</strong> (four spaces by convention) instead of braces to mark blocks, so inconsistent indentation is a syntax error. <strong>PEP 8</strong> is the official style guide (naming, line length, spacing); linters such as flake8 check it.`,
        `Core data types: <code>bool</code> (<code>True</code>/<code>False</code>), <code>int</code>, <code>float</code>, <code>str</code>, <code>list</code> (ordered, mutable: <code>hosts = ["web1", "web2"]</code>) and <code>dict</code> (key/value: <code>ports = {"ssh": 22, "https": 443}</code>).`,
        `<pre>#!/usr/bin/env python3
import shutil

def disk_used_pct(path="/"):
    total, used, _ = shutil.disk_usage(path)
    return round(used / total * 100, 1)

if disk_used_pct() &gt; 90:
    print("Root filesystem above 90%")</pre>`,
      ],
      keypoint: 'Python 3 only; indentation defines blocks; PEP 8 defines style.',
    },
    {
      title: 'Modules, Packages and Virtual Environments',
      paragraphs: [
        `A <strong>module</strong> is a .py file; a <strong>package</strong> is a directory of modules. The standard library's built-in modules cover most admin work: <code>os</code> and <code>pathlib</code> (files and paths), <code>sys</code> (arguments, exit codes), <code>subprocess</code> (run commands: <code>subprocess.run(["systemctl", "is-active", "sshd"], capture_output=True, text=True)</code>), <code>shutil</code>, <code>json</code>, <code>re</code>, <code>logging</code>, <code>argparse</code>.`,
        `Third-party packages come from PyPI with <code>pip</code>. Installing them system-wide with sudo can break tools the OS depends on, so create a <strong>virtual environment</strong> per project: <code>python3 -m venv .venv</code>, <code>source .venv/bin/activate</code>, <code>pip install requests</code>, and record dependencies with <code>pip freeze &gt; requirements.txt</code> (install them elsewhere with <code>pip install -r requirements.txt</code>). <code>deactivate</code> leaves the environment.`,
      ],
      keypoint: 'python3 -m venv per project; never sudo pip install into the system Python.',
    },
    {
      title: 'Git Basics',
      paragraphs: [
        `Git records snapshots of a project. Set your identity once: <code>git config --global user.name "Ana"</code> and <code>user.email</code>. Start with <code>git init</code> (new repository) or <code>git clone URL</code> (copy an existing one).`,
        `The workflow: edit files, <code>git status</code> to see changes, <code>git diff</code> to review them, <code>git add file</code> to stage, <code>git commit -m "message"</code> to record. <code>git log --oneline</code> shows history. A <code>.gitignore</code> file lists patterns Git should not track, such as <code>*.log</code>, <code>.venv/</code> or files containing secrets.`,
        `Remotes: <code>git fetch</code> downloads new commits without changing your branch; <code>git pull</code> fetches <em>and</em> merges them into your branch; <code>git push origin main</code> publishes your commits to the remote.`,
      ],
      keypoint: 'add stages, commit records locally, push publishes. pull = fetch + merge.',
    },
    {
      title: 'Branching, Merging and Undoing',
      paragraphs: [
        `<code>git branch feature-x</code> creates a branch and <code>git checkout feature-x</code> (or <code>git switch</code>) moves to it; <code>git checkout -b feature-x</code> does both. Merge it back with <code>git checkout main</code> then <code>git merge feature-x</code>; <code>git merge --squash</code> combines the branch's commits into a single change. <code>git rebase main</code> replays your branch's commits on top of the latest main for a linear history (do not rebase commits others already use). <code>git tag v1.2.0</code> marks a release.`,
        `<code>git stash</code> parks uncommitted work so you can switch tasks, and <code>git stash pop</code> restores it. <code>git reset --soft HEAD~1</code> undoes the last commit but keeps the changes staged; <code>git reset --hard</code> discards changes completely (use with care). Conflicts are marked with <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>; edit, <code>git add</code>, then commit.`,
      ],
      keypoint: 'stash parks work; squash merges many commits into one; reset --hard throws work away.',
    },
    {
      title: 'Using AI Responsibly',
      paragraphs: [
        `AI assistants can speed up Linux work: generating <strong>shell scripts and code</strong>, writing <strong>regular expressions</strong>, drafting <strong>infrastructure as code</strong> (playbooks, Terraform/OpenTofu), writing <strong>documentation</strong>, <strong>linting</strong> and reviewing code, suggesting <strong>performance optimisations</strong>, and helping with <strong>security reviews</strong> and <strong>compliance</strong> recommendations.`,
        `Best practices: treat output as a draft. <strong>Verify</strong> it (test in a non-production environment, read every command before running it, especially anything with <code>rm</code>, <code>dd</code> or <code>chmod -R</code>), keep a <strong>human review</strong> step, and never paste secrets, customer data or proprietary code into a public service. Follow <strong>data governance</strong> and <strong>corporate policy</strong>, which may require approved tools only. A <strong>local model</strong> keeps data in-house but may be less capable; a <strong>public model</strong> may retain what you send and use it for <strong>LLM training</strong>, so check the provider's terms.`,
        `<strong>Prompt engineering</strong> improves results: give context (distribution and version, shell, constraints), state the goal and output format, provide examples, and ask for explanations or tests along with the code.`,
      ],
      keypoint: 'AI output is a draft: verify, test and review it, and never send secrets to a public model.',
    },
  ],
  scenarios: [
    ['A colleague ran "sudo pip install" and now a system tool fails with import errors. How should Python dependencies be installed instead?', 'In a virtual environment: python3 -m venv .venv, activate it, then pip install inside it (or use the distribution\'s python3-* packages).'],
    ['You are halfway through a change when an urgent fix is needed on main. How do you switch without committing unfinished work?', 'git stash, switch to main and fix, then come back and git stash pop.'],
    ['An AI assistant suggests a one-line find ... -exec rm command to clean logs. What do you do before running it?', 'Read and understand it, run it first without the -exec rm (or with -print) to see what it matches, and test in a non-production environment.'],
    ['A team member wants to paste a production config file with database passwords into a public AI chat. What is your advice?', 'Do not: remove or replace secrets and customer data first, or use an approved internal/local model, as data governance and company policy require.'],
  ],
  labs: [
    {
      type: 'click-order',
      id: 'ch10-lab-git',
      title: '🧠 Order a Feature-Branch Workflow',
      instructions: 'Order the Git steps to publish a change from a new branch.',
      items: ['git push origin fix-ntp', 'git add chrony.yml', 'git checkout -b fix-ntp', 'git clone https://git.example.com/infra.git', 'git commit -m "Fix NTP servers"'],
      answer: ['git clone https://git.example.com/infra.git', 'git checkout -b fix-ntp', 'git add chrony.yml', 'git commit -m "Fix NTP servers"', 'git push origin fix-ntp'],
    },
    {
      type: 'click-match',
      id: 'ch10-lab-python',
      title: '🎯 Python Data Types',
      instructions: 'Click a value, then click its type.',
      categories: ['str', 'int', 'list', 'dict', 'bool'],
      items: [
        { text: '"web01"', category: 'str' },
        { text: '443', category: 'int' },
        { text: '["web1", "web2"]', category: 'list' },
        { text: '{"ssh": 22}', category: 'dict' },
        { text: 'True', category: 'bool' },
      ],
    },
    {
      type: 'fill-blank',
      id: 'ch10-lab-fill',
      title: '✏️ Python, Git and AI',
      instructions: 'Type the missing word.',
      questions: [
        { prompt: 'Create a virtual environment: python3 -m _____ .venv', answer: 'venv' },
        { prompt: 'Python\'s style guide: PEP _____', answer: '8' },
        { prompt: 'Download remote commits without merging: git _____', answer: 'fetch' },
        { prompt: 'Park uncommitted changes: git _____', answer: 'stash' },
        { prompt: 'File listing patterns Git should not track: _____', answer: '.gitignore' },
      ],
    },
  ],
  flashcards: [
    { term: 'PEP 8', def: 'The official Python style guide.' },
    { term: 'venv', def: 'Python module that creates isolated virtual environments for project dependencies.' },
    { term: 'pip', def: 'Python package installer for packages from PyPI.' },
    { term: 'subprocess', def: 'Python standard module for running external commands.' },
    { term: 'dict', def: 'Python key-value mapping type.' },
    { term: 'git clone', def: 'Copies a remote repository, including its history, to a local directory.' },
    { term: 'git pull', def: 'Fetches remote commits and merges them into the current branch.' },
    { term: 'git rebase', def: 'Replays commits on top of another base for a linear history.' },
    { term: 'Squash merge', def: 'Combines all of a branch\'s commits into one change on the target branch.' },
    { term: 'git stash', def: 'Temporarily shelves uncommitted changes.' },
    { term: '.gitignore', def: 'File of patterns for files Git should not track.' },
    { term: 'Prompt engineering', def: 'Writing AI prompts with context, constraints and examples to get better output.' },
  ],
  quiz: [
    { q: 'What marks a block of code (such as an if body) in Python?', opts: ['Curly braces', 'Indentation', 'The keyword end', 'Semicolons'], ans: 1, topicIdx: 0, exp: 'Python uses indentation to define blocks; PEP 8 recommends four spaces.' },
    { q: 'Why use a Python virtual environment?', opts: ['To run Python faster', 'To isolate a project\'s packages from the system Python', 'To convert Python 2 code', 'To compile Python to C'], ans: 1, topicIdx: 1, exp: 'venv keeps each project\'s dependencies separate and protects OS tools.' },
    { q: 'Which Git command publishes local commits to the remote repository?', opts: ['git commit', 'git fetch', 'git push', 'git tag'], ans: 2, topicIdx: 2, exp: 'commit records locally; push sends commits to the remote.' },
    { q: 'Which command combines a branch\'s commits into a single change when merging?', opts: ['git merge --squash', 'git stash', 'git reset --soft', 'git tag'], ans: 0, topicIdx: 3, exp: '--squash stages the combined changes for one commit.' },
    { q: 'Which is a responsible use of an AI assistant for administration work?', opts: ['Running generated scripts directly on production', 'Pasting production secrets for better answers', 'Reviewing and testing generated code before use', 'Skipping peer review because the AI wrote it'], ans: 2, topicIdx: 4, exp: 'AI output must be verified and reviewed by a human before use.' },
  ],
  practice: [
    {
      q: 'A Python monitoring script needs the requests library, but the server\'s OS tools must not be affected. What should the administrator do?',
      o: ['sudo pip install requests', 'Create a virtual environment with python3 -m venv and install requests into it', 'Copy requests from another server into /usr/lib/python3', 'Downgrade to Python 2'],
      a: 'B',
      e: 'A virtual environment isolates the project\'s packages from the system Python.',
      w: { A: 'System-wide pip installs can overwrite packages the OS depends on.', C: 'Copying files bypasses package management and can break the system Python.', D: 'Python 2 is end-of-life.' },
    },
    {
      q: 'An administrator created a feature branch, committed changes and now needs them on the remote repository so a colleague can review them. Which command should be run?',
      o: ['git commit -a', 'git push origin feature-branch', 'git fetch origin', 'git stash'],
      a: 'B',
      e: 'git push sends local commits on the branch to the remote.',
      w: { A: 'The changes are already committed locally; commit does not publish.', C: 'fetch downloads from the remote and does not upload.', D: 'stash shelves uncommitted work.' },
    },
    {
      q: 'Generated build files and a .env file with credentials keep appearing in "git status". How should the administrator stop Git from tracking them?',
      o: ['Add their patterns to .gitignore', 'Run git reset --hard', 'Delete the .git directory', 'Run git tag ignore'],
      a: 'A',
      e: '.gitignore tells Git which untracked files to ignore.',
      w: { B: 'reset --hard discards tracked changes and does not ignore files.', C: 'Deleting .git destroys the repository history.', D: 'A tag marks a commit and has no effect on tracking.' },
    },
    {
      q: 'An engineer used an AI assistant to write an Ansible playbook that changes firewall rules. What is the best next step?',
      o: ['Run it against all production servers to save time', 'Review it, test it in a lab or staging environment and have it peer reviewed', 'Ask the AI whether it is correct and then deploy', 'Commit it straight to main to trigger deployment'],
      a: 'B',
      e: 'AI-generated changes must be verified, tested and reviewed by people before they reach production.',
      w: { A: 'Untested firewall changes can lock out all servers.', C: 'The AI cannot validate its own output against your environment.', D: 'Skipping review defeats the purpose of the pipeline.' },
    },
    {
      q: 'Which practice best protects confidential data when using AI tools at work?',
      o: ['Use only approved tools and remove secrets and customer data from prompts', 'Use any public chatbot as long as you delete the chat afterwards', 'Paste data only in small pieces', 'Encode data in Base64 before pasting'],
      a: 'A',
      e: 'Data governance means approved tools only and never sending secrets or customer data to external services.',
      w: { B: 'Deleting the chat may not remove data already retained by the provider.', C: 'Small pieces are still disclosed.', D: 'Base64 is encoding, not encryption, and is trivially reversed.' },
    },
  ],
};
