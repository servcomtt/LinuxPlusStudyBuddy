'use strict';
// Terminology groups, one per XK0-006 domain, built from the first flashcards of each chapter (2026-12-10).
module.exports = [
  {
    "id": "tg1",
    "label": "1.0 System Management",
    "badge": "1.0",
    "color": "#1a73e8",
    "bg": "rgba(26,115,232,0.12)",
    "terms": [
      {
        "name": "FHS",
        "def": "Filesystem Hierarchy Standard: defines the purpose of top-level directories such as /etc, /var and /usr."
      },
      {
        "name": "UEFI",
        "def": "Modern firmware that loads bootloaders from the EFI System Partition and supports Secure Boot."
      },
      {
        "name": "GRUB2",
        "def": "The standard Linux bootloader; its grub.cfg is generated from /etc/default/grub with grub2-mkconfig."
      },
      {
        "name": "initramfs",
        "def": "Initial RAM filesystem loaded with the kernel; holds drivers needed to mount the real root filesystem."
      },
      {
        "name": "dracut",
        "def": "Tool that builds the initramfs on RPM-based distributions."
      },
      {
        "name": "PXE",
        "def": "Preboot Execution Environment: boots a machine over the network using DHCP and TFTP."
      },
      {
        "name": "Copyleft",
        "def": "Licence condition (GPL) requiring distributed changes to keep the same licence."
      },
      {
        "name": "AArch64",
        "def": "64-bit ARM CPU architecture, common in cloud instances and embedded boards."
      },
      {
        "name": "modprobe",
        "def": "Loads or removes (-r) a kernel module and its dependencies."
      },
      {
        "name": "depmod",
        "def": "Rebuilds the module dependency map (modules.dep) used by modprobe."
      },
      {
        "name": "dmesg",
        "def": "Prints the kernel ring buffer: hardware detection and driver messages."
      },
      {
        "name": "ipmitool",
        "def": "Command-line client for a server BMC: power control, sensors and event logs out of band."
      },
      {
        "name": "Physical volume",
        "def": "A disk or partition initialised with pvcreate for use by LVM."
      },
      {
        "name": "Volume group",
        "def": "A pool of physical volumes from which logical volumes are allocated."
      },
      {
        "name": "Logical volume",
        "def": "A resizable LVM block device that holds a filesystem."
      },
      {
        "name": "Inode",
        "def": "Filesystem record holding a file's metadata; when inodes run out no new files can be created."
      },
      {
        "name": "/etc/hosts",
        "def": "Local static table of host names and IP addresses."
      },
      {
        "name": "/etc/resolv.conf",
        "def": "Lists DNS name servers and search domains for the resolver."
      },
      {
        "name": "/etc/nsswitch.conf",
        "def": "Sets the order of sources (files, dns, sss) for name and account lookups."
      },
      {
        "name": "nmcli",
        "def": "Command-line client for NetworkManager connection profiles."
      },
      {
        "name": "Netplan",
        "def": "Ubuntu network configuration in YAML under /etc/netplan, rendered for networkd or NetworkManager."
      },
      {
        "name": "ss",
        "def": "Shows sockets; ss -tulpn lists listening ports and their processes."
      },
      {
        "name": "mtr",
        "def": "Combines ping and traceroute to show loss and latency per hop."
      },
      {
        "name": "tcpdump",
        "def": "Command-line packet capture and analysis tool."
      },
      {
        "name": "PATH",
        "def": "Colon-separated list of directories the shell searches for commands."
      },
      {
        "name": "export",
        "def": "Marks a shell variable so child processes inherit it."
      },
      {
        "name": ".bashrc",
        "def": "Per-user startup file for interactive non-login Bash shells; holds aliases and functions."
      },
      {
        "name": "Here document",
        "def": "Inline input block for a command, written as <<EOF ... EOF."
      },
      {
        "name": "xargs",
        "def": "Builds and runs command lines from items read on standard input."
      },
      {
        "name": "tee",
        "def": "Copies standard input to a file and to standard output."
      },
      {
        "name": "rsync",
        "def": "Copies files incrementally, locally or over SSH, transferring only differences."
      },
      {
        "name": "ddrescue",
        "def": "Disk imaging tool for failing drives that skips and retries bad sectors."
      }
    ]
  },
  {
    "id": "tg2",
    "label": "2.0 Services and User Management",
    "badge": "2.0",
    "color": "#0f7c8a",
    "bg": "rgba(15,124,138,0.12)",
    "terms": [
      {
        "name": "Hard link",
        "def": "An additional directory entry for the same inode; cannot cross filesystems."
      },
      {
        "name": "Symbolic link",
        "def": "A file that points to a path; can cross filesystems and dangle if the target is removed."
      },
      {
        "name": "Block device",
        "def": "Device that transfers data in buffered blocks, such as a disk (b in ls -l)."
      },
      {
        "name": "Character device",
        "def": "Device that transfers a byte stream, such as a terminal or /dev/null (c in ls -l)."
      },
      {
        "name": "/etc/shadow",
        "def": "Root-only file holding password hashes and ageing data."
      },
      {
        "name": "/etc/skel",
        "def": "Template directory copied into new users' home directories."
      },
      {
        "name": "EUID",
        "def": "Effective user ID: the identity a process uses for permission checks."
      },
      {
        "name": "chage",
        "def": "Sets password ageing, forced changes and account expiry dates."
      },
      {
        "name": "dnf",
        "def": "Package manager for RHEL, Fedora and derivatives; resolves dependencies from repositories."
      },
      {
        "name": "apt",
        "def": "Package manager for Debian and Ubuntu; apt update refreshes indexes, apt upgrade installs updates."
      },
      {
        "name": "gpgcheck",
        "def": "Repository setting that makes dnf verify package signatures."
      },
      {
        "name": "update-alternatives",
        "def": "Manages which of several installed programs provides a generic command."
      },
      {
        "name": "systemctl mask",
        "def": "Links a unit to /dev/null so it cannot be started manually or as a dependency."
      },
      {
        "name": "daemon-reload",
        "def": "Makes systemd re-read unit files after they are edited."
      },
      {
        "name": "Timer unit",
        "def": "systemd unit that activates a matching service on a schedule (OnCalendar) or after a delay."
      },
      {
        "name": "Podman",
        "def": "Daemonless container engine, Docker-compatible, rootless by default."
      }
    ]
  },
  {
    "id": "tg3",
    "label": "3.0 Security",
    "badge": "3.0",
    "color": "#c5221f",
    "bg": "rgba(197,34,31,0.12)",
    "terms": [
      {
        "name": "PAM",
        "def": "Pluggable Authentication Modules: shared, configurable authentication stacks in /etc/pam.d."
      },
      {
        "name": "pam_faillock",
        "def": "PAM module that locks an account after repeated failed logins."
      },
      {
        "name": "polkit",
        "def": "Framework that authorises privileged actions requested by unprivileged processes."
      },
      {
        "name": "SSSD",
        "def": "System Security Services Daemon: connects to LDAP, IPA or AD and caches credentials."
      },
      {
        "name": "Kerberos",
        "def": "Ticket-based network authentication protocol; needs synchronised clocks."
      },
      {
        "name": "journalctl",
        "def": "Queries the systemd journal by unit, priority, boot and time."
      },
      {
        "name": "rsyslog",
        "def": "Syslog daemon that writes text logs and can forward them to a central server."
      },
      {
        "name": "auditd",
        "def": "Daemon that records kernel audit events in /var/log/audit/audit.log."
      },
      {
        "name": "visudo",
        "def": "Edits /etc/sudoers with locking and syntax checking."
      },
      {
        "name": "NOPASSWD",
        "def": "sudoers tag that lets a rule run without the user's password."
      },
      {
        "name": "umask",
        "def": "Mask of permission bits removed from newly created files and directories."
      },
      {
        "name": "Sticky bit",
        "def": "On a directory, only the file owner (or root) can delete or rename files."
      },
      {
        "name": "setfacl",
        "def": "Adds, changes or removes access control list entries on files."
      },
      {
        "name": "chattr +i",
        "def": "Makes a file immutable: it cannot be changed, renamed or deleted, even by root."
      },
      {
        "name": "restorecon",
        "def": "Resets SELinux contexts to the policy defaults for the given paths."
      },
      {
        "name": "SELinux boolean",
        "def": "On/off switch for optional policy behaviour, set with setsebool -P."
      }
    ]
  },
  {
    "id": "tg4",
    "label": "4.0 Automation, Orchestration, and Scripting",
    "badge": "4.0",
    "color": "#7b2d8e",
    "bg": "rgba(123,45,142,0.12)",
    "terms": [
      {
        "name": "Idempotent",
        "def": "An operation that gives the same result however many times it runs."
      },
      {
        "name": "Ansible inventory",
        "def": "List of managed hosts and groups that Ansible targets."
      },
      {
        "name": "Playbook",
        "def": "Ansible YAML file of plays and tasks to run against hosts."
      },
      {
        "name": "Puppet manifest",
        "def": "File of Puppet code (classes and resources) describing a node's desired state."
      },
      {
        "name": "OpenTofu state",
        "def": "File recording the real resources managed, used to compute changes."
      },
      {
        "name": "cloud-init",
        "def": "First-boot configuration of cloud and VM images from user data."
      },
      {
        "name": "Kickstart",
        "def": "Answer file that automates RHEL-family installations."
      },
      {
        "name": "GitOps",
        "def": "Operating model where a Git repository is the source of truth that deployments are reconciled to."
      },
      {
        "name": "PEP 8",
        "def": "The official Python style guide."
      },
      {
        "name": "venv",
        "def": "Python module that creates isolated virtual environments for project dependencies."
      },
      {
        "name": "pip",
        "def": "Python package installer for packages from PyPI."
      },
      {
        "name": "subprocess",
        "def": "Python standard module for running external commands."
      },
      {
        "name": "dict",
        "def": "Python key-value mapping type."
      },
      {
        "name": "git clone",
        "def": "Copies a remote repository, including its history, to a local directory."
      },
      {
        "name": "git pull",
        "def": "Fetches remote commits and merges them into the current branch."
      },
      {
        "name": "git rebase",
        "def": "Replays commits on top of another base for a linear history."
      }
    ]
  },
  {
    "id": "tg5",
    "label": "5.0 Troubleshooting",
    "badge": "5.0",
    "color": "#b06000",
    "bg": "rgba(176,96,0,0.12)",
    "terms": [
      {
        "name": "SLA",
        "def": "Service level agreement: the commitment made to customers."
      },
      {
        "name": "SLO",
        "def": "Service level objective: the internal target used to meet the SLA."
      },
      {
        "name": "SLI",
        "def": "Service level indicator: the measured value, such as availability or latency."
      },
      {
        "name": "SNMP trap",
        "def": "Unsolicited message a device sends to the monitoring server when an event happens."
      },
      {
        "name": "MIB",
        "def": "Management information base: defines the values that can be read over SNMP."
      },
      {
        "name": "Health check",
        "def": "Regular probe of a service endpoint to confirm it is working."
      },
      {
        "name": "Log aggregation",
        "def": "Collecting logs from many systems into one place for search and alerting."
      },
      {
        "name": "Kernel panic",
        "def": "Fatal kernel error that halts the system."
      },
      {
        "name": "MTU mismatch",
        "def": "Different maximum packet sizes along a path, so large packets are dropped while small ones pass."
      },
      {
        "name": "Bonding",
        "def": "Combining several NICs into one logical interface for redundancy or throughput."
      },
      {
        "name": "Dual stack",
        "def": "Running IPv4 and IPv6 at the same time on a host or network."
      },
      {
        "name": "Connection refused",
        "def": "The host answered with a reset: no service is listening or a REJECT rule matched."
      },
      {
        "name": "namei -l",
        "def": "Lists the permissions of each component of a path."
      },
      {
        "name": "Cipher negotiation",
        "def": "TLS handshake step where client and server agree on a protocol version and cipher suite."
      },
      {
        "name": "Load average",
        "def": "Average number of runnable and uninterruptible tasks over 1, 5 and 15 minutes."
      },
      {
        "name": "iowait (%wa)",
        "def": "CPU time spent idle while waiting for I/O to complete."
      }
    ]
  }
];
