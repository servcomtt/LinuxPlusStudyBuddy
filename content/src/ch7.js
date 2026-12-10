'use strict';
// Chapter 7 — Access Control, Logging and Firewalls (objectives 3.1, 3.2). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'PAM and polkit',
      paragraphs: [
        `<strong>Pluggable Authentication Modules (PAM)</strong> let every program share one configurable authentication stack. Each service has a file in <code>/etc/pam.d/</code> (such as <code>sshd</code>, <code>sudo</code>, <code>system-auth</code>) with lines of the form <em>type control module</em>. Types: <code>auth</code> (prove identity), <code>account</code> (is access allowed now?), <code>password</code> (changing it) and <code>session</code> (setup and logging). Controls such as <code>required</code>, <code>requisite</code>, <code>sufficient</code> and <code>optional</code> decide how results combine.`,
        `Useful modules: <code>pam_unix</code> (local passwords), <code>pam_sss</code> (SSSD), <code>pam_faillock</code> (lock after failed attempts), <code>pam_pwquality</code> (password strength), <code>pam_limits</code> (limits.conf) and OTP modules for <strong>MFA</strong>. Because PAM sits in front of every login, it is where you enforce MFA. On RHEL, use <code>authselect</code> rather than editing system-auth directly.`,
        `<strong>polkit</strong> authorises privileged actions requested by unprivileged programs over D-Bus, for example letting a desktop user reboot or manage network connections. Rules are JavaScript files in <code>/etc/polkit-1/rules.d/</code>; <code>pkexec</code> runs a command as another user through polkit.`,
      ],
      keypoint: 'PAM types: auth, account, password, session. MFA and lockout policies are enforced in PAM.',
    },
    {
      title: 'Directory Services: LDAP, Kerberos, SSSD and Samba',
      paragraphs: [
        `<strong>LDAP</strong> is a directory protocol (port 389, LDAPS 636) that stores users, groups and hosts centrally. <strong>Kerberos</strong> is a ticket-based single sign-on protocol: a client gets a ticket-granting ticket from the KDC (<code>kinit</code>, list with <code>klist</code>) and uses it to reach services without sending its password again. Kerberos needs accurate clocks (within 5 minutes by default) and working DNS.`,
        `<strong>SSSD</strong> connects Linux to LDAP, FreeIPA or Active Directory, caches credentials for offline logins, and plugs into PAM and nsswitch (<code>sss</code>). <code>realm join ad.example.com</code> discovers and joins a domain and configures SSSD for you; <code>realm list</code> shows the result. <strong>Winbind</strong>, part of <strong>Samba</strong>, is the alternative way to use AD accounts and is required when the host also serves SMB shares.`,
      ],
      keypoint: 'realm join sets up SSSD for AD; Kerberos fails when clocks drift.',
    },
    {
      title: 'Logging: journald, rsyslog and logrotate',
      paragraphs: [
        `<strong>systemd-journald</strong> collects messages from the kernel, services and syslog into a structured, indexed journal. <code>journalctl -u sshd</code> filters by unit, <code>-p err</code> by priority, <code>--since "1 hour ago"</code> by time, <code>-b</code> by boot, <code>-f</code> follows and <code>-k</code> shows kernel messages. The journal is kept in <code>/run/log/journal</code> (lost at reboot) unless <code>Storage=persistent</code> is set in <code>/etc/systemd/journald.conf</code> or <code>/var/log/journal</code> exists.`,
        `<strong>rsyslog</strong> writes text logs under <code>/var/log</code> (<code>messages</code> or <code>syslog</code>, <code>secure</code> or <code>auth.log</code>) using <em>facility.priority</em> rules in <code>/etc/rsyslog.conf</code>, and can forward to a central server (<code>*.* @@logs.example.com:514</code>, where <code>@@</code> is TCP). <code>logger</code> sends test messages.`,
        `<strong>logrotate</strong> (configs in <code>/etc/logrotate.conf</code> and <code>/etc/logrotate.d/</code>) rotates, compresses and deletes old logs so they do not fill the disk: <code>daily</code>, <code>rotate 14</code>, <code>compress</code>, <code>maxsize</code>, <code>postrotate</code>.`,
      ],
      keypoint: 'Persistent journal: Storage=persistent in journald.conf. Central logging: rsyslog forwarding.',
    },
    {
      title: 'Auditing with auditd',
      paragraphs: [
        `The Linux audit system records security-relevant events in the kernel, independent of application logs. <strong>auditd</strong> writes them to <code>/var/log/audit/audit.log</code>; SELinux denials appear there as AVC messages.`,
        `Rules go in <code>/etc/audit/rules.d/*.rules</code> (loaded with <code>augenrules --load</code>) or are added live with <code>auditctl</code>: <code>-w /etc/shadow -p wa -k shadow-changes</code> watches a file for writes and attribute changes; <code>-a always,exit -F arch=b64 -S execve -F euid=0 -k root-cmds</code> logs commands run as root. Search with <code>ausearch -k shadow-changes</code> and summarise with <code>aureport</code>. This supports <strong>accounting</strong>: proving who did what, and when.`,
      ],
      keypoint: 'auditctl -w file -p wa -k key watches a file; ausearch -k key finds the events.',
    },
    {
      title: 'firewalld and ufw',
      paragraphs: [
        `<strong>firewalld</strong> (RHEL, Fedora, SUSE) groups interfaces and sources into <strong>zones</strong> (public, internal, trusted, drop...) with different trust levels. <code>firewall-cmd --add-service=https</code> opens a predefined service; <code>--add-port=8443/tcp</code> opens a port. Changes are <strong>runtime</strong> only unless you add <code>--permanent</code> (then <code>--reload</code>), or you make them at runtime and save with <code>--runtime-to-permanent</code>.`,
        `<strong>Rich rules</strong> express more detail: <code>firewall-cmd --permanent --add-rich-rule='rule family=ipv4 source address=10.0.0.0/24 service name=ssh accept'</code>. <code>--list-all</code> shows the active zone's settings. <strong>ufw</strong> (Ubuntu) is a simpler front end: <code>ufw allow 22/tcp</code>, <code>ufw allow from 10.0.0.0/24 to any port 5432</code>, <code>ufw enable</code>, <code>ufw status numbered</code>.`,
      ],
      keypoint: 'firewall-cmd without --permanent is lost on reload or reboot.',
    },
    {
      title: 'netfilter, nftables, iptables and NAT',
      paragraphs: [
        `All Linux firewalls program <strong>netfilter</strong> in the kernel. <strong>iptables</strong> is the older interface (tables such as filter and nat; chains INPUT, OUTPUT, FORWARD, PREROUTING, POSTROUTING); <strong>nftables</strong> (<code>nft</code>) replaces it with one syntax for IPv4, IPv6 and ARP and is the back end of current firewalld. <code>iptables -L -n -v</code> or <code>nft list ruleset</code> show rules; rules are read top-down and the first match wins. <strong>ipset</strong> stores large address lists that one rule can match.`,
        `A <strong>stateful</strong> firewall tracks connections (<code>ct state established,related accept</code>), so replies are allowed automatically; a <strong>stateless</strong> one judges each packet alone.`,
        `<strong>NAT</strong>: <strong>SNAT</strong>/masquerade rewrites the source address of outbound traffic (many hosts behind one address, also called <strong>PAT</strong> when ports are rewritten too); <strong>DNAT</strong>/port forwarding rewrites the destination of inbound traffic to an internal server. A Linux router also needs <strong>IP forwarding</strong>: <code>net.ipv4.ip_forward = 1</code> in <code>/etc/sysctl.d/</code>.`,
      ],
      keypoint: 'nftables replaces iptables. Routing between interfaces needs net.ipv4.ip_forward=1.',
    },
  ],
  scenarios: [
    ['You opened port 8443 with firewall-cmd and it worked, but after a reboot it is closed again. Why?', 'The rule was runtime only. Add it with --permanent and --reload, or run firewall-cmd --runtime-to-permanent.'],
    ['Users can log in to a Linux server joined to Active Directory with SSSD, but Kerberos authentication suddenly fails with clock skew errors. What do you check?', 'Time synchronisation (chronyc tracking, timedatectl). Kerberos rejects tickets when the clocks differ by more than about 5 minutes.'],
    ['Auditors want a record of every change to /etc/sudoers. How do you provide it?', 'Add an audit rule such as -w /etc/sudoers -p wa -k sudoers in /etc/audit/rules.d/, load it with augenrules --load and report with ausearch -k sudoers.'],
    ['Developers lose the journal after every reboot. How do you keep it?', 'Set Storage=persistent in /etc/systemd/journald.conf (or create /var/log/journal) and restart systemd-journald.'],
  ],
  labs: [
    {
      type: 'click-match',
      id: 'ch7-lab-aaa',
      title: '🎯 Authentication, Authorization or Accounting?',
      instructions: 'Click a technology, then click the function it mainly provides.',
      categories: ['Authentication', 'Authorization', 'Accounting'],
      items: [
        { text: 'Kerberos ticket', category: 'Authentication' },
        { text: 'PAM auth stack with OTP', category: 'Authentication' },
        { text: 'polkit rules', category: 'Authorization' },
        { text: 'sudoers entries', category: 'Authorization' },
        { text: 'auditd records', category: 'Accounting' },
        { text: 'Central rsyslog server', category: 'Accounting' },
      ],
    },
    {
      type: 'click-order',
      id: 'ch7-lab-firewalld',
      title: '🧠 Open HTTPS Permanently with firewalld',
      instructions: 'Order the steps.',
      items: ['firewall-cmd --reload', 'firewall-cmd --get-active-zones', 'firewall-cmd --list-services to verify', 'firewall-cmd --permanent --zone=public --add-service=https'],
      answer: ['firewall-cmd --get-active-zones', 'firewall-cmd --permanent --zone=public --add-service=https', 'firewall-cmd --reload', 'firewall-cmd --list-services to verify'],
    },
    {
      type: 'fill-blank',
      id: 'ch7-lab-fill',
      title: '✏️ Logging and Firewall Terms',
      instructions: 'Type the missing word.',
      questions: [
        { prompt: 'Directory holding per-service PAM files: /etc/_____', answer: 'pam.d' },
        { prompt: 'Join a host to an AD domain: _____ join ad.example.com', answer: 'realm' },
        { prompt: 'Show journal messages for one unit: journalctl -_____ sshd', answer: 'u' },
        { prompt: 'Tool that rotates and compresses old logs: _____', answer: 'logrotate' },
        { prompt: 'Rewriting the destination address for port forwarding is _____', answer: 'DNAT' },
      ],
    },
  ],
  flashcards: [
    { term: 'PAM', def: 'Pluggable Authentication Modules: shared, configurable authentication stacks in /etc/pam.d.' },
    { term: 'pam_faillock', def: 'PAM module that locks an account after repeated failed logins.' },
    { term: 'polkit', def: 'Framework that authorises privileged actions requested by unprivileged processes.' },
    { term: 'SSSD', def: 'System Security Services Daemon: connects to LDAP, IPA or AD and caches credentials.' },
    { term: 'Kerberos', def: 'Ticket-based network authentication protocol; needs synchronised clocks.' },
    { term: 'journalctl', def: 'Queries the systemd journal by unit, priority, boot and time.' },
    { term: 'rsyslog', def: 'Syslog daemon that writes text logs and can forward them to a central server.' },
    { term: 'auditd', def: 'Daemon that records kernel audit events in /var/log/audit/audit.log.' },
    { term: 'firewalld zone', def: 'A named trust level whose rules apply to the interfaces or sources assigned to it.' },
    { term: 'Rich rule', def: 'Detailed firewalld rule matching source, service, port and action.' },
    { term: 'nftables', def: 'Current netfilter front end that replaces iptables, ip6tables and ebtables.' },
    { term: 'Masquerade', def: 'Source NAT that uses the outgoing interface\'s address, for many hosts behind one IP.' },
  ],
  quiz: [
    { q: 'Which PAM module type decides whether an authenticated user is allowed in right now, for example based on time or account expiry?', opts: ['auth', 'account', 'password', 'session'], ans: 1, topicIdx: 0, exp: 'account modules check access policy after identity is proven.' },
    { q: 'Which command joins a Linux host to an Active Directory domain and configures SSSD?', opts: ['kinit', 'realm join', 'ldapsearch', 'smbclient'], ans: 1, topicIdx: 1, exp: 'realm discovers the domain, joins it and writes the SSSD configuration.' },
    { q: 'Where is the journal stored when it is not persistent?', opts: ['/var/log/journal', '/run/log/journal', '/etc/systemd/journal', '/tmp/journal'], ans: 1, topicIdx: 2, exp: '/run is a tmpfs, so the journal there is lost at reboot.' },
    { q: 'Which command searches audit logs for events tagged with a rule key?', opts: ['auditctl -l', 'ausearch -k', 'journalctl -k', 'aureport -x'], ans: 1, topicIdx: 3, exp: 'ausearch -k <key> finds records created by rules with that key.' },
    { q: 'Which firewall-cmd option saves the current runtime configuration as permanent?', opts: ['--reload', '--permanent', '--runtime-to-permanent', '--complete-reload'], ans: 2, topicIdx: 4, exp: '--runtime-to-permanent writes the running rules to the permanent configuration.' },
    { q: 'What must be enabled for a Linux host to route packets between two interfaces?', opts: ['net.ipv4.ip_forward', 'net.ipv4.tcp_syncookies', 'masquerade only', 'ipset'], ans: 0, topicIdx: 5, exp: 'IP forwarding lets the kernel pass packets from one interface to another.' },
  ],
  practice: [
    {
      q: 'An organization must require a one-time code in addition to a password for every SSH login on its Linux servers. Where should this be configured?',
      o: ['SELinux booleans', 'The PAM stack for sshd', '/etc/nsswitch.conf', 'The Kerberos KDC'],
      a: 'B',
      e: 'Adding an OTP module to /etc/pam.d/sshd (with keyboard-interactive auth in sshd) enforces MFA for SSH.',
      w: { A: 'SELinux controls process access, not login factors.', C: 'nsswitch.conf sets lookup sources, not authentication steps.', D: 'Kerberos provides tickets but does not add a second factor by itself here.' },
    },
    {
      q: 'An administrator ran "firewall-cmd --add-port=5000/tcp" and the application works. Which command makes the change survive a reboot?',
      o: ['firewall-cmd --reload', 'firewall-cmd --runtime-to-permanent', 'systemctl restart firewalld', 'iptables-save'],
      a: 'B',
      e: '--runtime-to-permanent copies the current runtime rules into the permanent configuration.',
      w: { A: '--reload discards runtime-only changes.', C: 'Restarting firewalld also discards runtime-only changes.', D: 'iptables-save prints iptables rules and does not change firewalld configuration.' },
    },
    {
      q: 'A security team needs a record of every write to /etc/passwd, including the user who made it. Which configuration provides this?',
      o: ['-w /etc/passwd -p wa -k passwd in an audit rules file', 'chattr +i /etc/passwd', 'A logrotate rule for /etc/passwd', 'An rsyslog rule for auth.* events'],
      a: 'A',
      e: 'An audit watch with write and attribute permissions logs each change with the user and process involved.',
      w: { B: 'The immutable attribute blocks changes but records nothing.', C: 'logrotate rotates log files, not configuration files.', D: 'auth messages log logins, not file writes.' },
    },
    {
      q: 'A Linux gateway must let hosts on 192.168.10.0/24 reach the internet through its public interface. Which two settings are required? (Choose two.)',
      o: ['net.ipv4.ip_forward = 1', 'Masquerading (source NAT) on the public interface', 'A DNAT rule for port 80', 'Storage=persistent in journald.conf', 'A static route to 192.168.10.0/24 on every internet host'],
      a: 'AB',
      e: 'Forwarding lets the kernel route between interfaces, and masquerading rewrites private source addresses to the public one.',
      w: { C: 'DNAT forwards inbound connections; it is not needed for outbound access.', D: 'Journal storage has nothing to do with routing.', E: 'Internet hosts cannot route to private addresses; that is why NAT is used.' },
    },
    {
      q: 'Domain users suddenly cannot log in to a Linux server joined to AD with SSSD, and the logs mention clock skew. What should the administrator fix first?',
      o: ['Time synchronisation on the server', 'The SELinux mode', 'The PAM password module order', 'The firewall zone'],
      a: 'A',
      e: 'Kerberos rejects authentication when clocks differ by more than the allowed skew, so restore NTP/chrony sync.',
      w: { B: 'SELinux would log AVC denials, not clock skew.', C: 'Module order is unrelated to a clock skew error.', D: 'A firewall block would cause timeouts, not clock skew.' },
    },
  ],
};
