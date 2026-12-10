'use strict';
// Chapter 8 — Hardening, Cryptography and Compliance (objectives 3.3, 3.4, 3.5, 3.6). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'sudo and Privilege Escalation',
      paragraphs: [
        `<code>sudo</code> runs single commands with elevated rights and logs each use; <code>su -</code> switches to another account (root by default) with a full login environment and needs that account's password. Edit the policy only with <code>visudo</code>, which checks syntax before saving; put local rules in <code>/etc/sudoers.d/</code>.`,
        `<pre>%wheel        ALL=(ALL)       ALL
alice         ALL=(root)      /usr/bin/systemctl restart nginx
backup        ALL=(root)      NOPASSWD: /usr/bin/rsync
Defaults:web  noexec</pre>`,
        `Members of <code>wheel</code> (RHEL) or <code>sudo</code> (Debian/Ubuntu) usually get full rights. <code>NOPASSWD</code> skips the password prompt (use sparingly); <code>NOEXEC</code> stops a permitted program from launching further programs, closing shell escapes. <code>sudo -i</code> gives a root login shell; <code>sudo -l</code> lists what you may run.`,
      ],
      keypoint: 'Always edit sudoers with visudo; grant specific commands, not ALL.',
    },
    {
      title: 'Permissions, Special Bits, ACLs and Attributes',
      paragraphs: [
        `<code>chmod 750 file</code> (or <code>u=rwx,g=rx,o=</code>) sets read (4), write (2) and execute (1) for user, group and others; <code>chown user:group</code> and <code>chgrp</code> change ownership. The <strong>umask</strong> removes bits from new files: with umask 027, new files are 640 and directories 750.`,
        `<strong>SUID</strong> (4000, <code>u+s</code>) runs a program as its owner (for example <code>passwd</code>); <strong>SGID</strong> (2000, <code>g+s</code>) on a directory makes new files inherit its group, ideal for shared team folders; the <strong>sticky bit</strong> (1000, <code>+t</code>, as on <code>/tmp</code>) lets only a file's owner delete or rename it. Remove unnecessary SUID bits; each is a potential privilege escalation.`,
        `<strong>ACLs</strong> grant extra users or groups access: <code>setfacl -m u:bob:rw file</code>, <code>setfacl -d -m g:dev:rwx dir</code> (default ACL for new files), <code>setfacl -b</code> removes all; <code>getfacl</code> shows them, and <code>ls -l</code> marks them with <code>+</code>. <strong>Attributes</strong> apply even to root: <code>chattr +i</code> (immutable) and <code>chattr +a</code> (append only, good for logs); check with <code>lsattr</code>.`,
      ],
      keypoint: 'SGID directory = shared group; sticky = only owners delete; chattr +i stops even root.',
    },
    {
      title: 'SELinux',
      paragraphs: [
        `<strong>SELinux</strong> adds mandatory access control: every process and file has a context (<code>user:role:type:level</code>), and policy decides which <em>types</em> may interact, regardless of Unix permissions. Modes: <strong>enforcing</strong> (deny and log), <strong>permissive</strong> (log only) and <strong>disabled</strong>. <code>getenforce</code>/<code>setenforce 0|1</code> switch at runtime; <code>/etc/selinux/config</code> sets the boot mode.`,
        `Contexts: <code>ls -Z</code> and <code>ps -Z</code> show them. <code>chcon -t httpd_sys_content_t file</code> changes one temporarily (lost on relabel); <code>semanage fcontext -a -t httpd_sys_content_t '/web(/.*)?'</code> followed by <code>restorecon -Rv /web</code> makes it permanent. <code>semanage port -a -t http_port_t -p tcp 8081</code> allows a service on a non-standard port.`,
        `<strong>Booleans</strong> switch policy features: <code>getsebool -a</code>, <code>setsebool -P httpd_can_network_connect on</code> (<code>-P</code> = persistent). Denials appear as AVC messages in <code>/var/log/audit/audit.log</code>; <code>sealert</code> explains them and <code>audit2allow</code> generates a custom policy module (review it before loading). Ubuntu uses <strong>AppArmor</strong>, a path-based alternative.`,
      ],
      keypoint: 'Wrong label? semanage fcontext + restorecon. Feature blocked? setsebool -P. Never fix by disabling SELinux.',
    },
    {
      title: 'Hardening SSH and the Attack Surface',
      paragraphs: [
        `In <code>/etc/ssh/sshd_config</code>: <code>PermitRootLogin no</code>, <code>PasswordAuthentication no</code> (use keys: <code>ssh-keygen</code>, <code>ssh-copy-id</code>), <code>AllowUsers</code>/<code>AllowGroups</code> to limit who may log in, <code>X11Forwarding no</code> unless needed, and <code>Port</code> to change the port. Validate with <code>sshd -t</code> before restarting. <code>ssh-agent</code> holds decrypted keys for a session (add them with <code>ssh-add</code>). SFTP users can be confined with <code>ChrootDirectory</code> and <code>ForceCommand internal-sftp</code>. <strong>fail2ban</strong> bans addresses after repeated failed logins (<code>fail2ban-client status sshd</code> shows bans).`,
        `<strong>SSH tunnelling</strong> carries other traffic inside SSH: <code>ssh -L 8080:db:5432 jump</code> forwards a local port to a remote service.`,
        `Reduce the attack surface: replace Telnet, FTP and TFTP (clear text) with SSH and SFTP; disable unused services; blacklist unused filesystem modules (cramfs, udf) in <code>/etc/modprobe.d/</code>; remove unneeded SUID bits; and use <strong>UEFI Secure Boot</strong> so only signed boot code runs.`,
      ],
      keypoint: 'Keys only, no root login, AllowGroups, sshd -t before restart.',
    },
    {
      title: 'Account Hardening',
      paragraphs: [
        `Password policy: minimum length matters more than complexity rules; check new passwords against <strong>breach lists</strong>; set history to stop reuse (<code>remember=</code> in <code>pam_pwhistory</code>); set expiry where policy requires it (<code>chage</code>, <code>PASS_MAX_DAYS</code> in <code>/etc/login.defs</code>). <code>pam_pwquality</code> (<code>/etc/security/pwquality.conf</code>: <code>minlen</code>, <code>dcredit</code>, ...) enforces strength. Add <strong>MFA</strong> for administrators and remote access.`,
        `Lock accounts after repeated failures with <code>pam_faillock</code> (older systems: <code>pam_tally2</code>); <code>faillock --user alice --reset</code> unlocks. Service accounts get a <strong>restricted shell</strong> such as <code>/sbin/nologin</code> or <code>/usr/sbin/nologin</code>, which refuses interactive logins; <code>rbash</code> limits a user to a fixed set of commands. Work as a normal user and elevate with sudo only when needed: <strong>least privilege</strong>.`,
      ],
      keypoint: 'Length + breach-list checks + MFA; lock after failures; nologin for service accounts.',
    },
    {
      title: 'Cryptography on Linux',
      paragraphs: [
        `<strong>Data at rest</strong>: <strong>LUKS2</strong> encrypts block devices (<code>cryptsetup luksFormat /dev/sdb</code>, <code>cryptsetup open /dev/sdb secure</code>, entries in <code>/etc/crypttab</code>) and uses <strong>Argon2</strong>, a memory-hard key derivation function that slows brute-force attacks. <strong>GPG</strong> encrypts and signs files (<code>gpg -c</code> symmetric, <code>gpg -e -r bob</code> public key, <code>gpg --verify</code>).`,
        `<strong>Data in transit</strong>: <strong>TLS</strong> 1.2 and 1.3 only (disable SSL and TLS 1.0/1.1); <strong>OpenSSL</strong> and <strong>LibreSSL</strong> are the libraries and tools (<code>openssl s_client -connect host:443</code> tests a server, <code>openssl x509 -in cert.pem -noout -dates</code> shows expiry). <strong>WireGuard</strong> is a fast, modern VPN built into the kernel. RHEL's <code>update-crypto-policies --set DEFAULT|FUTURE</code> removes weak algorithms system-wide.`,
        `<strong>Hashing</strong> gives a fixed-size fingerprint (<code>sha256sum file</code>); <strong>HMAC</strong> combines a hash with a secret key to prove integrity and origin. Avoid MD5 and SHA-1. <strong>Certificates</strong> should come from a trusted CA, commercial or no-cost (Let's Encrypt), rather than being self-signed, which clients cannot verify. Trusted roots are in the system store (<code>update-ca-trust</code>, <code>update-ca-certificates</code>).`,
      ],
      keypoint: 'LUKS2 at rest, TLS 1.2+ in transit, SHA-256 not MD5, CA-signed not self-signed.',
    },
    {
      title: 'Compliance, Auditing and Secure Disposal',
      paragraphs: [
        `<strong>Vulnerability management</strong>: track <strong>CVEs</strong> and their <strong>CVSS</strong> scores; remember that enterprise distributions <strong>backport</strong> fixes, so a version number can look old but be patched (check the changelog: <code>rpm -q --changelog</code>). Scan with port scanners (nmap) and vulnerability scanners, inspect traffic with protocol analyzers (tcpdump, Wireshark), and look for service misconfigurations.`,
        `<strong>Standards</strong>: <strong>CIS Benchmarks</strong> list hardening settings; <strong>OpenSCAP</strong> (<code>oscap xccdf eval --profile cis ...</code>) checks a system against such profiles and reports. <strong>File integrity</strong>: <strong>AIDE</strong> builds a database of file hashes and reports changes (<code>aide --init</code>, <code>aide --check</code>); <strong>rkhunter</strong> looks for rootkits; <code>rpm -Va</code> or <code>debsums</code> verify installed files against package data. Anti-malware tools (such as ClamAV) and <strong>indicators of compromise</strong> support detection and response. Control the <strong>software supply chain</strong>: signed packages, trusted repositories, pinned versions.`,
        `<strong>Secure destruction</strong>: <code>shred -n 3 -z /dev/sdb</code>, <code>dd if=/dev/urandom of=/dev/sdb</code>, destructive <code>badblocks -w</code>, or <strong>cryptographic erasure</strong> (destroy the LUKS key so the data is unreadable). <strong>Login banners</strong> in <code>/etc/issue</code> (local, before login), <code>/etc/issue.net</code> (remote, before login) and <code>/etc/motd</code> (after login) show legal notices.`,
      ],
      keypoint: 'OpenSCAP checks CIS-style baselines; AIDE detects file changes; backported patches keep old version numbers.',
    },
  ],
  scenarios: [
    ['A web root was moved to /srv/web and Apache returns 403, though permissions are 755. SELinux is enforcing. What is the fix?', 'Label the new path: semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?" then restorecon -Rv /srv/web.'],
    ['A team folder must give every new file the team group, and members must not delete each other\'s files. Which bits do you set?', 'SGID and sticky bit on the directory: chmod 3770 /srv/team (with chgrp team).'],
    ['A scanner flags OpenSSH on a RHEL server as vulnerable because of its version number. How do you check?', 'Look up the CVE in the package changelog (rpm -q --changelog openssh | grep CVE-...) or the vendor advisory; RHEL backports fixes without changing the upstream version.'],
    ['Laptops holding customer data must be protected if stolen. What do you use?', 'Full-disk encryption with LUKS2 (set up at install), ideally unlocked with a passphrase or TPM; data at rest is unreadable without the key.'],
  ],
  labs: [
    {
      type: 'click-match',
      id: 'ch8-lab-bits',
      title: '🎯 Match the Permission Feature',
      instructions: 'Click a requirement, then click the feature that meets it.',
      categories: ['SUID', 'SGID', 'Sticky bit', 'ACL', 'Immutable attribute'],
      items: [
        { text: 'Program must run with its owner\'s rights', category: 'SUID' },
        { text: 'New files in a folder inherit the folder\'s group', category: 'SGID' },
        { text: 'Only the owner may delete files in a shared folder', category: 'Sticky bit' },
        { text: 'Give one extra user read access without changing the group', category: 'ACL' },
        { text: 'Not even root may modify the file until the flag is removed', category: 'Immutable attribute' },
      ],
    },
    {
      type: 'click-order',
      id: 'ch8-lab-selinux',
      title: '🧠 Fix an SELinux Label Permanently',
      instructions: 'Order the steps to troubleshoot and fix a wrong file context.',
      items: ['restorecon -Rv /srv/web', 'Check the AVC denial with ausearch -m avc or sealert', 'Confirm the page loads and no new AVC appears', 'ls -Z /srv/web to compare the context', 'semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?"'],
      answer: ['Check the AVC denial with ausearch -m avc or sealert', 'ls -Z /srv/web to compare the context', 'semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?"', 'restorecon -Rv /srv/web', 'Confirm the page loads and no new AVC appears'],
    },
    {
      type: 'fill-blank',
      id: 'ch8-lab-fill',
      title: '✏️ Hardening and Crypto Commands',
      instructions: 'Type the missing command or word.',
      questions: [
        { prompt: 'Safely edit the sudoers file: _____', answer: 'visudo' },
        { prompt: 'Make an SELinux boolean persistent: setsebool -_____', answer: 'P' },
        { prompt: 'Encrypt a block device: cryptsetup _____ /dev/sdb', answer: 'luksFormat' },
        { prompt: 'File integrity checker that keeps a hash database: _____', answer: 'AIDE' },
        { prompt: 'Banner shown to remote users before login: /etc/_____', answer: 'issue.net' },
      ],
    },
  ],
  flashcards: [
    { term: 'visudo', def: 'Edits /etc/sudoers with locking and syntax checking.' },
    { term: 'NOPASSWD', def: 'sudoers tag that lets a rule run without the user\'s password.' },
    { term: 'umask', def: 'Mask of permission bits removed from newly created files and directories.' },
    { term: 'Sticky bit', def: 'On a directory, only the file owner (or root) can delete or rename files.' },
    { term: 'setfacl', def: 'Adds, changes or removes access control list entries on files.' },
    { term: 'chattr +i', def: 'Makes a file immutable: it cannot be changed, renamed or deleted, even by root.' },
    { term: 'restorecon', def: 'Resets SELinux contexts to the policy defaults for the given paths.' },
    { term: 'SELinux boolean', def: 'On/off switch for optional policy behaviour, set with setsebool -P.' },
    { term: 'fail2ban', def: 'Bans source addresses after repeated authentication failures found in logs.' },
    { term: 'LUKS2', def: 'Linux disk encryption format, managed with cryptsetup, using Argon2 key derivation.' },
    { term: 'HMAC', def: 'Hash-based message authentication code: proves integrity and origin with a shared key.' },
    { term: 'OpenSCAP', def: 'Tool that scans systems against security profiles such as CIS benchmarks.' },
    { term: 'AIDE', def: 'Advanced Intrusion Detection Environment: detects changed files by comparing hashes.' },
    { term: 'Backporting', def: 'Applying a security fix to an older package version without changing its version number.' },
  ],
  quiz: [
    { q: 'Why should /etc/sudoers be edited with visudo?', opts: ['It encrypts the file', 'It checks syntax before saving, preventing a broken sudo', 'It is the only editor root can use', 'It adds the user to wheel automatically'], ans: 1, topicIdx: 0, exp: 'A syntax error in sudoers can lock everyone out of sudo; visudo refuses to save invalid files.' },
    { q: 'Which permission makes new files created in /srv/team belong to the directory\'s group?', opts: ['Sticky bit', 'SUID', 'SGID', 'umask 002'], ans: 2, topicIdx: 1, exp: 'SGID on a directory causes new files to inherit the directory group.' },
    { q: 'Which command makes a custom SELinux file context permanent?', opts: ['chcon', 'semanage fcontext', 'setenforce', 'getsebool'], ans: 1, topicIdx: 2, exp: 'semanage fcontext adds the rule to policy; restorecon then applies it. chcon changes are lost on relabel.' },
    { q: 'Which sshd_config setting blocks direct root logins over SSH?', opts: ['AllowUsers root', 'PermitRootLogin no', 'PasswordAuthentication no', 'UsePAM no'], ans: 1, topicIdx: 3, exp: 'PermitRootLogin no refuses root logins; admins log in as themselves and use sudo.' },
    { q: 'Which shell should a service account have so nobody can log in interactively with it?', opts: ['/bin/bash', '/bin/rbash', '/sbin/nologin', '/bin/sh'], ans: 2, topicIdx: 4, exp: 'nologin prints a message and refuses interactive logins.' },
    { q: 'Which technology encrypts a whole block device on Linux?', opts: ['GPG', 'LUKS2', 'HMAC', 'WireGuard'], ans: 1, topicIdx: 5, exp: 'LUKS2 with dm-crypt encrypts partitions and disks.' },
    { q: 'Which tool detects unexpected changes to system files by comparing them with a stored hash database?', opts: ['AIDE', 'nmap', 'logrotate', 'OpenSSL'], ans: 0, topicIdx: 6, exp: 'AIDE records file hashes and attributes and reports any difference.' },
  ],
  practice: [
    {
      q: 'The web team needs to restart Nginx on web01 without receiving full root access. Which sudoers entry follows least privilege?',
      o: ['%webteam ALL=(ALL) ALL', '%webteam ALL=(root) /usr/bin/systemctl restart nginx', '%webteam ALL=(root) NOPASSWD: ALL', 'webteam ALL=(ALL) /bin/bash'],
      a: 'B',
      e: 'The rule allows only the one command the team needs, run as root.',
      w: { A: 'This grants every command as any user.', C: 'This grants everything without even a password.', D: 'A root shell is equivalent to full root access.' },
    },
    {
      q: 'Apache on an SELinux-enforcing server must connect to a back-end application over the network, but connections are denied with AVC messages. Which command resolves this correctly?',
      o: ['setenforce 0', 'setsebool -P httpd_can_network_connect on', 'chmod 777 /var/www', 'chcon -t unconfined_t /usr/sbin/httpd'],
      a: 'B',
      e: 'The httpd_can_network_connect boolean allows outbound connections by httpd; -P keeps it after reboot.',
      w: { A: 'Permissive mode removes protection for the whole system.', C: 'File permissions are unrelated to network connections and 777 is unsafe.', D: 'Relabelling the binary to unconfined removes confinement and is not persistent.' },
    },
    {
      q: 'Members of the finance group share /srv/finance. Each file must belong to the finance group, and users must not be able to delete files created by others. Which command sets this up?',
      o: ['chmod 1770 /srv/finance', 'chmod 2770 /srv/finance', 'chmod 3770 /srv/finance', 'chmod 4770 /srv/finance'],
      a: 'C',
      e: '3 = SGID (2) + sticky (1): new files inherit the group, and only owners can delete their files.',
      w: { A: 'Sticky alone does not make new files inherit the group.', B: 'SGID alone lets members delete each other\'s files.', D: 'SUID on a directory has no useful effect on Linux.' },
    },
    {
      q: 'An auditor reports that a server still accepts TLS 1.0. Which approach best removes weak protocols system-wide on RHEL?',
      o: ['update-crypto-policies --set DEFAULT or FUTURE', 'Disable SELinux', 'Generate a new self-signed certificate', 'Restart sshd'],
      a: 'A',
      e: 'System-wide crypto policies set the minimum protocol versions and algorithms for OpenSSL, GnuTLS and other libraries.',
      w: { B: 'SELinux does not control TLS versions.', C: 'A certificate does not set allowed protocol versions, and self-signed certificates add risk.', D: 'Restarting sshd does not affect TLS settings.' },
    },
    {
      q: 'A vulnerability scanner flags a RHEL server because its OpenSSL version number matches one listed in a CVE. What should the administrator do first?',
      o: ['Compile the newest OpenSSL from source', 'Check the package changelog or vendor advisory for a backported fix', 'Remove OpenSSL', 'Disable the scanner check permanently'],
      a: 'B',
      e: 'Enterprise vendors backport security fixes without changing the upstream version, so verify the fix status first.',
      w: { A: 'A source build bypasses package management and vendor support.', C: 'Removing OpenSSL breaks many system components.', D: 'Silencing the check hides real risk if the fix is missing.' },
    },
    {
      q: 'Decommissioned drives that held LUKS-encrypted data must be made unrecoverable quickly before resale. Which method is most efficient?',
      o: ['Delete the partition table with fdisk', 'Cryptographic erasure: destroy the LUKS header and key slots', 'Run rm -rf on the mounted filesystem', 'Run fsck -y on the device'],
      a: 'B',
      e: 'Without the header and key slots the encrypted data cannot be decrypted, which renders it unreadable at once.',
      w: { A: 'The data remains on the disk and the partition table is easily rebuilt.', C: 'Deleted files can often be recovered.', D: 'fsck repairs filesystems; it does not destroy data.' },
    },
  ],
};
