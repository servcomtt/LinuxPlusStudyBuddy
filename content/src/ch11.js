'use strict';
// Chapter 11 — Monitoring and System Troubleshooting (objectives 5.1, 5.2). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'Service Levels and Monitoring Concepts',
      paragraphs: [
        `A <strong>service level agreement (SLA)</strong> is the promise made to customers, often with penalties (for example 99.9% monthly availability). A <strong>service level objective (SLO)</strong> is the internal target set to meet it (99.95%). A <strong>service level indicator (SLI)</strong> is the actual measurement (the percentage of successful requests, or the 95th-percentile latency).`,
        `Monitoring collects data in several ways. <strong>SNMP</strong> polls devices for values defined in <strong>MIBs</strong> (management information bases), and devices send <strong>traps</strong> when something happens; <code>snmpget</code> reads one value and <code>snmpwalk</code> reads a whole subtree. <strong>Agent-based</strong> monitoring installs software on each host (more detail, more to maintain); <strong>agentless</strong> monitoring uses SSH, SNMP or APIs. <strong>Health checks</strong> regularly probe a service endpoint; <strong>webhooks</strong> push events to another system over HTTP; <strong>log aggregation</strong> ships logs from every host to a central store for search and correlation.`,
        `Configuration: set <strong>thresholds</strong> (warn at 80% disk, critical at 95%) based on a <strong>baseline</strong> of normal behaviour; an <strong>event</strong> is anything noteworthy, an <strong>alert</strong> is an event that needs action, and <strong>notifications</strong> deliver alerts by email, chat or paging. Too many low-value alerts cause alert fatigue.`,
      ],
      keypoint: 'SLA = promise, SLO = target, SLI = measurement. Traps are pushed; polling is pulled.',
    },
    {
      title: 'A Troubleshooting Method',
      paragraphs: [
        `Work methodically: identify the problem (symptoms, what changed, error messages), form a theory of probable cause, test it, plan and implement the fix, verify full functionality, then document what happened. Change one thing at a time and check logs first: <code>journalctl -xe</code>, <code>journalctl -b -1</code> (previous boot), <code>dmesg</code>, <code>/var/log/messages</code> or <code>syslog</code>.`,
      ],
      keypoint: 'Read the logs before changing anything, and change one thing at a time.',
    },
    {
      title: 'Boot and Kernel Problems',
      paragraphs: [
        `<strong>GRUB misconfiguration</strong>: a <code>grub rescue&gt;</code> prompt or "no such partition" means GRUB cannot find its files. Boot from installation or live media, mount the system (chroot), run <code>grub2-install /dev/sda</code> and <code>grub2-mkconfig</code>. A typo in <code>/etc/default/grub</code> is fixed by editing the entry at the menu (<kbd>e</kbd>) once, then correcting the file and regenerating.`,
        `A <strong>kernel panic</strong> stops the system. Common causes: a missing or corrupt initramfs, a root device the kernel cannot find, bad hardware or a faulty driver. Boot the previous kernel from the GRUB menu, then rebuild the initramfs or remove the bad update. <strong>Missing or disabled drivers</strong>: check <code>lspci -k</code>, <code>dmesg</code> and <code>/etc/modprobe.d/</code> blacklists. <strong>Kernel or data corruption</strong> may show as checksum errors in dmesg; verify packages with <code>rpm -Va</code> and restore from backup if needed.`,
        `<strong>systemd unit failures</strong>: <code>systemctl --failed</code>, <code>systemctl status unit</code> and <code>journalctl -u unit</code> show why. A bad <code>/etc/fstab</code> line drops the system into emergency mode: log in, run <code>mount -o remount,rw /</code>, fix the line and <code>mount -a</code>. If the server will not power on at all, check power supplies, the BMC event log (<code>ipmitool sel list</code>) and hardware LEDs.`,
      ],
      keypoint: 'grub rescue> = reinstall GRUB from rescue media; kernel panic = boot the previous kernel first.',
    },
    {
      title: 'Storage Problems',
      paragraphs: [
        `<strong>Filesystem full</strong>: <code>df -h</code>, then <code>du -xh / --max-depth=1 | sort -h</code> to find what grew; old logs, core dumps and caches are typical. If space does not return after deleting, a process still holds the file open (<code>lsof +L1</code>). <strong>Inode exhaustion</strong>: <code>df -i</code> at 100% with free space means too many small files.`,
        `<strong>Filesystem will not mount</strong>: check <code>dmesg</code>, the fstab entry (wrong UUID after a clone or disk replacement, wrong type), and whether the device exists (<code>lsblk</code>, <code>blkid</code>). Repair with <code>fsck</code> (ext4) or <code>xfs_repair</code> (XFS) on the <em>unmounted</em> device. If the ext4 primary superblock is damaged, <code>dumpe2fs /dev/sdb1 | grep -i superblock</code> lists the backups and <code>e2fsck -b 32768 /dev/sdb1</code> repairs using one.`,
        `<strong>Partition not writable</strong>: a filesystem remounted read-only after errors (<code>mount | grep ro,</code>), an immutable attribute, a full disk, or wrong permissions. <strong>Quota issues</strong>: users exceeding limits get "Disk quota exceeded"; check with <code>quota -u user</code> or <code>repquota -a</code> and change limits with <code>edquota</code> or <code>setquota</code>. <strong>Device failure</strong>: I/O errors in dmesg, SMART warnings (<code>smartctl -a</code>) and degraded RAID in <code>/proc/mdstat</code>.`,
      ],
      keypoint: 'Full disk: df -h then du; space not freed: lsof +L1; free space but no new files: df -i.',
    },
    {
      title: 'Operating System and Application Faults',
      paragraphs: [
        `<strong>Package dependency problems</strong>: read the dnf or apt error, then resolve the missing package (enable the right repository), use <code>dnf history undo</code> to roll back, or <code>apt --fix-broken install</code>. Avoid <code>rpm --nodeps</code>, which leaves a broken system.`,
        `<strong>PATH misconfiguration</strong>: "command not found" for a program that exists means its directory is not in <code>$PATH</code>; check <code>echo $PATH</code> and the startup files, or call it by full path. <strong>Segmentation faults</strong> come from a program accessing invalid memory: check <code>dmesg</code>, core dumps (<code>coredumpctl</code>), library mismatches (<code>ldd</code>) and pending updates.`,
        `<strong>Memory leaks</strong> show as a process's resident memory (RES/RSS) growing steadily until the <strong>OOM killer</strong> ends it; look for "Out of memory: Killed process" in dmesg or the journal. Restart and report the leak, or limit memory with systemd <code>MemoryMax=</code>. <strong>Unresponsive processes</strong>: send SIGTERM, then SIGKILL; a process stuck in state D is waiting on I/O and will not die until the I/O completes or fails.`,
      ],
      keypoint: 'OOM kills appear in dmesg; "command not found" for an installed tool usually means PATH.',
    },
  ],
  scenarios: [
    ['After a disk replacement, a server boots into emergency mode with "dependency failed for /data". What do you do?', 'Log in, check journalctl -xb and blkid: the UUID in /etc/fstab no longer matches. Update fstab (or add nofail), run mount -a, then reboot.'],
    ['After a kernel update, a server panics at boot. How do you get it running quickly?', 'Choose the previous kernel at the GRUB menu, then investigate: rebuild the initramfs for the new kernel or remove it, and set the working kernel as default.'],
    ['Users get "Disk quota exceeded" though the filesystem has plenty of space. What do you check?', 'User quotas: quota -u <user> or repquota -a, and raise the limit with edquota or setquota if appropriate.'],
    ['Management wants to know whether the web service met its 99.9% availability commitment. Which terms describe the commitment and the measurement?', 'The commitment is the SLA; the measured availability is the SLI, compared with the internal SLO target.'],
  ],
  labs: [
    {
      type: 'click-match',
      id: 'ch11-lab-sl',
      title: '🎯 SLA, SLO or SLI?',
      instructions: 'Click a statement, then click the term it describes.',
      categories: ['SLA', 'SLO', 'SLI'],
      items: [
        { text: 'Contract promising 99.9% uptime with service credits', category: 'SLA' },
        { text: 'Internal target of 99.95% to stay safely inside the contract', category: 'SLO' },
        { text: 'Measured: 99.97% of requests succeeded this month', category: 'SLI' },
        { text: 'Measured 95th-percentile response time of 180 ms', category: 'SLI' },
      ],
    },
    {
      type: 'click-match',
      id: 'ch11-lab-symptom',
      title: '🎯 Match the Symptom to the First Check',
      instructions: 'Click a symptom, then click the first command you would run.',
      categories: ['df -i', 'lsof +L1', 'journalctl -u', 'echo $PATH'],
      items: [
        { text: '"No space left on device" while df -h shows free space', category: 'df -i' },
        { text: 'Deleted a 20 GB log but df still shows the disk full', category: 'lsof +L1' },
        { text: 'A service shows "failed" in systemctl', category: 'journalctl -u' },
        { text: '"command not found" for a tool you know is installed', category: 'echo $PATH' },
      ],
    },
    {
      type: 'fill-blank',
      id: 'ch11-lab-fill',
      title: '✏️ Troubleshooting Commands',
      instructions: 'Type the missing word.',
      questions: [
        { prompt: 'Repair an unmounted XFS filesystem: _____', answer: 'xfs_repair' },
        { prompt: 'List failed systemd units: systemctl --_____', answer: 'failed' },
        { prompt: 'SNMP messages sent by a device when an event occurs: _____', answer: 'traps' },
        { prompt: 'Show a quota report for all users: _____ -a', answer: 'repquota' },
      ],
    },
  ],
  flashcards: [
    { term: 'SLA', def: 'Service level agreement: the commitment made to customers.' },
    { term: 'SLO', def: 'Service level objective: the internal target used to meet the SLA.' },
    { term: 'SLI', def: 'Service level indicator: the measured value, such as availability or latency.' },
    { term: 'SNMP trap', def: 'Unsolicited message a device sends to the monitoring server when an event happens.' },
    { term: 'MIB', def: 'Management information base: defines the values that can be read over SNMP.' },
    { term: 'Health check', def: 'Regular probe of a service endpoint to confirm it is working.' },
    { term: 'Log aggregation', def: 'Collecting logs from many systems into one place for search and alerting.' },
    { term: 'Kernel panic', def: 'Fatal kernel error that halts the system.' },
    { term: 'OOM killer', def: 'Kernel mechanism that kills a process when memory runs out.' },
    { term: 'Segmentation fault', def: 'Crash caused by a program accessing memory it is not allowed to use.' },
    { term: 'Inode exhaustion', def: 'No free inodes remain, so new files cannot be created despite free space.' },
  ],
  quiz: [
    { q: 'Which term describes the measured percentage of successful requests?', opts: ['SLA', 'SLO', 'SLI', 'MIB'], ans: 2, topicIdx: 0, exp: 'An SLI is the actual measured indicator.' },
    { q: 'What is the first step of a structured troubleshooting method?', opts: ['Implement a fix', 'Identify the problem', 'Document findings', 'Escalate to the vendor'], ans: 1, topicIdx: 1, exp: 'Gather symptoms, error messages and recent changes before forming a theory.' },
    { q: 'A server shows "grub rescue>" at boot. What is the usual fix?', opts: ['Rebuild the initramfs', 'Boot rescue media and reinstall GRUB', 'Run fsck on /home', 'Set SELinux to permissive'], ans: 1, topicIdx: 2, exp: 'GRUB cannot find its files; reinstall it and regenerate its configuration from rescue media.' },
    { q: 'Which command repairs an ext4 filesystem?', opts: ['xfs_repair', 'fsck', 'mkfs', 'tune2fs -l'], ans: 1, topicIdx: 3, exp: 'fsck (e2fsck) checks and repairs ext filesystems; run it unmounted.' },
    { q: 'Where do you find evidence that the kernel killed a process because memory ran out?', opts: ['/etc/security/limits.conf', 'dmesg or the journal ("Out of memory")', '/proc/cmdline', '~/.bash_history'], ans: 1, topicIdx: 4, exp: 'The OOM killer logs its actions to the kernel log.' },
  ],
  practice: [
    {
      q: 'A monitoring tool must receive an immediate message whenever a network switch reports a failed power supply, without waiting for the next poll. Which mechanism provides this?',
      o: ['SNMP traps', 'SNMP GET polling every 15 minutes', 'A cron job running ping', 'Log rotation'],
      a: 'A',
      e: 'Traps are sent by the device as soon as the event happens.',
      w: { B: 'Polling detects the fault only at the next interval.', C: 'ping shows reachability, not power supply status.', D: 'Log rotation manages log files.' },
    },
    {
      q: 'A cloned VM boots into emergency mode with "Timed out waiting for device /dev/disk/by-uuid/...". The data disk is present. What is the most likely cause?',
      o: ['The fstab entry refers to the original disk\'s UUID', 'SELinux is enforcing', 'The root password expired', 'The network is down'],
      a: 'A',
      e: 'The clone\'s data disk has a different UUID from the one in /etc/fstab, so systemd cannot find it.',
      w: { B: 'SELinux denials do not stop devices from being found.', C: 'An expired password does not affect mounting.', D: 'A local disk mount does not depend on the network.' },
    },
    {
      q: 'Users receive "No space left on device" on /home, but "df -h /home" shows 60% used. Which command should the administrator run next?',
      o: ['df -i /home', 'fsck /home', 'mkfs.ext4 /dev/sdb1', 'chattr -i /home'],
      a: 'A',
      e: 'Free blocks with failing file creation points to inode exhaustion, which df -i shows.',
      w: { B: 'fsck on a mounted filesystem is unsafe and not indicated.', C: 'mkfs destroys all data.', D: 'An immutable flag gives "Operation not permitted", not "No space left".' },
    },
    {
      q: 'An application server\'s Java process is killed every few days. The journal shows "Out of memory: Killed process 4211 (java)", and its resident memory grows steadily after each restart. What is the most likely cause?',
      o: ['A memory leak in the application', 'A full root filesystem', 'A wrong default gateway', 'An expired TLS certificate'],
      a: 'A',
      e: 'Steady growth in resident memory until the OOM killer ends the process is the classic sign of a leak.',
      w: { B: 'A full disk causes write errors, not OOM kills.', C: 'Routing problems cause connection failures.', D: 'Certificate expiry causes TLS handshake errors.' },
    },
    {
      q: 'After a kernel update, a server reboots into a kernel panic. What should the administrator do first to restore service?',
      o: ['Select the previous kernel from the GRUB menu', 'Reinstall the operating system', 'Run fsck -y on every filesystem', 'Disable SELinux on the kernel command line'],
      a: 'A',
      e: 'Booting the last known good kernel restores service quickly so the new kernel can be investigated.',
      w: { B: 'Reinstalling is unnecessary and destructive.', C: 'There is no evidence of filesystem damage.', D: 'SELinux does not cause a kernel panic at boot.' },
    },
  ],
};
