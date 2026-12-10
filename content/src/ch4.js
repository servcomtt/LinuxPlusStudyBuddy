'use strict';
// Chapter 4 — Shell Operations, Backup and Virtualization (objectives 1.5, 1.6, 1.7). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'Shell Environment, Paths and Startup Files',
      paragraphs: [
        `Environment variables shape every session: <code>PATH</code> (directories searched for commands), <code>HOME</code>, <code>USER</code>, <code>SHELL</code>, <code>PS1</code> (the prompt) and <code>DISPLAY</code> (the X display). Show them with <code>env</code> or <code>echo $PATH</code>; make a variable visible to child processes with <code>export</code>.`,
        `An <strong>absolute path</strong> starts at <code>/</code>; a <strong>relative path</strong> starts from the current directory. <code>.</code> is the current directory, <code>..</code> the parent, <code>~</code> your home and <code>cd -</code> returns to the previous directory.`,
        `A <strong>login shell</strong> reads <code>/etc/profile</code>, then the first of <code>~/.bash_profile</code>, <code>~/.bash_login</code> or <code>~/.profile</code>. An interactive non-login shell reads <code>~/.bashrc</code> (most <code>.bash_profile</code> files source it). Put aliases and functions in <code>.bashrc</code>; reload with <code>source ~/.bashrc</code>.`,
      ],
      keypoint: 'export makes variables visible to child processes; .bashrc is for aliases and interactive settings.',
    },
    {
      title: 'Redirection, Pipes and History',
      paragraphs: [
        `Each process has three streams: <strong>stdin</strong> (0), <strong>stdout</strong> (1) and <strong>stderr</strong> (2).`,
        `<ul><li><code>&gt;</code> writes stdout to a file (overwrites); <code>&gt;&gt;</code> appends.</li><li><code>2&gt;</code> redirects errors; <code>2&gt;/dev/null</code> discards them; <code>&amp;&gt; file</code> or <code>&gt; file 2&gt;&amp;1</code> captures both.</li><li><code>&lt;</code> reads stdin from a file; <code>&lt;&lt;EOF</code> is a <strong>here document</strong>; <code>&lt;&lt;&lt; "text"</code> is a <strong>here string</strong>.</li><li><code>|</code> pipes one command's stdout into the next command's stdin; <code>tee</code> writes to a file and passes the data on.</li></ul>`,
        `<code>history</code> lists past commands; <code>!!</code> repeats the last one (<code>sudo !!</code>), <code>!42</code> runs entry 42 and <code>!ssh</code> reruns the last command starting with ssh. <code>alias ll='ls -l'</code> creates a shortcut.`,
      ],
      keypoint: '> overwrites, >> appends, 2> is stderr, | feeds the next command.',
    },
    {
      title: 'Text Processing Tools',
      paragraphs: [
        `<ul><li><code>grep</code>: search lines (<code>-i</code> ignore case, <code>-v</code> invert, <code>-r</code> recursive, <code>-l</code> file names only, <code>-E</code> extended regex).</li><li><code>sed</code>: stream editor (<code>sed -i 's/old/new/g' file</code> edits in place).</li><li><code>awk</code>: field processing (<code>awk -F: '{print $1}' /etc/passwd</code>).</li><li><code>cut -d: -f1</code>: pick fields; <code>tr 'a-z' 'A-Z'</code>: translate characters.</li><li><code>sort</code> (<code>-n</code> numeric, <code>-r</code> reverse), <code>uniq -c</code> (count adjacent duplicates, so sort first), <code>wc -l</code> (count lines).</li><li><code>head</code>/<code>tail</code> (<code>tail -f</code> follows a growing log), <code>less</code>/<code>more</code> to page, <code>cat</code> to print.</li><li><code>xargs</code>: turns input lines into command arguments (<code>find . -name '*.tmp' | xargs rm</code>).</li><li><code>printf</code> for formatted output, <code>bc</code> for arithmetic, <code>uname -r</code> for the kernel version.</li></ul>`,
        `Editors: in <strong>vi/vim</strong>, <kbd>i</kbd> enters insert mode, <kbd>Esc</kbd> returns to command mode, <code>:wq</code> saves and quits, <code>:q!</code> quits without saving, <code>/text</code> searches and <code>dd</code> deletes a line. <strong>nano</strong> shows its shortcuts on screen (<kbd>Ctrl+O</kbd> save, <kbd>Ctrl+X</kbd> exit).`,
      ],
      keypoint: 'sort | uniq -c | sort -rn is the classic "count and rank" pipeline.',
    },
    {
      title: 'Archiving, Compression and Copying Data',
      paragraphs: [
        `<code>tar</code> bundles files into one archive: <code>tar -czvf backup.tar.gz /etc</code> creates a gzip archive (<code>-j</code> bzip2, <code>-J</code> xz), <code>tar -tzf</code> lists it and <code>tar -xzf backup.tar.gz -C /restore</code> extracts it. <code>cpio</code> reads a file list on stdin (<code>find . | cpio -o &gt; a.cpio</code>) and is the format inside initramfs and RPM files.`,
        `Compression: <code>gzip</code>/<code>gunzip</code> (fast), <code>bzip2</code> (smaller, slower), <code>xz</code> (smallest, slowest), <code>zip</code>/<code>unzip</code> and <code>7z</code> (7-Zip) for cross-platform archives. <code>zcat</code>, <code>zless</code> and <code>zgrep</code> read gzip files without unpacking them, handy for rotated logs.`,
        `<code>rsync -avz --delete /data/ backup:/data/</code> copies only changes and can mirror deletions; a trailing slash on the source copies the contents rather than the directory. <code>dd if=/dev/sda of=/backup/sda.img bs=4M status=progress</code> copies a whole block device; <code>ddrescue</code> does the same for failing disks, skipping bad areas and retrying them later.`,
      ],
      keypoint: 'tar c/x/t with z/j/J; rsync for incremental copies; ddrescue for dying disks.',
    },
    {
      title: 'KVM, QEMU and libvirt',
      paragraphs: [
        `<strong>KVM</strong> turns the Linux kernel into a type 1 hypervisor using CPU virtualization extensions (Intel VT-x, AMD-V); <strong>QEMU</strong> provides the emulated hardware for each VM. <strong>libvirt</strong> is the management layer, used through <code>virsh</code> (command line) or <code>virt-manager</code> (GUI). Bare metal runs one OS directly on hardware; VMs share it with isolation.`,
        `<code>virsh list --all</code>, <code>virsh start web01</code>, <code>virsh shutdown</code> (graceful) or <code>virsh destroy</code> (power off), <code>virsh snapshot-create-as</code>, <code>virsh migrate</code>. VM states include running, paused, shut off and saved. <strong>Paravirtualized VirtIO drivers</strong> (virtio-net, virtio-blk) are far faster than emulated hardware. <strong>Nested virtualization</strong> runs a hypervisor inside a VM, useful for labs.`,
        `Disk images (usually <strong>qcow2</strong>) are managed with <code>qemu-img</code>: <code>info</code>, <code>convert</code> (for example from VMDK) and <code>resize</code>. Build new VMs by <strong>cloning</strong> a baseline template (<code>virt-clone</code>, then reset the machine ID and SSH host keys). Network modes: <strong>NAT</strong> (default, outbound only), <strong>bridged</strong> (VM appears on the physical LAN), <strong>host-only/isolated</strong> (VMs and host only), <strong>routed</strong> and <strong>open</strong>.`,
      ],
      keypoint: 'KVM is the kernel hypervisor, QEMU emulates the hardware, libvirt/virsh manages both.',
    },
  ],
  scenarios: [
    ['A cron job\'s error messages fill your mailbox. How do you keep normal output in a log but discard the errors?', 'Append stdout and send stderr to /dev/null: command >> /var/log/job.log 2>/dev/null.'],
    ['You must list the ten IP addresses that appear most often in an access log. Which pipeline do you use?', 'awk \'{print $1}\' access.log | sort | uniq -c | sort -rn | head -10.'],
    ['A disk is throwing read errors and you need to recover as much data as possible. Which tool do you use?', 'ddrescue, which copies the readable areas first, logs bad sectors in a map file and retries them later; dd would stop or be very slow on errors.'],
    ['A VM must be reachable by other hosts on the office LAN with its own address. Which network mode do you choose?', 'A bridged network, which connects the VM to the physical network like any other host. NAT would allow outbound traffic only.'],
  ],
  labs: [
    {
      type: 'click-match',
      id: 'ch4-lab-redirect',
      title: '🎯 Match the Redirection',
      instructions: 'Click an operator, then click what it does.',
      categories: ['Overwrite stdout', 'Append stdout', 'Redirect stderr', 'Feed next command'],
      items: [
        { text: '>', category: 'Overwrite stdout' },
        { text: '1>', category: 'Overwrite stdout' },
        { text: '>>', category: 'Append stdout' },
        { text: '2>', category: 'Redirect stderr' },
        { text: '2>/dev/null', category: 'Redirect stderr' },
        { text: '|', category: 'Feed next command' },
      ],
    },
    {
      type: 'click-match',
      id: 'ch4-lab-backup',
      title: '🎯 Choose the Backup Tool',
      instructions: 'Click a task, then click the best tool.',
      categories: ['tar', 'rsync', 'dd', 'zgrep'],
      items: [
        { text: 'Bundle /etc into one compressed file', category: 'tar' },
        { text: 'Mirror a directory to another server, sending only changes', category: 'rsync' },
        { text: 'Make a bit-for-bit image of a whole disk', category: 'dd' },
        { text: 'Search a rotated .gz log without unpacking it', category: 'zgrep' },
      ],
    },
    {
      type: 'fill-blank',
      id: 'ch4-lab-fill',
      title: '✏️ Shell and Virtualization Commands',
      instructions: 'Type the missing command or option.',
      questions: [
        { prompt: 'Reload .bashrc in the current shell: _____ ~/.bashrc', answer: 'source' },
        { prompt: 'Extract a gzip tar archive: tar -_____f backup.tar.gz', answer: 'xz' },
        { prompt: 'List all libvirt VMs, including stopped ones: virsh list --_____', answer: 'all' },
        { prompt: 'Convert a VM disk image format: qemu-img _____', answer: 'convert' },
      ],
    },
  ],
  flashcards: [
    { term: 'PATH', def: 'Colon-separated list of directories the shell searches for commands.' },
    { term: 'export', def: 'Marks a shell variable so child processes inherit it.' },
    { term: '.bashrc', def: 'Per-user startup file for interactive non-login Bash shells; holds aliases and functions.' },
    { term: 'Here document', def: 'Inline input block for a command, written as <<EOF ... EOF.' },
    { term: 'xargs', def: 'Builds and runs command lines from items read on standard input.' },
    { term: 'tee', def: 'Copies standard input to a file and to standard output.' },
    { term: 'rsync', def: 'Copies files incrementally, locally or over SSH, transferring only differences.' },
    { term: 'ddrescue', def: 'Disk imaging tool for failing drives that skips and retries bad sectors.' },
    { term: 'KVM', def: 'Kernel-based Virtual Machine: Linux kernel hypervisor using CPU virtualization extensions.' },
    { term: 'VirtIO', def: 'Paravirtualized device drivers that give VMs fast disk and network I/O.' },
    { term: 'virsh', def: 'Command-line client for libvirt to create, start, stop, snapshot and migrate VMs.' },
    { term: 'qcow2', def: 'QEMU copy-on-write disk image format supporting snapshots and thin provisioning.' },
  ],
  quiz: [
    { q: 'Which file does an interactive, non-login Bash shell read for user aliases?', opts: ['/etc/profile', '~/.bash_profile', '~/.bashrc', '/etc/environment'], ans: 2, topicIdx: 0, exp: '~/.bashrc is read by interactive non-login shells; login shells read .bash_profile, which usually sources it.' },
    { q: 'What does "command > out.log 2>&1" do?', opts: ['Sends only errors to out.log', 'Sends stdout and stderr to out.log', 'Appends stdout to out.log', 'Reads input from out.log'], ans: 1, topicIdx: 1, exp: 'stdout goes to out.log, then stderr (2) is sent to wherever stdout (1) points.' },
    { q: 'Why is sort usually run before uniq?', opts: ['uniq only removes adjacent duplicate lines', 'uniq cannot read from a pipe', 'sort removes blank lines', 'uniq sorts in reverse'], ans: 0, topicIdx: 2, exp: 'uniq compares each line with the previous one, so duplicates must be adjacent.' },
    { q: 'Which tar option compresses with xz?', opts: ['-z', '-j', '-J', '-x'], ans: 2, topicIdx: 3, exp: '-z is gzip, -j is bzip2, -J is xz; -x means extract.' },
    { q: 'Which virsh command powers a VM off immediately, like pulling the plug?', opts: ['virsh shutdown', 'virsh destroy', 'virsh undefine', 'virsh suspend'], ans: 1, topicIdx: 4, exp: 'destroy stops the VM at once without deleting it; shutdown asks the guest OS to shut down.' },
    { q: 'Which VM network mode lets VMs reach the internet through the host but not be reached from the LAN by default?', opts: ['Bridged', 'NAT', 'Routed', 'Open'], ans: 1, topicIdx: 4, exp: 'NAT hides VMs behind the host address, so inbound connections need port forwarding.' },
  ],
  practice: [
    {
      q: 'An administrator wants a script\'s normal output appended to /var/log/report.log and its error messages discarded. Which command line does this?',
      o: ['./report.sh > /var/log/report.log 2>&1', './report.sh >> /var/log/report.log 2>/dev/null', './report.sh 2>> /var/log/report.log', './report.sh | tee /var/log/report.log'],
      a: 'B',
      e: '>> appends stdout to the log and 2>/dev/null discards stderr.',
      w: { A: 'This overwrites the log and also writes errors into it.', C: 'This appends only the errors to the log.', D: 'tee overwrites the file and leaves errors on the terminal.' },
    },
    {
      q: 'Which pipeline lists the login shells in /etc/passwd with a count of how many accounts use each?',
      o: ['cut -d: -f7 /etc/passwd | sort | uniq -c', 'grep shell /etc/passwd | wc -l', 'awk -F: \'{print $1}\' /etc/passwd | uniq', 'sort /etc/passwd | tr : " "'],
      a: 'A',
      e: 'Field 7 is the shell; sorting groups identical shells so uniq -c can count them.',
      w: { B: 'grep shell matches the word "shell", not the field, and wc -l returns one number.', C: 'Field 1 is the user name, and uniq without sort and -c counts nothing.', D: 'This only reformats the file.' },
    },
    {
      q: 'An administrator needs to copy /srv/www to a standby server every night, sending only changed files and removing files that were deleted at the source. Which command should be used?',
      o: ['scp -r /srv/www standby:/srv/', 'tar -czf - /srv/www | ssh standby tar -xzf -', 'rsync -az --delete /srv/www/ standby:/srv/www/', 'dd if=/srv/www of=standby:/srv/www'],
      a: 'C',
      e: 'rsync transfers only differences, and --delete removes files at the destination that no longer exist at the source.',
      w: { A: 'scp copies everything every time and never deletes old files.', B: 'A tar pipe copies everything and never removes deleted files.', D: 'dd copies block devices or files, not directory trees to remote hosts.' },
    },
    {
      q: 'A legacy VM disk was exported from another hypervisor as web01.vmdk. Which command prepares it for use with KVM?',
      o: ['virsh migrate web01.vmdk', 'qemu-img convert -O qcow2 web01.vmdk web01.qcow2', 'dd if=web01.vmdk of=/dev/vda', 'virt-clone --original web01.vmdk'],
      a: 'B',
      e: 'qemu-img convert changes the image format; qcow2 is the native format for QEMU/KVM.',
      w: { A: 'virsh migrate moves a running libvirt domain between hosts, not image files.', C: 'Writing a VMDK container to a raw device does not convert it.', D: 'virt-clone copies an existing libvirt VM definition, not a foreign image.' },
    },
    {
      q: 'Engineers want to run a hypervisor inside a KVM guest to build a training lab. Which feature must be enabled on the host?',
      o: ['VirtIO drivers', 'Nested virtualization', 'Host-only networking', 'Live migration'],
      a: 'B',
      e: 'Nested virtualization exposes the CPU virtualization extensions to the guest so it can run its own VMs.',
      w: { A: 'VirtIO speeds up I/O but does not expose virtualization extensions.', C: 'Network mode does not affect running a hypervisor in the guest.', D: 'Live migration moves VMs between hosts.' },
    },
  ],
};
