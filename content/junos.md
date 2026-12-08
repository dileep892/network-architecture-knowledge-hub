<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: How is a Junos device split between the Routing Engine and the Packet Forwarding Engine, and why does it matter?

<!-- q: new=true; section=Junos Basics -->

**Answer:** Junos separates the **control plane** from the **forwarding plane**.

- The **Routing Engine (RE)** is the control-plane computer. It runs the operating system, the routing protocol daemon (**rpd**), the management daemon (**mgd**), the chassis daemon (**chassisd**) and the device control daemon (**dcd**). It builds the routing tables and the **forwarding table**.
- The **Packet Forwarding Engine (PFE)** is the forwarding plane, built from ASICs or network processors such as Trio on MX. It holds a copy of the forwarding table and switches transit packets at line rate without involving the RE.
- The RE pushes forwarding-table changes to the PFE over an internal link, so a busy or restarting RE does not interrupt traffic already being forwarded.

Why it matters in practice:

- Transit traffic never touches the RE, so `monitor traffic` sees only control-plane packets.
- Protecting the RE needs a **loopback (lo0) firewall filter**, because every packet addressed to the device is punted to the RE.
- Dual-RE chassis can use **GRES** (graceful RE switchover) and **NSR** (nonstop routing) so a mastership change keeps forwarding and sessions alive.
- Process restarts such as rpd can be done on their own without a full reboot.

Compare with Cisco IOS XE or IOS XR, which also separate planes, but Junos exposes the split clearly in its CLI and its process model.

### Q2: Explain the Junos commit model: candidate configuration, active configuration, commit check and rollback.

<!-- q: new=true; section=Junos Basics -->

**Answer:** Junos keeps two configurations. The **active configuration** is what the device is running. The **candidate configuration** is a working copy you edit in configuration mode. Nothing you change is live until you **commit**.

- `show | compare` shows the difference between candidate and the last committed configuration.
- `commit check` validates syntax and semantics without activating anything.
- `commit` makes the candidate active. `commit and-quit` commits and leaves configuration mode.
- `commit comment "text"` stores a message that shows up in `show system commit`.
- `rollback 0` discards uncommitted edits and reloads the active configuration into the candidate. `rollback N` loads an older committed version (the device keeps about 50 files, 0 to 49), and you still need to `commit` to apply it.

Editing modes:

- `configure` is shared, so several users edit the same candidate.
- `configure exclusive` locks the database.
- `configure private` gives you a personal copy that is merged at commit time.

**Junos configuration:**

```
[edit]
user@mx1# set interfaces ge-0/0/1 unit 0 family inet address 192.0.2.1/30
user@mx1# show | compare
user@mx1# commit check
user@mx1# commit comment "add uplink to R2"
user@mx1# rollback 1
user@mx1# commit
```

:::accuracy
Because the candidate is only a draft, a typo does not break the router until you commit. The usual risk is committing a change that is syntactically valid but operationally wrong, which is why `commit confirmed` exists.
:::

### Q3: What is `commit confirmed` and how do you use it with a rescue configuration to avoid lockouts?

<!-- q: new=true; section=Junos Basics -->

**Answer:** `commit confirmed` applies the candidate configuration but starts a timer. If you do not issue a second plain `commit` before the timer expires, Junos automatically **rolls back** to the previous configuration and commits it. It is the standard safety net for remote changes to management interfaces, routing or firewall filters.

- `commit confirmed 5` sets a five-minute timer (the default is 10 minutes when no value is given).
- A plain `commit` within the window confirms the change and cancels the rollback.
- `commit confirmed` can be repeated to extend the window while you test.
- If the SSH session drops because of your change, the router reverts on its own and you can log in again.

A **rescue configuration** is a separate known-good file you save on purpose:

- `request system configuration rescue save` stores the current active configuration as the rescue file.
- `rollback rescue` loads it into the candidate, followed by `commit`.
- It is also useful when someone has damaged the rollback history.

**Junos configuration:**

```
[edit]
user@mx1# set interfaces fxp0 unit 0 family inet address 198.51.100.10/24
user@mx1# commit confirmed 5
commit confirmed will be automatically rolled back in 5 minutes unless confirmed
user@mx1# commit
```

Best practice: always use `commit confirmed` on remote devices, and refresh the rescue file after every validated baseline change.

### Q4: What is the Junos configuration hierarchy, and how do the curly-brace and `set` formats relate?

<!-- q: new=true; section=Junos Basics -->

**Answer:** Junos configuration is a **hierarchical tree**. Top-level statements such as `system`, `interfaces`, `protocols`, `routing-options`, `policy-options`, `firewall`, `security` and `routing-instances` contain nested containers and leaves.

The same configuration has two representations:

- **Curly-brace (hierarchical) format**, which is what `show configuration` displays.
- **`set` format**, a flat list of commands. `show configuration | display set` converts the hierarchy into set lines.

Navigation commands in configuration mode:

- `edit protocols ospf` moves your context down the tree, `up` moves one level, `top` returns to the root, and `exit` leaves the level.
- `show`, `set`, `delete` and `run show ...` act relative to the current level (`run` executes an operational command).
- `deactivate` and `activate` comment a statement out and back in without deleting it. `protect` guards a statement against changes.
- `load set terminal` pastes set lines. `load merge` adds a file's contents. `load override` replaces the entire candidate. `load replace` merges using `replace:` tags.

**Junos configuration:**

```
user@mx1# show protocols ospf
area 0.0.0.0 {
    interface ge-0/0/1.0 {
        interface-type p2p;
    }
}
user@mx1# show protocols ospf | display set
set protocols ospf area 0.0.0.0 interface ge-0/0/1.0 interface-type p2p
```

The set format is preferred for automation, change tickets and copy-paste because every line is self-contained.

### Q5: What are apply-groups in Junos and when would you use them?

<!-- q: new=true; section=Junos Basics -->

**Answer:** **Configuration groups** are reusable blocks of configuration defined under the `groups` hierarchy and inherited elsewhere with **apply-groups**. They reduce repetition, enforce standards and make site-specific differences explicit.

- A group can contain literal configuration (for example, NTP servers or syslog settings).
- A group can also use **wildcards** in angle brackets, such as `<ge-*>`, so one definition covers many interfaces.
- `set apply-groups NAME` at the root applies a group globally, and it can also be applied at any lower level.
- Explicit local configuration always wins over the inherited value, so a group acts as a default.
- `apply-groups-except` excludes a specific statement from a group.
- `show configuration | display inheritance` reveals which values came from groups, and `| display inheritance no-comments` removes the annotations.

**Junos configuration:**

```
set groups STD-MGMT system ntp server 192.0.2.123
set groups STD-MGMT system syslog host 192.0.2.50 any notice
set groups MTU-DEFAULT interfaces <et-*> mtu 9192
set apply-groups [ STD-MGMT MTU-DEFAULT ]
```

Typical uses:

- A dual-RE chassis uses special groups named `re0` and `re1` so each RE gets its own management IP and hostname.
- SRX chassis clusters use `node0` and `node1` groups for the same reason.
- Standard baselines for hundreds of leaf switches.

Common mistake: forgetting that groups are inherited silently, so troubleshooting without `display inheritance` can hide where a value originated.

### Q6: Compare Junos operational mode and configuration mode, and describe the most useful CLI pipes.

<!-- q: new=true; section=Junos Basics -->

**Answer:** Junos has two CLI modes. **Operational mode** (prompt `user@host>`) is for monitoring, troubleshooting and maintenance commands such as `show`, `ping`, `request` and `clear`. **Configuration mode** (prompt `user@host#`) is entered with `configure` and is for editing the candidate.

Cisco comparison: IOS has user EXEC, privileged EXEC and global config; Junos has only two modes, and you can run operational commands from configuration mode with `run`.

Useful features:

- Context help with `?` and completion with Space or Tab.
- `| match`, `| except`, `| find`, `| count`, `| last`, `| no-more`, `| save filename`, `| display set`, `| display xml`, `| display json` and `| compare`.
- `show configuration | display set | match ospf` finds every OSPF line.
- `show | compare rollback 3` compares the candidate with an older version.
- `show system commit` lists commit history; `show system users` shows who is logged in.
- `file list /var/tmp`, `file show` and `request system storage cleanup` manage files.

**Junos configuration:**

```
user@mx1> show configuration | display set | match bgp | no-more
user@mx1> show interfaces terse | except down
user@mx1> show route protocol ospf | count
user@mx1> configure
user@mx1# run show ospf neighbor
```

`| display xml` is valuable for scripting with NETCONF or automation tools because Junos exposes the same data model through its API.

### Q7: How are Junos interfaces named and structured (physical, logical units, families)?

<!-- q: new=true; section=Junos Basics -->

**Answer:** Junos interface names combine media type and location: `type-fpc/pic/port`. Common types are `ge` (1 Gbps), `xe` (10 Gbps), `et` (40/100 Gbps and above), `ae` (aggregated Ethernet), `lo0` (loopback), `irb` (integrated routing and bridging), `st0` (secure tunnel for IPsec on SRX), `reth` (SRX redundant Ethernet), and `fxp0` or `em0` (out-of-band management).

Each physical interface (the "IFD") contains one or more **logical units** (the "IFL"), and each unit carries one or more **protocol families**.

- `family inet` is IPv4, `inet6` is IPv6, `iso` is for IS-IS, `mpls` enables MPLS forwarding, `ethernet-switching` is for L2 switching, `vpls` and `ccc` are for services.
- IP addresses are always configured on a **unit** under a family, so routed ports use `unit 0` and the interface is referenced as `ge-0/0/1.0`.
- For 802.1Q subinterfaces, enable `vlan-tagging` on the physical interface and give each unit a `vlan-id`.
- Interfaces are enabled by default once configured, so there is no `no shutdown`; use `set interfaces ge-0/0/1 disable` to shut one down.

**Junos configuration:**

```
set interfaces ge-0/0/1 vlan-tagging
set interfaces ge-0/0/1 unit 100 vlan-id 100
set interfaces ge-0/0/1 unit 100 family inet address 192.0.2.1/30
set interfaces lo0 unit 0 family inet address 10.255.0.1/32
```

The physical MTU on Junos includes the Layer 2 header, while protocol-level MTU is set per family.

### Q8: What do the Junos OS variants and platform families (MX, QFX, EX, SRX, PTX) have in common, and where do they differ?

<!-- q: new=true; section=Junos Basics -->

**Answer:** All Juniper platforms share the same CLI, the same commit model and a common routing code base, so skills transfer between roles. The differences are in hardware, forwarding behavior and feature focus.

| Family | Typical role | Notes |
|---|---|---|
| MX | WAN edge, peering, service provider and DC edge | Trio forwarding, MPLS, L3VPN, EVPN, BNG features |
| QFX | Data center leaf and spine | Merchant silicon on QFX5k, Broadcom-based; QFX10k uses Juniper silicon |
| EX | Campus and access switching | Same ELS switching syntax on current releases |
| SRX | Firewall, VPN, branch and DC security | Flow-based security, zones, UTM and IDP |
| PTX | High-capacity core and transport | MPLS and segment routing focus |

Key points:

- The **Junos OS** kernel is FreeBSD-derived, and the control plane runs as separate daemons.
- Feature support and syntax details can differ by platform and release, for example how EVPN-VXLAN is configured on QFX5k versus MX. Always check the feature explorer and release notes.
- Merchant-silicon switches have table-size and feature limits that a Trio-based MX does not.

:::update
Newer platforms run **Junos OS Evolved**, which is built on a Linux foundation with a more modular architecture and the same user-facing CLI. Some PTX and QFX models use it. Command output and a few operational details can differ, so confirm which variant a device runs with `show version`.
:::

**Interview tip:** be ready to say that the CLI is the same but the forwarding capabilities are not, and name one limitation of the platform you have used.

### Q9: How do static routes work in Junos, and what are the default route preferences?

<!-- q: new=true; section=Routing and Policy -->

**Answer:** Static routes live under `routing-options static`. The best route is chosen first by lowest **preference** (Junos calls administrative distance "preference"), then by protocol-specific tie-breaks.

Default preferences (lower wins):

| Source | Preference |
|---|---|
| Direct and local | 0 |
| Static | 5 |
| OSPF internal | 10 |
| IS-IS Level 1 internal | 15 |
| IS-IS Level 2 internal | 18 |
| RIP | 100 |
| OSPF external | 150 |
| BGP | 170 |

Useful options:

- `next-hop`, `discard` (silent drop), `reject` (drop with ICMP unreachable).
- `preference` for floating statics, `metric` as a tie-break.
- `qualified-next-hop` lets you give each next hop its own preference.
- `no-readvertise` stops a route from being exported to protocols, and `resolve` allows recursive next hops that are not directly connected.

**Junos configuration:**

```
set routing-options static route 0.0.0.0/0 next-hop 192.0.2.2
set routing-options static route 0.0.0.0/0 qualified-next-hop 198.51.100.2 preference 10
set routing-options static route 10.99.0.0/16 discard
set routing-options autonomous-system 65001
```

Routes land in tables such as `inet.0` (IPv4 unicast), `inet6.0`, `inet.3` (MPLS next hops) and `mpls.0`. Check with `show route protocol static`.

:::accuracy
A static route does not automatically get advertised into OSPF or BGP, because Junos needs an export **policy** for that. This surprises engineers coming from `redistribute static` on Cisco.
:::

### Q10: How do you configure OSPF on Junos, and how does it differ from Cisco IOS?

<!-- q: new=true; section=Routing and Policy -->

**Answer:** In Junos, OSPF is configured under `protocols ospf`, and **interfaces are listed under the area**; there is no `network` statement.

- Area IDs can be written in dotted form (`0.0.0.0`) or as integers.
- On Ethernet point-to-point links, set `interface-type p2p` so no DR/BDR election is needed and adjacency forms faster.
- Make the loopback `passive` to advertise it without forming adjacencies.
- Cost is set per interface with `metric`. Junos derives default cost from a **reference bandwidth** that defaults to 100 Mbps (the same as classic Cisco IOS), so all links of 100 Mbps and faster get cost 1; set `reference-bandwidth` consistently on every router in mixed or high-speed networks.
- External routes are injected with an **export policy**; by default OSPF exports nothing external.
- Stub and NSSA areas are set with `stub` and `nssa` under the area.

**Junos configuration:**

```
set protocols ospf reference-bandwidth 100g
set protocols ospf area 0.0.0.0 interface ge-0/0/1.0 interface-type p2p
set protocols ospf area 0.0.0.0 interface ge-0/0/1.0 metric 10
set protocols ospf area 0.0.0.0 interface lo0.0 passive
set protocols ospf export STATIC-TO-OSPF
set policy-options policy-statement STATIC-TO-OSPF term T1 from protocol static
set policy-options policy-statement STATIC-TO-OSPF term T1 then accept
```

Verify with `show ospf neighbor`, `show ospf interface`, `show ospf database` and `show route protocol ospf`.

Common failure causes: MTU mismatch (stuck in ExStart), area or timer mismatch, authentication mismatch, an interface in the wrong area, or a missing `family inet` on the unit.

### Q11: How do you configure IS-IS on Junos, and what is special about the iso family and NET?

<!-- q: new=true; section=Routing and Policy -->

**Answer:** IS-IS runs directly on Layer 2 using CLNS addressing, so each router needs an **NET** (network entity title) and every IS-IS interface needs `family iso`.

- The NET is typically configured on `lo0.0`, for example `49.0001.0100.0000.0001.00`. The last byte is the NSEL and must be `00`, the six bytes before it are the system ID, and the beginning is the area.
- IP reachability still needs `family inet` on the interfaces.
- By default a Junos router runs **both Level 1 and Level 2**. To run L2 only, disable L1 with `set protocols isis level 1 disable`.
- Use `point-to-point` on links to avoid pseudonode (DIS) election.
- Metrics: use `wide-metrics-only` so metrics exceed 63 and TE extensions can be carried, and keep the setting consistent across the domain.
- As with OSPF, redistribution into IS-IS needs an **export policy**.

**Junos configuration:**

```
set interfaces ge-0/0/1 unit 0 family inet address 192.0.2.1/30
set interfaces ge-0/0/1 unit 0 family iso
set interfaces lo0 unit 0 family inet address 10.255.0.1/32
set interfaces lo0 unit 0 family iso address 49.0001.0100.0000.0001.00
set protocols isis level 1 disable
set protocols isis level 2 wide-metrics-only
set protocols isis interface ge-0/0/1.0 point-to-point
set protocols isis interface lo0.0 passive
```

Verify with `show isis adjacency`, `show isis database` and `show isis interface`.

IS-IS is popular in service provider and large DC underlays because it is address-family independent, converges quickly and is not tied to IP.

### Q12: How does a Junos policy-statement work, and how does it differ from a Cisco route-map?

<!-- q: new=true; section=Routing and Policy -->

**Answer:** A **policy-statement** is an ordered list of **terms**. Each term has an optional `from` (match conditions) and a `then` (actions). Policies are attached as **import** policies (routes coming into the RIB from a protocol) or **export** policies (routes leaving the RIB to a protocol).

Evaluation rules:

- Terms are evaluated top to bottom. Conditions in `from` are ANDed; multiple values of the same condition type are ORed.
- A term with `accept` or `reject` ends evaluation. A term with no terminating action lets evaluation continue (use `next term` or `next policy` for explicit control).
- Policies can be **chained** in a list, such as `export [ P1 P2 ]`.
- If nothing terminates the route, the **protocol default policy** applies. For BGP, import accepts all and export advertises active BGP routes; for OSPF and IS-IS, export is reject.

**Junos configuration:**

```
set policy-options policy-statement CONNECTED-TO-BGP term LOOPBACK from protocol direct
set policy-options policy-statement CONNECTED-TO-BGP term LOOPBACK from route-filter 10.255.0.0/16 orlonger
set policy-options policy-statement CONNECTED-TO-BGP term LOOPBACK then accept
set policy-options policy-statement CONNECTED-TO-BGP term REST then reject
set protocols bgp group IBGP export CONNECTED-TO-BGP
```

| Aspect | Cisco route-map | Junos policy |
|---|---|---|
| End of list | Implicit deny | Falls to default policy |
| Match | `match` clauses | `from` conditions |
| Action | `set` plus permit/deny | `then` actions plus accept/reject |
| Use | Applied per neighbor or redistribution | Applied as import or export |

:::accuracy
The Junos fall-through to the default policy is the number one source of surprises. A term that only sets an attribute (for example `then local-preference 200`) without `accept` does not accept the route, it just continues to the next term or policy.
:::

### Q13: How do you influence BGP path selection and advertisements in Junos using local preference, communities, MED and AS-path prepending?

<!-- q: new=true; section=Routing and Policy -->

**Answer:** All attribute manipulation is done in policy `then` actions, applied as BGP **import** or **export** policy on a group or neighbor.

- **Local preference** (default 100, higher wins) influences **outbound** traffic choice within your AS. Set it on import: `then local-preference 200`.
- **AS-path prepend** (`then as-path-prepend "65001 65001"`) makes a path look longer and influences how neighbors choose **inbound** paths. Apply on export.
- **MED** (`then metric 50`, lower wins) is a hint to a neighboring AS and is compared only between paths from the same neighboring AS unless configured otherwise.
- **Communities** tag routes: define with `policy-options community NAME members 65001:100`, then use `then community add NAME` or match with `from community NAME`.
- Junos sends communities to neighbors by default, with no `send-community` command needed.

In the example below, AS 65001 prefers the primary ISP (AS 65100), tags routes, and prepends toward the backup ISP (AS 65200).

**Junos configuration:**

```
set policy-options community FROM-ISPA members 65001:100
set policy-options policy-statement ISPA-IN term ALL then local-preference 200
set policy-options policy-statement ISPA-IN term ALL then community add FROM-ISPA
set policy-options policy-statement ISPA-IN term ALL then accept
set policy-options policy-statement ISPB-OUT term MINE from route-filter 192.0.2.0/24 exact
set policy-options policy-statement ISPB-OUT term MINE then as-path-prepend "65001 65001"
set policy-options policy-statement ISPB-OUT term MINE then accept
set protocols bgp group ISPA type external
set protocols bgp group ISPA peer-as 65100
set protocols bgp group ISPA neighbor 203.0.113.1 import ISPA-IN
set protocols bgp group ISPB type external
set protocols bgp group ISPB peer-as 65200
set protocols bgp group ISPB neighbor 198.51.100.1 export ISPB-OUT
```

Remember the standard sequence: highest local-pref, shortest AS path, lowest origin, lowest MED, eBGP over iBGP, lowest IGP metric to next hop, then tie-breakers.

### Q14: What are the route-filter match types in Junos and how do they differ from prefix-lists?

<!-- q: new=true; section=Routing and Policy -->

**Answer:** A **route-filter** in a `from` clause matches a prefix with a specified match type. Matching on prefix length is what makes it powerful.

| Match type | Matches |
|---|---|
| `exact` | Only that prefix and length |
| `longer` | More-specific routes, excluding the prefix itself |
| `orlonger` | The prefix itself and all more-specifics |
| `upto /N` | The prefix and its more-specifics up to length N |
| `prefix-length-range /A-/B` | Prefixes in the range, within the given block |
| `through` | A range of prefixes between two given prefixes |
| `address-mask` | Match with a mask pattern, rarely used |

**Junos configuration:**

```
set policy-options prefix-list CUST-A 192.0.2.0/24
set policy-options policy-statement CUST-IN term OK from route-filter 192.0.2.0/24 upto /26
set policy-options policy-statement CUST-IN term OK then accept
set policy-options policy-statement CUST-IN term OK2 from prefix-list-filter CUST-A orlonger
set policy-options policy-statement CUST-IN term OK2 then accept
set policy-options policy-statement CUST-IN term REST then reject
```

**Prefix-lists** are named sets of prefixes you reuse in several policies and can be applied to filters and policies. `from prefix-list NAME` matches the listed prefixes **exactly**, whereas `from prefix-list-filter NAME orlonger` lets you add a match type to the whole list.

:::accuracy
A very common mistake is using `from prefix-list` and expecting more-specifics to match. They do not; add `prefix-list-filter` with `orlonger` or `longer` when needed.
:::

Customer-facing filters typically accept exactly the customer's registered block with an `upto` limit (for example /24) so nobody can inject a hijacking more-specific.

### Q15: What is a rib-group and how does it relate to routing instances and VRF-lite in Junos?

<!-- q: new=true; section=Routing and Policy -->

**Answer:** A **routing instance** is a separate routing and forwarding context with its own tables (for example `CUSTA.inet.0`). The type `virtual-router` gives you **VRF-lite**: separate tables with no route distinguisher or MPLS needed. The type `vrf` is used for MPLS L3VPN with an RD and route targets.

A **rib-group** is a mechanism that installs routes from one protocol or interface source into several routing tables at once. The first table in the list is the primary one.

Typical uses:

- Putting interface routes into both `inet.0` and a VRF.
- Leaking routes between the global table and an instance.
- Installing routes into `inet.2` or a second table for multicast RPF.

Alternative for leaking between instances: `instance-import` and `instance-export` policies with `from instance NAME`, which is the more flexible approach.

**Junos configuration:**

```
set routing-instances CUSTA instance-type virtual-router
set routing-instances CUSTA interface ge-0/0/2.100
set routing-instances CUSTA routing-options static route 10.20.0.0/16 next-hop 192.0.2.2
set routing-options rib-groups SHARE-IFL import-rib [ inet.0 CUSTA.inet.0 ]
set routing-options interface-routes rib-group inet SHARE-IFL
```

Verify with:

- `show route table CUSTA.inet.0`
- `ping 10.20.0.1 routing-instance CUSTA`
- `show route instance` for a summary of instances

Common mistake: forgetting that interface-routes are leaked but the routes learned by protocols are not, and that routes resolved in the wrong table end up hidden.

### Q16: Explain how an MPLS Layer 3 VPN is built on a Juniper MX provider edge router.

<!-- q: new=true; section=Routing and Policy -->

**Answer:** An L3VPN uses a **VRF** on each PE, **MP-BGP** to carry customer routes between PEs, and **MPLS** labels to forward across the core.

Control-plane pieces:

- A **route distinguisher (RD)** makes overlapping customer prefixes unique, producing VPNv4 routes.
- **Route targets** (`vrf-target`) control which VRFs import and export routes.
- PEs run an iBGP session with `family inet-vpn unicast`, usually through a **route reflector**.
- The IGP (OSPF or IS-IS) plus **LDP** or RSVP provides labeled paths between PE loopbacks. Those labeled next hops are in `inet.3`.
- The PE-CE protocol can be static, OSPF or eBGP inside the instance.

Forwarding uses two labels: the outer transport label to reach the remote PE, and the inner VPN label identifying the VRF.

**Junos configuration:**

```
set routing-instances CUSTA instance-type vrf
set routing-instances CUSTA interface ge-0/0/2.100
set routing-instances CUSTA route-distinguisher 65001:100
set routing-instances CUSTA vrf-target target:65001:100
set routing-instances CUSTA protocols bgp group CE type external
set routing-instances CUSTA protocols bgp group CE peer-as 65200
set routing-instances CUSTA protocols bgp group CE neighbor 192.0.2.2
set protocols mpls interface ge-0/0/1.0
set protocols ldp interface ge-0/0/1.0
set protocols bgp group CORE type internal
set protocols bgp group CORE local-address 10.255.0.1
set protocols bgp group CORE family inet-vpn unicast
set protocols bgp group CORE neighbor 10.255.0.100
set interfaces ge-0/0/1 unit 0 family mpls
```

Verify with `show route table bgp.l3vpn.0`, `show route table CUSTA.inet.0`, `show route table inet.3` and `show ldp neighbor`.

Common failure: VPN routes appear as **hidden** because the PE loopback has no LDP or RSVP route in `inet.3`, so the BGP next hop cannot be resolved.

### Q17: What are the building blocks of Junos CoS, and how would you prioritize voice traffic?

<!-- q: new=true; section=Routing and Policy -->

**Answer:** Junos **class of service (CoS)** works in a pipeline from classification to scheduling.

- **Classifiers** (behavior aggregate, BA) map incoming code points such as DSCP or 802.1p into a **forwarding class** and **loss priority**. A **multifield (MF) classifier** achieves the same with a firewall filter using `then forwarding-class`.
- **Forwarding classes** map to hardware **queues**. Default classes include best-effort, expedited-forwarding, assured-forwarding and network-control.
- **Schedulers** define the per-queue behavior: `transmit-rate`, `buffer-size`, `priority` and drop profiles. A **scheduler-map** links forwarding classes to schedulers and is applied to an interface.
- **Rewrite rules** set code points on egress so the next domain sees consistent markings.
- **Shaping** (`shaping-rate`) caps the total rate of a port or unit; **policers** limit specific traffic.
- **Drop profiles** configure RED behavior.

**Junos configuration:**

```
set class-of-service forwarding-classes class VOICE queue-num 5
set class-of-service classifiers dscp CLS-IN forwarding-class VOICE loss-priority low code-points ef
set class-of-service schedulers SCHED-VOICE priority high
set class-of-service schedulers SCHED-VOICE transmit-rate percent 20
set class-of-service scheduler-maps SMAP forwarding-class VOICE scheduler SCHED-VOICE
set class-of-service interfaces xe-0/0/0 scheduler-map SMAP
set class-of-service interfaces xe-0/0/0 unit 0 classifiers dscp CLS-IN
```

Exact queue counts, default maps and supported options vary by platform (MX, QFX and SRX differ), so always check platform documentation. Verify with `show class-of-service interface xe-0/0/0` and `show interfaces queue xe-0/0/0`.

### Q18: How is Layer 2 switching configured on current Junos QFX and EX switches (ELS)?

<!-- q: new=true; section=Switching and EVPN-VXLAN -->

**Answer:** Current QFX and EX software uses the **Enhanced Layer 2 Software (ELS)** syntax. VLANs are defined at the top level under `vlans`, and switching ports use `family ethernet-switching` on a logical unit.

- `interface-mode access` or `interface-mode trunk` selects the port role. Trunks carry the VLANs in `vlan members`, and `native-vlan-id` handles untagged frames.
- A VLAN's Layer 3 gateway is an **IRB** interface bound with `l3-interface irb.N`. IRB interfaces get their IP address like any routed unit.
- **LAG** uses `aggregated-ether-options` with **LACP**. Each member is attached with `ether-options 802.3ad aeN`, and the device count must be set under `chassis aggregated-devices`.
- Loop prevention uses `rstp`, `mstp` or `vstp`; edge ports can be protected with `bpdu-block-on-edge`.

**Junos configuration:**

```
set vlans V100 vlan-id 100
set vlans V100 l3-interface irb.100
set interfaces irb unit 100 family inet address 10.1.100.1/24
set interfaces xe-0/0/1 unit 0 family ethernet-switching interface-mode access vlan members V100
set chassis aggregated-devices ethernet device-count 2
set interfaces xe-0/0/2 ether-options 802.3ad ae0
set interfaces ae0 aggregated-ether-options lacp active
set interfaces ae0 unit 0 family ethernet-switching interface-mode trunk vlan members V100
set protocols rstp interface all
```

Verify with `show vlans`, `show ethernet-switching table`, `show lacp interfaces` and `show spanning-tree interface`.

Cisco comparison: Junos uses names for VLANs rather than a global `vlan database`, and there is no `switchport` command, since the mode lives under the family.

### Q19: Explain the EVPN-VXLAN architecture, including underlay versus overlay.

<!-- q: new=true; section=Switching and EVPN-VXLAN -->

**Answer:** **EVPN-VXLAN** is a standards-based data center fabric. VXLAN is the **data plane** that tunnels Layer 2 frames over IP using a 24-bit **VNI**; EVPN, carried in **MP-BGP**, is the **control plane** that distributes MAC and IP reachability instead of flood-and-learn.

- **Underlay**: a routed IP fabric (typically leaf-spine) that gives every **VTEP** loopback reachability. It is built with eBGP, OSPF or IS-IS and usually uses ECMP. It carries no tenant routes.
- **Overlay**: BGP sessions with `family evpn signaling`, either iBGP with spines as route reflectors or eBGP between loopbacks. Tenant MACs and prefixes ride here.
- **VTEPs** sit on leaves (and sometimes on border leaves or MX gateways). Servers connect to leaves, either single-homed or through **ESI-LAG**.
- A fabric can use **centrally routed bridging (CRB)**, with gateways on spines, or **edge routed bridging (ERB)**, with an **anycast gateway** on each leaf.

Benefits:

- No spanning tree across the fabric and no large flood domains.
- ARP suppression, using the MAC/IP routes the leaf already knows.
- Multi-tenancy with VRFs and type-5 routes.
- Active-active multihoming without MC-LAG.

Platforms: QFX5k and QFX10k, and MX as DCI or gateway. Exact feature support depends on model and release.

**Follow-up questions:** Why use iBGP overlay over eBGP underlay? How do you size VNIs? Where is the border leaf placed and what does it do?

### Q20: Describe the EVPN route types and what each is used for.

<!-- q: new=true; section=Switching and EVPN-VXLAN -->

**Answer:** EVPN defines several route types carried in `bgp.evpn.0`.

| Type | Name | Purpose |
|---|---|---|
| 1 | Ethernet Auto-Discovery | Per-ESI and per-EVI. Supports fast convergence (mass withdrawal) and **aliasing** for load balancing to a multihomed site |
| 2 | MAC/IP Advertisement | Advertises a host MAC, optionally with its IP, plus labels (L2 VNI, and L3 VNI for symmetric routing) |
| 3 | Inclusive Multicast Ethernet Tag | Announces VTEP membership of a VNI and builds the **BUM** replication list (ingress replication) |
| 4 | Ethernet Segment | Lets PEs on the same segment discover each other and run **designated forwarder (DF)** election |
| 5 | IP Prefix | Advertises IP prefixes (routed subnets, defaults, external routes) for inter-subnet routing in a VRF |

How they fit together:

- A new host triggers a **type 2** route from its leaf; remote leaves install the MAC in the bridge table, pointing at a VXLAN tunnel.
- **Type 3** routes build the tunnel set for broadcast, unknown unicast and multicast.
- **Type 1** and **type 4** routes support multihoming.
- **Type 5** carries subnet routes, which keeps a route to a subnet even when no host is known.

Verification: `show route table bgp.evpn.0` and filtering with `| match "^2:"`, or `show evpn database`.

:::accuracy
Type 5 routes are not only for external networks. In ERB designs they also provide inter-VNI routing between leaves using the tenant VRF and a dedicated L3 VNI.
:::

### Q21: How does ESI-LAG multihoming work in EVPN-VXLAN, and how is it different from MC-LAG?

<!-- q: new=true; section=Switching and EVPN-VXLAN -->

**Answer:** An **ESI-LAG** lets a server or switch bond links to two or more leaves as one LAG using standard LACP. The leaves share an **Ethernet Segment Identifier (ESI)** and the same LACP system ID, so the server sees a single partner.

- Mode **all-active** allows traffic in both directions across all leaves of the segment; **single-active** uses one leaf at a time.
- **Type 4** routes let the leaves discover each other and elect a **designated forwarder** per VLAN/VNI for BUM traffic toward the host.
- **Type 1** routes provide **aliasing** (remote leaves can load-balance to any leaf on the segment, even if the MAC was learned from only one) and **mass withdrawal** (when a link fails, one per-ESI withdrawal flushes all MACs quickly).
- **Split horizon** or local bias prevents BUM frames from looping back to the same segment.

**Junos configuration:**

```
set interfaces ae0 esi 00:11:11:11:11:11:11:11:11:11
set interfaces ae0 esi all-active
set interfaces ae0 aggregated-ether-options lacp active
set interfaces ae0 aggregated-ether-options lacp system-id 00:00:00:11:11:11
set interfaces ae0 unit 0 family ethernet-switching interface-mode trunk vlan members V100
```

The ESI and LACP system ID must be identical on every leaf attached to that segment.

Compared with **MC-LAG**:

- ESI-LAG is standards-based, uses BGP as the control plane and is not limited to two peers.
- MC-LAG needs ICCP and an inter-chassis link and is a vendor design restricted to a pair.
- ESI-LAG scales better and is the preferred model in new fabrics.

### Q22: What is an anycast gateway and how do symmetric and asymmetric IRB models differ in EVPN-VXLAN?

<!-- q: new=true; section=Switching and EVPN-VXLAN -->

**Answer:** An **anycast gateway** gives every leaf the same default-gateway IP and the same MAC for a subnet, so a host always finds its gateway on its local leaf, and a VM can move without changing ARP state. On Junos this is commonly configured with a `virtual-gateway-address` on the IRB (each leaf having its own unique IRB address) or by using identical addresses per leaf with the appropriate EVPN default-gateway option. Exact knobs depend on platform and release.

**Asymmetric IRB**:

- The ingress leaf routes and then bridges. It needs every destination VNI configured, even if it has no local hosts in it.
- Return traffic does the same in reverse, which makes the paths asymmetric.
- Simple, but does not scale in a large multi-tenant fabric.

**Symmetric IRB**:

- Both ingress and egress leaves route. Inter-subnet traffic is carried in a tenant-wide **L3 VNI** and the tenant VRF.
- Each leaf needs only the VLANs and VNIs that it actually hosts, plus the L3 VNI. Type 2 routes carry the L3 label, and **type 5** routes carry subnet prefixes (`protocols evpn ip-prefix-routes` inside the VRF).
- This is the common design for scale.

| Aspect | Asymmetric | Symmetric |
|---|---|---|
| Lookup | Bridge-route-bridge | Route-route |
| VNIs on each leaf | All VNIs in the tenant | Local VNIs plus L3 VNI |
| Scale | Limited | Better |

**Design considerations:** ARP suppression should be enabled; the border leaf imports external routes into the tenant VRF; the gateway must not conflict with any physical device address.

### Q23: Show a minimal EVPN-VXLAN leaf configuration on QFX and how you verify it.

<!-- q: new=true; section=Switching and EVPN-VXLAN -->

**Answer:** Below is a bare-bones **QFX5k leaf** configuration using an iBGP EVPN overlay to a spine route reflector. Underlay reachability between loopbacks is assumed (via eBGP or an IGP), and exact syntax can vary by platform and release.

**Junos configuration:**

```
set routing-options autonomous-system 65000
set interfaces lo0 unit 0 family inet address 10.255.1.1/32
set switch-options vtep-source-interface lo0.0
set switch-options route-distinguisher 10.255.1.1:1
set switch-options vrf-target target:65000:1
set protocols evpn encapsulation vxlan
set protocols evpn extended-vni-list all
set protocols evpn multicast-mode ingress-replication
set vlans V100 vlan-id 100
set vlans V100 vxlan vni 10100
set interfaces xe-0/0/1 unit 0 family ethernet-switching interface-mode access vlan members V100
set protocols bgp group OVERLAY type internal
set protocols bgp group OVERLAY local-address 10.255.1.1
set protocols bgp group OVERLAY family evpn signaling
set protocols bgp group OVERLAY neighbor 10.255.0.1
```

What each block does:

- `vtep-source-interface` fixes the tunnel source to the loopback.
- The RD makes routes unique and `vrf-target` controls import and export.
- `extended-vni-list all` enables EVPN for all configured VNIs.
- `ingress-replication` lets the leaf send BUM frames as unicast copies to each remote VTEP learned from type 3 routes.

**Troubleshooting** checklist:

- `show bgp summary` for an Established overlay session.
- `show route table bgp.evpn.0` for type 2 and 3 routes.
- `show evpn database` for learned MACs.
- `show ethernet-switching vxlan-tunnel-end-point remote` for remote VTEPs.
- `show ethernet-switching table` for MAC entries pointing at the tunnel.

If the BGP session is up but no remote VTEPs appear, check route targets, VNI mapping and that the underlay loopbacks can ping each other with `source` set to the loopback.

### Q24: How do Junos firewall filters differ from SRX security policies?

<!-- q: new=true; section=SRX Security -->

**Answer:** They solve different problems.

**Firewall filters** are **stateless** packet filters applied to interfaces (per family and direction) or to `lo0` to protect the RE. Terms match header fields and then act: `accept`, `discard`, `reject`, `count`, `log`, `policer`, `forwarding-class`, `next term`. They exist on all Junos platforms, run in hardware on MX and QFX, and support policing, counting and classification.

**SRX security policies** are **stateful**, work between **security zones** (`from-zone` to `to-zone`) and match source, destination, application and optionally user identity. They create sessions, support NAT, UTM, IDP and application services, and are evaluated per first packet of a flow.

| Item | Firewall filter | SRX security policy |
|---|---|---|
| State | Stateless | Stateful sessions |
| Scope | Interface or loopback | Zone pair or global |
| Typical job | RE protection, policing, CoS marking | Transit access control |
| Default | Implicit **discard** at end | Default deny between zones |

**Junos configuration:**

```
set firewall family inet filter PROTECT-RE term SSH from source-prefix-list MGMT-NETS
set firewall family inet filter PROTECT-RE term SSH from protocol tcp
set firewall family inet filter PROTECT-RE term SSH from destination-port ssh
set firewall family inet filter PROTECT-RE term SSH then accept
set firewall family inet filter PROTECT-RE term OTHER then discard
set interfaces lo0 unit 0 family inet filter input PROTECT-RE
```

:::accuracy
Every firewall filter ends with an implicit discard. If you add a filter to `lo0` and forget to accept routing protocols (OSPF, BGP, BFD, ICMP, NTP), you will take the router down. Always add an explicit accept term for what is needed.
:::

On SRX, access to the control plane is governed instead by zone and interface `host-inbound-traffic`.

### Q25: How do SRX zones and security policies work, and how are policies evaluated?

<!-- q: new=true; section=SRX Security -->

**Answer:** On SRX, interfaces are placed into **security zones**. Traffic between zones is denied unless a **security policy** permits it. Policies are defined per direction (`from-zone X to-zone Y`), and addresses come from the **address book**.

- Policies are evaluated top to bottom, and the first match wins. A **global policy** is checked after zone-pair policies.
- `then permit`, `deny` or `reject`. Add `log session-init` and `session-close` for logging and `count` for statistics.
- Use `insert policy A before policy B` to reorder.
- Traffic to the SRX itself is controlled with `host-inbound-traffic` (system services and protocols) on the zone or interface, not by security policies.
- Policies can invoke `application-services` (UTM, IDP, application firewall) and a `permit` for a flow creates a session so return traffic is allowed automatically.

**Junos configuration:**

```
set security zones security-zone trust interfaces ge-0/0/1.0
set security zones security-zone trust host-inbound-traffic system-services ping
set security zones security-zone untrust interfaces ge-0/0/0.0
set security address-book global address WEB-SRV 192.168.10.10/32
set security policies from-zone trust to-zone untrust policy ALLOW-WEB match source-address any
set security policies from-zone trust to-zone untrust policy ALLOW-WEB match destination-address any
set security policies from-zone trust to-zone untrust policy ALLOW-WEB match application junos-https
set security policies from-zone trust to-zone untrust policy ALLOW-WEB then permit
set security policies from-zone trust to-zone untrust policy ALLOW-WEB then log session-close
```

Check with `show security policies`, `show security zones`, `show security policies hit-count` and `show security match-policies`.

Common mistake: forgetting that **return** traffic does not need its own policy, but that a policy in the wrong direction (to-zone and from-zone swapped) will match nothing.

### Q26: How does NAT work on SRX, and in what order are NAT and policy evaluated?

<!-- q: new=true; section=SRX Security -->

**Answer:** SRX supports **source NAT**, **destination NAT** and **static NAT**. Each is configured as rule-sets (from a zone, interface or routing instance) containing rules with match conditions and an action.

Order of operations for the first packet of a flow:

- **Static NAT** and **destination NAT** are applied first, before the route lookup and policy lookup.
- Then the route lookup and security policy lookup occur.
- **Source NAT** is applied after the policy has permitted the flow.

Consequence: policies must reference the **translated (real) destination address** for destination NAT, and the **original source address** for source NAT. The zone for a destination NAT rule-set is the zone the packet arrives from.

**Junos configuration:**

```
set security nat source rule-set TRUST-OUT from zone trust
set security nat source rule-set TRUST-OUT to zone untrust
set security nat source rule-set TRUST-OUT rule R1 match source-address 192.168.10.0/24
set security nat source rule-set TRUST-OUT rule R1 then source-nat interface
set security nat destination pool WEB address 192.168.10.10/32
set security nat destination rule-set DNAT from zone untrust
set security nat destination rule-set DNAT rule R1 match destination-address 203.0.113.10/32
set security nat destination rule-set DNAT rule R1 then destination-nat pool WEB
set security nat proxy-arp interface ge-0/0/0.0 address 203.0.113.10/32
```

- `source-nat interface` gives PAT using the egress interface address; a `pool` supports address ranges.
- **Proxy ARP** (or proxy NDP) is needed when the NAT address is in the same subnet as the SRX interface so the SRX answers ARP for it.
- Verify with `show security nat source summary`, `show security nat destination rule all` and `show security flow session`.

### Q27: What are SRX screens, and how do you apply them?

<!-- q: new=true; section=SRX Security -->

**Answer:** **Screens** are stateless and stateful checks that detect and block reconnaissance and denial-of-service behavior at the **ingress zone**, early in flow processing and before policy lookup. They protect against floods and malformed packets while using few resources.

Common categories:

- **Flood protection**: TCP SYN flood, UDP flood, ICMP flood, with alarm and attack thresholds and per-source or per-destination limits.
- **Packet anomalies**: ping of death, land attack, teardrop, IP options or source routing, IP spoofing.
- **Scans**: port scan and IP sweep detection.
- **Session limits**: `limit-session` by source or destination to restrain a single host.

A screen is defined as an `ids-option` profile and then attached to a zone, where it applies to traffic **entering** the zone.

**Junos configuration:**

```
set security screen ids-option UNTRUST-SCREEN icmp ping-death
set security screen ids-option UNTRUST-SCREEN tcp land
set security screen ids-option UNTRUST-SCREEN tcp syn-flood attack-threshold 200
set security screen ids-option UNTRUST-SCREEN tcp syn-flood timeout 20
set security zones security-zone untrust screen UNTRUST-SCREEN
```

Verify with `show security screen ids-option UNTRUST-SCREEN` and `show security screen statistics zone untrust`.

Design notes:

- Tune thresholds from observed baselines, because aggressive values can block legitimate bursts.
- Screens are not a substitute for upstream DDoS mitigation; volumetric attacks still saturate the link.
- Screens apply per zone, so internal zones may deserve lighter profiles.

### Q28: What is the difference between flow mode and packet mode on SRX?

<!-- q: new=true; section=SRX Security -->

**Answer:** SRX is **flow-based** by default. Flow mode makes the SRX a stateful firewall, while packet mode forwards packets like a conventional router without sessions.

**Flow mode** (first-packet processing):

- Screens run first, then session lookup. For a new session the SRX does route lookup, zone determination, policy lookup, NAT and creates a **session**.
- Later packets of the session take the fast path, matching the session table, and return traffic is matched to the same session.
- It enables security policies, NAT, ALG, UTM, IDP and IPsec.

**Packet mode**:

- Packets are handled statelessly, with only firewall filters controlling them.
- It is needed for protocols that flow mode does not process, notably **MPLS** (and on some releases IS-IS or IPv6 depending on configuration).
- Set per family, for example `set security forwarding-options family mpls mode packet-based`.
- Specific traffic can also be sent to packet mode using a firewall filter action.

| Item | Flow mode | Packet mode |
|---|---|---|
| State | Sessions | None |
| Policies and NAT | Yes | No |
| Use case | Firewall and VPN | MPLS and special transit |

**Troubleshooting**: `show security flow status` shows the mode per family; `show security flow session` lists active sessions.

:::update
IPv6 transit handling on SRX depends on the forwarding mode configured under `security forwarding-options family inet6`; on many releases IPv6 is dropped until flow-based mode is enabled explicitly. Check release notes for your version.
:::

### Q29: How does an SRX chassis cluster provide high availability?

<!-- q: new=true; section=SRX Security -->

**Answer:** A **chassis cluster** joins two identical SRX devices into one logical firewall with a shared configuration, synchronized state and failover.

Components:

- **Control link** carries heartbeats and configuration and RE synchronization.
- **Fabric link** carries session-sync (RTO) traffic and forwards data when a packet arrives on one node but the session lives on the other.
- **Redundancy groups**: **RG0** controls the Routing Engine (which node is primary for the control plane); **RG1 and above** control data-plane failover for interfaces.
- **Reth (redundant Ethernet) interfaces** are logical interfaces made of one child on each node; the active child is on the primary node of the redundancy group.
- Failover is triggered by **priority**, **interface monitoring**, **IP monitoring** or manual failover; `preempt` allows the higher-priority node to take back control.
- Management through `fxp0` uses node-specific configuration groups (`node0` and `node1`).

**Junos configuration:**

```
set chassis cluster reth-count 2
set chassis cluster redundancy-group 1 node 0 priority 200
set chassis cluster redundancy-group 1 node 1 priority 100
set chassis cluster redundancy-group 1 preempt
set interfaces reth0 redundant-ether-options redundancy-group 1
set interfaces reth0 unit 0 family inet address 192.168.10.1/24
set interfaces ge-0/0/1 gigether-options redundant-parent reth0
set interfaces ge-5/0/1 gigether-options redundant-parent reth0
```

Clustering itself is enabled from operational mode with `set chassis cluster cluster-id 1 node 0 reboot` (and node 1 on the other box). Verify with `show chassis cluster status`, `show chassis cluster interfaces` and `show chassis cluster statistics`.

:::update
Newer releases and platforms also offer **Multinode High Availability (MNHA)**, where nodes can sit in different Layer 3 domains and keep independent control planes. Verify platform and release support before choosing it over a classic chassis cluster.
:::

### Q30: How do you configure a route-based IPsec VPN on SRX using st0 interfaces?

<!-- q: new=true; section=SRX Security -->

**Answer:** A **route-based VPN** ties the IPsec tunnel to a **secure tunnel interface (st0)**. Any traffic routed to that interface is encrypted, so routing and security policy decide what goes in the tunnel (unlike policy-based VPNs where the policy action selects the tunnel).

Building blocks:

- **IKE phase 1**: proposal, policy (pre-shared key or certificates) and **gateway** (peer IP and external interface).
- **IPsec phase 2**: proposal, policy and **vpn** object that binds `st0.0` to the gateway.
- Put `st0.0` in a zone and permit traffic with policies.
- Route traffic to the remote subnet via `st0.0` (static or dynamic such as OSPF over st0).

**Junos configuration:**

```
set security ike proposal IKE-P authentication-method pre-shared-keys
set security ike proposal IKE-P dh-group group14
set security ike proposal IKE-P authentication-algorithm sha-256
set security ike proposal IKE-P encryption-algorithm aes-256-cbc
set security ike policy IKE-POL mode main
set security ike policy IKE-POL proposals IKE-P
set security ike policy IKE-POL pre-shared-key ascii-text "ChangeMe-Secret"
set security ike gateway GW-BRANCH ike-policy IKE-POL
set security ike gateway GW-BRANCH address 198.51.100.2
set security ike gateway GW-BRANCH external-interface ge-0/0/0.0
set security ipsec proposal IPSEC-P protocol esp
set security ipsec proposal IPSEC-P authentication-algorithm hmac-sha-256-128
set security ipsec proposal IPSEC-P encryption-algorithm aes-256-cbc
set security ipsec policy IPSEC-POL perfect-forward-secrecy keys group14
set security ipsec policy IPSEC-POL proposals IPSEC-P
set security ipsec vpn VPN-BRANCH bind-interface st0.0
set security ipsec vpn VPN-BRANCH ike gateway GW-BRANCH
set security ipsec vpn VPN-BRANCH ike ipsec-policy IPSEC-POL
set interfaces st0 unit 0 family inet address 10.99.0.1/30
set security zones security-zone vpn interfaces st0.0
set routing-options static route 192.168.20.0/24 next-hop st0.0
```

This example uses IKEv1 main mode; IKEv2 is preferred where both ends support it. Verify with `show security ike security-associations` and `show security ipsec security-associations`. When interoperating with other vendors, mismatched proxy IDs are common and are addressed with `proxy-identity` or `traffic-selector`.

### Q31: Which commands do you use to inspect the routing table and forwarding table in Junos?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** Start in the **RIB** and then confirm the **FIB**.

- `show route` lists all routes. An asterisk (`*`) marks the **active** route; `[OSPF/10]` shows protocol and preference.
- `show route 10.1.1.0/24 exact` shows one prefix. `show route 10.1.1.5` shows the best match, and `show route best 10.1.1.5` returns only the active route.
- `show route protocol bgp`, `protocol ospf`, `protocol static` filter by source. `show route table inet.0` or `table CUSTA.inet.0` selects a specific table.
- `show route extensive` shows every attribute, including next hop, AS path, local preference, communities and why a path was chosen or rejected.
- `show route receive-protocol bgp 203.0.113.1` shows what a neighbor sent, and `show route advertising-protocol bgp 203.0.113.1` shows what you advertise.
- `show route hidden` lists routes held in the table but not usable.
- `show route forwarding-table destination 10.1.1.5` shows the FIB entry the PFE uses.

**Junos configuration:**

```
user@mx1> show route 10.1.1.0/24 exact extensive
user@mx1> show route protocol bgp table inet.0
user@mx1> show route forwarding-table destination 10.1.1.5
user@mx1> show route hidden extensive
```

:::accuracy
A route that appears in `show route` is not guaranteed to be forwarding. Always compare with the forwarding table, since a missing or discard next hop in the FIB explains many blackholes.
:::

Hidden routes usually mean the next hop is unresolved, an import policy rejected the route (with `keep all` configured), or an AS-path loop was detected.

### Q32: A BGP session is not Established. How do you troubleshoot it on Junos?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** Work from the transport upward.

1. `show bgp summary` shows state per peer: **Idle**, **Connect**, **Active**, **OpenSent**, **OpenConfirm**, **Established**.
2. `show bgp neighbor 203.0.113.1` shows the last state, last error, and the notification codes exchanged.
3. Check reachability: `ping 203.0.113.1 source 203.0.113.2 rapid`. For loopback peering, confirm the IGP or static route exists and `local-address` matches.
4. Verify TCP port 179 is permitted in both directions, including any `lo0` filter or SRX `host-inbound-traffic` allowing `bgp`.
5. Check configuration consistency: `peer-as` matches, `autonomous-system` is set, `multihop` is configured for eBGP over loopbacks, authentication keys match, and address families match.
6. Look at `show log messages | match bgp` and enable BGP `traceoptions` if needed.

State hints:

- **Idle**: no route to the peer, an administrative stop, or hold-down after repeated failures.
- **Active**: TCP connects fail, usually reachability, a filter or the wrong source address.
- **OpenSent**: the peer does not answer the Open, which is often an AS or capability mismatch.
- Flapping Established: hold timer expiry, MTU problems, or CPU issues.

Once up, confirm routes with `show route receive-protocol bgp ...` and `show route advertising-protocol bgp ...`. Use `clear bgp neighbor 203.0.113.1 soft` to re-apply policy without tearing the session down; a hard clear resets the session and should be used with care.

### Q33: How do you use ping, traceroute and `monitor traffic` effectively, and what are their limits?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:**

**ping** has useful options: `source` sets the source address (essential for testing routing and VPNs), `count`, `rapid`, `size`, `do-not-fragment` (path MTU testing) and `routing-instance` for VRFs.

**traceroute** (also with `source` and `routing-instance`) shows the hop-by-hop L3 path; `no-resolve` speeds up output.

**monitor traffic** is a tcpdump-like capture on the RE:

- `monitor traffic interface ge-0/0/1 no-resolve size 1500 matching "tcp port 179"`
- Stop it with Ctrl+C.
- `write-file` saves the capture to a pcap.

:::accuracy
`monitor traffic` only sees packets sent to or from the **Routing Engine**. It does not capture transit traffic passing through the PFE, so an empty capture does not prove nothing is flowing.
:::

To see transit traffic you use other tools:

- **Port mirroring** (firewall filter action `port-mirror`, or interface mirroring configuration) to a monitoring port.
- A firewall filter with `count` or `log` to confirm that traffic arrives (`show firewall filter NAME`, `show firewall log`).
- **Sampling** (for example Flow or IPFIX) for statistics.
- On SRX, flow traceoptions and `show security flow session`.

**Junos configuration:**

```
user@mx1> ping 10.1.1.1 source 192.0.2.1 count 5 rapid
user@mx1> ping 10.1.1.1 do-not-fragment size 1472
user@mx1> ping 10.1.1.1 routing-instance CUSTA
user@mx1> traceroute 10.1.1.1 no-resolve
user@mx1> monitor traffic interface ge-0/0/1 no-resolve matching "icmp"
```

If ping works but applications fail, test with larger packets for MTU and check for firewall filters or security policies.

### Q34: How do you troubleshoot a traffic flow on an SRX that is being dropped?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** Follow the first-packet path: screen, session, route, zone, policy, NAT.

1. **Check for an existing session**: `show security flow session source-prefix 192.168.10.5 destination-prefix 203.0.113.50`. The output shows in/out tuples, zones, policy ID and timeout. No session means the first packet was dropped or never arrived.
2. **Check the policy decision**: `show security match-policies from-zone trust to-zone untrust source-ip 192.168.10.5 destination-ip 203.0.113.50 protocol tcp destination-port 443 source-port 50000` tells you which policy would match.
3. **Verify zones and routing**: `show route 203.0.113.50`, `show security zones`. A missing route or the interface in the wrong zone is a classic cause.
4. **Check hit counts and screens**: `show security policies hit-count`, `show security screen statistics zone trust`.
5. **Check NAT**: `show security nat source rule all`, and remember destination NAT occurs before the policy.
6. **Use flow traceoptions** as the last resort for exact reasons.

**Junos configuration:**

```
set security flow traceoptions file FLOW-TRACE size 1m
set security flow traceoptions flag basic-datapath
set security flow traceoptions packet-filter PF1 source-prefix 192.168.10.5/32
set security flow traceoptions packet-filter PF1 destination-prefix 203.0.113.50/32
```

Read the result with `show log FLOW-TRACE`, and then **delete the traceoptions** because tracing consumes resources. Also remember to use packet filters to narrow what is traced.

Drop reasons you will see include "no route", "policy denied", "screen", "no session", and "TCP sequence check failed", particularly after asymmetric routing in a cluster.

### Q35: How are software upgrades done on Junos, and what are ISSU and NSSU?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** The standard workflow:

- Copy the package to `/var/tmp` (SCP or `file copy`), check disk space with `show system storage` and `request system storage cleanup`.
- `request system software add /var/tmp/PACKAGE.tgz` installs the image and validates the configuration against it by default (`no-validate` skips this). Then `request system reboot`.
- `request system snapshot` backs up the current boot media. `request system software rollback` returns to the previous installation if needed.
- Confirm with `show version`, then verify protocols, interfaces and sessions.

For dual-RE platforms, upgrade the **backup RE** first, switch mastership with `request chassis routing-engine master switch`, then upgrade the other. This relies on **GRES** and **NSR** or graceful restart.

**ISSU (unified in-service software upgrade)**:

- Dual-RE routers such as MX with GRES and NSR enabled can upgrade with minimal packet loss using `request system software in-service-upgrade`.
- Only certain release combinations and platforms are supported, and some features restrict it.

**NSSU (nonstop software upgrade)**:

- For EX and QFX Virtual Chassis or similar multi-member systems, upgrading members one at a time to preserve forwarding using `request system software nonstop-upgrade`.

SRX chassis clusters have their own in-service procedure (ICU) on supported platforms, otherwise upgrade one node at a time and fail over manually.

:::accuracy
"In-service" does not mean "zero impact". Expect brief loss on some platforms and check release notes and support matrices before promising no downtime. Always have a rollback plan and console access.
:::

:::update
Newer MX models using the host-based (vmhost) architecture use `request vmhost software add` instead of the classic `request system software add`.
:::

### Q36: What are the biggest pitfalls when moving from Cisco IOS to Junos, and how do the two compare?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** The tools are similar, but the **defaults and models** differ.

| Topic | Cisco IOS or IOS XE | Junos |
|---|---|---|
| Config model | Changes are live immediately | Candidate plus **commit**, rollback history |
| Interfaces | `no shutdown` required | Enabled by default, `disable` to shut |
| IP address | On the interface | On a **unit** under a **family** |
| OSPF | `network` statements | Interfaces listed under areas |
| Redistribution | `redistribute` | **Export policy** |
| BGP | `neighbor` commands plus `send-community` | Groups, communities sent by default |
| Route policy | Route-map with implicit deny | Policy with default-policy fall-through |
| ACL | Numbered or named, wildcard masks | Firewall filter, CIDR prefixes, implicit discard |
| Save | `write memory` | `commit` |
| MTU | IP MTU excludes L2 header | Interface MTU **includes** L2 header |

Pitfalls:

- Forgetting `family iso` or `family mpls` on units and wondering why IS-IS or LDP stays down.
- A `lo0` filter that blocks routing protocols.
- BGP advertising nothing because there is no export policy for local routes (Junos advertises only active BGP routes by default).
- iBGP routes learned from an eBGP peer showing as hidden or unusable, because the next hop is not changed by default and the external next hop is not resolvable in the IGP: use `then next-hop self` in an export policy (or advertise the link into the IGP).
- MTU mismatches when matching Cisco and Junos interface MTU values.

**Follow-up questions:** How would you verify an OSPF adjacency issue with MTU on both vendors? What happens to an IOS route-map `permit 10` without a `match` when translated to Junos?

### Q37: Design a multi-tenant data center fabric with EVPN-VXLAN on Juniper. What decisions would you make?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** **Scenario:** 40 racks, 3 tenants, hosts dual-homed, need inter-tenant isolation with controlled external access.

**Architecture perspective:**

- **Topology**: a 3-stage Clos with 4 spines and a leaf per rack, plus 2 border leaves for external connectivity. Keep every leaf equally connected to every spine for ECMP.
- **Underlay**: eBGP per link with a unique ASN per leaf and a shared spine ASN, or an IGP if the team prefers. Advertise only loopbacks. Enable multipath with `multiple-as` and `load-balance per-packet` in a forwarding-table export policy (in practice a per-flow hash). Use /31 links and BFD.
- **Overlay**: eBGP or iBGP EVPN between loopbacks, with spines acting as route servers or route reflectors.
- **Tenancy**: one **VRF** per tenant with its own L3 VNI, VLAN-to-VNI mappings per subnet, and route targets limiting import.
- **Gateways**: **ERB** with an **anycast gateway** and symmetric IRB, which keeps routing at the leaf.
- **Host connectivity**: **ESI-LAG** all-active with LACP, in place of MC-LAG.
- **External**: border leaves connect to firewalls (SRX) or routers, using type-5 routes into the tenant VRFs, with route targets controlling leaking.

**Design considerations:** MTU must account for VXLAN overhead (about 50 bytes, so use jumbo frames fabric-wide); BUM handling via ingress replication or multicast underlay; scale limits of the chosen platform (MAC, route and VNI tables); automation using templates, apply-groups and validation of the underlay before overlay.

**Common mistakes:** inconsistent MTU, missing route targets, forgetting loopback reachability, mixing ESI and LACP IDs, and putting stateful firewalls in an asymmetric path.

### Q38: Design BGP policy for a dual-homed internet edge with a primary and backup ISP on MX.

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** **Scenario:** AS 65001 owns 192.0.2.0/24 (documentation range used as a stand-in for the public block). ISP-A (AS 65100, peer 203.0.113.1) is the primary; ISP-B (AS 65200, peer 198.51.100.1) is the backup.

**Goals:**

- Outbound: prefer ISP-A for all destinations.
- Inbound: attract return traffic through ISP-A and keep ISP-B as backup.
- Safety: never become a transit AS and reject bogons.

**Junos configuration:**

```
set routing-options static route 192.0.2.0/24 discard
set policy-options prefix-list MY-PREFIXES 192.0.2.0/24
set policy-options policy-statement BOGON-FILTER term BOGONS from route-filter 10.0.0.0/8 orlonger
set policy-options policy-statement BOGON-FILTER term BOGONS from route-filter 172.16.0.0/12 orlonger
set policy-options policy-statement BOGON-FILTER term BOGONS from route-filter 192.168.0.0/16 orlonger
set policy-options policy-statement BOGON-FILTER term BOGONS then reject
set policy-options policy-statement ISPA-IN term ALL then local-preference 200
set policy-options policy-statement ISPA-IN term ALL then accept
set policy-options policy-statement ISPB-IN term ALL then local-preference 100
set policy-options policy-statement ISPB-IN term ALL then accept
set policy-options policy-statement ISPA-OUT term MINE from protocol static
set policy-options policy-statement ISPA-OUT term MINE from prefix-list MY-PREFIXES
set policy-options policy-statement ISPA-OUT term MINE then accept
set policy-options policy-statement ISPA-OUT term REST then reject
set policy-options policy-statement ISPB-OUT term MINE from protocol static
set policy-options policy-statement ISPB-OUT term MINE from prefix-list MY-PREFIXES
set policy-options policy-statement ISPB-OUT term MINE then as-path-prepend "65001 65001 65001"
set policy-options policy-statement ISPB-OUT term MINE then accept
set policy-options policy-statement ISPB-OUT term REST then reject
set protocols bgp group ISPA type external
set protocols bgp group ISPA peer-as 65100
set protocols bgp group ISPA import [ BOGON-FILTER ISPA-IN ]
set protocols bgp group ISPA export ISPA-OUT
set protocols bgp group ISPA neighbor 203.0.113.1
set protocols bgp group ISPB type external
set protocols bgp group ISPB peer-as 65200
set protocols bgp group ISPB import [ BOGON-FILTER ISPB-IN ]
set protocols bgp group ISPB export ISPB-OUT
set protocols bgp group ISPB neighbor 198.51.100.1
```

Logic: the import chain falls from BOGON-FILTER to the ISP-specific policy because non-matching routes have no terminating action. Local preference steers outbound; prepending steers inbound. The explicit `REST then reject` term prevents leaking ISP routes (transit).

**Common mistakes:** missing the covering static or aggregate (nothing to export), accepting a default route unintentionally, or relying on prepending when the ISP applies its own local-pref. Add BFD, max-prefix limits and, if the ISP supports it, communities for finer control.

### Q39: Scenario: after a remote change you lose SSH access to a Junos router. How do you recover, and how do you prevent it?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** **Scenario:** an engineer commits a firewall filter on `lo0` over SSH, the session freezes, and the router is unreachable.

**Prevention:** use `commit confirmed 5` for every risky remote change; run `commit check` first; review with `show | compare`; and keep a current **rescue configuration**. Another safeguard is always to add an explicit accept term for management and routing protocols before the final discard.

**Recovery, in order of preference:**

- If `commit confirmed` was used, wait for the timer to expire; the router rolls back automatically and the session returns.
- If it was a plain `commit`, use the **out-of-band** path: console server, or `fxp0` management network (separate from transit traffic and not covered by the in-band filter if designed that way).
- On the console: `configure`, then `rollback 1` and `commit`, or `rollback rescue` and `commit`.
- Use `show system commit` to identify the offending commit and `show | compare rollback 1` to see what changed.
- If the configuration is damaged in a way that blocks login, reboot to the **loader** or recovery mode and use the documented root password recovery and configuration recovery procedure (the exact steps vary by platform).
- If another session's lock blocks you from editing, find it with `show system users` and clear it with `request system logout user NAME`.

**Design considerations:** dedicated management network and console access; AAA with a local fallback account; change windows with peer review; keeping the config in Git and using automation to push validated templates; and logging with `commit comment` so history explains each change.

**Follow-up questions:** What if the rollback files were lost? What does `rollback 0` do compared with `rollback 1`?

### Q40: Scenario: an SRX route-based IPsec VPN to a branch is up but users cannot reach the branch subnet. How do you troubleshoot?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** **Scenario:** HQ SRX (st0.0 in zone `vpn`) and a branch site 192.168.20.0/24. `show security ipsec security-associations` shows the tunnel up, yet HQ users on 192.168.10.0/24 cannot ping branch hosts.

A tunnel that is up proves only that phases 1 and 2 negotiated. Walk the path from HQ users to the branch:

1. **Routing**: `show route 192.168.20.0/24` must show the next hop via `st0.0`. A missing or less specific route (for example default via the internet) sends traffic out in the clear or drops it.
2. **Zone and policy**: traffic from `trust` to `vpn` needs a permit policy, and the reverse direction needs one if the branch initiates connections. Check with `show security match-policies from-zone trust to-zone vpn source-ip 192.168.10.5 destination-ip 192.168.20.5 protocol icmp` and `show security policies hit-count`.
3. **NAT**: make sure source NAT for internet access does not catch VPN-bound traffic; add a more specific rule or no-NAT exemption.
4. **Counters**: `show security ipsec statistics`. Encrypted counters rising but decrypted staying at zero suggests the far end drops or does not route return traffic.
5. **Sessions**: `show security flow session destination-prefix 192.168.20.5` to see whether a session exists and which policy matched.
6. **Remote side**: it must have the mirrored route, policy and any proxy-ID or traffic-selector match; interoperating vendors often need those aligned.
7. **MTU**: if pings work but larger transfers stall, use `do-not-fragment` pings of different sizes and consider `set security flow tcp-mss ipsec-vpn mss 1350`.
8. **Last resort**: flow traceoptions with a packet filter for the two hosts, and IKE or IPsec traceoptions for negotiation issues.

**Common mistakes:** missing static route to `st0.0`, policy only in one direction, overlapping NAT, and a mismatched subnet definition on the peer.
