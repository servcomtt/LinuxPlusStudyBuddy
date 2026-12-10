'use strict';
// Chapter 9 — Automation, Orchestration and Shell Scripting (objectives 4.1, 4.2). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'Configuration Management: Ansible and Puppet',
      paragraphs: [
        `Configuration management describes the desired state of systems as code, so every server is built the same way and drift is corrected. Good automation is <strong>idempotent</strong>: running it twice changes nothing the second time.`,
        `<strong>Ansible</strong> is <strong>agentless</strong>: a control node connects over SSH (WinRM for Windows) and runs <strong>modules</strong> on the targets listed in an <strong>inventory</strong>. <strong>Playbooks</strong> are YAML lists of tasks (<code>ansible-playbook site.yml</code>); <strong>ad hoc</strong> commands run one module (<code>ansible web -m ping</code>, <code>ansible all -m dnf -a "name=chrony state=latest" -b</code>). <strong>Facts</strong> are system details gathered at the start of a run; <strong>collections</strong> package modules and roles for sharing.`,
        `<strong>Puppet</strong> traditionally uses an <strong>agent</strong> on each node that pulls its catalog from a Puppet server, authenticated with <strong>certificates</strong>. Code is written in manifests built from <strong>classes</strong> and <strong>modules</strong>; <strong>facts</strong> (from Facter) describe each node. Puppet can also run agentless with <code>puppet apply</code> or Bolt.`,
      ],
      keypoint: 'Ansible: agentless, push over SSH, YAML playbooks. Puppet: agent pull, certificates, manifests.',
    },
    {
      title: 'Infrastructure as Code and Provisioning',
      paragraphs: [
        `<strong>OpenTofu</strong> (the open-source fork of Terraform) declares infrastructure in HCL files: <strong>providers</strong> are plug-ins that talk to a platform's <strong>API</strong> (AWS, Azure, libvirt...), <strong>resources</strong> are the things to create, and the <strong>state</strong> file records what exists so <code>tofu plan</code> can show the difference before <code>tofu apply</code>. Protect and share the state, because it may contain secrets.`,
        `<strong>Kickstart</strong> answers the RHEL installer's questions from a file (<code>inst.ks=http://server/ks.cfg</code>), enabling unattended installs, often over PXE. <strong>cloud-init</strong> configures cloud and VM images on first boot from <em>user data</em> (<code>#cloud-config</code> YAML): create users, add SSH keys, install packages, write files and run commands.`,
      ],
      keypoint: 'OpenTofu: provider + resource + state; plan before apply. cloud-init customises images at first boot.',
    },
    {
      title: 'CI/CD and DevSecOps',
      paragraphs: [
        `<strong>Continuous integration</strong> builds and tests every change pushed to <strong>version control</strong>; <strong>continuous delivery/deployment</strong> moves passing builds through stages to production automatically. A <strong>pipeline</strong> (GitHub Actions, GitLab CI, Jenkins) defines those stages as code.`,
        `<strong>Shift-left testing</strong> moves testing, including security scans, earlier in the pipeline where fixes are cheaper. <strong>DevSecOps</strong> builds security into every stage (dependency and image scanning, secret detection, policy checks). <strong>GitOps</strong> treats a Git repository as the single source of truth for infrastructure and deployments: an agent continuously makes the live environment match what is committed.`,
      ],
      keypoint: 'GitOps = Git is the source of truth; shift-left = test and scan early.',
    },
    {
      title: 'Container Orchestration: Kubernetes, Swarm and Compose',
      paragraphs: [
        `<strong>Kubernetes</strong> runs containers across a cluster. A <strong>Pod</strong> is one or more containers that share a network and storage; a <strong>Deployment</strong> keeps a set number of Pod replicas running and handles rolling updates; a <strong>Service</strong> gives Pods a stable address and load balancing; <strong>ConfigMaps</strong> hold configuration and <strong>Secrets</strong> hold sensitive values, both injected as environment variables or files; <strong>volumes</strong> provide storage. Everything is declared in YAML and applied with <code>kubectl apply -f</code>.`,
        `<strong>Docker Swarm</strong> is a simpler orchestrator: <strong>nodes</strong> (managers and workers) run <strong>services</strong>, each split into <strong>tasks</strong> (containers), connected by overlay <strong>networks</strong>; <code>docker service scale web=5</code> changes replicas. <strong>Compose</strong> (Docker or Podman) describes a multi-container application on one host in <code>compose.yaml</code>: <code>docker compose up -d</code>, <code>down</code> and <code>logs</code>.`,
      ],
      keypoint: 'Pod = containers together; Deployment = desired replicas; Service = stable endpoint; Secret = sensitive config.',
    },
    {
      title: 'Bash Scripting Basics',
      paragraphs: [
        `A script starts with a <strong>shebang</strong> such as <code>#!/bin/bash</code> and needs execute permission (<code>chmod +x</code>). Variables: <code>name="web"</code> (no spaces around =), used as <code>"$name"</code> (quote them). Positional arguments: <code>$1</code>, <code>$2</code>..., <code>$#</code> (count), <code>$@</code> (all), <code>$0</code> (script name). <code>$?</code> holds the last command's <strong>exit code</strong>: 0 means success; <code>exit 1</code> ends a script with a failure code.`,
        `<code>export</code> passes a variable to child processes; <code>local</code> limits it to a function; <code>unset</code> removes it; <code>set -euo pipefail</code> makes scripts stop on errors and undefined variables. <strong>Command substitution</strong> captures output: <code>today=$(date +%F)</code> (the older form uses backticks: <code>\`date +%F\`</code>). <strong>Parameter expansion</strong> manipulates values: <code>\${var:-default}</code>, <code>\${file%.log}</code> (strip suffix), <code>\${#var}</code> (length). <code>( ... )</code> runs commands in a <strong>subshell</strong>, so changes such as <code>cd</code> do not affect the script. <code>alias</code>/<code>unalias</code> add and remove command shortcuts. <strong>IFS</strong> (input field separator) sets the characters used to split words, for example <code>IFS=: read -r user _ uid _ &lt;&lt;&lt; "$line"</code>; in awk, <code>OFS</code> sets the output field separator (<code>awk -F: 'BEGIN{OFS=","} {print $1,$3}'</code>).`,
      ],
      keypoint: 'Quote variables, check $?, and use $(...) for command substitution.',
    },
    {
      title: 'Conditionals, Loops and Functions',
      paragraphs: [
        `<pre>if [[ -f /etc/app.conf && -n "$1" ]]; then
  echo "config found"
elif [[ ! -d /opt/app ]]; then
  echo "not installed"; exit 2
fi</pre>`,
        `Tests: <code>-f</code> file exists, <code>-d</code> directory, <code>-z</code> empty string, <code>-n</code> non-empty, <code>!</code> negates. Strings: <code>==</code>, <code>!=</code>; numbers: <code>-eq -ne -lt -le -gt -ge</code> (or <code>(( count &gt; 5 ))</code>); regex: <code>[[ $ip =~ ^10\\. ]]</code>. <code>case "$1" in start) ...;; stop) ...;; *) echo "usage";; esac</code> handles several values.`,
        `Loops: <code>for host in web1 web2; do ssh "$host" uptime; done</code>; <code>while read -r line; do ...; done &lt; file</code>; <code>until ping -c1 db &amp;&gt;/dev/null; do sleep 5; done</code> repeats until a command succeeds. Functions: <code>backup() { local src=$1; tar -czf "/backup/$(basename "$src").tgz" "$src"; }</code>, called as <code>backup /etc</code>; <code>return</code> sets the function's exit code.`,
      ],
      keypoint: 'while runs while true; until runs until true. Use -eq for numbers and == for strings.',
    },
  ],
  scenarios: [
    ['You must apply the same NTP configuration to 200 servers that have SSH but no agents installed. Which tool fits best?', 'Ansible: it is agentless and pushes playbooks over SSH, and its modules are idempotent.'],
    ['Cloud VMs must get a user, SSH key and packages automatically on first boot. What do you use?', 'cloud-init user data (#cloud-config) passed to the instance at launch.'],
    ['A script must stop if a required argument is missing. How do you check?', 'if [[ -z "$1" ]]; then echo "usage: $0 <host>" >&2; exit 1; fi.'],
    ['An application in Kubernetes needs a database password. Where should it be stored?', 'In a Kubernetes Secret, mounted as a file or environment variable; never in the image or a ConfigMap.'],
  ],
  labs: [
    {
      type: 'click-match',
      id: 'ch9-lab-tools',
      title: '🎯 Match the Automation Tool',
      instructions: 'Click a description, then click the tool.',
      categories: ['Ansible', 'Puppet', 'OpenTofu', 'cloud-init', 'Kickstart'],
      items: [
        { text: 'Agentless, YAML playbooks pushed over SSH', category: 'Ansible' },
        { text: 'Agents pull catalogs from a server using certificates', category: 'Puppet' },
        { text: 'Providers, resources and a state file', category: 'OpenTofu' },
        { text: 'Configures a cloud image at first boot from user data', category: 'cloud-init' },
        { text: 'Answer file for unattended RHEL installs', category: 'Kickstart' },
      ],
    },
    {
      type: 'click-match',
      id: 'ch9-lab-tests',
      title: '🎯 Bash Test Operators',
      instructions: 'Click an operator, then click what it tests.',
      categories: ['File exists', 'Is a directory', 'String is empty', 'Numbers equal'],
      items: [
        { text: '-f', category: 'File exists' },
        { text: '-d', category: 'Is a directory' },
        { text: '-z', category: 'String is empty' },
        { text: '-eq', category: 'Numbers equal' },
      ],
    },
    {
      type: 'fill-blank',
      id: 'ch9-lab-fill',
      title: '✏️ Scripting and Orchestration',
      instructions: 'Type the missing symbol or word.',
      questions: [
        { prompt: 'Exit code of the last command: $_____', answer: '?' },
        { prompt: 'Number of arguments passed to a script: $_____', answer: '#' },
        { prompt: 'Keep a variable inside a function: _____ var=1', answer: 'local' },
        { prompt: 'Kubernetes object that keeps N replicas of a Pod running: _____', answer: 'Deployment' },
        { prompt: 'Preview infrastructure changes: tofu _____', answer: 'plan' },
      ],
    },
  ],
  flashcards: [
    { term: 'Idempotent', def: 'An operation that gives the same result however many times it runs.' },
    { term: 'Ansible inventory', def: 'List of managed hosts and groups that Ansible targets.' },
    { term: 'Playbook', def: 'Ansible YAML file of plays and tasks to run against hosts.' },
    { term: 'Puppet manifest', def: 'File of Puppet code (classes and resources) describing a node\'s desired state.' },
    { term: 'OpenTofu state', def: 'File recording the real resources managed, used to compute changes.' },
    { term: 'cloud-init', def: 'First-boot configuration of cloud and VM images from user data.' },
    { term: 'Kickstart', def: 'Answer file that automates RHEL-family installations.' },
    { term: 'GitOps', def: 'Operating model where a Git repository is the source of truth that deployments are reconciled to.' },
    { term: 'Pod', def: 'Smallest Kubernetes unit: one or more containers sharing network and storage.' },
    { term: 'ConfigMap', def: 'Kubernetes object holding non-secret configuration for Pods.' },
    { term: 'Shebang', def: 'First line of a script (#!/bin/bash) naming the interpreter.' },
    { term: 'Command substitution', def: 'Inserting a command\'s output into another command with $(...).' },
    { term: '$?', def: 'Exit status of the last command; 0 means success.' },
  ],
  quiz: [
    { q: 'What makes Ansible "agentless"?', opts: ['It runs only on the control node and never touches targets', 'It connects over SSH and needs no installed agent on managed nodes', 'It uses SNMP traps', 'It requires Puppet agents'], ans: 1, topicIdx: 0, exp: 'Ansible pushes modules over SSH and needs only Python and SSH on targets.' },
    { q: 'In OpenTofu, what does the state file do?', opts: ['Stores provider plug-ins', 'Records the real resources that are managed', 'Holds the SSH keys of hosts', 'Defines the CI pipeline'], ans: 1, topicIdx: 1, exp: 'State maps configuration to real infrastructure so plans can show differences.' },
    { q: 'Which practice moves security and testing earlier in the development pipeline?', opts: ['GitOps', 'Shift-left testing', 'Blue-green deployment', 'Canary release'], ans: 1, topicIdx: 2, exp: 'Shift-left means testing (and scanning) as early as possible.' },
    { q: 'Which Kubernetes object gives a set of Pods a stable network address?', opts: ['ConfigMap', 'Deployment', 'Service', 'Secret'], ans: 2, topicIdx: 3, exp: 'A Service provides a stable virtual IP and DNS name that load-balances to matching Pods.' },
    { q: 'Which variable holds the exit status of the previous command?', opts: ['$!', '$?', '$$', '$#'], ans: 1, topicIdx: 4, exp: '$? is the exit code; $! is the last background PID, $$ the shell PID, $# the argument count.' },
    { q: 'Which loop keeps running until a command succeeds?', opts: ['for', 'while', 'until', 'case'], ans: 2, topicIdx: 5, exp: 'until repeats its body while the test command fails.' },
  ],
  practice: [
    {
      q: 'An administrator must ensure that the chrony package is installed and running on 300 servers, with no software installed on the servers beyond SSH and Python. Which approach meets this requirement?',
      o: ['A Puppet agent on each server', 'An Ansible playbook using the package and service modules', 'A Kickstart file', 'A Docker Swarm service'],
      a: 'B',
      e: 'Ansible is agentless and its modules are idempotent, so the playbook can be run repeatedly over SSH.',
      w: { A: 'Puppet agents must be installed on each node.', C: 'Kickstart only runs at installation time.', D: 'Swarm orchestrates containers, not host packages.' },
    },
    {
      q: 'A new cloud instance must create an admin user with an SSH key and install nginx during its first boot. Which technology should supply this configuration?',
      o: ['cloud-init user data', 'An /etc/fstab entry', 'A systemd timer', 'An Ansible inventory'],
      a: 'A',
      e: 'cloud-init reads user data at first boot and can create users, add keys and install packages.',
      w: { B: 'fstab defines mounts.', C: 'A timer runs units on a schedule and does not exist in a fresh image.', D: 'An inventory lists hosts; it does not run on the instance at boot.' },
    },
    {
      q: 'A script line reads: count=$(grep -c ERROR /var/log/app.log). Which statement correctly tests whether more than 10 errors were found?',
      o: ['if [ "$count" > 10 ]; then', 'if [ "$count" -gt 10 ]; then', 'if [ count -gt 10 ]; then', 'if [ "$count" == "10+" ]; then'],
      a: 'B',
      e: '-gt is the numeric greater-than operator inside [ ], and $count expands the variable.',
      w: { A: 'Inside [ ], > is a redirection, which creates a file named 10.', C: 'Without $ the literal word count is compared.', D: 'This is a string comparison with "10+".' },
    },
    {
      q: 'A team wants every change to its Kubernetes manifests to be reviewed in Git and then applied automatically so the cluster always matches the repository. Which practice is this?',
      o: ['GitOps', 'Shift-left testing', 'Configuration drift', 'Blue-green deployment'],
      a: 'A',
      e: 'GitOps treats the Git repository as the source of truth and reconciles the live environment to it.',
      w: { B: 'Shift-left is about testing earlier, not deployment source of truth.', C: 'Drift is the problem GitOps prevents.', D: 'Blue-green is a release strategy with two environments.' },
    },
    {
      q: 'A backup script must process each line of /etc/backup.list, which contains one directory path per line, including paths with spaces. Which loop is correct?',
      o: ['for d in $(cat /etc/backup.list); do tar -czf "/b/$(basename "$d").tgz" "$d"; done', 'while read -r d; do tar -czf "/b/$(basename "$d").tgz" "$d"; done < /etc/backup.list', 'until read d; do tar -czf /b/$d.tgz $d; done', 'case $(cat /etc/backup.list) in *) tar -czf /b/x.tgz;; esac'],
      a: 'B',
      e: 'while read -r reads one whole line at a time, so spaces inside a path are kept, and the quoted variable protects them.',
      w: { A: 'Word splitting of $(cat ...) breaks paths that contain spaces.', C: 'until read stops at the first successful read and does nothing useful.', D: 'case does not loop over lines.' },
    },
  ],
};
