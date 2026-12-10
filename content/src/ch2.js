'use strict';
// Chapter 2 — Devices, Kernel Modules and Storage (objectives 1.2, 1.3). Original text written for this course, 2026-12-10.
module.exports = {
  topics: [
    {
      title: 'Kernel Modules',
      paragraphs: [
        `Most drivers are <strong>loadable kernel modules</strong> (<code>.ko</code> files under <code>/lib/modules/$(uname -r)/</code>) that can be added or removed without a reboot.`,
        `<ul><li><code>lsmod</code>: list loaded modules and what uses them.</li><li><code>modinfo e1000e</code>: show a module's description, parameters and dependencies.</li><li><code>modprobe e1000e</code>: load a module <em>and its dependencies</em>; <code>modprobe -r</code> removes it. This is the tool to use.</li><li><code>insmod /path/file.ko</code> and <code>rmmod</code>: load or remove one file with no dependency handling.</li><li><code>depmod</code>: rebuild <code>modules.dep</code>, the dependency map that modprobe reads.</li></ul>`,
        `Persistent settings go in <code>/etc/modprobe.d/*.conf</code> (<code>options</code> lines for parameters, <code>blacklist</code> lines to stop a module loading) and <code>/etc/modules-load.d/*.conf</code> to load a module at boot. If a module is needed to mount root, rebuild the initramfs with <code>dracut -f</code> (or <code>mkinitrd</code>, or <code>update-initramfs -u</code> on Debian).`,
      ],
      keypoint: 'Use modprobe, not insmod: modprobe resolves dependencies.',
    },
    {
      title: 'Hardware Inventory Tools',
      paragraphs: [
        `<ul><li><code>lspci</code> and <code>lsusb</code>: PCI and USB devices (<code>lspci -k</code> shows the driver in use).</li><li><code>lscpu</code> and <code>lsmem</code>: CPU and memory layout; <code>lshw</code>: full hardware tree.</li><li><code>dmidecode</code>: reads firmware (SMBIOS) tables: serial numbers, BIOS version, memory slots.</li><li><code>dmesg</code>: the kernel ring buffer: device detection, driver errors, disk I/O errors.</li><li><code>lm_sensors</code> (<code>sensors</code>): temperatures, fan speeds, voltages.</li><li><strong>udev</strong>: the device manager that creates <code>/dev</code> nodes when hardware appears and applies rules from <code>/etc/udev/rules.d/</code> (persistent names, permissions); <code>udevadm info</code> and <code>udevadm monitor</code> inspect it.</li><li><code>ipmitool</code>: talks to the server's baseboard management controller (BMC) for power control, sensors and the hardware event log, even when the OS is down.</li></ul>`,
        `<strong>Embedded systems</strong> run Linux on small, fixed-purpose devices (routers, appliances, IoT), often on ARM. <strong>GPUs</strong> are used for machine learning, video encoding and scientific computing; <code>nvtop</code> shows GPU load and memory, like <code>top</code> for graphics cards.`,
      ],
      keypoint: 'dmesg for kernel/driver messages, lspci -k for which driver a card uses, ipmitool for out-of-band hardware control.',
    },
    {
      title: 'Partitions and Filesystems',
      paragraphs: [
        `Disks appear as <code>/dev/sda</code> (SCSI/SATA), <code>/dev/nvme0n1</code> (NVMe) or <code>/dev/vda</code> (VirtIO). <code>lsblk</code> shows disks, partitions and mount points as a tree; <code>blkid</code> shows UUIDs, labels and filesystem types.`,
        `Partition with <code>fdisk</code> (MBR and GPT), <code>gdisk</code> (GPT) or <code>parted</code> (scriptable, both). MBR allows four primary partitions and 2 TiB disks; GPT allows 128 partitions and far larger disks. <code>growpart /dev/sda 2</code> grows a partition into free space, common after enlarging a cloud disk.`,
        `Create a filesystem with <code>mkfs.xfs</code>, <code>mkfs.ext4</code> or <code>mkfs.btrfs</code>. <strong>XFS</strong> (RHEL default) can grow but not shrink (<code>xfs_growfs</code>, repaired with <code>xfs_repair</code>). <strong>ext4</strong> can grow and shrink (<code>resize2fs</code>, checked with <code>fsck</code>/<code>e2fsck</code>). <strong>Btrfs</strong> adds snapshots, checksums and subvolumes. <strong>tmpfs</strong> lives in RAM. <code>df -h</code> shows space, <code>df -i</code> shows <strong>inodes</strong>; <code>du -sh</code> totals a directory. <code>fio</code> benchmarks disk performance.`,
      ],
      keypoint: 'XFS grows only (xfs_growfs); ext4 grows and shrinks (resize2fs). Run fsck only on unmounted filesystems.',
    },
    {
      title: 'Logical Volume Manager (LVM)',
      paragraphs: [
        `LVM adds a flexible layer between disks and filesystems: <strong>physical volumes</strong> (PVs, whole disks or partitions) are pooled into <strong>volume groups</strong> (VGs), which are carved into <strong>logical volumes</strong> (LVs) that hold filesystems.`,
        `<pre>pvcreate /dev/sdb /dev/sdc
vgcreate datavg /dev/sdb /dev/sdc
lvcreate -n applv -L 50G datavg
mkfs.xfs /dev/datavg/applv</pre>`,
        `To grow: add a disk with <code>vgextend datavg /dev/sdd</code>, then <code>lvextend -r -L +20G /dev/datavg/applv</code> (<code>-r</code> also resizes the filesystem). <code>pvmove</code> moves data off a disk so it can be removed with <code>vgreduce</code>. Report with <code>pvs</code>/<code>vgs</code>/<code>lvs</code> or the more detailed <code>pvdisplay</code>/<code>vgdisplay</code>/<code>lvdisplay</code>; <code>vgexport</code>/<code>vgimport</code> move a VG between servers; <code>pvscan</code>/<code>vgscan</code> rediscover volumes, <code>vgchange -ay</code> activates a VG, <code>lvchange</code> changes an LV's state, <code>pvresize</code> picks up a grown disk, and <code>lvremove</code>/<code>vgremove</code>/<code>pvremove</code> take everything apart in that order.`,
      ],
      keypoint: 'PV → VG → LV → filesystem. lvextend -r grows the LV and its filesystem in one step.',
    },
    {
      title: 'Software RAID with mdadm',
      paragraphs: [
        `<ul><li><strong>RAID 0</strong>: striping, fast, no redundancy.</li><li><strong>RAID 1</strong>: mirroring, survives one disk failure, 50% capacity.</li><li><strong>RAID 5</strong>: striping with parity, survives one failure, needs 3+ disks.</li><li><strong>RAID 6</strong>: double parity, survives two failures, 4+ disks.</li><li><strong>RAID 10</strong>: mirrored stripes, fast and redundant, 4+ disks.</li></ul>`,
        `Create an array with <code>mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb /dev/sdc</code>. <code>cat /proc/mdstat</code> shows array state and rebuild progress (<code>[UU]</code> healthy, <code>[U_]</code> degraded); <code>mdadm --detail /dev/md0</code> gives more. Replace a disk with <code>--fail</code>, <code>--remove</code> and <code>--add</code>, and save the layout in <code>/etc/mdadm.conf</code>.`,
      ],
      keypoint: '/proc/mdstat is the first place to check RAID health.',
    },
    {
      title: 'Mounting, fstab and Network Filesystems',
      paragraphs: [
        `<code>mount /dev/datavg/applv /app</code> attaches a filesystem; <code>umount /app</code> detaches it (it fails while files are open; find them with <code>lsof</code>). <code>/proc/mounts</code> (and <code>/etc/mtab</code>, a link to it) shows what is mounted now.`,
        `Persistent mounts go in <code>/etc/fstab</code>: device (preferably <code>UUID=</code> or <code>LABEL=</code>, because <code>/dev/sdX</code> names can change), mount point, type, options, dump and fsck order. Test with <code>mount -a</code> before rebooting. Useful options: <code>ro</code>/<code>rw</code>, <code>noexec</code> (no programs), <code>nosuid</code> (ignore SUID bits), <code>nodev</code> (ignore device files), <code>noatime</code>/<code>nodiratime</code> (skip access-time writes), <code>nofail</code> (boot even if the device is missing), and <code>remount</code> to change options live.`,
        `<strong>NFS</strong> shares Unix filesystems (<code>server:/export /mnt nfs defaults 0 0</code>); <strong>SMB/CIFS</strong> via Samba shares with Windows (<code>//server/share /mnt cifs credentials=/root/.smb 0 0</code>). <strong>autofs</strong> mounts network shares on first access and unmounts them when idle.`,
      ],
      keypoint: 'Use UUIDs in fstab, run mount -a to test, and add nofail for devices that may be absent.',
    },
  ],
  scenarios: [
    ['A new network card is not working. lspci shows it, but no interface appears. What do you check next?', 'lspci -k to see whether a kernel driver is bound, dmesg for driver errors, then modprobe the correct module (and check /etc/modprobe.d for a blacklist entry).'],
    ['The /app XFS filesystem on LVM is full and the volume group has 30 GB free. How do you add 20 GB with no downtime?', 'lvextend -r -L +20G /dev/datavg/applv. The -r option runs xfs_growfs for you; XFS can grow while mounted.'],
    ['After adding a disk, a server boots with a different disk order and an fstab entry for /dev/sdb1 now mounts the wrong filesystem. How do you prevent this?', 'Refer to filesystems by UUID or LABEL in /etc/fstab (find them with blkid), not by /dev/sdX names.'],
    ['df -h shows 40% free on /var, but applications get "No space left on device". What do you check?', 'df -i. The filesystem has run out of inodes, usually because of millions of small files (session or cache files).'],
  ],
  labs: [
    {
      type: 'click-match',
      id: 'ch2-lab-tools',
      title: '🎯 Match the Storage Tool to its Job',
      instructions: 'Click a command, then click what it does.',
      categories: ['Partitioning', 'LVM', 'Filesystem', 'RAID'],
      items: [
        { text: 'gdisk', category: 'Partitioning' },
        { text: 'parted', category: 'Partitioning' },
        { text: 'vgextend', category: 'LVM' },
        { text: 'lvcreate', category: 'LVM' },
        { text: 'xfs_growfs', category: 'Filesystem' },
        { text: 'resize2fs', category: 'Filesystem' },
        { text: 'mdadm', category: 'RAID' },
        { text: '/proc/mdstat', category: 'RAID' },
      ],
    },
    {
      type: 'click-order',
      id: 'ch2-lab-lvm',
      title: '🧠 Build a New LVM Volume',
      instructions: 'Order the steps to turn a new disk into a mounted logical volume.',
      items: ['mount -a', 'lvcreate -n applv -L 50G datavg', 'pvcreate /dev/sdb', 'Add the UUID entry to /etc/fstab', 'mkfs.xfs /dev/datavg/applv', 'vgcreate datavg /dev/sdb'],
      answer: ['pvcreate /dev/sdb', 'vgcreate datavg /dev/sdb', 'lvcreate -n applv -L 50G datavg', 'mkfs.xfs /dev/datavg/applv', 'Add the UUID entry to /etc/fstab', 'mount -a'],
    },
    {
      type: 'fill-blank',
      id: 'ch2-lab-fill',
      title: '✏️ Devices and Storage Commands',
      instructions: 'Type the command or word. Answers are case-insensitive.',
      questions: [
        { prompt: 'Load a module together with its dependencies: _____', answer: 'modprobe' },
        { prompt: 'Show disks and partitions as a tree: _____', answer: 'lsblk' },
        { prompt: 'Show filesystem UUIDs and types: _____', answer: 'blkid' },
        { prompt: 'Grow a mounted XFS filesystem: _____', answer: 'xfs_growfs' },
        { prompt: 'Mount option that stops programs running from a filesystem: _____', answer: 'noexec' },
      ],
    },
  ],
  flashcards: [
    { term: 'modprobe', def: 'Loads or removes (-r) a kernel module and its dependencies.' },
    { term: 'depmod', def: 'Rebuilds the module dependency map (modules.dep) used by modprobe.' },
    { term: 'dmesg', def: 'Prints the kernel ring buffer: hardware detection and driver messages.' },
    { term: 'ipmitool', def: 'Command-line client for a server BMC: power control, sensors and event logs out of band.' },
    { term: 'Physical volume', def: 'A disk or partition initialised with pvcreate for use by LVM.' },
    { term: 'Volume group', def: 'A pool of physical volumes from which logical volumes are allocated.' },
    { term: 'Logical volume', def: 'A resizable LVM block device that holds a filesystem.' },
    { term: 'Inode', def: 'Filesystem record holding a file\'s metadata; when inodes run out no new files can be created.' },
    { term: 'nofail', def: 'fstab option that lets the system boot even if the device is missing.' },
    { term: 'autofs', def: 'Service that mounts filesystems on demand and unmounts them when idle.' },
    { term: '/proc/mdstat', def: 'Shows the state and rebuild progress of Linux software RAID arrays.' },
    { term: 'growpart', def: 'Extends a partition to use free space that follows it, often after a cloud disk is enlarged.' },
  ],
  quiz: [
    { q: 'Which command loads a kernel module and any modules it depends on?', opts: ['insmod', 'modprobe', 'lsmod', 'depmod'], ans: 1, topicIdx: 0, exp: 'modprobe reads modules.dep and loads dependencies first; insmod loads only the single file.' },
    { q: 'Which tool reads the firmware tables to report a server\'s serial number and BIOS version?', opts: ['lscpu', 'dmidecode', 'lsusb', 'sensors'], ans: 1, topicIdx: 1, exp: 'dmidecode decodes SMBIOS/DMI tables provided by the firmware.' },
    { q: 'Which filesystem can be grown but not shrunk?', opts: ['ext4', 'XFS', 'Btrfs', 'tmpfs'], ans: 1, topicIdx: 2, exp: 'XFS supports online growth with xfs_growfs but has no shrink operation.' },
    { q: 'Which command adds a new physical volume to an existing volume group?', opts: ['lvextend', 'pvmove', 'vgextend', 'vgcreate'], ans: 2, topicIdx: 3, exp: 'vgextend adds PVs to a VG, giving it more free extents.' },
    { q: 'A RAID array shows [U_] in /proc/mdstat. What does this mean?', opts: ['The array is rebuilding at full speed', 'One member disk is missing or failed', 'The array is unmounted', 'The array uses RAID 0'], ans: 1, topicIdx: 4, exp: 'Each U is a working member; an underscore marks a failed or missing one, so the array is degraded.' },
    { q: 'Which fstab option lets a server finish booting even when a listed USB backup disk is absent?', opts: ['noauto', 'nofail', 'noexec', 'nodev'], ans: 1, topicIdx: 5, exp: 'nofail tells systemd not to treat a missing device as a boot failure.' },
  ],
  practice: [
    {
      q: 'An administrator enlarged a cloud VM\'s disk from 40 GB to 80 GB. The root filesystem is XFS on /dev/vda2, the last partition. Which commands make the new space usable without a reboot? (Choose two.)',
      o: ['growpart /dev/vda 2', 'resize2fs /dev/vda2', 'xfs_growfs /', 'fdisk -l /dev/vda', 'mkfs.xfs /dev/vda2'],
      a: 'AC',
      e: 'growpart extends partition 2 into the new space, then xfs_growfs grows the mounted XFS filesystem to fill the partition.',
      w: { B: 'resize2fs is for ext2/3/4, not XFS.', D: 'fdisk -l only lists partitions.', E: 'mkfs would create a new, empty filesystem and destroy the data.' },
    },
    {
      q: 'A disk in an LVM volume group is reporting errors. The VG has enough free space on other disks. Which command moves the data off the failing disk while the volume stays online?',
      o: ['vgreduce datavg /dev/sdc', 'pvmove /dev/sdc', 'lvremove /dev/datavg/applv', 'pvremove /dev/sdc'],
      a: 'B',
      e: 'pvmove migrates allocated extents from one PV to free extents on other PVs in the same VG, online.',
      w: { A: 'vgreduce only removes a PV that holds no data; run it after pvmove.', C: 'lvremove deletes the logical volume and its data.', D: 'pvremove wipes the LVM label and fails while the PV is in use.' },
    },
    {
      q: 'Users cannot create files in /var/spool/app, although "df -h" shows 35% free space. Which command best confirms the cause?',
      o: ['du -sh /var/spool/app', 'df -i /var', 'lsblk -f', 'mount | grep var'],
      a: 'B',
      e: 'Free blocks but no new files points to inode exhaustion; df -i shows inode use per filesystem.',
      w: { A: 'du totals space used, not inodes.', C: 'lsblk -f lists filesystems and UUIDs, not inode counts.', D: 'mount shows options; a read-only mount would block all writes, and the message would differ.' },
    },
    {
      q: 'Security policy requires that programs and device files on the /tmp filesystem are never honoured. Which mount options should be set? (Choose two.)',
      o: ['noexec', 'noatime', 'nodev', 'nofail', 'ro'],
      a: 'AC',
      e: 'noexec blocks running programs from /tmp and nodev makes the kernel ignore device files there.',
      w: { B: 'noatime only skips access-time updates for performance.', D: 'nofail only affects booting when the device is missing.', E: 'ro would stop all writes and break applications that need /tmp.' },
    },
    {
      q: 'A technician needs to see which kernel driver is bound to each PCI network card. Which command shows this?',
      o: ['lspci -k', 'lsmod', 'lsusb -v', 'modinfo -p'],
      a: 'A',
      e: 'lspci -k lists PCI devices with the kernel driver in use and available modules.',
      w: { B: 'lsmod lists loaded modules but not which device each one drives.', C: 'lsusb lists USB, not PCI, devices.', D: 'modinfo -p shows a module\'s parameters.' },
    },
    {
      q: 'Which command shows the rebuild progress of a Linux software RAID 1 array after a disk replacement?',
      o: ['cat /proc/mdstat', 'lvs -a', 'smartctl -a /dev/md0', 'blkid /dev/md0'],
      a: 'A',
      e: '/proc/mdstat shows each md array, its members and a progress bar during resync or recovery.',
      w: { B: 'lvs reports LVM volumes, not md arrays.', C: 'smartctl reads physical disk health, not array state.', D: 'blkid shows the filesystem UUID only.' },
    },
  ],
};
