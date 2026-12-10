'use strict';
// Chapter 3 — Network Configuration (objective 1.4). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'Name Resolution Files',
      paragraphs: [
        `<code>/etc/hosts</code> maps names to addresses locally (<code>192.168.20.88 db.example.com db</code>). <code>/etc/resolv.conf</code> lists DNS <code>nameserver</code> entries and the <code>search</code> domain appended to short names. On systems with systemd-resolved it points to the local stub at 127.0.0.53 and is managed for you.`,
        `<code>/etc/nsswitch.conf</code> sets the order of sources for each lookup. The line <code>hosts: files dns</code> means /etc/hosts is checked before DNS, so a stale hosts entry overrides DNS. <code>getent hosts name</code> resolves a name the way applications do (following nsswitch), unlike <code>dig</code>, which queries DNS only.`,
      ],
      keypoint: 'hosts: files dns in nsswitch.conf means /etc/hosts wins over DNS.',
    },
    {
      title: 'NetworkManager and nmcli',
      paragraphs: [
        `<strong>NetworkManager</strong> is the default network service on RHEL, Fedora and desktop distributions. Settings are stored as <em>connection profiles</em> (keyfiles in <code>/etc/NetworkManager/system-connections/</code>). <code>nmtui</code> is a text menu; <code>nmcli</code> is the scriptable command line.`,
        `<pre>nmcli device status
nmcli connection show
nmcli con mod ens192 ipv4.method manual ipv4.addresses 10.0.0.20/24 \\
  ipv4.gateway 10.0.0.1 ipv4.dns "10.0.0.5 10.0.0.6"
nmcli con up ens192</pre>`,
        `Changes made with <code>nmcli con mod</code> are saved permanently but take effect when the connection is brought up again. Changes made with <code>ip</code> are runtime only and are lost on restart.`,
      ],
      keypoint: 'nmcli con mod saves the profile; nmcli con up applies it. ip changes are temporary.',
    },
    {
      title: 'Netplan',
      paragraphs: [
        `Ubuntu uses <strong>Netplan</strong>: YAML files in <code>/etc/netplan/</code> describe interfaces, and Netplan renders them for a back end (systemd-networkd on servers, NetworkManager on desktops).`,
        `<pre>network:
  version: 2
  ethernets:
    ens3:
      addresses: [10.0.0.20/24]
      routes:
        - to: default
          via: 10.0.0.1
      nameservers:
        addresses: [10.0.0.5]</pre>`,
        `<code>netplan try</code> applies the config and rolls it back automatically unless you confirm within 120 seconds, which protects you from locking yourself out over SSH. <code>netplan apply</code> applies it straight away, and <code>netplan status</code> shows the current state. YAML is indentation-sensitive: use spaces, never tabs.`,
      ],
      keypoint: 'Use netplan try on remote servers: it rolls back if you lose access.',
    },
    {
      title: 'The ip Command and Connectivity Tests',
      paragraphs: [
        `<code>ip</code> replaces the older <code>ifconfig</code>, <code>route</code> and <code>arp</code>: <code>ip address</code> (or <code>ip a</code>) shows and adds addresses, <code>ip link set eth0 up</code> controls interfaces, <code>ip route</code> shows and adds routes (<code>ip route add default via 10.0.0.1</code>), and <code>ip neigh</code> shows the ARP/neighbour table.`,
        `<ul><li><code>ping</code>/<code>ping6</code>: is the host reachable?</li><li><code>traceroute</code> and <code>tracepath</code>: which hops does the path take, and where does it stop?</li><li><code>mtr</code>: traceroute and ping combined, showing loss and latency per hop over time.</li><li><code>ethtool eth0</code>: link speed, duplex, auto-negotiation and driver statistics.</li><li><code>hostname</code>/<code>hostnamectl</code>: show or set the host name.</li></ul>`,
      ],
      keypoint: 'ip a, ip route and ip neigh cover addresses, routes and ARP.',
    },
    {
      title: 'DNS, Port and Traffic Tools',
      paragraphs: [
        `<code>dig example.com</code> queries DNS and shows the answer, TTL and which server replied (<code>dig @8.8.8.8 example.com MX</code> picks a server and record type; <code>dig -x</code> does a reverse lookup). <code>nslookup</code> and <code>host</code> are simpler alternatives.`,
        `<code>ss -tulpn</code> lists listening TCP and UDP sockets with the process that owns each one (it replaces <code>netstat</code>). <code>nc</code> (netcat) tests whether a remote port accepts connections (<code>nc -zv db 5432</code>) and can move raw data. <code>curl -I https://site</code> tests web services and shows HTTP headers; <code>wget</code> downloads files non-interactively.`,
        `<code>nmap</code> scans hosts for open ports and services (only scan systems you are authorised to scan). <code>tcpdump -i eth0 port 53</code> captures packets for analysis, and <code>iperf3</code> measures throughput between a client and an <code>iperf3 -s</code> server.`,
      ],
      keypoint: 'ss -tulpn: what is listening locally. nc -zv: can I reach that remote port? tcpdump: what is on the wire?',
    },
  ],
  scenarios: [
    ['ping db.example.com reaches 192.168.20.89, but dig db.example.com returns 192.168.20.88. Why might they differ?', 'ping resolves through nsswitch, which checks /etc/hosts first; a stale /etc/hosts entry is overriding DNS. Fix or remove it.'],
    ['You must change a remote Ubuntu server\'s IP address over SSH without risking a lock-out. What do you use?', 'Edit the Netplan YAML and run netplan try, which reverts automatically unless you confirm.'],
    ['A web service on a server is not reachable. How do you check whether it is listening, and on which address?', 'ss -tulpn | grep :443. If it listens only on 127.0.0.1, it cannot be reached from other hosts.'],
    ['Users report slow file copies between two servers. How do you measure the real network throughput?', 'Run iperf3 -s on one server and iperf3 -c <server> on the other; also check ethtool for a link that negotiated at a low speed or half duplex.'],
  ],
  labs: [
    {
      type: 'click-match',
      id: 'ch3-lab-tools',
      title: '🎯 Pick the Right Network Tool',
      instructions: 'Click a task, then click the tool you would use.',
      categories: ['dig', 'ss', 'mtr', 'tcpdump', 'ethtool'],
      items: [
        { text: 'Which DNS server answered, and with what TTL?', category: 'dig' },
        { text: 'Which process listens on port 8080?', category: 'ss' },
        { text: 'Packet loss at each hop over time', category: 'mtr' },
        { text: 'Capture DHCP packets on eth0', category: 'tcpdump' },
        { text: 'Did the link negotiate 1000 Mb/s full duplex?', category: 'ethtool' },
      ],
    },
    {
      type: 'click-order',
      id: 'ch3-lab-nmcli',
      title: '🧠 Set a Static Address with nmcli',
      instructions: 'Order the steps.',
      items: ['nmcli con up ens192', 'nmcli con mod ens192 ipv4.method manual', 'nmcli connection show', 'ip a show ens192 to confirm', 'nmcli con mod ens192 ipv4.addresses 10.0.0.20/24 ipv4.gateway 10.0.0.1'],
      answer: ['nmcli connection show', 'nmcli con mod ens192 ipv4.addresses 10.0.0.20/24 ipv4.gateway 10.0.0.1', 'nmcli con mod ens192 ipv4.method manual', 'nmcli con up ens192', 'ip a show ens192 to confirm'],
    },
    {
      type: 'fill-blank',
      id: 'ch3-lab-fill',
      title: '✏️ Network Files and Commands',
      instructions: 'Type the missing file or command.',
      questions: [
        { prompt: 'The file that sets the lookup order for hosts: /etc/_____', answer: 'nsswitch.conf' },
        { prompt: 'DNS servers are listed in /etc/_____', answer: 'resolv.conf' },
        { prompt: 'Apply Netplan config with automatic rollback: netplan _____', answer: 'try' },
        { prompt: 'Show the routing table: ip _____', answer: 'route' },
      ],
    },
  ],
  flashcards: [
    { term: '/etc/hosts', def: 'Local static table of host names and IP addresses.' },
    { term: '/etc/resolv.conf', def: 'Lists DNS name servers and search domains for the resolver.' },
    { term: '/etc/nsswitch.conf', def: 'Sets the order of sources (files, dns, sss) for name and account lookups.' },
    { term: 'nmcli', def: 'Command-line client for NetworkManager connection profiles.' },
    { term: 'Netplan', def: 'Ubuntu network configuration in YAML under /etc/netplan, rendered for networkd or NetworkManager.' },
    { term: 'ss', def: 'Shows sockets; ss -tulpn lists listening ports and their processes.' },
    { term: 'mtr', def: 'Combines ping and traceroute to show loss and latency per hop.' },
    { term: 'tcpdump', def: 'Command-line packet capture and analysis tool.' },
    { term: 'iperf3', def: 'Measures network throughput between a client and a server.' },
    { term: 'ethtool', def: 'Shows and sets NIC speed, duplex, negotiation and driver statistics.' },
  ],
  quiz: [
    { q: 'Which file controls whether /etc/hosts is consulted before DNS?', opts: ['/etc/resolv.conf', '/etc/nsswitch.conf', '/etc/host.conf.d', '/etc/sysconfig/network'], ans: 1, topicIdx: 0, exp: 'The hosts: line in /etc/nsswitch.conf sets the lookup order.' },
    { q: 'An administrator changes an address with "nmcli con mod". What else is needed for it to take effect?', opts: ['Nothing; it applies immediately', 'nmcli con up <profile>', 'systemctl daemon-reload', 'netplan apply'], ans: 1, topicIdx: 1, exp: 'con mod saves the profile; reactivating the connection applies it.' },
    { q: 'Which Netplan command applies a configuration and reverts it unless confirmed?', opts: ['netplan generate', 'netplan apply', 'netplan try', 'netplan status'], ans: 2, topicIdx: 2, exp: 'netplan try rolls back automatically after a timeout if you do not confirm.' },
    { q: 'Which command shows the ARP (neighbour) table?', opts: ['ip neigh', 'ip route', 'ss -a', 'dig -x'], ans: 0, topicIdx: 3, exp: 'ip neigh replaces arp -a and shows IP-to-MAC mappings.' },
    { q: 'Which command lists listening TCP and UDP ports with their owning processes?', opts: ['netstat -r', 'ss -tulpn', 'nmap localhost -sn', 'ip link'], ans: 1, topicIdx: 4, exp: 'ss -tulpn: TCP, UDP, listening, process, numeric.' },
    { q: 'Which tool shows packet loss and latency at each hop over time?', opts: ['ping', 'tracepath', 'mtr', 'arp'], ans: 2, topicIdx: 3, exp: 'mtr repeatedly probes each hop, combining traceroute and ping statistics.' },
  ],
  practice: [
    {
      q: 'A server resolves app.example.com to an old address, although "dig app.example.com" returns the new one. /etc/nsswitch.conf contains "hosts: files dns". What should the administrator check first?',
      o: ['The search line in /etc/resolv.conf', 'An entry for app.example.com in /etc/hosts', 'The TTL on the DNS record', 'The default route'],
      a: 'B',
      e: 'files is listed before dns, so an /etc/hosts entry wins for applications, while dig always queries DNS directly.',
      w: { A: 'The search domain only expands short names; app.example.com is fully qualified.', C: 'dig already returns the new address, so the DNS cache is not the issue.', D: 'Routing does not affect which address a name resolves to.' },
    },
    {
      q: 'An administrator must permanently set a static IPv4 address on a RHEL server that uses NetworkManager. Which command should be used?',
      o: ['ip address add 10.0.0.20/24 dev ens192', 'ifconfig ens192 10.0.0.20 netmask 255.255.255.0', 'nmcli con mod ens192 ipv4.addresses 10.0.0.20/24 ipv4.method manual', 'echo 10.0.0.20 > /etc/hostname'],
      a: 'C',
      e: 'nmcli con mod writes the setting to the NetworkManager profile, so it survives reboots.',
      w: { A: 'ip changes are runtime only and are lost at restart.', B: 'ifconfig is deprecated and its changes are also not persistent.', D: '/etc/hostname holds the host name, not an address.' },
    },
    {
      q: 'Developers say an API on port 8443 is down. The administrator confirms the service is running. Which command shows whether it listens on all addresses or only on localhost?',
      o: ['ss -tlnp | grep 8443', 'ping -c 3 localhost', 'dig localhost', 'traceroute 127.0.0.1'],
      a: 'A',
      e: 'ss shows each listening socket with its bound address, such as 127.0.0.1:8443 versus 0.0.0.0:8443.',
      w: { B: 'ping tests ICMP reachability, not TCP listeners.', C: 'dig tests DNS resolution.', D: 'traceroute shows network hops; localhost has none.' },
    },
    {
      q: 'A file transfer between two servers in the same rack runs at about 10 MB/s. Which command would quickly show whether a NIC negotiated 100 Mb/s instead of 1 Gb/s?',
      o: ['ethtool eth0', 'ip route', 'nslookup', 'arp -a'],
      a: 'A',
      e: 'ethtool shows the negotiated speed, duplex and auto-negotiation status of the link.',
      w: { B: 'ip route shows routes, not link speed.', C: 'nslookup tests DNS.', D: 'arp lists IP-to-MAC mappings.' },
    },
    {
      q: 'An administrator wants to verify, from an app server, that TCP port 5432 on db01 accepts connections, without installing a database client. Which command is most suitable?',
      o: ['nc -zv db01 5432', 'ping -p 5432 db01', 'dig db01 5432', 'ip route get db01'],
      a: 'A',
      e: 'nc -z attempts a TCP connection without sending data and -v reports whether it succeeded.',
      w: { B: 'ping -p sets a payload pattern; ICMP has no ports.', C: 'dig queries DNS and does not test ports.', D: 'ip route get shows the route used, not whether the port is open.' },
    },
  ],
};
