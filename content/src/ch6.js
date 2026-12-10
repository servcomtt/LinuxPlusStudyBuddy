'use strict';
// Chapter 6 — Software, systemd and Containers (objectives 2.4, 2.5, 2.6). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'Package Managers and Repositories',
      paragraphs: [
        `Package managers install software with its <strong>dependencies</strong>, track installed files and apply updates. RPM family: <code>dnf install|remove|upgrade|search|info|provides</code> (<code>yum</code> on older systems), <code>rpm -qa</code> (list), <code>rpm -qf /path</code> (which package owns a file), <code>rpm -V pkg</code> (verify files). SUSE uses <code>zypper</code>. Debian family: <code>apt update</code> (refresh indexes), <code>apt install|remove|purge|upgrade</code>, <code>dpkg -l</code> and <code>dpkg -S /path</code>.`,
        `Repositories are defined in <code>/etc/yum.repos.d/*.repo</code> or <code>/etc/apt/sources.list</code> and <code>/etc/apt/sources.list.d/</code>. Enable or disable them with <code>dnf config-manager --set-enabled</code> or <code>enabled=0</code>. Packages are signed: import the vendor's <strong>GPG key</strong> and keep <code>gpgcheck=1</code> so tampered packages are refused. Third-party repos (EPEL, vendor repos) add software but also risk. Exclude packages from updates with <code>exclude=kernel*</code> in dnf.conf or <code>apt-mark hold</code>.`,
        `Language ecosystems have their own managers: <code>pip</code> (Python), <code>npm</code> (Node.js), <code>cargo</code> (Rust). Prefer per-project environments over installing them system-wide as root.`,
      ],
      keypoint: 'Keep gpgcheck on. rpm -qf / dpkg -S answer "which package owns this file?"',
    },
    {
      title: 'Alternatives, Sandboxed Apps and Basic Services',
      paragraphs: [
        `<code>update-alternatives</code> (or <code>alternatives</code> on RHEL) manages symlinks in <code>/etc/alternatives</code> when several programs provide the same command, such as several Java versions: <code>update-alternatives --config java</code>. Sandboxed formats (<strong>Flatpak</strong>, <strong>Snap</strong>, <strong>AppImage</strong>) bundle an application with its libraries and run it with limited access to the host.`,
        `Common services and their configuration: <strong>DNS</strong> (BIND <code>named.conf</code>, or <code>systemd-resolved</code> as a client), <strong>NTP/PTP</strong> time sync (<code>chronyd</code> with <code>/etc/chrony.conf</code>, checked with <code>chronyc sources</code>; PTP, via <code>ptp4l</code>, for sub-microsecond accuracy), <strong>DHCP</strong> (Kea or dhcpd), <strong>HTTP</strong> (Apache <code>httpd</code> with <code>/etc/httpd/conf/httpd.conf</code>, or <strong>Nginx</strong> with <code>/etc/nginx/nginx.conf</code>; test with <code>apachectl configtest</code> or <code>nginx -t</code>), <strong>SMTP</strong> (Postfix, port 25/587) and <strong>IMAP4</strong> (Dovecot, port 143/993).`,
      ],
      keypoint: 'Test web server config with nginx -t or apachectl configtest before reloading.',
    },
    {
      title: 'systemd Units and systemctl',
      paragraphs: [
        `systemd manages <strong>units</strong>: <code>.service</code> (daemons), <code>.timer</code> (scheduled activation), <code>.mount</code> (filesystems), <code>.target</code> (groups of units, like runlevels: <code>multi-user.target</code>, <code>graphical.target</code>, <code>rescue.target</code>). Vendor units live in <code>/usr/lib/systemd/system/</code>; your overrides go in <code>/etc/systemd/system/</code>, which wins.`,
        `<ul><li><code>systemctl start|stop|restart|reload|status nginx</code>: control it now (<code>reload</code> re-reads config without dropping connections).</li><li><code>enable</code>/<code>disable</code>: start at boot or not (<code>enable --now</code> does both).</li><li><code>mask</code>: link the unit to /dev/null so nothing can start it; <code>unmask</code> reverses it.</li><li><code>systemctl edit nginx</code>: create a drop-in override; <code>systemctl daemon-reload</code>: re-read unit files after editing them by hand.</li><li><code>systemctl list-units --failed</code>, <code>systemctl is-enabled</code>, <code>journalctl -u nginx</code> for logs.</li></ul>`,
      ],
      keypoint: 'After editing a unit file, run systemctl daemon-reload. mask is stronger than disable.',
    },
    {
      title: 'Timers and Other systemd Tools',
      paragraphs: [
        `A <strong>timer</strong> unit activates a service of the same name. <code>OnCalendar=*-*-* 02:00:00</code> runs daily at 02:00; <code>OnCalendar=*-*-* 00/2:00:00</code> every two hours; <code>OnBootSec=</code> and <code>OnUnitActiveSec=</code> give relative schedules; <code>Persistent=true</code> catches up on missed runs. Enable the <em>timer</em>, not the service, and check with <code>systemctl list-timers</code>.`,
        `<ul><li><code>hostnamectl set-hostname web01</code>: set the host name.</li><li><code>timedatectl set-timezone Europe/London</code>, <code>timedatectl set-ntp true</code>.</li><li><code>resolvectl status</code>: DNS servers in use by <code>systemd-resolved</code>.</li><li><code>systemd-analyze</code> shows boot time; <code>systemd-analyze blame</code> lists the slowest units.</li><li><code>sysctl -w net.ipv4.ip_forward=1</code> sets a kernel tunable now; put it in <code>/etc/sysctl.d/*.conf</code> and run <code>sysctl --system</code> (or <code>sysctl -p</code>) to make it persistent.</li></ul>`,
      ],
      keypoint: 'Enable the .timer unit; systemd-analyze blame finds slow boots.',
    },
    {
      title: 'Container Images and Containers',
      paragraphs: [
        `A <strong>container</strong> is an isolated process using kernel namespaces and cgroups and sharing the host kernel. The low-level <strong>runtime</strong> (<strong>runC</strong>, managed by <strong>containerd</strong>) starts it; <strong>Docker</strong> (daemon-based) and <strong>Podman</strong> (daemonless, rootless by default, same commands) are the tools you use.`,
        `An <strong>image</strong> is a stack of read-only <strong>layers</strong>. A <code>Dockerfile</code>/<code>Containerfile</code> builds one: <code>FROM</code> (base image), <code>RUN</code>, <code>COPY</code>, <code>USER</code> (run as non-root), <code>ENTRYPOINT</code> (the fixed executable) and <code>CMD</code> (default arguments, easy to override). <code>podman build -t app:1.2 .</code>, <code>podman pull</code>, <code>podman tag</code>, <code>podman image prune</code>.`,
        `<code>podman run -d --name web -p 8080:80 -e MODE=prod -v /srv/data:/data:Z nginx</code> runs a container detached, maps host port 8080 to 80, sets a variable and mounts a volume (<code>:Z</code> relabels it for SELinux). <code>ps -a</code>, <code>logs</code>, <code>exec -it web sh</code>, <code>inspect</code>, <code>stop</code>, <code>rm</code> and <code>container prune</code> (remove all stopped containers) manage it.`,
      ],
      keypoint: 'ENTRYPOINT is the program, CMD its default arguments. :Z fixes SELinux labels on bind mounts.',
    },
    {
      title: 'Container Volumes, Networks and Privileges',
      paragraphs: [
        `Data written inside a container's writable layer disappears when the container is removed. <strong>Named volumes</strong> (<code>podman volume create data</code>) or <strong>bind mounts</strong> keep it. Images and containers use an <strong>overlay</strong> filesystem: lower read-only layers plus an upper writable layer.`,
        `Network modes: <strong>bridge</strong> (default private network with NAT; publish ports with <code>-p</code>), <strong>host</strong> (shares the host network stack, no isolation), <strong>none</strong> (no networking), <strong>macvlan</strong>/<strong>ipvlan</strong> (container gets an address on the physical LAN) and <strong>overlay</strong> (spans several hosts in Swarm or Kubernetes). <code>podman network create</code>, <code>ls</code>, <code>prune</code>.`,
        `A <strong>privileged</strong> container (<code>--privileged</code>) gets almost all host capabilities and devices, so escaping it is easy; avoid it. <strong>Rootless</strong> containers run under an ordinary user with user namespaces, so even root in the container is unprivileged on the host.`,
      ],
      keypoint: 'Persist data in volumes; avoid --privileged; prefer rootless containers.',
    },
  ],
  scenarios: [
    ['You edited /etc/systemd/system/app.service but systemctl still runs the old command. Why?', 'systemd caches unit files. Run systemctl daemon-reload, then restart the service.'],
    ['A legacy service must never be started, even as a dependency of another unit. What do you do?', 'systemctl mask legacy.service, which links it to /dev/null; disable only stops it starting at boot.'],
    ['A container writes uploads to /data, and they vanish whenever the container is recreated. How do you fix it?', 'Mount a named volume or a bind mount at /data (-v appdata:/data). The container\'s writable layer is discarded with the container.'],
    ['A bind-mounted directory gives "Permission denied" inside a container on an SELinux host, though the Unix permissions are correct. What do you change?', 'Add :Z (private) or :z (shared) to the volume option so the directory gets the container_file_t SELinux label.'],
  ],
  labs: [
    {
      type: 'click-match',
      id: 'ch6-lab-pkg',
      title: '🎯 RPM or Debian Command?',
      instructions: 'Click a task, then click the command that does it.',
      categories: ['rpm -qf', 'dpkg -S', 'dnf provides', 'apt update'],
      items: [
        { text: 'Which installed package owns /usr/bin/ssh? (RHEL)', category: 'rpm -qf' },
        { text: 'Which installed package owns /usr/bin/ssh? (Ubuntu)', category: 'dpkg -S' },
        { text: 'Which repo package would provide a missing file? (RHEL)', category: 'dnf provides' },
        { text: 'Refresh the package index (Ubuntu)', category: 'apt update' },
      ],
    },
    {
      type: 'click-match',
      id: 'ch6-lab-systemctl',
      title: '🎯 systemctl Verbs',
      instructions: 'Click a goal, then click the verb.',
      categories: ['enable --now', 'mask', 'reload', 'daemon-reload'],
      items: [
        { text: 'Start now and at every boot', category: 'enable --now' },
        { text: 'Make a unit impossible to start', category: 'mask' },
        { text: 'Re-read the service\'s own config without a restart', category: 'reload' },
        { text: 'Pick up an edited unit file', category: 'daemon-reload' },
      ],
    },
    {
      type: 'fill-blank',
      id: 'ch6-lab-fill',
      title: '✏️ Containers and systemd',
      instructions: 'Type the missing word.',
      questions: [
        { prompt: 'Dockerfile instruction that sets the base image: _____', answer: 'FROM' },
        { prompt: 'Run a command inside a running container: podman _____ -it web sh', answer: 'exec' },
        { prompt: 'Remove all stopped containers: podman container _____', answer: 'prune' },
        { prompt: 'List systemd timers and their next run: systemctl list-_____', answer: 'timers' },
        { prompt: 'Find the slowest units at boot: systemd-analyze _____', answer: 'blame' },
      ],
    },
  ],
  flashcards: [
    { term: 'dnf', def: 'Package manager for RHEL, Fedora and derivatives; resolves dependencies from repositories.' },
    { term: 'apt', def: 'Package manager for Debian and Ubuntu; apt update refreshes indexes, apt upgrade installs updates.' },
    { term: 'gpgcheck', def: 'Repository setting that makes dnf verify package signatures.' },
    { term: 'update-alternatives', def: 'Manages which of several installed programs provides a generic command.' },
    { term: 'systemctl mask', def: 'Links a unit to /dev/null so it cannot be started manually or as a dependency.' },
    { term: 'daemon-reload', def: 'Makes systemd re-read unit files after they are edited.' },
    { term: 'Timer unit', def: 'systemd unit that activates a matching service on a schedule (OnCalendar) or after a delay.' },
    { term: 'Podman', def: 'Daemonless container engine, Docker-compatible, rootless by default.' },
    { term: 'ENTRYPOINT', def: 'Dockerfile instruction setting the executable that always runs in the container.' },
    { term: 'CMD', def: 'Dockerfile instruction giving default arguments or command, overridden by run arguments.' },
    { term: 'Rootless container', def: 'Container run by an unprivileged user using user namespaces.' },
    { term: 'chronyd', def: 'NTP client and server daemon; chronyc sources shows time sources.' },
  ],
  quiz: [
    { q: 'Which command shows which installed RPM package owns /etc/ssh/sshd_config?', opts: ['rpm -qa sshd_config', 'rpm -qf /etc/ssh/sshd_config', 'dnf search sshd_config', 'rpm -V openssh'], ans: 1, topicIdx: 0, exp: 'rpm -qf (query file) reports the owning package.' },
    { q: 'Which command checks Nginx configuration syntax before a reload?', opts: ['nginx -t', 'systemctl verify nginx', 'nginx -s stop', 'apachectl graceful'], ans: 0, topicIdx: 1, exp: 'nginx -t tests the configuration files and reports errors.' },
    { q: 'An administrator edits a unit file in /etc/systemd/system. What must be run before restarting the service?', opts: ['systemctl reload', 'systemctl daemon-reload', 'systemctl reenable', 'systemd-analyze'], ans: 1, topicIdx: 2, exp: 'daemon-reload makes systemd re-read unit definitions.' },
    { q: 'Which OnCalendar value runs a timer every two hours?', opts: ['*-*-* 02:00:00', '*-*-* 00/2:00:00', 'hourly', '2h'], ans: 1, topicIdx: 3, exp: '00/2 in the hour field means every second hour starting at 00.' },
    { q: 'Which Dockerfile instruction makes the container run as a non-root account?', opts: ['RUN', 'USER', 'ENTRYPOINT', 'EXPOSE'], ans: 1, topicIdx: 4, exp: 'USER sets the user for later RUN instructions and for the running container.' },
    { q: 'Which container network mode shares the host\'s network stack with no isolation?', opts: ['bridge', 'none', 'host', 'macvlan'], ans: 2, topicIdx: 5, exp: 'host mode uses the host\'s interfaces and ports directly.' },
  ],
  practice: [
    {
      q: 'A RHEL server must never install kernel updates automatically during routine "dnf upgrade" runs. Which change meets this requirement?',
      o: ['Add exclude=kernel* to /etc/dnf/dnf.conf', 'Run dnf remove kernel', 'Set gpgcheck=0 for the BaseOS repository', 'Run apt-mark hold linux-image'],
      a: 'A',
      e: 'An exclude line stops dnf from installing or upgrading matching packages until it is removed or overridden.',
      w: { B: 'Removing the kernel package would leave the system unbootable.', C: 'Disabling signature checks weakens security and does not stop updates.', D: 'apt-mark is the Debian equivalent and does nothing on RHEL.' },
    },
    {
      q: 'An administrator created backup.service and backup.timer with OnCalendar=daily. After a reboot the job has not run. What is the most likely missing step?',
      o: ['systemctl enable --now backup.service', 'systemctl enable --now backup.timer', 'systemctl mask backup.service', 'crontab -e'],
      a: 'B',
      e: 'The timer must be enabled and started; it then activates the service on schedule.',
      w: { A: 'Enabling the service starts it at boot, not on the schedule.', C: 'Masking the service would prevent the timer from starting it.', D: 'cron is a separate scheduler and is not needed.' },
    },
    {
      q: 'A container image must always run /usr/local/bin/app, while operators may pass different command-line options at run time. Which Dockerfile lines achieve this?',
      o: ['CMD ["/usr/local/bin/app"] and ENTRYPOINT ["--serve"]', 'ENTRYPOINT ["/usr/local/bin/app"] and CMD ["--serve"]', 'RUN /usr/local/bin/app --serve', 'FROM /usr/local/bin/app'],
      a: 'B',
      e: 'ENTRYPOINT fixes the executable; CMD supplies default arguments that run-time arguments replace.',
      w: { A: 'The roles are reversed, so the container would try to execute --serve.', C: 'RUN executes during the image build, not when the container starts.', D: 'FROM names a base image.' },
    },
    {
      q: 'On an SELinux-enforcing host, a Podman container cannot read files in a bind-mounted host directory, although the Unix permissions are correct. Which change resolves this?',
      o: ['Run the container with --privileged', 'Add :Z to the volume option, such as -v /srv/app:/data:Z', 'Run setenforce 0', 'chmod 777 /srv/app'],
      a: 'B',
      e: ':Z relabels the directory with a private container SELinux context so the container may access it.',
      w: { A: '--privileged removes isolation and is a security risk.', C: 'Disabling enforcement hides the problem and weakens the whole host.', D: 'The Unix permissions are already correct; SELinux is denying access.' },
    },
    {
      q: 'A service fails to start after a configuration change. Which command shows its recent log messages?',
      o: ['journalctl -u app.service -e', 'systemctl list-timers', 'dmesg -c', 'systemd-analyze blame'],
      a: 'A',
      e: 'journalctl -u filters the journal for one unit and -e jumps to the end.',
      w: { B: 'list-timers shows timers.', C: 'dmesg -c prints and clears the kernel ring buffer, not service logs.', D: 'blame shows boot time per unit, not errors.' },
    },
  ],
};
