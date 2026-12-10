'use strict';
// CompTIA Linux+ (XK0-006, "Linux+ V8") outline. Objective titles and bullets condensed from the official
// CompTIA Linux+ XK0-006 exam objectives. Numbering and titles checked on 2026-12-10 against the v4.0 objectives PDF in
// Library/_sources/XK0-006/objectives (converted: Library/XK0-006/objectives.md): all 29 match.
const O = (num, title, bullets) => ({ num, title, bullets });

const objectives = {
  '1.1': O('1.1', 'Explain basic Linux concepts.', [
    'Boot process: bootloader (GRUB2), configuration files, kernel and kernel parameters, initrd/initramfs, PXE',
    'Filesystem Hierarchy Standard: /, /bin, /boot, /dev, /etc, /home, /lib, /proc, /sbin, /tmp, /usr, /var',
    'Server architectures: AArch64, RISC-V, x86, x86_64/AMD64',
    'Distributions: RPM-based and dpkg-based',
    'Graphical user interfaces: display managers, window managers, X server, Wayland',
    'Software licensing: open source, free software, proprietary, copyleft',
  ]),
  '1.2': O('1.2', 'Summarize Linux device management concepts and tools.', [
    'Kernel modules: depmod, insmod, lsmod, modinfo, modprobe, rmmod',
    'Device information: dmesg, dmidecode, ipmitool, lm_sensors, lscpu, lshw, lsmem, lspci, lsusb',
    'initrd management: dracut, mkinitrd',
    'Custom hardware: embedded systems, GPU use cases (nvtop)',
  ]),
  '1.3': O('1.3', 'Given a scenario, manage storage in a Linux system.', [
    'LVM: physical volumes (pvcreate, pvs, pvmove), volume groups (vgcreate, vgextend, vgs), logical volumes (lvcreate, lvextend, lvresize, lvs)',
    'Partitions: blkid, fdisk, gdisk, growpart, lsblk, parted',
    'Filesystems: xfs, ext4, btrfs, tmpfs; df, du, fio, fsck, mkfs, resize2fs, xfs_growfs, xfs_repair',
    'RAID: mdadm, /proc/mdstat',
    'Mounting: /etc/fstab, /etc/mtab, /proc/mounts, autofs, mount, umount; options noatime, nodev, noexec, nofail, nosuid, ro, rw, remount',
    'Network mounts: NFS, SMB/Samba; inodes',
  ]),
  '1.4': O('1.4', 'Given a scenario, manage network services and configurations on a Linux server.', [
    'Configuration files: /etc/hosts, /etc/resolv.conf, /etc/nsswitch.conf',
    'NetworkManager (nmcli) and Netplan (netplan apply, status, try; /etc/netplan)',
    'Tools: ip (address, link, route), ss, ping/ping6, traceroute, tracepath, mtr, dig, nslookup, hostname',
    'Tools: arp, curl, ethtool, iperf3, nc, nmap, tcpdump',
  ]),
  '1.5': O('1.5', 'Given a scenario, manage a Linux system using common shell operations.', [
    'Environment variables: DISPLAY, HOME, PATH, PS1, SHELL, USER',
    'Paths: absolute, relative, ~, ., .., -',
    'Shell configuration: .bashrc, .bash_profile, .profile',
    'Redirection and pipes: <, >, >>, <<, <<<, |, stdin, stdout, stderr',
    'Text utilities: awk, cut, grep, sed, sort, tr, uniq, wc, head, tail, tee, xargs, less, printf, bc',
    'Shell utilities: !, !!, alias, history, source, echo, uname; editors vi/vim and nano',
  ]),
  '1.6': O('1.6', 'Given a scenario, perform backup and restore operations for a Linux server.', [
    'Archiving: tar, cpio',
    'Compression: gzip, bzip2, xz, 7-Zip, unzip',
    'Other tools: dd, ddrescue, rsync, zcat, zgrep, zless',
  ]),
  '1.7': O('1.7', 'Summarize virtualization on Linux systems.', [
    'Hypervisors: KVM, QEMU; bare metal vs. virtual machines',
    'VM features: paravirtualized (VirtIO) drivers, disk image operations, VM states, nested virtualization',
    'VM operations: resources, baseline templates, cloning, migration, snapshots',
    'Network types: bridged, NAT, host-only/isolated, routed, open',
    'Tools: libvirt, virsh, virt-manager',
  ]),
  '2.1': O('2.1', 'Given a scenario, manage files and directories on a Linux system.', [
    'Utilities: cd, cp, mv, rm, mkdir, rmdir, touch, ls, pwd, find, locate, file, stat, diff, sdiff, lsof',
    'Links: symbolic and hard (ln)',
    'Device types in /dev: block, character, special character devices',
  ]),
  '2.2': O('2.2', 'Given a scenario, perform local account management in a Linux environment.', [
    'Create, modify and delete: useradd, adduser, usermod, userdel, deluser, groupadd, groupmod, groupdel, passwd, chsh',
    'Locking and expiration: passwd -l, usermod -L, chage',
    'Listing: getent passwd, id, groups, who, w, whoami, last, lastlog',
    'Files: /etc/passwd, /etc/shadow, /etc/group, /etc/skel, /etc/profile',
    'UID, GID, EUID, EGID; user vs. system vs. service accounts and UID ranges',
  ]),
  '2.3': O('2.3', 'Given a scenario, manage processes and jobs in a Linux environment.', [
    'Process tools: ps, top, htop, atop, pstree, pidstat, mpstat, strace, lsof, /proc/<PID>',
    'PID and PPID; states: running, sleeping, blocked, stopped, zombie',
    'Priority: nice, renice; process limits (ulimit)',
    'Job control: &, bg, fg, jobs, nohup, exec, kill, killall, pkill, Ctrl+C, Ctrl+D, Ctrl+Z',
    'Signals: SIGHUP (1), SIGKILL (9), SIGTERM (15); scheduling with cron, at, anacron',
  ]),
  '2.4': O('2.4', 'Given a scenario, configure and manage software in a Linux environment.', [
    'Package managers (dnf/yum, rpm, apt, dpkg, zypper), repositories, dependencies and conflicts',
    'Language package managers: pip, cargo, npm',
    'Repository management: enable/disable, third-party repos, GPG signatures, exclusions',
    'update-alternatives; sandboxed applications (Flatpak, Snap, AppImage)',
    'Basic service configuration: DNS, NTP/PTP, DHCP, HTTP (httpd, Nginx), SMTP, IMAP4',
  ]),
  '2.5': O('2.5', 'Given a scenario, manage Linux using systemd.', [
    'Unit types: service, timer, mount, target',
    'systemctl: start, stop, restart, reload, status, enable, disable, mask, unmask, edit, daemon-reload',
    'Utilities: hostnamectl, timedatectl, resolvectl, systemd-resolved, systemd-analyze (blame), sysctl',
  ]),
  '2.6': O('2.6', 'Given a scenario, manage applications in a container on a Linux server.', [
    'Runtimes: runC, containerd, Podman, Docker',
    'Images: pull, build (Dockerfile FROM, CMD, ENTRYPOINT, USER), tags, layers, prune',
    'Containers: run, exec, start, stop, inspect, logs, rm, environment variables, volume mapping',
    'Volumes (SELinux context, overlay) and networks (bridge, host, none, macvlan, ipvlan, overlay; port mapping)',
    'Privileged vs. unprivileged (rootless) containers',
  ]),
  '3.1': O('3.1', 'Summarize authorization, authentication, and accounting methods.', [
    'Authentication: PAM, polkit, SSSD, Winbind, realm, LDAP, Kerberos, Samba',
    'Logging: journalctl, rsyslog, logrotate, /var/log',
    'System audit: auditd, audit rules',
  ]),
  '3.2': O('3.2', 'Given a scenario, configure and implement firewalls on a Linux system.', [
    'firewalld: firewall-cmd, zones, services vs. ports, runtime vs. permanent, rich rules',
    'ufw, nftables, iptables, ipset, netfilter',
    'NAT, PAT, SNAT, DNAT; stateful vs. stateless; IP forwarding (net.ipv4.ip_forward)',
  ]),
  '3.3': O('3.3', 'Given a scenario, apply operating system (OS) hardening techniques on a Linux system.', [
    'Privilege escalation: sudo, visudo, /etc/sudoers, sudoers.d, NOPASSWD, wheel group, su -',
    'Permissions: chmod, chown, chgrp, umask, SUID, SGID, sticky bit; ACLs (getfacl, setfacl); attributes (chattr, lsattr)',
    'SELinux: modes, getenforce/setenforce, contexts (ls -Z, chcon, restorecon, semanage), booleans, audit2allow',
    'Secure remote access: SSH keys, PermitRootLogin, AllowUsers/AllowGroups, tunnelling, SFTP/chroot, fail2ban',
    'Avoid insecure services (Telnet, FTP, TFTP); disable unused filesystems; remove unneeded SUID; UEFI Secure Boot',
  ]),
  '3.4': O('3.4', 'Explain account hardening techniques and best practices.', [
    'Password policy: length, complexity, expiration, history and reuse, breach lists',
    'Multifactor authentication',
    'Restricted shells (/sbin/nologin, rbash); account lockout (pam_faillock)',
    'Avoid working as root; least privilege',
  ]),
  '3.5': O('3.5', 'Explain cryptographic concepts and technologies in a Linux environment.', [
    'Data at rest: LUKS2, GPG, Argon2 key derivation',
    'Data in transit: TLS versions, OpenSSL, LibreSSL, WireGuard',
    'Hashing: SHA-256, HMAC; removal of weak algorithms',
    'Certificates: trusted root CAs, commercial and no-cost CAs, avoiding self-signed certificates',
  ]),
  '3.6': O('3.6', 'Explain the importance of compliance and audit procedures.', [
    'Detection and response: anti-malware, indicators of compromise',
    'Vulnerability management: CVEs, CVSS, backported patches, port scanners, protocol analyzers',
    'Standards: OpenSCAP, CIS Benchmarks',
    'File integrity: AIDE, rkhunter, package signature and file verification (rpm -V)',
    'Secure data destruction: shred, dd from /dev/urandom, cryptographic erasure; supply chain; login banners (/etc/issue, /etc/motd)',
  ]),
  '4.1': O('4.1', 'Summarize the use cases and techniques of automation and orchestration in a Linux environment.', [
    'Ansible (agentless, inventory, playbooks, modules, ad hoc commands, facts) and Puppet (agent, manifests, classes, modules)',
    'OpenTofu/Terraform-style infrastructure as code: providers, resources, state',
    'Provisioning: Kickstart, cloud-init',
    'CI/CD: version control, pipelines, shift-left testing, GitOps, DevSecOps',
    'Orchestration: Kubernetes (Pods, Deployments, Services, ConfigMaps, Secrets, volumes), Docker Swarm, Compose files',
  ]),
  '4.2': O('4.2', 'Given a scenario, perform automated tasks using shell scripting.', [
    'Shebang (#!), variables, positional arguments, export, local, set, unset, exit codes ($?)',
    'Conditionals: if, case, test operators (-f, -d, -z, -n, !), numeric and string comparisons, regex (=~)',
    'Loops: for, while, until; functions',
    'Parameter expansion, command substitution, subshells, IFS',
  ]),
  '4.3': O('4.3', 'Summarize Python basics used for Linux system administration.', [
    'Python 3 versions, indentation, PEP 8 style',
    'Data types: bool, int, float, str, list, dict',
    'Modules and packages, built-in modules (os, sys, subprocess, pathlib)',
    'Virtual environments (venv) and installing dependencies with pip',
  ]),
  '4.4': O('4.4', 'Given a scenario, implement version control using Git.', [
    'git init, clone, config, add, commit, status, log, diff',
    'Branching: branch, checkout/switch, merge (squash), rebase, tag',
    'Remotes: fetch, pull, push; undo and park work: reset, stash; .gitignore',
  ]),
  '4.5': O('4.5', 'Summarize best practices and responsible uses of artificial intelligence (AI).', [
    'Use cases: generating code and regular expressions, infrastructure as code, documentation, linting, security and compliance review',
    'Best practices: verify and review output before use, human review, data governance, corporate policy',
    'Local vs. public models; prompt engineering',
  ]),
  '5.1': O('5.1', 'Summarize monitoring concepts and configurations in a Linux system.', [
    'Service levels: SLA, SLO, SLI',
    'Data acquisition: SNMP (traps, MIBs), agent vs. agentless, webhooks, health checks, log aggregation',
    'Configuration: thresholds, events, alerts, notifications, logging',
  ]),
  '5.2': O('5.2', 'Given a scenario, analyze and troubleshoot hardware, storage, and Linux OS issues.', [
    'Boot and kernel: GRUB misconfiguration, kernel panic, kernel or data corruption, missing drivers',
    'Storage: filesystem will not mount, filesystem full, inode exhaustion, partition not writable, quota issues, device failure',
    'OS: package dependency problems, PATH misconfiguration, segmentation faults, memory leaks, killed or unresponsive processes, systemd unit failures',
  ]),
  '5.3': O('5.3', 'Given a scenario, analyze and troubleshoot networking issues on a Linux system.', [
    'Interface issues: link down, link negotiation, MTU mismatch, bonding, MAC spoofing',
    'Addressing and routing: subnet, gateway, IP conflicts, dual-stack IPv4/IPv6, DHCP',
    'Name resolution (DNS), misconfigured firewalls, server unreachable',
  ]),
  '5.4': O('5.4', 'Given a scenario, analyze and troubleshoot security issues on a Linux system.', [
    'SELinux policy, context and boolean problems',
    'File and directory permissions, ACLs and attributes; account access problems',
    'Remote access, certificates, unpatched systems, exposed or misconfigured services',
    'Misconfigured repositories; obsolete or insecure protocols and ciphers; cipher negotiation failures',
  ]),
  '5.5': O('5.5', 'Given a scenario, analyze and troubleshoot performance issues.', [
    'CPU: high load average, high CPU, context switching, CPU bottleneck, blocked processes',
    'Memory: swapping, out of memory (OOM killer)',
    'Storage: high I/O wait, high disk latency, slow remote storage',
    'Network: packet drops, jitter, latency, low throughput, timeouts; slow startup; exceeding baselines',
  ]),
};

const PAL = [
  { color: '#1a73e8', text: '#1765cc', bg: 'rgba(26,115,232,0.12)' },
  { color: '#0f7c8a', text: '#0b5f6a', bg: 'rgba(15,124,138,0.12)' },
  { color: '#c5221f', bg: 'rgba(197,34,31,0.12)' },
  { color: '#7b2d8e', bg: 'rgba(123,45,142,0.12)' },
  { color: '#b06000', text: '#8a4b00', bg: 'rgba(176,96,0,0.12)' },
];
const dom = (id, name, pct, keys, i) => Object.assign({ id, name, pct }, PAL[i], { objectives: keys.map((k) => objectives[k]) });
const domains = [
  dom('1.0', 'System Management', 23, ['1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7'], 0),
  dom('2.0', 'Services and User Management', 20, ['2.1', '2.2', '2.3', '2.4', '2.5', '2.6'], 1),
  dom('3.0', 'Security', 18, ['3.1', '3.2', '3.3', '3.4', '3.5', '3.6'], 2),
  dom('4.0', 'Automation, Orchestration, and Scripting', 17, ['4.1', '4.2', '4.3', '4.4', '4.5'], 3),
  dom('5.0', 'Troubleshooting', 22, ['5.1', '5.2', '5.3', '5.4', '5.5'], 4),
];

const ch = (id, domain, title, desc, tags, hero, objs) => ({ id, domain, title, desc, tags, hero, objectives: objs.map((k) => objectives[k]) });

const chapters = [
  ch('ch1', '1.0', 'Linux Foundations and the Boot Process', 'Distributions, licensing, the filesystem hierarchy, CPU architectures, graphical stacks and how a Linux system boots.', ['FHS', 'GRUB2', 'initramfs', 'Licensing'], 'Follow a server from power-on to login prompt and learn where everything lives on disk.', ['1.1']),
  ch('ch2', '1.0', 'Devices, Kernel Modules and Storage', 'Kernel modules, hardware inventory tools, partitions, filesystems, LVM, RAID and mounting.', ['modprobe', 'LVM', 'fstab', 'RAID'], 'Find the hardware, load its driver, then turn raw disks into resizable, mounted filesystems.', ['1.2', '1.3']),
  ch('ch3', '1.0', 'Network Configuration', 'Name resolution files, NetworkManager, Netplan and the tools for checking addresses, routes, ports and traffic.', ['nmcli', 'ip', 'ss', 'dig'], 'Configure an interface that survives a reboot and prove it works with the right tool.', ['1.4']),
  ch('ch4', '1.0', 'Shell Operations, Backup and Virtualization', 'Working in Bash: variables, redirection and text tools; archiving and restoring data; KVM virtual machines.', ['Bash', 'tar', 'rsync', 'KVM'], 'Become fluent at the command line, protect data with backups and run workloads in virtual machines.', ['1.5', '1.6', '1.7']),
  ch('ch5', '2.0', 'Files, Accounts and Processes', 'Managing files and links, local users and groups, and the processes and jobs that run on a server.', ['find', 'useradd', 'ps', 'cron'], 'Manage the three things every administrator touches every day: files, users and processes.', ['2.1', '2.2', '2.3']),
  ch('ch6', '2.0', 'Software, systemd and Containers', 'Packages and repositories, basic network services, systemd units and running applications in containers.', ['dnf', 'apt', 'systemctl', 'Podman'], 'Install software safely, keep services running with systemd and package applications as containers.', ['2.4', '2.5', '2.6']),
  ch('ch7', '3.0', 'Access Control, Logging and Firewalls', 'Authentication with PAM, SSSD, LDAP and Kerberos, system logging and auditing, and Linux firewalls.', ['PAM', 'journald', 'auditd', 'firewalld'], 'Decide who gets in, record what they did and control the traffic that reaches the server.', ['3.1', '3.2']),
  ch('ch8', '3.0', 'Hardening, Cryptography and Compliance', 'sudo, permissions, ACLs and SELinux, SSH hardening, account policy, encryption and audit procedures.', ['sudo', 'SELinux', 'LUKS', 'OpenSCAP'], 'Lock down a server, protect its data with cryptography and prove it meets the rules.', ['3.3', '3.4', '3.5', '3.6']),
  ch('ch9', '4.0', 'Automation, Orchestration and Shell Scripting', 'Ansible, Puppet, infrastructure as code, Kickstart and cloud-init, CI/CD, Kubernetes and Bash scripting.', ['Ansible', 'cloud-init', 'Kubernetes', 'Bash'], 'Stop repeating yourself: describe systems as code and script the tasks that are left.', ['4.1', '4.2']),
  ch('ch10', '4.0', 'Python, Git and Responsible AI', 'Python basics for administrators, version control with Git and using AI assistants safely.', ['Python', 'venv', 'Git', 'AI'], 'Write small Python tools, track every change with Git and use AI output only after you have checked it.', ['4.3', '4.4', '4.5']),
  ch('ch11', '5.0', 'Monitoring and System Troubleshooting', 'Monitoring and service levels, then diagnosing boot, kernel, storage and operating system faults.', ['SLA/SLO', 'SNMP', 'GRUB', 'inodes'], 'See trouble coming with monitoring, then work methodically through hardware, storage and OS failures.', ['5.1', '5.2']),
  ch('ch12', '5.0', 'Network, Security and Performance Troubleshooting', 'Diagnosing network faults, security misconfigurations and CPU, memory, disk and network bottlenecks.', ['Routing', 'SELinux', 'iowait', 'OOM'], 'Find out why the server is unreachable, why access is denied and why everything is slow.', ['5.3', '5.4', '5.5']),
];

const examDetails = [
  'Exam code XK0-006 (CompTIA Linux+ V8), launched July 2025; XK0-005 retired in English in January 2026',
  'Maximum of 90 questions: multiple-choice and performance-based',
  '90 minutes',
  'Passing score: 720 on a scale of 100-900',
  'Recommended experience: 12 months of hands-on Linux administration; CompTIA A+ and Network+ or equivalent',
];
const examTips = [
  'Read the last sentence of the question first: it tells you what is being asked',
  'Know which tool goes with which distribution family: dnf/rpm for RPM-based, apt/dpkg for Debian-based',
  'Check whether a change must be persistent: runtime commands (sysctl -w, firewall-cmd without --permanent) are lost at reboot',
  'For troubleshooting scenarios, read every exhibit line: the fault is usually visible in the output',
  'Flag performance-based questions and return to them if they take too long',
];

module.exports = { domains, chapters, examDetails, examTips, objectives };
