'use strict';
// Chapter 12 — Network, Security and Performance Troubleshooting (objectives 5.3, 5.4, 5.5). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'Interface and Addressing Problems',
      paragraphs: [
        `Work up the stack. <strong>Link down</strong> or <strong>link negotiation</strong> problems: <code>ip link</code> shows <code>NO-CARRIER</code> or state DOWN; <code>ethtool eth0</code> shows speed, duplex and "Link detected"; a duplex mismatch causes slow, error-prone transfers. <strong>MTU mismatch</strong>: small packets work but large transfers stall, often over VPNs or with jumbo frames; test with <code>ping -M do -s 1472 host</code>.`,
        `<strong>Bonding</strong> combines NICs for redundancy or throughput; check <code>/proc/net/bonding/bond0</code> for the mode and slave status and make sure the switch configuration matches (LACP for 802.3ad). <strong>MAC spoofing</strong> (or cloned VMs sharing a MAC) causes flapping connectivity; compare <code>ip link</code> with the neighbour table on other hosts.`,
        `<strong>Addressing</strong>: a wrong <strong>subnet mask</strong> makes local hosts look remote or the reverse; <strong>IP conflicts</strong> show as intermittent failures and duplicate-address warnings (<code>arping -D</code>); DHCP failure leaves no address or a 169.254.x.x link-local one; on <strong>dual-stack</strong> hosts, a broken IPv6 path makes connections slow while they fall back to IPv4.`,
      ],
      keypoint: 'Check link, then address and mask, then gateway, then DNS, then firewall.',
    },
    {
      title: 'Routing, DNS and Firewall Problems',
      paragraphs: [
        `<strong>Gateway and routing</strong>: <code>ip route</code> must show one sensible default route; two default routes on different interfaces cause some connections to work and others to fail. <code>ip route get 8.8.8.8</code> shows which route a destination uses; <code>traceroute</code>/<code>mtr</code> show where the path stops.`,
        `<strong>DNS</strong>: if connecting by IP works but by name fails, it is name resolution: check <code>/etc/resolv.conf</code>, <code>resolvectl status</code>, <code>/etc/hosts</code> and <code>dig</code> against each configured server.`,
        `<strong>Firewalls</strong>: "connection refused" means the host answered but nothing is listening (or a REJECT rule); a timeout usually means packets are dropped by a firewall or never arrive. Check the local service with <code>ss -tlnp</code>, the host firewall with <code>firewall-cmd --list-all</code> or <code>nft list ruleset</code>, and test from outside with <code>nc -zv</code>. Capture with <code>tcpdump</code> to see whether packets arrive at all.`,
      ],
      keypoint: 'Refused = reached but nothing listening (or REJECT). Timeout = filtered or unreachable.',
    },
    {
      title: 'Security-Related Failures',
      paragraphs: [
        `<strong>SELinux</strong>: access fails despite correct permissions. Check <code>ausearch -m avc -ts recent</code> or <code>sealert</code>; fix with the right <strong>context</strong> (<code>restorecon</code>, <code>semanage fcontext</code>), a <strong>boolean</strong> (<code>setsebool -P</code>), or a port label (<code>semanage port</code>). Briefly using permissive mode can confirm SELinux is the cause, but is not the fix.`,
        `<strong>Permissions</strong>: check every directory on the path needs execute (<code>namei -l /path/file</code>), ACLs (<code>getfacl</code>) and attributes (<code>lsattr</code>: an <code>i</code> or <code>a</code> flag blocks changes even for root). <strong>Account access</strong>: locked or expired accounts (<code>passwd -S</code>, <code>chage -l</code>, <code>faillock</code>), a nologin shell, an <code>AllowGroups</code> line in sshd_config, or wrong permissions on <code>~/.ssh</code> (700) and <code>authorized_keys</code> (600).`,
        `<strong>Certificates</strong>: expired, hostname mismatch or untrusted CA; check with <code>openssl s_client -connect host:443 -servername host</code> and <code>openssl x509 -noout -dates -subject</code>. <strong>Cipher negotiation</strong> failures happen when client and server share no protocol or cipher, for example an old client against a server that allows only TLS 1.2+. <strong>Misconfigured repositories</strong> (wrong URL, missing GPG key) block patching, leaving <strong>unpatched systems</strong>; <strong>exposed services</strong> (a database listening on 0.0.0.0) and obsolete protocols such as Telnet or FTP must be closed.`,
      ],
      keypoint: 'Permission denied with correct modes? Check SELinux AVCs, ACLs, attributes and parent directories.',
    },
    {
      title: 'CPU and Memory Bottlenecks',
      paragraphs: [
        `The <strong>load average</strong> (<code>uptime</code>, <code>top</code>) is the 1-, 5- and 15-minute average of runnable plus uninterruptible (D state) tasks; compare it with the number of CPUs (<code>nproc</code>). A load of 8 on 4 vCPUs means work is queuing. In <code>top</code>, high <code>%us</code>/<code>%sy</code> means CPU-bound work, high <code>%wa</code> means waiting on I/O and high <code>%st</code> means the hypervisor is stealing time. <code>vmstat 1</code> shows run queue (<code>r</code>), blocked processes (<code>b</code>) and <strong>context switches</strong> (<code>cs</code>); <code>mpstat -P ALL</code> shows per-CPU use, revealing a single-threaded <strong>CPU bottleneck</strong>.`,
        `Memory: <code>free -h</code> (look at <em>available</em>, not free), <code>vmstat</code> <code>si</code>/<code>so</code> columns for <strong>swapping</strong>, and <code>ps aux --sort=-%mem</code> for the biggest users. Constant swapping makes everything slow; <strong>out of memory</strong> triggers the OOM killer. Fix by finding the consumer, adding RAM or swap, or setting limits.`,
      ],
      keypoint: 'Load ≫ CPU count = queuing; high %wa = storage; si/so > 0 continuously = swapping.',
    },
    {
      title: 'Storage and Network Performance',
      paragraphs: [
        `<strong>High I/O wait</strong> and <strong>high disk latency</strong>: <code>iostat -xz 1</code> shows per-device <code>%util</code>, <code>await</code> (ms per request) and throughput; compare with the disk's or cloud volume's IOPS and throughput limits. <code>iotop</code> or <code>pidstat -d</code> finds the process responsible. <strong>Blocked processes</strong> in state D usually wait on slow storage. <strong>Slow remote storage</strong> (NFS, iSCSI) shows as D-state processes and NFS retransmissions (<code>nfsstat</code>).`,
        `Network: <strong>packet drops</strong> and errors in <code>ip -s link</code> or <code>ethtool -S</code>; <strong>latency</strong> and <strong>jitter</strong> (variation in latency) with <code>mtr</code> or <code>ping</code>; <strong>low throughput</strong> with <code>iperf3</code>; <strong>random disconnects and timeouts</strong> from flapping links, MTU problems or overloaded firewalls.`,
        `Other symptoms: <strong>slow startup</strong> (<code>systemd-analyze blame</code> and <code>critical-chain</code>); a <strong>sluggish terminal</strong> (high load, swapping, or slow reverse DNS for SSH, fixed with <code>UseDNS no</code>); many <strong>failed login attempts</strong> in <code>/var/log/secure</code> or <code>auth.log</code> using CPU and indicating an attack (fail2ban); <strong>hardware errors</strong> in dmesg. Compare metrics with a <strong>baseline</strong> to tell what is abnormal.`,
      ],
      keypoint: 'iostat -x for disks, ip -s link for drops, systemd-analyze blame for slow boots.',
    },
  ],
  scenarios: [
    ['A server can reach some internet sites but not others. ip route shows two default routes on different interfaces. What is the fix?', 'Remove the unwanted default route (or give it a higher metric / set never-default on that connection) so only one gateway is used.'],
    ['SSH to a server works for most users, but one user gets "Permission denied (publickey)". What do you check?', 'Their ~/.ssh is 700 and authorized_keys is 600 and owned by them, the account is not locked or expired, and AllowUsers/AllowGroups in sshd_config include them; check /var/log/secure.'],
    ['A database server feels slow; top shows 35% wa and low user CPU. Where do you look?', 'Storage: iostat -x for await and %util on each disk, iotop to find the process, and the volume\'s IOPS/throughput limits.'],
    ['Large file transfers over a new VPN hang, but SSH sessions work. What is a likely cause?', 'An MTU mismatch: large packets are dropped. Test with ping -M do -s <size> and lower the interface MTU or enable MSS clamping.'],
  ],
  labs: [
    {
      type: 'click-match',
      id: 'ch12-lab-metric',
      title: '🎯 Read the Performance Metric',
      instructions: 'Click a symptom, then click the resource that is the bottleneck.',
      categories: ['CPU', 'Memory', 'Disk', 'Network'],
      items: [
        { text: 'Load average 12 on a 4-vCPU VM, %us 95', category: 'CPU' },
        { text: 'vmstat shows si/so in the hundreds every second', category: 'Memory' },
        { text: 'top shows 40% wa; iostat await 120 ms', category: 'Disk' },
        { text: 'ip -s link shows rising RX drops', category: 'Network' },
        { text: 'OOM killer entries in dmesg', category: 'Memory' },
        { text: 'mtr shows 300 ms jitter at the first hop', category: 'Network' },
      ],
    },
    {
      type: 'click-order',
      id: 'ch12-lab-net',
      title: '🧠 Troubleshoot "Server Unreachable" Bottom-Up',
      instructions: 'Order the checks from the lowest layer to the highest.',
      items: ['Test the port with nc -zv and check the firewall', 'Check the link with ip link / ethtool', 'Check the address and mask with ip addr', 'Ping the default gateway', 'Resolve the name with dig'],
      answer: ['Check the link with ip link / ethtool', 'Check the address and mask with ip addr', 'Ping the default gateway', 'Resolve the name with dig', 'Test the port with nc -zv and check the firewall'],
    },
    {
      type: 'fill-blank',
      id: 'ch12-lab-fill',
      title: '✏️ Troubleshooting Tools',
      instructions: 'Type the missing command.',
      questions: [
        { prompt: 'Show every directory\'s permissions along a path: _____ -l /srv/web/index.html', answer: 'namei' },
        { prompt: 'Find recent SELinux denials: ausearch -m _____', answer: 'avc' },
        { prompt: 'Per-device disk latency and utilisation: _____ -x', answer: 'iostat' },
        { prompt: 'Show the route used for a destination: ip route _____ 8.8.8.8', answer: 'get' },
      ],
    },
  ],
  flashcards: [
    { term: 'MTU mismatch', def: 'Different maximum packet sizes along a path, so large packets are dropped while small ones pass.' },
    { term: 'Bonding', def: 'Combining several NICs into one logical interface for redundancy or throughput.' },
    { term: 'Dual stack', def: 'Running IPv4 and IPv6 at the same time on a host or network.' },
    { term: 'Connection refused', def: 'The host answered with a reset: no service is listening or a REJECT rule matched.' },
    { term: 'namei -l', def: 'Lists the permissions of each component of a path.' },
    { term: 'Cipher negotiation', def: 'TLS handshake step where client and server agree on a protocol version and cipher suite.' },
    { term: 'Load average', def: 'Average number of runnable and uninterruptible tasks over 1, 5 and 15 minutes.' },
    { term: 'iowait (%wa)', def: 'CPU time spent idle while waiting for I/O to complete.' },
    { term: 'Steal time (%st)', def: 'CPU time a VM wanted but the hypervisor gave to other guests.' },
    { term: 'Context switch', def: 'The CPU switching from one task to another; very high rates waste CPU time.' },
    { term: 'Jitter', def: 'Variation in latency between packets.' },
    { term: 'Baseline', def: 'Record of normal performance used to spot abnormal behaviour.' },
  ],
  quiz: [
    { q: 'Small pings succeed but large file transfers over a tunnel stall. What is the most likely cause?', opts: ['DNS failure', 'MTU mismatch', 'Expired certificate', 'SELinux denial'], ans: 1, topicIdx: 0, exp: 'Large packets exceed the path MTU and are dropped when fragmentation is not possible.' },
    { q: 'A client gets "connection refused" when connecting to port 8080. What does that indicate?', opts: ['Packets are silently dropped', 'The host is reachable but nothing accepts the connection (or a REJECT rule matched)', 'DNS returned no address', 'The cable is unplugged'], ans: 1, topicIdx: 1, exp: 'A refusal is an active reply from the host; drops cause timeouts.' },
    { q: 'Which command lists the permissions of every directory along a path?', opts: ['ls -Z', 'namei -l', 'getfacl -R', 'stat -f'], ans: 1, topicIdx: 2, exp: 'namei -l walks the path and shows each component\'s mode and owner.' },
    { q: 'A 4-vCPU server shows a load average of 9.5 with 90% user CPU. What does this mean?', opts: ['The disk is the bottleneck', 'CPU-bound work is queuing; the server needs more CPU or less load', 'Memory is swapping', 'The network is saturated'], ans: 1, topicIdx: 3, exp: 'Load more than twice the CPU count with high user time means processes are waiting for CPU.' },
    { q: 'Which tool shows per-device disk latency (await) and utilisation?', opts: ['free', 'iostat -x', 'mpstat', 'ss -s'], ans: 1, topicIdx: 4, exp: 'iostat -x reports extended device statistics, including await and %util.' },
  ],
  practice: [
    {
      q: 'A server has intermittent internet connectivity. "ip route" shows "default via 203.0.113.1 dev ens3" and "default via 10.0.5.1 dev ens11". What is the most likely cause?',
      o: ['Two default routes are configured', 'The DNS server is internal only', 'The ARP cache is stale', 'IPv6 is disabled'],
      a: 'A',
      e: 'With two default gateways on different networks, some traffic leaves by a path that cannot reach the destination.',
      w: { B: 'A DNS problem would fail every name lookup, not intermittently by destination.', C: 'A stale ARP entry affects one neighbour, not a pattern like this.', D: 'Disabling IPv6 does not cause IPv4 routing failures.' },
    },
    {
      q: 'Apache returns 403 Forbidden for files in /srv/site, although they are 644 and owned by apache. "ls -Z" shows the type user_home_t. Which action fixes this correctly?',
      o: ['setenforce 0', 'chmod 777 /srv/site', 'semanage fcontext -a -t httpd_sys_content_t "/srv/site(/.*)?" && restorecon -Rv /srv/site', 'chown root:root /srv/site'],
      a: 'C',
      e: 'The files carry the wrong SELinux type; a persistent fcontext rule and restorecon give them the web content type.',
      w: { A: 'Permissive mode removes protection and is not a fix.', B: 'Unix permissions are already sufficient; 777 adds risk.', D: 'Changing ownership does not change the SELinux label.' },
    },
    {
      q: 'Users report a slow database. top shows "%wa 38.0", the CPUs are otherwise idle, and memory is plentiful. Which command should the administrator run next?',
      o: ['iostat -xz 1', 'renice -n -20 $(pidof mysqld)', 'free -h', 'ss -tulpn'],
      a: 'A',
      e: 'High iowait with idle CPUs points to storage; iostat -x shows which device has high latency and utilisation.',
      w: { B: 'More CPU priority does not help a process waiting on disk.', C: 'Memory was already reported as plentiful.', D: 'ss lists sockets and says nothing about disk performance.' },
    },
    {
      q: 'A legacy client can no longer connect to an internal web service after the server was hardened. The error mentions "no shared cipher". What is the cause?',
      o: ['The client supports only protocols or ciphers that the server now rejects', 'The certificate has expired', 'The firewall blocks port 443', 'DNS returns the wrong address'],
      a: 'A',
      e: '"No shared cipher" means the TLS handshake failed because client and server have no protocol or cipher in common.',
      w: { B: 'An expired certificate produces a certificate validation error.', C: 'A firewall block causes a timeout or refusal, not a TLS error.', D: 'A wrong address would reach a different host or nothing at all.' },
    },
    {
      q: 'A VM\'s applications are slow. vmstat shows high values in the si and so columns every second, and free -h shows almost no available memory. Which problem is this?',
      o: ['Excessive swapping because memory is exhausted', 'A CPU bottleneck', 'Network packet loss', 'High steal time'],
      a: 'A',
      e: 'si and so are pages swapped in and out; continuous activity with no available memory means the system is thrashing.',
      w: { B: 'CPU saturation shows as a high run queue and user/system time.', C: 'Packet loss shows in interface statistics, not vmstat swap columns.', D: 'Steal time appears in the st column.' },
    },
    {
      q: 'A user can log in at the console but SSH key login fails with "Permission denied (publickey)". The key is correct. Which is the most likely cause?',
      o: ['The user\'s ~/.ssh/authorized_keys is writable by other users', 'The server\'s firewall blocks port 22', 'The user\'s password has expired', 'SELinux is in permissive mode'],
      a: 'A',
      e: 'sshd\'s StrictModes ignores authorized_keys files (or ~/.ssh directories) that others can write to.',
      w: { B: 'A blocked port would prevent any SSH connection, not just the key check.', C: 'Password expiry does not cause a publickey denial.', D: 'Permissive mode logs but does not block access.' },
    },
  ],
};
