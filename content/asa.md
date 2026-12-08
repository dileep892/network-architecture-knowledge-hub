<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: How does the Cisco ASA process a packet, and what makes it a stateful firewall?

<!-- q: new=true; section=ASA Basics -->

**Answer:** The ASA is a **stateful firewall**: it tracks each flow in a **connection table** (`show conn`) so that return traffic is permitted automatically without a separate rule.

Simplified flow for the first packet of a new connection:

- Packet arrives on the **ingress interface** and the ASA checks the **conn table** for an existing flow.
- If no flow exists, the ASA does **NAT untranslate** (destination NAT, if any) and evaluates the **access-list** on the ingress interface (or the global ACL).
- It determines the egress interface (by **route lookup**, or by the interface named in a matching NAT rule), then applies the **MPF inspection** policy and **source NAT**.
- A new conn entry (and xlate if needed) is **created** and the packet is forwarded.

Subsequent packets of the same flow match the conn entry and take a **fast path**, skipping the full ACL/NAT evaluation. TCP is tracked with the handshake and sequence numbers; UDP and ICMP use idle timers and (for ICMP) need `inspect icmp` for stateful return handling.

:::accuracy
Only the **first packet** is checked against the ACL. Editing an ACL does not tear down existing connections; use `clear conn` or `clear local-host` if you need immediate effect.
:::

Keep the order of operations in mind for interviews: **ACL, NAT, routing, inspection** each have a defined place, and since 8.3 the ACL uses **real (untranslated) addresses**.

### Q2: Explain security levels and nameif on an ASA, and the default traffic rules they create.

<!-- q: new=true; section=ASA Basics -->

**Answer:** Each routed interface needs a **nameif** (a logical name such as `inside`, `dmz`, `outside`) and a **security-level** from 0 to 100. Higher means more trusted; convention is outside = 0, inside = 100, DMZ somewhere between (for example 50).

Default behavior:

- Traffic from a **higher** level to a **lower** level is allowed (subject to NAT) without an ACL, as long as no ACL is applied to the ingress interface.
- Traffic from a **lower** to a **higher** level is **denied** unless an ACL permits it.
- Traffic between interfaces of **equal level** is blocked unless `same-security-traffic permit inter-interface` is configured.
- Hairpinning on one interface needs `same-security-traffic permit intra-interface` (common for VPN clients going back out).

**Cisco ASA 9.x configuration:**

```
interface GigabitEthernet0/0
 nameif outside
 security-level 0
 ip address 203.0.113.2 255.255.255.0
!
interface GigabitEthernet0/1
 nameif inside
 security-level 100
 ip address 10.1.1.1 255.255.255.0
!
same-security-traffic permit intra-interface
```

Once you apply **any** ACL to an interface with `access-group`, the implicit security-level behavior for that interface is replaced by the ACL, ending in an **implicit deny**. Best practice in modern designs is to write explicit ACLs everywhere and treat security levels mostly as a default, not a security policy.

### Q3: What interface types does the ASA support (physical, subinterface, redundant, port-channel, BVI)?

<!-- q: new=true; section=ASA Basics -->

**Answer:** The ASA supports several interface constructs, each with a nameif and security level when routed:

- **Physical interfaces** with speed/duplex settings. Management-only interfaces exist on many models.
- **Subinterfaces (802.1Q)** on a physical or port-channel parent: `interface GigabitEthernet0/1.100` with `vlan 100`. The parent usually carries no IP and is not given a nameif when used as a trunk.
- **Redundant interfaces**: two physical interfaces paired as one logical interface; one active, one standby. This protects against link or port failure but not a switch failure in a way LACP can.
- **EtherChannel (port-channel)** with LACP (active/passive) or static `on` mode, giving bandwidth aggregation and link redundancy. Port-channel of 802.1Q subinterfaces is a very common uplink design.
- **BVI/bridge-group** interfaces for **transparent mode**, and VNI/VTEP or VTI **tunnel** interfaces for VXLAN and routed IPsec.

**Cisco ASA 9.x configuration:**

```
interface Port-channel1
 no nameif
interface Port-channel1.100
 vlan 100
 nameif dmz
 security-level 50
 ip address 172.16.100.1 255.255.255.0
interface GigabitEthernet0/2
 channel-group 1 mode active
 no shutdown
```

Supported counts and platform limits (maximum VLANs, EtherChannels, members per bundle) depend on the model and license, so check the datasheet.

### Q4: How do access lists work on the ASA: extended ACLs, interface ACLs and global ACL?

<!-- q: new=true; section=ASA Basics -->

**Answer:** ASA firewalling policy is expressed mainly with **extended ACLs** (`access-list NAME extended permit|deny ...`), applied with **access-group**. ACLs are evaluated top-down, first match wins, with an **implicit deny** at the end.

- **Interface ACL**: `access-group OUTSIDE_IN in interface outside` filters traffic entering that interface. The `out` direction exists but is rarely used.
- **Global ACL**: `access-group GLOBAL_ACL global` (since 8.3(1)) applies to traffic entering any interface that has no interface-specific ACL match. Interface ACLs are evaluated first, then the global ACL.
- Other types: **standard** (route matching), **EtherType** (transparent mode), **webtype** (clientless SSL VPN), and **IPv6** support is unified in extended ACLs since 9.0.

**Cisco ASA 9.x configuration:**

```
access-list OUTSIDE_IN extended permit tcp any host 10.2.2.10 eq 443
access-list OUTSIDE_IN extended deny ip any any log
access-group OUTSIDE_IN in interface outside
```

Use **remark** lines, **object groups** and **time-range** for maintainability, and `show access-list` to read **hit counts**. Note the ACL uses the **real IP** of the destination host (post-8.3), not the mapped address. Logging with `log` raises syslog 106100 for each flow and can generate heavy volume if over-used.

### Q5: What are objects and object-groups, and why use them instead of raw IPs in ACLs and NAT?

<!-- q: new=true; section=ASA Basics -->

**Answer:** **Objects** name a single element and **object-groups** collect elements, making configs readable and edits safe.

- `object network` holds a host, subnet, range or FQDN. It can also carry an **auto NAT** statement.
- `object service` names a protocol/port (or range).
- `object-group network` holds network objects or nested groups; `object-group service` and `object-group protocol` work similarly; `object-group user` and `security` support identity features.

**Cisco ASA 9.x configuration:**

```
object network WEB-SRV
 host 10.2.2.10
object network DMZ-NET
 subnet 10.2.2.0 255.255.255.0
object-group service WEB-PORTS tcp
 port-object eq 80
 port-object eq 443
access-list OUTSIDE_IN extended permit tcp any object WEB-SRV object-group WEB-PORTS
```

Benefits:

- A single change to the object updates every ACL and NAT rule that references it.
- The ASA **compiles** object-group ACLs into one expanded ruleset in memory; the visible config stays short, and `show access-list` displays the expanded entries with hit counts.
- Network objects are the normal building blocks for **twice NAT** and are the unit of configuration that FMC/FDM and the migration tool convert.

A caution: **an object can have only one NAT statement**, and changing an object that already carries NAT (for example host to subnet) is restricted, so remove the NAT line first. Nested group depth and size limits exist per release.

### Q6: Describe routed mode versus transparent mode on the ASA.

<!-- q: new=true; section=ASA Basics -->

**Answer:** In **routed mode** (default) the ASA is a Layer 3 hop: each interface has an IP address, it routes between subnets, supports NAT, DHCP, dynamic routing and VPN.

In **transparent mode** (`firewall transparent`) the ASA acts as a **bump-in-the-wire** at Layer 2. Interfaces are placed into a **bridge-group** with a **BVI** that carries a management IP; hosts on both sides stay in the same subnet.

Key points for transparent mode:

- Inspection and ACLs still work; **ARP inspection** and **MAC learning** are available.
- Non-IP traffic passes only if allowed by **EtherType ACLs**.
- Traffic from a lower to a higher level still needs an ACL; ARP is permitted by default.
- Dynamic routing protocols do not run on the ASA itself but can **pass through** with ACLs; NAT and VPN support are limited compared with routed mode (check release notes for current support).
- Since 8.4(1) multiple bridge groups are supported per context.

**Cisco ASA 9.x configuration:**

```
firewall transparent
interface BVI1
 ip address 192.168.10.5 255.255.255.0
interface GigabitEthernet0/0
 bridge-group 1
 nameif inside
 security-level 100
interface GigabitEthernet0/1
 bridge-group 1
 nameif outside
 security-level 0
```

Use it to insert a firewall without re-addressing; beware of loops since the ASA does not run spanning tree.

### Q7: What is Modular Policy Framework (MPF) and how do class-map, policy-map and service-policy fit together?

<!-- q: new=true; section=ASA Basics -->

**Answer:** **Modular Policy Framework** applies non-ACL features such as protocol inspection, connection limits, QoS, and timeouts to selected traffic.

- **class-map**: classifies traffic (match ACL, port, default-inspection-traffic, DSCP).
- **policy-map**: binds actions to a class (`inspect`, `set connection`, `police`, `priority`).
- **service-policy**: attaches a policy-map to an interface or **globally**.

The default config ships with `class-map inspection_default`, `policy-map global_policy` and `service-policy global_policy global`, inspecting DNS, FTP, SIP, SQLNET, TFTP and others (ICMP is **not** inspected by default; add `inspect icmp` if needed).

**Cisco ASA 9.x configuration:**

```
class-map WEB-CLASS
 match access-list WEB-ACL
policy-map global_policy
 class WEB-CLASS
  set connection conn-max 5000 embryonic-conn-max 1000
  set connection timeout idle 1:00:00
service-policy global_policy global
```

Rules to remember:

- Only **one policy-map** may be active per interface, plus one global.
- Interface policies take precedence over global for the same feature.
- **Inspection engines** (FTP, SIP, DNS, HTTP, ESMTP) open dynamic pinholes for secondary channels and may rewrite embedded IPs. Disable an inspection (`no inspect sip`) if it breaks an application.
- `policy-map type inspect http` adds application-layer rules.

### Q8: Which essential management and monitoring features does an ASA admin configure (AAA, logging, NTP, SNMP)?

<!-- q: new=true; section=ASA Basics -->

**Answer:** A hardened ASA has **management plane** controls in addition to traffic policy.

- **Access**: restrict `ssh`, `http` (ASDM) and `telnet` (avoid) by source and interface, e.g. `ssh 10.9.9.0 255.255.255.0 management`. Use `aaa authentication ssh console TACACS-GRP LOCAL` (TACACS-GRP being your `aaa-server` group) with a local fallback and `aaa authorization command` for command control.
- **Logging**: set `logging enable`, `logging timestamp`, `logging buffered informational`, `logging host management 10.9.9.50`, and `logging trap`. Syslog IDs matter: **106023** (deny by ACL), **302013/302014** (TCP build/teardown), **305011** (xlate built), **710003** (access denied to the box). Use `logging list` and `logging message` to tune verbosity.
- **Time**: configure **NTP** with authentication, because correlation and certificates depend on it.
- **SNMP**: prefer SNMPv3; restrict the polling hosts.
- **Control-plane protection**: `icmp permit`, `icmp deny any outside`, and **threat-detection** (basic and scanning) to detect and optionally shun abusive sources.
- **Config hygiene**: `write memory`, off-box backups, `show version` for license, `show running-config` rules.

:::update
Newer releases deprecate weak protocols such as SSHv1 and telnet to the box, and tighten default ciphers; check release notes before upgrading.
:::

### Q9: What changed in ASA NAT in version 8.3, and how do you configure auto (object) NAT?

<!-- q: new=true; section=ASA NAT and Policy -->

**Answer:** Before **8.3**, NAT used `nat`/`global`/`static` commands with NAT IDs, and ACLs referenced **translated (mapped)** addresses. Version **8.3** redesigned NAT:

- NAT is configured under **network objects** (auto NAT) or with `nat` global-config statements (**twice/manual NAT**).
- ACLs now reference the **real (pre-NAT) address**, not the mapped one.
- NAT exemption became **identity NAT**; `nat-control` was removed, so traffic without a NAT rule is simply not translated.
- Upgrading from older versions auto-converts the config, but should be tested.

**Auto NAT** ties translation to the object itself (the real source address is the object):

**Cisco ASA 9.x configuration:**

```
object network INSIDE-NET
 subnet 10.1.1.0 255.255.255.0
 nat (inside,outside) dynamic interface
object network WEB-SRV
 host 10.2.2.10
 nat (dmz,outside) static 203.0.113.10
```

The first is **dynamic PAT** to the outside interface IP; the second a **static one-to-one** NAT whose reverse direction allows inbound connections, provided an ACL permits them to **10.2.2.10**.

Limits: auto NAT can match only the **source** of a flow; a single object holds **one NAT statement**; policy-based or destination-aware translation requires twice NAT. Types are `static`, `dynamic` (pool), `dynamic pat (hide)` and `dynamic interface`.

### Q10: Compare auto NAT and twice NAT (manual NAT) and explain the NAT order of operations.

<!-- q: new=true; section=ASA NAT and Policy -->

**Answer:** **Twice NAT** (manual NAT) is defined with a global `nat (real,mapped) ...` command and can match **source and destination** (and service) together. That enables **policy NAT**, where the translation depends on where traffic is going, and identity NAT for VPN exemption.

The ASA evaluates NAT rules in **three sections**, first match wins:

1. **Section 1 – manual (twice) NAT** in configuration order (unless declared `after-auto`).
2. **Section 2 – auto NAT**, ordered by static before dynamic, then by more specific (smaller) real address first, then by name.
3. **Section 3 – manual NAT with `after-auto`**, in configuration order.

**Cisco ASA 9.x configuration:**

```
object network PARTNER-NET
 subnet 192.168.50.0 255.255.255.0
nat (inside,outside) source static INSIDE-NET INSIDE-NET destination static PARTNER-NET PARTNER-NET
nat (inside,outside) after-auto source dynamic any interface
```

Use `show nat detail` to verify order and `translate_hits`. Common guidance:

- Put **specific exemptions** in section 1; a catch-all PAT in section 3.
- Keep rule order deliberate, because a broad manual rule shadows auto NAT below it.
- Prefer auto NAT for simple one-to-one and hide NAT; use twice NAT only when you need destination awareness or service translation.

### Q11: What is identity NAT and when do you use it, for example for VPN traffic?

<!-- q: new=true; section=ASA NAT and Policy -->

**Answer:** **Identity NAT** translates an address to itself, effectively **exempting** it from the broader NAT rule. It replaces the pre-8.3 `nat 0 access-list` (NAT exemption).

The classic use is a site-to-site or remote-access VPN where internal traffic must keep its real address while internet-bound traffic is PATed:

**Cisco ASA 9.x configuration:**

```
object network LOCAL-LAN
 subnet 10.1.1.0 255.255.255.0
object network REMOTE-LAN
 subnet 10.20.0.0 255.255.0.0
nat (inside,outside) source static LOCAL-LAN LOCAL-LAN destination static REMOTE-LAN REMOTE-LAN no-proxy-arp route-lookup
```

Points to know:

- It is a **twice NAT** rule because it must match the **destination**; it sits in section 1 so it is hit before the generic PAT.
- **no-proxy-arp** stops the ASA from answering ARP for the mapped addresses on the egress interface, which is important when the mapped address is on a connected subnet.
- **route-lookup** makes the ASA pick the egress interface by routing table instead of the interface named in the NAT statement; typically needed for identity NAT with hairpinned/remote-access scenarios.
- The same technique exempts any traffic (for example inside to DMZ) from a broader NAT rule.

A frequent bug: forgetting identity NAT after adding a new VPN subnet, causing VPN traffic to be PATed and failing the crypto ACL match.

### Q12: What is proxy ARP in the ASA NAT context and how can it cause problems?

<!-- q: new=true; section=ASA NAT and Policy -->

**Answer:** When you create a NAT rule whose **mapped address** lies on the directly connected subnet of the mapped interface, upstream hosts need to resolve that IP to a MAC. The ASA answers **ARP requests** for the mapped addresses on that interface: this is **proxy ARP**. It is on by default for NAT rules and can be disabled per rule with `no-proxy-arp`.

Typical situations:

- A static NAT of `10.2.2.10` to `203.0.113.10` on the `203.0.113.0/24` outside segment: the upstream router ARPs for `.10`, and the ASA responds with its outside MAC.
- If the mapped address is **not** on the connected subnet, the upstream router must instead have a **route** pointing at the ASA, and proxy ARP is irrelevant.

Problems:

- **Identity NAT** on a connected subnet with proxy ARP left on can make the ASA answer for real hosts' addresses on the wrong side, black-holing traffic. Fix with `no-proxy-arp`.
- Stale ARP entries on neighbors after changing a NAT mapping; clear the ARP on the router or wait for timeout.
- Overlapping mapped ranges on multiple interfaces.

Verify with `show arp`, `show nat detail` and a `capture` filtering `arp`. Remember that a NAT rule alone is not enough for inbound access: the **ACL on the outside** must still permit the real destination.

### Q13: How do you design NAT for a DMZ web server published to the internet, including the ACL?

<!-- q: new=true; section=ASA NAT and Policy -->

**Answer:** Three pieces are required: a **static NAT**, an **inbound ACL**, and (usually) **outbound policy** for the server.

**Cisco ASA 9.x configuration:**

```
object network WEB-SRV
 host 172.16.50.10
 nat (dmz,outside) static 203.0.113.10
object-group service WEB-PORTS tcp
 port-object eq 80
 port-object eq 443
access-list OUTSIDE_IN extended permit tcp any object WEB-SRV object-group WEB-PORTS
access-group OUTSIDE_IN in interface outside
```

Design points:

- Since 8.3 the ACL names the **real** address (`172.16.50.10`), not `203.0.113.10`.
- For a single port, you can use **static PAT** (port translation) to share one public IP: `nat (dmz,outside) static interface service tcp 443 443`.
- The DMZ level should be below inside; allow inside-to-DMZ for administration but deny **DMZ to inside** except specific replies or app flows (database ports on named hosts).
- Apply `threat-detection`, **connection limits** with `set connection conn-max` and **TCP randomization**/SYN-cookie protection per server to blunt floods.
- Add an HTTP/IPS layer (WAF, Firepower module/FTD) when required, because ASA inspection alone is not an application-layer security.

:::accuracy
A static NAT does not by itself open access. Without a permitting ACL the inbound connection is dropped by the ACL and logged as 106023.
:::

### Q14: How do ACLs with FQDN objects, time-ranges and logging behave, and what are the pitfalls?

<!-- q: new=true; section=ASA NAT and Policy -->

**Answer:** The ASA can build rules around names and schedules, but each has caveats.

- **FQDN network objects** (`object network CDN` / `fqdn www.example.com`) resolve through the DNS server configured under `dns domain-lookup <interface>` and `dns server-group`. The resolved IPs are refreshed based on **TTL**. Pitfalls: needs working DNS reachability, short TTL or large round-robin pools cause churn, and CDN-hosted names whose addresses vary by resolver are unreliable; use them for stable names. They can be used in ACLs but not as a **NAT** real address in every position.
- **time-range** (`time-range WORKHOURS` / `periodic weekdays 08:00 to 18:00`) activates an ACE only in the window; it depends on accurate **NTP**. Existing connections are not torn down when the window ends.
- **Logging** per ACE: `log` or `log informational interval 600` produces **106100** syslogs (flow-based, with hit count at interval). Without the keyword, hits are only counted, with deny logs sent as **106023**.
- **Inactive** ACEs (`inactive`) can be disabled without deleting.
- Large ACLs: the ASA compiles them into data-plane tables; on very large object-group-based lists, **object-group search** (`object-group-search access-control`, where supported) can reduce memory at some performance cost.

Use `show access-list <name>` for hit counts and `show asp table classify` to confirm what the data plane actually holds, and trim unused rules by **hit count review**.

### Q15: How do you apply connection limits, TCP normalization and threat detection to protect services?

<!-- q: new=true; section=ASA NAT and Policy -->

**Answer:** Protection features sit in MPF and in global threat settings.

- **Connection limits**: `set connection conn-max`, `embryonic-conn-max` (half-open), `per-client-max` and `per-client-embryonic-max` in a policy-map class. Exceeding the embryonic limit triggers **TCP intercept** (SYN cookies), where the ASA completes the handshake on behalf of the server until the client proves legitimate.
- **TCP normalizer** (`tcp-map`): rejects odd flags, checks window and sequence, clears reserved bits, controls out-of-order queue depth and TCP options; `check-retransmission` and `checksum-verification` add strictness.
- **Threat detection**: `threat-detection basic-threat` counts drops against rate thresholds; `threat-detection scanning-threat shun` can shun scanners; `threat-detection statistics` provides top-N reports. Use `show threat-detection rate` and `show threat-detection shun`. **Shun** blocks a source with `shun <ip>`.
- **uRPF**: `ip verify reverse-path interface outside` drops spoofed sources.
- **Fragment** limits: `fragment chain` and `fragment size` reduce reassembly abuse.

**Cisco ASA 9.x configuration:**

```
class-map WEB-CLASS
 match access-list WEB-ACL
policy-map global_policy
 class WEB-CLASS
  set connection conn-max 20000 embryonic-conn-max 2000 per-client-max 100
```

Test limits under load, because overly aggressive values cause false positives for NAT'd clients behind one IP.

### Q16: Explain ASA failover options for NAT-related and inspection state: what is replicated and what is not?

<!-- q: new=true; section=ASA NAT and Policy -->

**Answer:** With **stateful failover**, the active ASA replicates state to the standby over the **state link**, so established flows survive a switchover. Replicated items typically include:

- **TCP and UDP connection** tables (HTTP connections only if `failover replication http` is set).
- **xlate** (NAT) table, **ARP** table (in routed mode), and **MAC** table in transparent mode.
- **ISAKMP/IPsec SA** database, SIP signaling sessions, and other inspection state.

Not replicated by default:

- **HTTP** connections (turn on `failover replication http` to carry them, trading CPU for resilience).
- **DHCP server** address leases and some other state; check the failover documentation for your release.
- **Dynamic routing** adjacencies re-form after a switchover; **NSF/graceful restart** can reduce the disruption where supported.
- **Multicast** and some **inspected** protocol states depend on release and engine.
- Remote-access VPN session replication (AnyConnect, clientless SSL VPN) depends on failover mode and release; check feature notes for your version.

If the state link is absent, the new active unit starts with **stateless** failover: existing flows reset, and hosts must re-open sessions. The new active unit takes over the active IP and MAC addresses (and sends gratuitous ARP), so upstream devices and NAT mappings need no change.

### Q17: How does ASA Active/Standby failover work, and what does it require?

<!-- q: new=true; section=ASA High Availability and Contexts -->

**Answer:** In **Active/Standby**, one unit passes traffic while the peer waits. Both units share **configuration** (synced from active to standby), and the standby takes the active **IP and MAC** on failover.

Requirements:

- Same **model**, same number and type of interfaces, same **RAM** and modules, and compatible **software** (minor differences are allowed during an upgrade).
- **Licensing** requirements differ by platform and release (licenses are generally combined across the pair), so check the licensing documentation.
- A dedicated **failover link** (LAN-based) and optionally a separate **stateful link**; sharing a link is permitted but not ideal.

**Cisco ASA 9.x configuration:**

```
failover lan unit primary
failover lan interface FOLINK GigabitEthernet0/3
failover link STATELINK GigabitEthernet0/4
failover interface ip FOLINK 10.255.255.1 255.255.255.252 standby 10.255.255.2
failover interface ip STATELINK 10.255.254.1 255.255.255.252 standby 10.255.254.2
failover
```

Triggers: loss of **hello** messages on the failover link, failed **monitored interface** (hold timer, with a configurable `failover interface-policy`), or a failed module. Use `failover polltime` and `failover holdtime` to tune detection. Configure **standby IPs** on monitored interfaces; without them only link state is monitored, not the richer ARP/ping interface tests. Verify with `show failover` and `show failover history`.

### Q18: What are Active/Active failover and multiple security contexts, and when is it a good idea?

<!-- q: new=true; section=ASA High Availability and Contexts -->

**Answer:** **Multiple-context mode** splits one ASA into virtual firewalls: a **system** context (physical interfaces, failover, context creation), an **admin** context, and user contexts. Each context has its own policies, interfaces, NAT, and in many releases routing.

**Active/Active failover** requires multiple-context mode. Contexts are assigned to **failover group 1 or 2**; each group's primary unit can be a different appliance, so both units forward traffic for different contexts.

**Cisco ASA 9.x configuration:**

```
failover group 1
 primary
failover group 2
 secondary
context CUST-A
 allocate-interface GigabitEthernet0/1
 allocate-interface GigabitEthernet0/2
 join-failover-group 1
 config-url disk0:/cust-a.cfg
```

Points:

- Aggregate capacity is **not doubled**: each unit must be able to carry **both** groups after a failure, so total load per unit is limited to about half.
- Resource management with **class** and `limit-resource` stops one context starving others (conns, rate, VPN peers).
- **Shared interfaces** are classified by unique **MAC address** (`mac-address auto`) or by NAT.
- Some features are limited or unsupported in multiple-context mode (for example remote-access VPN was unsupported until 9.6, and dynamic routing, multicast and some other features have restrictions); check the release notes for your version.

Choose it for multi-tenant environments or to use both appliances in a failover pair. In practice, many teams prefer Active/Standby (simpler) or clustering (real scale).

### Q19: Describe ASA clustering at a concept level: roles, interface modes and flow ownership.

<!-- q: new=true; section=ASA High Availability and Contexts -->

**Answer:** **Clustering** combines multiple identical ASA units (supported on specific platforms such as Firepower 4100/9300 and some ASA 5500-X models, with node limits that vary by platform and release) into one logical firewall that scales throughput and provides redundancy.

Concepts:

- **Control unit** (formerly master) handles configuration and some services; the others are **data units**.
- **Cluster Control Link (CCL)** is a dedicated EtherChannel that carries control traffic, state replication and forwarded packets; its MTU must be larger than data interfaces.
- **Spanned EtherChannel mode** (recommended): the switch load-balances flows over a single port-channel that spans all nodes, sharing one IP/MAC per interface. **Individual interface mode** gives each unit its own IP with external load balancing (Policy-Based Routing or ECMP).
- **Flow roles**: the **owner** handles the connection, the **director** keeps a backup of the flow's state, and a **forwarder** sends packets that land on a non-owner node to the owner over the CCL.

Design notes:

- Asymmetry is handled by forwarding, but it costs CCL bandwidth, so use a good **hash** (L3/L4) on the switch and keep NAT pools per-unit aware (PAT pools are split among members).
- Not every feature works in clusters (some inspections and VPN modes are limited); verify the **compatibility matrix** and release notes.
- Upgrade nodes one at a time, with the control unit last.

### Q20: What happens in an ASA/FTD failover event and how do you validate failover health?

<!-- q: new=true; section=ASA High Availability and Contexts -->

**Answer:** On a failure the standby unit detects missing **hellos** or a failed **monitored interface**, transitions to Active, assumes the **active IP and MAC addresses**, and sends **gratuitous ARP** so switches update their tables. With stateful failover, connections in the replicated tables continue.

Validation steps:

- `show failover` shows **state**, **last failover reason**, interface monitoring status, and stateful sync counters.
- `show failover history` lists transitions and reasons (for example "Interface check" or "No response from mate").
- `show failover state` confirms each unit's role; **`no failover active`** forces standby, and `failover active` forces active; for testing prefer a planned switchover in a maintenance window.
- Check that `show running-config` is synchronized (`write standby` forces a sync if needed; avoid unless necessary).
- Verify interface monitoring thresholds: `monitor-interface outside`, `failover interface-policy 1`.

Common causes of unwanted failovers:

- A switch port flapping on a monitored interface, or spanning-tree reconvergence on the switch connecting the pair (use **PortFast**).
- Failover link congestion, mismatched duplex, or a **single link** failure shared between failover and state traffic.
- Software mismatch after partial upgrade.

On **FTD**, HA is configured by FMC/FDM, with the same principles; use `show failover` in the diagnostic CLI and the HA status in FMC. Split-brain (both active) usually points to the failover link failing while the data links stay up, so use redundant or EtherChannel failover links.

### Q21: How do you upgrade an ASA pair in Active/Standby with minimal downtime?

<!-- q: new=true; section=ASA High Availability and Contexts -->

**Answer:** A **zero-downtime upgrade** uses failover's tolerance of a minor version difference between peers. Always read the **release notes** and the **upgrade path** matrix first, because some jumps need an intermediate version and ASDM and AnyConnect compatibility matter. Take a configuration backup and confirm the licenses.

Typical sequence:

1. Copy the new image to both units: `copy tftp://... disk0:` (or SCP/HTTPS), verify with `verify` / `dir disk0:`.
2. On the active unit set the boot image: `boot system disk0:/asa9-xx-xx-smp-k8.bin`, save with `write memory`, and push to peer.
3. **Reload the standby** unit first. It rejoins with a newer version and syncs state; confirm `show failover` shows Standby Ready.
4. Fail over: `no failover active` on the active unit. The upgraded unit becomes active.
5. Reload the old active (now standby), wait for it to sync, and optionally fail back.

**Cisco ASA 9.x configuration:**

```
boot system disk0:/asa9-new.bin
write memory
```

Things to watch:

- State replication between mixed versions may not carry every flow, so schedule a window anyway.
- In **clusters** or **multi-context** pairs follow the specific procedure; cluster nodes upgrade one at a time.
- Keep the **rollback image** on flash and reverse boot order if post-checks fail.
- For FTD the upgrade package is pushed from FMC with readiness checks, and HA pairs are upgraded standby-first by the FMC wizard.

### Q22: Compare crypto-map based and VTI-based site-to-site VPNs on the ASA, and show an IKEv2 crypto-map example.

<!-- q: new=true; section=ASA VPN -->

**Answer:** A **crypto map** is **policy-based**: an ACL (crypto ACL) defines interesting traffic and the map ties it to a peer and proposal. A **VTI** (virtual tunnel interface, **ASA 9.7(1)** and later, IKEv2) is **route-based**: a Tunnel interface carries whatever routing sends into it, enabling dynamic routing (supported protocols vary by release, so check release notes) over the tunnel and simpler multi-subnet designs.

**Cisco ASA 9.x configuration:**

```
crypto ikev2 policy 10
 encryption aes-256
 integrity sha256
 group 14
 prf sha256
 lifetime seconds 86400
crypto ipsec ikev2 ipsec-proposal PROP1
 protocol esp encryption aes-256
 protocol esp integrity sha-256
access-list VPN-ACL extended permit ip 10.1.1.0 255.255.255.0 10.20.0.0 255.255.0.0
crypto map OUTSIDE_MAP 10 match address VPN-ACL
crypto map OUTSIDE_MAP 10 set peer 198.51.100.2
crypto map OUTSIDE_MAP 10 set ikev2 ipsec-proposal PROP1
crypto map OUTSIDE_MAP interface outside
crypto ikev2 enable outside
tunnel-group 198.51.100.2 type ipsec-l2l
tunnel-group 198.51.100.2 ipsec-attributes
 ikev2 local-authentication pre-shared-key <KEY>
 ikev2 remote-authentication pre-shared-key <KEY>
```

Pair this with **identity NAT** for the protected subnets. Compared with crypto maps, VTI avoids mismatched crypto ACLs but requires a supported release and a routing design; interop with other vendors usually works best with IKEv2 and matching proposals. Use certificates in large deployments, and prefer IKEv2 over IKEv1 where both sides support it.

### Q23: What are the phases of IKEv1 versus IKEv2, and how do you troubleshoot a tunnel that will not come up?

<!-- q: new=true; section=ASA VPN -->

**Answer:** **IKEv1** has **Phase 1** (main or aggressive mode, building the ISAKMP SA) and **Phase 2** (quick mode, building IPsec SAs). **IKEv2** replaces this with **IKE_SA_INIT** and **IKE_AUTH** exchanges (creating the IKE SA and the first child SA), then **CREATE_CHILD_SA** for additional/rekey exchanges. It is leaner, supports EAP and asymmetric authentication, and has built-in dead-peer detection and NAT-T.

Troubleshooting workflow:

- Check **reachability** and that UDP 500/4500 are not blocked. NAT-T uses UDP 4500.
- `show crypto ikev2 sa` / `show crypto ikev1 sa` and `show crypto ipsec sa` show state and packet counters (encaps/decaps).
- Mismatch candidates: **proposal** (encryption, integrity, DH group, PRF), **peer IP/tunnel-group name**, **pre-shared key**, **crypto ACL mirror** (must be mirror images; proxy-ID mismatch causes Phase 2 failure), and **PFS** settings.
- Use `debug crypto ikev2 protocol 5` and `debug crypto ikev2 platform 5` (with `debug crypto condition peer <ip>` to limit output). Debugs are heavy; use sparingly.
- Look for **NAT** issues: traffic is PATed instead of identity-NATed, so the crypto ACL does not match.
- Check **routing** to the remote subnet, and an ACL or `sysopt connection permit-vpn` that governs post-decrypt filtering.

If encaps increase but decaps remain zero, the problem is on the remote side or the return path.

### Q24: How do you configure AnyConnect remote-access VPN with certificate or SAML authentication and split tunneling?

<!-- q: new=true; section=ASA VPN -->

**Answer:** AnyConnect (Cisco Secure Client in newer releases) on ASA uses SSL/TLS (and optionally IKEv2) with a **tunnel-group**, a **group-policy** and an **address pool**.

**Cisco ASA 9.x configuration:**

```
ip local pool VPN-POOL 10.50.0.10-10.50.0.200 mask 255.255.255.0
access-list SPLIT-ACL standard permit 10.1.1.0 255.255.255.0
group-policy GP-AC internal
group-policy GP-AC attributes
 vpn-tunnel-protocol ssl-client ikev2
 split-tunnel-policy tunnelspecified
 split-tunnel-network-list value SPLIT-ACL
 dns-server value 10.1.1.53
tunnel-group AC-PROFILE type remote-access
tunnel-group AC-PROFILE general-attributes
 address-pool VPN-POOL
 default-group-policy GP-AC
tunnel-group AC-PROFILE webvpn-attributes
 group-alias CORP enable
webvpn
 enable outside
 anyconnect image disk0:/anyconnect-win-x.pkg 1
 anyconnect enable
```

Authentication choices:

- **Certificate**: `authentication certificate` (or `authentication aaa certificate` for both) under `webvpn-attributes`, with a trustpoint for the identity cert and CA chain; map certificate fields to groups with a certificate map.
- **SAML** (supported only in later maintenance builds of 9.7/9.8 and newer; check the release notes for your train) delegates login to an IdP for MFA. Requires correct time, an externally reachable URL and a SAML identity provider config in the tunnel group.
- **RADIUS/LDAP** with MFA via the AAA server.

Split tunnel options: `tunnelall`, `tunnelspecified`, `excludespecified`. Remember **NAT exemption** for pool to inside, `same-security-traffic permit intra-interface` for hairpin, and keep the client package version in step with ASA support. Cipher and protocol support evolves, so check release notes.

### Q25: What commands show VPN state, and how do you debug common remote-access problems?

<!-- q: new=true; section=ASA VPN -->

**Answer:** Start with state, then data, then debug.

- `show vpn-sessiondb summary` and `show vpn-sessiondb anyconnect` list sessions, assigned IPs and group policy; `vpn-sessiondb logoff name <user>` terminates one.
- `show crypto ikev2 sa`, `show crypto ipsec sa peer <ip>` for IKEv2/IPsec; `show crypto ca certificates` for trustpoints.
- `show aaa-server` and `test aaa-server authentication <name> host <ip> username <u> password <p>` to isolate AAA problems.
- `debug webvpn anyconnect`, `debug aaa authentication`, `debug crypto ca` for TLS, AAA and certificate issues. Check with `debug` conditionally and disable with `undebug all`.

Common symptoms and causes:

- **Connects but cannot reach inside**: missing identity NAT for the pool, wrong split-tunnel ACL, no route on inside devices back to the pool, or `sysopt` / ACL blocking.
- **Connects, no internet**: split tunnel excludes it by design, or hairpin NAT/`same-security-traffic permit intra-interface` missing for full tunnel.
- **Login loops/failures**: wrong tunnel-group alias, AAA reject, certificate chain missing, or expired identity certificate.
- **DNS fails**: no `dns-server` in group policy or split-DNS domains not set.
- **License limits**: peer count reached; check `show vpn-sessiondb license-summary`.

Capture on the outside with `capture` for UDP 443/DTLS or TCP 443 and use syslogs (for example 113005 AAA rejection) to correlate.

### Q26: Explain the Cisco Secure Firewall (FTD) architecture: Lina, Snort and the management options.

<!-- q: new=true; section=Firepower and FTD -->

**Answer:** **Firepower Threat Defense (FTD)**, now branded Secure Firewall Threat Defense, is a unified image that merges two engines on one device:

- **Lina**: the ASA-derived data plane that does L2/L3, **NAT**, routing, VPN termination, interfaces, failover/clustering and connection tracking.
- **Snort**: the **inspection engine** that implements the access control policy's application, URL, user, file and intrusion rules, SSL decryption and security intelligence.

Traffic first goes through Lina, which performs ingress checks (prefilter, early ACL), and is handed to Snort for deeper inspection when policy requires it. Verdicts from Snort are then enforced in Lina.

Management options:

- **FMC** (Secure Firewall Management Center): on-premises appliance/VM or cloud-delivered; manages many devices, offers full policy, eventing, correlation and reporting.
- **FDM** (Firepower Device Manager): on-box web UI for a single device with a simplified feature set.
- **Cloud-delivered management** (cloud-delivered FMC, via Cisco Security Cloud Control, formerly CDO) for cloud-based multi-device administration.
- Device CLI is limited: `system support diagnostic-cli` gives an ASA-style shell for show/capture commands; the `>` prompt is the FTD CLI.

An FTD can be managed by **one** manager type at a time (FMC or FDM), so choose early. Feature parity, supported hardware and software versions vary, so check the compatibility guide.

### Q27: Walk through the FTD access control policy and the order of inspection, including the prefilter policy.

<!-- q: new=true; section=Firepower and FTD -->

**Answer:** Inspection proceeds roughly in this order:

1. **Prefilter policy** (early, in Lina): rules match on **L3/L4 headers or outer tunnel headers** and can **Fastpath** (bypass Snort), **Block**, or **Analyze** (send onward). Ideal for trusted high-volume flows (backup, replication) and for matching GRE/IPinIP/IPsec tunnels.
2. **Access control policy (ACP)** processing in Snort: **Security Intelligence** (IP, URL, DNS block lists), then **SSL policy** (decrypt or not), **Identity policy**, and then **ACP rules** evaluated top-down.
3. ACP rule **actions**: **Allow**, **Trust** (bypass further inspection), **Monitor** (log and continue), **Block**, **Block with reset**, and **Interactive Block**. Allow rules can attach an **intrusion policy**, **file policy** (malware/file type), variable sets and logging options.
4. The **default action** applies if no rule matches (for example block all or intrusion prevention).

Match criteria include zones, networks, VLAN tags, users/groups, applications, URL categories with reputation, and ports. Rules can be organized into **categories** and **mandatory/default** sections.

Remember:

- A rule that references application or URL may need a few packets to **identify the application**, so early packets can be passed or evaluated against earlier rules; this is why early-allow rules and **Trust** behaviors affect what you inspect.
- **Logging** at connection end consumes disk and FMC capacity; log only what you need.
- Lina also holds underlying ACL/NAT constructs that FMC generates.

### Q28: What does the Firepower intrusion policy do, and how do Snort 2 and Snort 3 differ?

<!-- q: new=true; section=Firepower and FTD -->

**Answer:** An **intrusion policy** is a set of **Snort rules** (from Talos, plus custom) and preprocessor/inspector settings that detect and optionally drop exploit traffic. It attaches to **ACP rules** that allow traffic or to the default action. Rule states: **Disabled**, **Generate Events**, **Drop and Generate Events**. Base policies include Connectivity Over Security, Balanced Security and Connectivity, Security Over Connectivity and Maximum Detection. Update with **SRU/LSP** rule packs, and use **network analysis** and **variable sets** (HOME_NET, HTTP_SERVERS) to reduce false positives.

**Snort 3** is the newer engine, designed for multithreading and a cleaner architecture:

- Better **performance and scaling**, with a more efficient memory design and multiple packet threads.
- A new **rule syntax** and inspector model (replacing Snort 2 preprocessors); custom rules and some settings need conversion, with FMC tooling to help.
- Improved **HTTP inspection**, easier configuration of policy-wide behavior, and support for newer features.
- The Snort version is selected **per device** (switchable in supported versions, with intrusion policies converted); new devices on recent releases generally default to Snort 3.

:::update
Snort 2 is being deprecated in newer FTD/FMC releases in favour of Snort 3. Confirm exact versions in the release notes before planning upgrades or migrating custom rules.
:::

Tuning practice: start in detection (alert) mode, review events, then enable drops for high-confidence rules, and avoid enabling every rule on a busy device.

### Q29: How does SSL/TLS decryption work in FTD, and what are its limits?

<!-- q: new=true; section=Firepower and FTD -->

**Answer:** The **SSL policy** is evaluated before ACP rules and decides how to treat encrypted sessions:

- **Decrypt - Resign** (outbound): the firewall acts as a man-in-the-middle, presenting a certificate signed by an internal CA that clients must trust. Used for user internet traffic.
- **Decrypt - Known Key** (inbound): you load the server's private key so the firewall can decrypt traffic to your own servers.
- **Do Not Decrypt**: pass the session untouched (use for privacy categories such as banking and health).
- **Block / Block with reset** and **Monitor** options exist too.

Rules match on zone, network, user, **URL category**, certificate attributes (status, issuer, cert DN) and the TLS version or cipher suite. Decrypted traffic is then inspected by intrusion, file and URL rules.

Limitations and design points:

- **Certificate pinning** and mutual TLS applications break under decrypt-resign; add them to **Do Not Decrypt** rules.
- Decryption is **CPU-intensive**; size hardware accordingly and monitor throughput.
- TLS 1.3 support and available cipher handling vary by release; some features (for example decrypting QUIC) may not be supported, so block QUIC to force fallback if needed.
- Distribute the internal CA certificate via MDM or GPO.
- Legal, privacy and compliance considerations require explicit exclusions and communication to users.

Without decryption the firewall only sees the **SNI** and certificate details, so URL category filtering can still work on that metadata but content inspection cannot.

### Q30: Describe malware and file policies, URL filtering and security intelligence in FTD.

<!-- q: new=true; section=Firepower and FTD -->

**Answer:** These are layered content-control features attached to the ACP.

- **File policy**: rules specify file types, direction (upload/download), protocols and an action: **Detect Files**, **Block Files**, **Malware Cloud Lookup**, or **Block Malware**. FTD calculates a **SHA-256** hash, queries the cloud (Secure Malware Analytics / Talos AMP-based reputation) and can send unknown files for **dynamic analysis**. **Retrospective** alerts flag files later judged malicious. Requires the right licenses and cloud connectivity.
- **URL filtering**: matches **category and reputation** from the Talos URL database (and cache), with manual URL objects for exceptions. Can be used in ACP rules for allow/block and in SSL rules. Uncategorized sites and cloud lookup delays should be accounted for in design.
- **Security Intelligence (SI)**: runs **before** the ACP rules. Block-lists of **IP addresses, URLs and DNS names** (Talos feeds and custom lists) are used to drop or monitor known bad destinations early and cheaply. DNS SI can also **sinkhole** responses.

Tips:

- Put SI on the outbound ACP to reduce load.
- Use **Monitor-only** first to measure impact.
- Feature availability is tied to **smart licenses** (Malware Defense, URL, Threat) and varies by release.
- Encrypted traffic limits detection unless it is decrypted.

### Q31: How does identity work in FTD, including passive and active authentication?

<!-- q: new=true; section=Firepower and FTD -->

**Answer:** The **identity policy** maps IP addresses to **users and groups**, so ACP rules can use usernames instead of subnets.

- **Passive authentication** learns user-to-IP bindings without prompting: through **ISE/ISE-PIC via pxGrid**, a legacy **User Agent**, or **TS Agent** for terminal servers. Active Directory is the directory used to resolve group membership via the **realm** configuration.
- **Active authentication** challenges users: **captive portal** (HTTP basic, NTLM, Kerberos, or HTTP response page) for traffic that has no passive binding. Remote access VPN users are bound by the VPN login.
- Identity rules choose the authentication type per zone/network and specify exclusions (servers, printers, non-user devices).

Design points:

- **Realm** sync pulls users and groups periodically; download group lists in advance.
- Passive via ISE gives near-real-time mapping and **security group tags** (SGT) can be matched in rules.
- NAT'd address blocks or shared IPs (VDI, terminal servers) break one-IP-one-user assumptions; use TS Agent.
- Keep the identity source's time synchronized; mis-mapped users cause surprising allows/blocks.
- Identity-based policy in FMC may require a deployment, and some features differ in FDM, so check the manager's capabilities.

Verify mapping with the **user activity** and **connection events** views in FMC.

### Q32: How do FTD high availability, deployment and rollback work?

<!-- q: new=true; section=Firepower and FTD -->

**Answer:** **FTD HA** is **Active/Standby only** (no Active/Active), configured from FMC (or FDM). Requirements: same model, same software version and **Snort version**, same interface set, and a dedicated **failover link** with an optional **stateful link**; both devices are registered to the same FMC. The pair then appears as one logical device, with configuration synced from active to standby, including connection state with stateful failover. Larger platforms can use **clustering** instead, with feature and node limits per hardware and version.

**Deployment** model:

- Policy and device changes are staged in FMC and pushed with **Deploy**. FMC validates the changes, creates the configuration package and sends it to the device; depending on the change, **Snort may restart** (a brief traffic interruption or inspection bypass based on the setting), which is why changes belong in a window.
- Review the **deployment preview** and the **pending changes** list before deploying.
- **Rollback**: newer FMC versions offer a configuration rollback for a device (check your release notes for support and limits), and you can also restore from **FMC backups** and revert policy versions with **policy compare**. Rollback of certain changes (for example interface changes or upgrades) is not possible, so test and keep backups.

Upgrade HA pairs from the FMC wizard: standby first, then switchover, then the other unit. Always check the **readiness check** and compatibility matrix.

### Q33: Which ASA packet-tracer, capture and show commands are your first tools for a "traffic is blocked" ticket?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Work from simulation to evidence.

- **packet-tracer** simulates a packet through the same checks (ACL, NAT, route, inspection, VPN) and reports the **result and phase that dropped it**:

**Cisco ASA 9.x configuration:**

```
packet-tracer input inside tcp 10.1.1.10 12345 203.0.113.50 443 detailed
packet-tracer input outside tcp 198.51.100.7 40000 203.0.113.10 443 detailed
```

- **capture** shows real packets, including ASP drops:

```
capture CAPIN interface inside match tcp host 10.1.1.10 host 203.0.113.50 eq 443
capture ASPDROP type asp-drop all match ip host 10.1.1.10 any
show capture CAPIN
show asp drop
```

- **show conn address 10.1.1.10** and `show conn detail` check connection flags; **show xlate local 10.1.1.10** and `show nat detail` check translation and rule hits.
- `show access-list` hit counts, `show route`, `show arp`, `show interface` for errors and `show local-host`.
- **Syslog** (buffer at informational or debugging) for 106023 (ACL deny), 305006 (NAT failure), 710003, 313005 (ICMP no matching conn).

A packet-tracer **result that says ALLOW** with correct outputs usually means the problem is upstream/downstream or return-path asymmetry; remember it simulates the **first packet** only. Use `clear capture /all` to empty buffers and `no capture NAME` to remove captures afterward.

### Q34: What does `show asp drop` tell you, and how do you read common drop reasons?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** The **accelerated security path (ASP)** is the ASA data plane. `show asp drop` lists **drop counters by reason**; many are normal noise, but a counter that rises while you reproduce the issue is a clue. Clear and retest: `clear asp drop`, reproduce, `show asp drop`.

Frequent reasons:

- **acl-drop** (`Flow is denied by configured rule`): an ACL blocked it; find the rule with packet-tracer or syslog 106023.
- **no-route**: no route for the destination; check `show route` and NAT route-lookup.
- **nat-xlate-failed / no valid adjacency / no-adjacency**: translation or ARP resolution failure.
- **tcp-not-syn / tcp-ooo**: flow without SYN (asymmetric routing or post-failover) or out-of-order handling; look at path symmetry.
- **inspect-* drops**: an inspection engine rejected the packet (malformed application data).
- **rpf-violated**: uRPF failed.
- **l2_acl, invalid-ip-length, ctm-error**: layer-2 ACL or malformed packet and crypto issues.
- **vpn-... / ipsec-spoof-detect**: decrypted traffic not matching the tunnel policy.

Use a targeted capture to see the drops:

**Cisco ASA 9.x configuration:**

```
capture DROPS type asp-drop acl-drop
show capture DROPS
```

Then correlate with the offending flow and the policy rather than trying to eliminate all drop counters.

### Q35: How do you troubleshoot an FTD device: differences from ASA CLI, packet-tracer, capture with trace and system support trace?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** FTD has several CLIs: the default **clish** (`>` prompt), the ASA-style **diagnostic CLI** (`system support diagnostic-cli`, then `enable`), and the Linux **expert** shell. Most ASA-style show commands (`show conn`, `show xlate`, `show nat`, `show asp drop`, `show failover`) work from diagnostic CLI; the configuration is **managed from FMC/FDM**, so manual changes are not persistent and usually not supported.

Key tools:

- **packet-tracer** (in clish): `packet-tracer input inside tcp 10.1.1.10 1234 203.0.113.50 443` shows phases including the **Snort/NGFW** access-control result.
- **capture with trace** shows the real packet's path: `capture CAP interface inside trace match tcp host 10.1.1.10 any eq 443`, then `show capture CAP packet-number 1 trace`. Use `capture-traffic` in clish for a simple tcpdump-like view of a data interface.
- **system support trace** follows packets through Lina and **Snort** and reports Snort verdicts and rule IDs; enable with specified source/destination and view output live.
- **system support firewall-engine-debug** shows how a flow matches ACP rules (application identification, which rule, why).
- `show asp drop` and `show snort statistics` help find drops versus Snort verdicts.

FMC **Connection Events**, **Intrusion Events**, and the **Health Monitor** add context. Typical FTD-only causes: a Snort block verdict, **Security Intelligence** hit, wrong ACP rule order, SSL decrypt breakage, or intrusion rule drops. ASA habit of adding an ACL directly will not work, because policy lives in FMC.

### Q36: How do you troubleshoot asymmetric routing, failover flaps and performance problems on ASA/FTD?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Handle each with evidence.

**Asymmetric routing**: Symptoms are TCP drops such as `tcp-not-syn` or "no matching connection" syslogs (302014 resets, 106015). Capture on both interfaces and verify that SYN and SYN-ACK pass the same unit. Fixes: correct routing or PBR, use **clustering** or, in Active/Active failover, an **asymmetric routing (ASR) group**, and `tcp-state-bypass` for specific flows on ASA (understand that it disables stateful checks and inspection for that class).

**Failover flaps**: review `show failover history`, the failover link health, and switch-side events (STP, port errors). Increase hold time moderately, add redundancy to the failover link, and confirm the monitored interface list matches intent.

**Performance**:

- `show cpu usage`, `show processes cpu-hog`, `show perfmon`, `show interface` (overruns, drops, input errors), `show conn count`, and `show memory`.
- Identify the heavy flows with `show conn` and top-talkers/threat-detection stats.
- Check expensive features: logging to a slow syslog, deep inspection, ACL size, **SSL decryption**, intrusion policy size and **Snort instance CPU**.
- On FTD, check Snort CPU and queue statistics, **health monitor** alerts and the traffic's inspection path (Fastpath or trust rules for bulk flows).

Common fix patterns: trusting backup traffic with prefilter, trimming rules, raising log levels only when needed, and sizing hardware per datasheet.

### Q37: Scenario: design a DMZ and segmentation model for a three-tier web application behind an ASA or FTD pair.

<!-- q: new=true; section=Scenarios and Migration -->

**Scenario:** An application has internet-facing web servers, an app tier and a database tier. Users come from the internet and corporate LAN; admins use a jump host.

**Design:**

- **Zones/interfaces**: outside (0), **DMZ-web** (e.g. 30), **app** (e.g. 50), **db** (e.g. 70), inside (100), management. Use separate subinterfaces or security zones per tier, not one big DMZ VLAN.
- **Flow rules (least privilege)**: internet to web 443 only; web to app on the specific app port; app to db on the DB port; **no** web-to-db, no db-to-internet, no direct inside-to-db except from approved admin hosts/jump host. Return traffic is handled statefully.
- **NAT**: static NAT or static PAT for published web VIPs; dynamic PAT for outbound updates via a proxy or restricted egress list.
- **Inspection**: ACP rules with an **intrusion policy** and **file policy** on internet-to-web; **SSL decryption** with known key for inbound if a WAF is not present; put a reverse proxy/WAF/load balancer in the DMZ for application-layer protection.
- **HA**: Active/Standby (or cluster) with redundant port-channels to two switches; monitor critical interfaces.
- **Operations**: syslog to SIEM, hit-count reviews, change control, and out-of-band management.

**Common mistakes:**

- One flat DMZ with "any" between servers, enabling lateral movement.
- Relying on security levels instead of explicit ACLs.
- Forgetting identity NAT between internal tiers when a broad PAT rule exists.

**Follow-up questions:** How would you add microsegmentation inside a tier (private VLANs, host firewalls, SGT)? How do you handle east-west traffic in a virtual environment (virtual FTD, NSX/ACI integration)?

### Q38: Scenario: a site-to-site VPN comes up, but only one direction works. What do you check?

<!-- q: new=true; section=Scenarios and Migration -->

**Scenario:** Site A (ASA) and Site B (third-party firewall) show the IKEv2 SA established. Hosts at A can reach B, but B cannot initiate to A, or encaps increase while decaps stay at zero.

**Troubleshooting approach:**

1. **Counters**: `show crypto ipsec sa peer <B>` on A. If encaps rise and decaps do not, B is not sending back, is dropping, or the return path bypasses the tunnel.
2. **Crypto ACL symmetry**: the ACL on A and the traffic selectors on B must mirror one another. A missing subnet on one side means only some flows build child SAs. Vendors differ in how they narrow or reject mismatched IKEv2 traffic selectors.
3. **NAT**: confirm **identity NAT** on both sides; if B performs PAT on its side the traffic never matches the selectors. Use `show nat detail` for hits.
4. **Routing**: B's route to A's subnet must point into the tunnel, not the internet; A needs a route for B's subnet (and no overriding more specific route).
5. **ACLs and sysopt**: decrypted traffic is permitted past interface ACLs only if `sysopt connection permit-vpn` is enabled; otherwise the outside ACL must permit it.
6. **Initiator/responder differences**: only one side can initiate if the other lacks **interesting traffic** triggers or if the peer is behind NAT (NAT-T on UDP 4500), or DPD/rekey timers mismatch.
7. **MTU/MSS**: large packets drop; use `sysopt connection tcp-mss` and test with DF-bit pings.

**Common mistakes:** forgetting the return route, and reading "Phase 1 up" as success. Capture on the outside for ESP/UDP 4500 and debug with peer conditions to prove where packets stop.

### Q39: Scenario: you must migrate an ASA 5500-X to Secure Firewall Threat Defense. Describe the plan, using the Migration Tool.

<!-- q: new=true; section=Scenarios and Migration -->

**Scenario:** A production ASA with thousands of ACEs, object NAT, site-to-site VPNs and AnyConnect must be replaced by FTD managed by FMC.

**Plan:**

- **Assessment**: check the current software, features in use, license entitlement, and the **target platform and FTD version** from the compatibility matrix. Note ASA features without an FTD equivalent (some MPF customizations, certain inspection engines, dynamic policies); some can be handled with **FlexConfig** where still supported, but its use is being reduced.
- **Tooling**: the **Secure Firewall Migration Tool** (formerly the Firepower Migration Tool) reads the ASA configuration (or a live device) and pushes **objects, ACLs, NAT, routes, interfaces, and supported VPN** into FMC, producing a **pre-migration report** listing unsupported or partially migrated items. Review the report line by line.
- **Clean-up first**: remove unused objects and ACEs using **hit counts**, merge duplicate objects and fix shadowed rules; the tool can optimize ACLs.
- **Build**: register the FTD to FMC, configure interfaces/zones, import the migrated policy, and add the **access control** layers that ASA lacked (intrusion, URL, file, SSL) in monitor mode first.
- **Test**: lab validation with packet-tracer, replay critical flows, and compare **NAT** behavior.
- **Cutover**: a maintenance window, shift connections by swapping cables or routing, with a defined **rollback** to the old ASA.
- **Post-migration**: tune policies, review events, and update documentation.

**Design considerations:** license type (smart licensing), VPN client behavior and certificates, HA configuration, logging destinations, and changes in rule semantics, because ASA ACLs are interface-bound while FTD policy is zone-based.

### Q40: Scenario: compare ASA and FTD for a new deployment and decide which to recommend.

<!-- q: new=true; section=Scenarios and Migration -->

**Scenario:** A customer needs a perimeter firewall with VPN, remote access, URL filtering, IPS and a long support horizon, and the team has strong ASA skills.

**Comparison:**

| Area | ASA software | FTD (Secure Firewall) |
|---|---|---|
| Core firewalling, NAT, routing | Mature, CLI-driven, very flexible | Same Lina engine, but configured through FMC/FDM |
| NGFW features (IPS, AVC, URL, file, SSL) | Not native (older FirePOWER module was separate) | Native through Snort |
| Management | CLI, ASDM, Security Cloud Control (formerly CDO) | FMC, FDM, cloud-delivered |
| VPN | Very feature-rich, mature | Strong for common use cases; some ASA-only features (certain IKE/policy options, clientless VPN) may be absent |
| Contexts | Multiple context supported | Multi-instance (container) on supported hardware, not classic contexts |
| HA | Active/Standby, Active/Active, cluster | Active/Standby, cluster on supported hardware |
| Troubleshooting | Single CLI | Layered (Lina plus Snort), more tools |

**Recommendation logic:**

- If **application-aware security**, IPS and unified event correlation are required, choose **FTD** with FMC; plan Snort 3 and licensing.
- If the deployment is pure **VPN concentration** or needs ASA-only features (for example full CLI control, clientless SSL VPN, active/active contexts), ASA software may still fit, subject to **end-of-life** status for specific models and releases; always check Cisco's lifecycle notices.
- Some current platforms can run either image (for example Firepower 4100/9300 and some 2100 models), allowing a phased migration.

**Common mistakes:** choosing based only on familiarity, and ignoring licenses and hardware throughput with inspection enabled, which is often much lower than the firewall-only figure on the datasheet.
