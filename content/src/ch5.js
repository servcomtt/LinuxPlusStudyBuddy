'use strict';
// Chapter 5 — Files, Accounts and Processes (objectives 2.1, 2.2, 2.3). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'Working with Files and Directories',
      paragraphs: [
        `<ul><li><code>ls -la</code> lists all files with details; <code>pwd</code> prints the current directory; <code>cd</code> changes it.</li><li><code>cp -a</code> copies preserving ownership, permissions and times; <code>mv</code> moves or renames; <code>rm -r</code> deletes a tree (there is no recycle bin); <code>rmdir</code> deletes only empty directories; <code>mkdir -p a/b/c</code> creates parents.</li><li><code>touch</code> creates an empty file or updates its timestamp.</li><li><code>file</code> identifies content type; <code>stat</code> shows inode number, size, permissions and the access, modify and change times.</li><li><code>diff -u</code> and <code>sdiff</code> compare files line by line.</li><li><code>lsof</code> lists open files, for example <code>lsof /var</code> or <code>lsof -p PID</code>.</li></ul>`,
      ],
      keypoint: 'stat shows the inode and all three timestamps; lsof shows who holds a file open.',
    },
    {
      title: 'Finding Files and Links',
      paragraphs: [
        `<code>find</code> searches the live tree by any attribute: <code>find /var/log -type f -name '*.log' -mtime +30 -delete</code>; <code>-size +100M</code>, <code>-user</code>, <code>-perm -4000</code> (SUID files), <code>-exec cmd {} \;</code> runs a command on each result. <code>locate</code> searches a prebuilt database (refresh it with <code>updatedb</code>), so it is fast but can be out of date.`,
        `A <strong>hard link</strong> (<code>ln target link</code>) is a second name for the same inode: it shares data and permissions, survives deletion of the original name, but cannot cross filesystems or point to directories. A <strong>symbolic link</strong> (<code>ln -s target link</code>) is a small file holding a path: it can cross filesystems and point to directories, but breaks if the target is removed.`,
        `Files in <code>/dev</code> are device nodes: <strong>block devices</strong> (<code>b</code> in <code>ls -l</code>, such as disks) transfer data in blocks with buffering; <strong>character devices</strong> (<code>c</code>, such as terminals and <code>/dev/null</code>) transfer a stream of bytes.`,
      ],
      keypoint: 'Hard link = same inode, same filesystem. Symlink = a path, can dangle.',
    },
    {
      title: 'Users, Groups and Account Files',
      paragraphs: [
        `<code>/etc/passwd</code> holds one line per account: name, x, UID, GID, comment, home and shell. Password hashes and ageing data are in <code>/etc/shadow</code>, readable only by root. Groups are in <code>/etc/group</code>. <code>getent passwd alice</code> looks an account up through nsswitch, so it also finds LDAP or SSSD users.`,
        `UID 0 is root. <strong>System and service accounts</strong> usually have UIDs below 1000 and a non-login shell; regular users start at 1000 (set by <code>UID_MIN</code> in <code>/etc/login.defs</code>). The <strong>EUID/EGID</strong> are the effective IDs a process runs with, which differ from the real IDs for SUID programs and sudo.`,
        `<code>useradd -m -s /bin/bash -G wheel alice</code> creates a user with a home directory copied from <code>/etc/skel</code>. <code>usermod -aG docker alice</code> adds a supplementary group (without <code>-a</code>, <code>-G</code> replaces all of them). <code>userdel -r</code> removes the user and home. <code>adduser</code>/<code>deluser</code> are interactive wrappers on Debian. <code>groupadd</code>, <code>groupmod</code>, <code>groupdel</code> manage groups; <code>passwd</code> sets passwords and <code>chsh</code> changes the shell.`,
      ],
      keypoint: 'usermod -aG appends a group; -G alone replaces the list. New homes are copied from /etc/skel.',
    },
    {
      title: 'Locking, Expiry and Who Is Logged In',
      paragraphs: [
        `<code>passwd -l</code> or <code>usermod -L</code> locks a password (adds <code>!</code> to the hash); <code>-u</code>/<code>-U</code> unlock. A locked password does not stop SSH key logins: also set the expiry date or a nologin shell. <code>chage -l alice</code> lists ageing settings; <code>chage -M 90 -W 7 alice</code> sets a 90-day maximum with a 7-day warning; <code>chage -E 2026-12-31</code> expires the account; <code>chage -d 0</code> forces a password change at next login. Defaults for new accounts are in <code>/etc/login.defs</code> and <code>/etc/default/useradd</code>.`,
        `<code>id</code> shows UID, GID and groups; <code>groups</code> lists group membership; <code>whoami</code> prints the effective user; <code>who</code> and <code>w</code> show current sessions (<code>w</code> adds what they are running); <code>last</code> lists recent logins from wtmp, and <code>lastlog</code> shows each account's most recent login.`,
      ],
      keypoint: 'chage manages password ageing and account expiry; locking the password does not block SSH keys.',
    },
    {
      title: 'Processes, States and Priorities',
      paragraphs: [
        `Every process has a <strong>PID</strong> and a parent (<strong>PPID</strong>); <code>pstree -p</code> shows the tree. States shown by <code>ps</code> and <code>top</code>: <strong>R</strong> running, <strong>S</strong> sleeping, <strong>D</strong> uninterruptible sleep (blocked, usually on I/O), <strong>T</strong> stopped and <strong>Z</strong> zombie (finished but not yet reaped by its parent; it uses no resources except a process-table entry).`,
        `<code>ps aux</code> or <code>ps -ef</code> list processes; <code>top</code>, <code>htop</code> and <code>atop</code> show them live; <code>pidstat</code> and <code>mpstat</code> report per-process and per-CPU use; <code>strace -p PID</code> traces system calls; <code>/proc/PID/</code> exposes each process's status, open files and limits.`,
        `<strong>Nice values</strong> run from -20 (highest priority) to 19 (lowest). <code>nice -n 10 cmd</code> starts a command with lower priority; <code>renice -n 5 -p PID</code> changes a running one. Only root can raise priority (lower the value). <code>ulimit -a</code> and <code>/etc/security/limits.conf</code> set per-user limits such as open files (<code>nofile</code>) and processes (<code>nproc</code>).`,
      ],
      keypoint: 'Nice -20 is highest priority, 19 lowest. D state = blocked on I/O. Zombies need their parent to reap them.',
    },
    {
      title: 'Job Control, Signals and Scheduling',
      paragraphs: [
        `<code>cmd &amp;</code> runs in the background; <kbd>Ctrl+Z</kbd> suspends the foreground job; <code>jobs</code> lists jobs; <code>bg %1</code> resumes job 1 in the background and <code>fg %1</code> brings it to the foreground. <kbd>Ctrl+C</kbd> sends SIGINT; <kbd>Ctrl+D</kbd> sends end-of-file. <code>nohup cmd &amp;</code> keeps a command running after you log out. <code>exec cmd</code> replaces the shell with the command.`,
        `Signals: <strong>SIGHUP (1)</strong> often tells a daemon to reload its configuration; <strong>SIGTERM (15)</strong> is the default polite stop; <strong>SIGKILL (9)</strong> cannot be caught and kills immediately, so use it last. <code>kill PID</code>, <code>killall name</code> and <code>pkill -u alice</code> send signals.`,
        `<strong>cron</strong> runs recurring jobs: <code>crontab -e</code> edits a user's table; fields are minute, hour, day of month, month, day of week (<code>*/15 2 * * 1-5 /opt/job.sh</code>). <strong>anacron</strong> runs daily/weekly jobs that were missed while the machine was off. <strong>at</strong> runs a one-time job (<code>at 02:00</code>); <code>atq</code> lists and <code>atrm</code> removes them.`,
      ],
      keypoint: 'Try SIGTERM (15) before SIGKILL (9). cron = recurring, at = once, anacron = catch up after downtime.',
    },
  ],
  scenarios: [
    ['A contractor\'s account must stop working on 31 December but must not be deleted. What do you run?', 'chage -E 2026-12-31 contractor (or usermod -e). The account expires on that date and keeps its files.'],
    ['You added alice to the docker group with "usermod -G docker alice" and now she has lost access to the wheel group. What went wrong?', '-G without -a replaces all supplementary groups. Use usermod -aG wheel,docker alice.'],
    ['A long backup started in an SSH session must keep running after you disconnect. You already started it in the foreground. What do you do?', 'Press Ctrl+Z, run bg to resume it in the background, then disown it (or, next time, start it with nohup or in tmux/screen).'],
    ['A disk is full, but du cannot account for the space. What might be holding it?', 'A deleted file still held open by a process. lsof +L1 (or lsof | grep deleted) shows it; restart or signal the process to release the space.'],
  ],
  labs: [
    {
      type: 'click-match',
      id: 'ch5-lab-signals',
      title: '🎯 Match the Signal',
      instructions: 'Click a description, then click the signal.',
      categories: ['SIGHUP (1)', 'SIGKILL (9)', 'SIGTERM (15)', 'SIGTSTP (Ctrl+Z)'],
      items: [
        { text: 'Ask a daemon to reload its configuration', category: 'SIGHUP (1)' },
        { text: 'Cannot be caught or ignored', category: 'SIGKILL (9)' },
        { text: 'Default signal sent by kill', category: 'SIGTERM (15)' },
        { text: 'Lets a process clean up before exiting', category: 'SIGTERM (15)' },
        { text: 'Suspends the foreground job', category: 'SIGTSTP (Ctrl+Z)' },
      ],
    },
    {
      type: 'click-order',
      id: 'ch5-lab-nice',
      title: '🧠 Order by Scheduling Priority',
      instructions: 'Order the nice values from highest CPU priority to lowest.',
      items: ['19', '0', '-20', '10', '-5'],
      answer: ['-20', '-5', '0', '10', '19'],
    },
    {
      type: 'fill-blank',
      id: 'ch5-lab-fill',
      title: '✏️ Accounts and Processes',
      instructions: 'Type the missing command or file.',
      questions: [
        { prompt: 'Template files for new home directories are in /etc/_____', answer: 'skel' },
        { prompt: 'Password hashes are stored in /etc/_____', answer: 'shadow' },
        { prompt: 'Set password ageing and account expiry: _____', answer: 'chage' },
        { prompt: 'Change the priority of a running process: _____', answer: 'renice' },
        { prompt: 'Create a symbolic link: ln -_____ target link', answer: 's' },
      ],
    },
  ],
  flashcards: [
    { term: 'Hard link', def: 'An additional directory entry for the same inode; cannot cross filesystems.' },
    { term: 'Symbolic link', def: 'A file that points to a path; can cross filesystems and dangle if the target is removed.' },
    { term: 'Block device', def: 'Device that transfers data in buffered blocks, such as a disk (b in ls -l).' },
    { term: 'Character device', def: 'Device that transfers a byte stream, such as a terminal or /dev/null (c in ls -l).' },
    { term: '/etc/shadow', def: 'Root-only file holding password hashes and ageing data.' },
    { term: '/etc/skel', def: 'Template directory copied into new users\' home directories.' },
    { term: 'EUID', def: 'Effective user ID: the identity a process uses for permission checks.' },
    { term: 'chage', def: 'Sets password ageing, forced changes and account expiry dates.' },
    { term: 'Zombie process', def: 'A finished process whose exit status has not yet been collected by its parent.' },
    { term: 'nice value', def: 'Scheduling priority from -20 (highest) to 19 (lowest).' },
    { term: 'SIGKILL', def: 'Signal 9: ends a process immediately; it cannot be caught.' },
    { term: 'anacron', def: 'Runs periodic jobs that were missed while the system was powered off.' },
  ],
  quiz: [
    { q: 'Which statement about hard links is true?', opts: ['They can point to directories', 'They can span filesystems', 'They share the same inode as the original file', 'They break when the original name is deleted'], ans: 2, topicIdx: 1, exp: 'A hard link is another name for the same inode, so the data survives until every name is removed.' },
    { q: 'Which command adds alice to the developers group without removing her other groups?', opts: ['usermod -G developers alice', 'usermod -aG developers alice', 'groupmod -n developers alice', 'useradd -G developers alice'], ans: 1, topicIdx: 2, exp: '-a (append) is required with -G; otherwise the supplementary group list is replaced.' },
    { q: 'Which command forces a user to change their password at next login?', opts: ['passwd -l user', 'chage -d 0 user', 'usermod -e 0 user', 'chage -M 0 user'], ans: 1, topicIdx: 3, exp: 'Setting the last-change date to 0 makes the password count as expired.' },
    { q: 'A process shows state D in ps. What does that mean?', opts: ['It is a daemon', 'It is in uninterruptible sleep, usually waiting for I/O', 'It has been deleted', 'It is being debugged'], ans: 1, topicIdx: 4, exp: 'D processes are blocked in the kernel, usually on disk or network I/O, and do not respond to signals until it completes.' },
    { q: 'Which signal is sent by default by the kill command?', opts: ['SIGHUP (1)', 'SIGINT (2)', 'SIGKILL (9)', 'SIGTERM (15)'], ans: 3, topicIdx: 5, exp: 'kill sends SIGTERM unless another signal is specified.' },
    { q: 'Which tool should schedule a single job to run tonight at 23:30?', opts: ['crontab', 'anacron', 'at', 'nohup'], ans: 2, topicIdx: 5, exp: 'at runs a job once at a given time; cron is for recurring jobs.' },
  ],
  practice: [
    {
      q: 'A security audit requires a list of all SUID files on the root filesystem. Which command provides it?',
      o: ['find / -xdev -perm -4000 -type f', 'locate -perm 4000', 'ls -lR / | grep rws', 'stat -c %a / | grep 4'],
      a: 'A',
      e: 'find -perm -4000 matches files with the SUID bit set; -xdev keeps the search on one filesystem.',
      w: { B: 'locate searches names only and has no permission filter.', C: 'This misses SUID files without execute (S) and is very slow.', D: 'This only shows the mode of the root directory itself.' },
    },
    {
      q: 'A departing employee\'s account must be disabled immediately, including logins with SSH keys, while their files are kept for review. Which action is most effective?',
      o: ['passwd -l jsmith', 'usermod -e 1 -s /sbin/nologin jsmith', 'userdel jsmith', 'chage -M 0 jsmith'],
      a: 'B',
      e: 'Expiring the account blocks every login method, including SSH keys, and the nologin shell adds a second barrier; the home directory stays.',
      w: { A: 'Locking the password does not stop SSH key authentication.', C: 'userdel removes the account, losing the UID-to-name mapping for the files under review.', D: 'chage -M 0 only affects password ageing.' },
    },
    {
      q: 'A batch job is slowing down an interactive application. The administrator wants the batch job (PID 4521) to keep running but receive less CPU time. Which command should be used?',
      o: ['kill -STOP 4521', 'renice -n 15 -p 4521', 'nice -n -10 4521', 'kill -9 4521'],
      a: 'B',
      e: 'A higher nice value lowers a running process\'s scheduling priority.',
      w: { A: 'SIGSTOP pauses the job completely.', C: 'nice starts new commands, and -10 would raise priority.', D: 'SIGKILL ends the job.' },
    },
    {
      q: 'The df command shows /var at 100%, but "du -sh /var" reports far less used space. Which command will most likely reveal the cause?',
      o: ['lsof +L1', 'df -i', 'fsck /var', 'ls -la /var'],
      a: 'A',
      e: 'Deleted files that are still open keep their space allocated but no longer appear to du; lsof +L1 lists open files with no links.',
      w: { B: 'Inode exhaustion would show free blocks, not missing space.', C: 'fsck must not be run on a mounted filesystem and is not needed here.', D: 'ls cannot show deleted files.' },
    },
    {
      q: 'A web server daemon re-reads its configuration when it receives a hang-up signal. Which command reloads it without stopping service?',
      o: ['kill -9 $(pidof httpd)', 'kill -HUP $(pidof -s httpd)', 'killall -STOP httpd', 'kill -15 $(pidof httpd)'],
      a: 'B',
      e: 'SIGHUP (1) is the conventional "reload configuration" signal for daemons.',
      w: { A: 'SIGKILL ends the daemon immediately.', C: 'SIGSTOP freezes the processes.', D: 'SIGTERM asks the processes to exit.' },
    },
    {
      q: 'A maintenance script must run at 02:15 every weekday. Which crontab entry is correct?',
      o: ['15 2 * * 1-5 /opt/maint.sh', '2 15 * * 1-5 /opt/maint.sh', '15 2 1-5 * * /opt/maint.sh', '* 2 15 * 1-5 /opt/maint.sh'],
      a: 'A',
      e: 'The fields are minute, hour, day of month, month and day of week; 1-5 in the last field is Monday to Friday.',
      w: { B: 'This runs at 15:02.', C: '1-5 in the third field means the 1st to 5th of each month.', D: 'This runs every minute of 02:00 on the 15th.' },
    },
  ],
};
