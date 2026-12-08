<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is Arista EOS and what makes its architecture different from a traditional network operating system?

<!-- q: new=true; section=EOS Fundamentals -->

**Answer:** **Arista EOS (Extensible Operating System)** is the network operating system that runs on Arista switches. It is built on top of a standard **Linux** kernel, so standard Linux tooling, processes and a real shell are available on the box.

Key architectural ideas:
- **Sysdb**: a central, in-memory, state-oriented database. Every feature stores its configuration and operational state there.
- **Agents (processes)**: each protocol or feature (for example the BGP, spanning tree or LACP agents) is a separate Linux process that reads and writes state through Sysdb instead of calling other agents directly.
- **Fault isolation**: because agents are independent processes, one agent can crash and restart without taking down the whole switch, and the rest of the state stays in Sysdb.
- **Single binary image**: one EOS image per release (a **SWI**, with variants such as 32-bit and 64-bit builds) runs across Arista's hardware families, so feature behaviour and the CLI are consistent between a small leaf and a large modular chassis.
- **Extensibility**: **bash**, **Python**, **eAPI**, the **EOS SDK** and event handlers all sit on the same state model.

The design contrasts with monolithic images where one process owns many features and state is passed through private interfaces. A state-oriented model makes streaming telemetry natural, because anything in Sysdb can be observed and exported.

:::accuracy
EOS is not a "custom Linux fork with a Cisco-like CLI bolted on". The CLI is one client of Sysdb, the same as eAPI or a streaming agent.
:::

**Common mistakes:** assuming that dropping to bash is the normal way to configure the switch. Bash is for troubleshooting and tooling; configuration belongs in the EOS CLI or APIs.

### Q2: What are the main ways to extend and automate an EOS switch?

<!-- q: new=true; section=EOS Fundamentals -->

**Answer:** EOS offers several extensibility layers, from simple to deep.

- **CLI scripting and aliases**: command aliases and simple scripts for repeated tasks.
- **bash**: the `bash` command opens a Linux shell, where you can run standard tools, cron-like jobs or your own scripts.
- **Python on-box**: Python is available on the switch, and scripts can call the local **eAPI**.
- **eAPI**: a **JSON-RPC** interface over HTTP(S) that runs CLI commands and returns structured JSON. It is the most common automation path off-box.
- **Event handler** (`event-handler`): runs a configured action when a trigger occurs, such as a log message, an interface state change or a timer. Good for small self-healing or notification tasks.
- **EOS SDK**: a C++/Python/Go style API that lets you write a native agent that subscribes to Sysdb state and reacts to changes. It is the right tool when you need event-driven, low-latency logic.
- **Streaming telemetry**: **gNMI/OpenConfig** and the **TerminAttr** agent export state off the box.
- **Third-party packages**: **extensions** (`.swix` files) can add software to the switch.

Choose the lightest option that solves the problem. A scheduled report belongs off-box with eAPI, a "bounce this port when X is logged" job fits an event handler, and a custom protocol agent needs the SDK.

**Common mistakes:** putting heavy business logic on the switch, which makes it hard to version, test and audit.

### Q3: How does the EOS CLI differ from Cisco IOS in everyday use?

<!-- q: new=true; section=EOS Fundamentals -->

**Answer:** The EOS CLI is deliberately familiar to anyone who has used IOS, but several habits differ.

- **Configuration sessions**: `configure session NAME` opens a private, uncommitted candidate configuration. You can review it with `show session-config diffs` and apply it with `commit`, or throw it away with `abort`.
- **Commit timer**: `commit timer 00:10:00` applies the session but automatically rolls back unless you confirm, which protects against locking yourself out.
- **Diffs**: `show running-config diffs` compares the running configuration with the startup configuration. In a session, `show active` shows the current session content.
- **Structured output**: appending `| json` to many show commands gives machine-readable output.
- **Filters**: `| grep`, `| include`, `| section`, `| begin` and `| nz` (non-zero) work on output; `grep` is a real Linux grep.
- **Linux access**: `bash` drops to a shell, and the file system is standard Linux (flash is mounted as a directory).
- **Diagnostics**: `show tech-support` collects a large bundle for support cases.
- **Default behaviour**: interfaces are routed or switched depending on `switchport` or `no switchport`; many ports are `no shutdown` by default on a clean config.

**Cisco IOS equivalent:** IOS has `configure replace` and `archive` rollback, but the session model in EOS is built in and applies per-user.

**Common mistakes:** editing the running config directly on a production device when a session with a commit timer would have given a safety net.

### Q4: Show an example of using configuration sessions with a commit timer, and why use them?

<!-- q: new=true; section=EOS Fundamentals -->

**Answer:** A **configuration session** is a staging area. Changes are not active until you commit, and several people can have separate sessions at once. With a **commit timer** the change reverts on its own if you do not confirm it, which is the EOS answer to "reload in 10" on IOS.

**Arista EOS configuration:**
```
switch# configure session MGMT-CHANGE
switch(config-s-MGMT-CHANGE)# interface Ethernet10
switch(config-s-MGMT-CHANGE-if-Et10)# description uplink-to-spine2
switch(config-s-MGMT-CHANGE-if-Et10)# exit
switch(config-s-MGMT-CHANGE)# show session-config diffs
switch(config-s-MGMT-CHANGE)# commit timer 00:05:00
```

After the commit the change is live. If you can still reach the switch and the result is correct, confirm it from the session with `commit` (check your EOS version's help for the exact confirm syntax); if not, the timer expires and the previous state returns.

Why use sessions:
- **Safety**: remote-access mistakes self-heal.
- **Review**: you can read the diff before it takes effect.
- **Atomicity**: the session applies as one unit rather than line by line.
- **Automation**: tools such as the Ansible `arista.eos` collection and eAPI can push a session and use the timer as a guard.

`abort` discards a session, and `show configuration sessions` lists the existing ones.

**Common mistakes:** setting a timer that is too short for the change to converge, for example a routing change that needs BGP to re-establish, so the rollback fires before you can verify.

### Q5: Which Arista platform families should an engineer know, and how are they positioned?

<!-- q: new=true; section=EOS Fundamentals -->

**Answer:** At a concept level, Arista hardware falls into a few families. Always check current datasheets for port speeds, buffers and table sizes, as these change with each generation.

| Family | Typical role |
|---|---|
| **7000 series fixed-form-factor** such as 7050, 7060, 7280 | Top-of-rack **leaf**, border leaf, and in smaller fabrics also spine. The 7280 class is known for deeper buffers and larger routing tables, so it is common at the edge and in WAN or peering roles. |
| **7500 and 7800 series modular** | Large **spine** or core chassis with many high-speed line cards and fabric modules. The 7800 series is the newer generation of the modular line. |
| **Campus families** | Access and aggregation switching running EOS, with Arista's Wi-Fi access points managed alongside them (check current documentation for the management model). |

Why it matters in design:
- **Same EOS everywhere**: one image and CLI model across families reduces the operational tax of mixing roles.
- **Buffers**: shallow-buffer platforms suit east-west data centre traffic, while deep-buffer platforms help with speed mismatches, incast and WAN edges.
- **Silicon**: differences in forwarding silicon affect features (for example, certain EVPN or VXLAN routing capabilities), so verify feature support per platform in the release notes.

:::accuracy
"Same image" does not mean "same feature set on every box". EOS is one binary, but each hardware platform enables only what its ASIC supports.
:::

**Common mistakes:** choosing a spine chassis for a small fabric because it is "bigger", or selecting a leaf without checking its VXLAN routing support.

### Q6: What does `show tech-support` collect, and what other EOS tools help in diagnostics?

<!-- q: new=true; section=EOS Fundamentals -->

**Answer:** `show tech-support` runs a long list of show commands and writes the combined output, covering hardware, interfaces, protocols, logs, processes and the running configuration. It is the standard bundle you attach to an Arista TAC case. Redirecting it to a file, for example `show tech-support | gzip > flash:tech.gz`, keeps it manageable; check the exact syntax for your version.

Other diagnostic tools:
- `show logging` and `show logging last N minutes` for events.
- `show processes` and `show agent` style commands (check available forms in your release) to see which agents are running, their CPU use, and restarts.
- `show version` for the model, EOS version, uptime and memory.
- `show environment` for power, cooling and temperature.
- **Core and crash files** under flash and `/var/core`; agent crashes leave evidence there.
- `bash` for Linux tools such as `top`, `tcpdump` on management interfaces, and log files under `/var/log`.
- `show daemon` for configured daemons such as **TerminAttr**.
- **LANZ**, `sflow` and **mirroring** (`monitor session`) for traffic-level analysis.

Process:
- Capture the tech-support **before** you reload or clear counters, since state is lost afterwards.
- Compare against a healthy peer using `show running-config diffs` and consistent show commands.

**Common mistakes:** reloading a misbehaving switch first and then opening a case with no evidence.

### Q7: Explain VLANs, trunks and spanning tree options on EOS.

<!-- q: new=true; section=Switching, MLAG and Routing -->

**Answer:** **VLANs** are created with `vlan 10`, with `name` as an optional label. Ports are access (`switchport mode access`, `switchport access vlan 10`) or **trunk** (`switchport mode trunk`, with `switchport trunk allowed vlan` and optionally a native VLAN).

**Arista EOS configuration:**
```
vlan 10
   name SERVERS
interface Ethernet5
   switchport mode access
   switchport access vlan 10
interface Ethernet49
   switchport mode trunk
   switchport trunk allowed vlan 10,20
```

**Spanning tree** modes on EOS include **MSTP** (the default on many releases), **RSTP**, **rapid-PVST** and a **none** option. Choose with `spanning-tree mode mstp` (or `rapid-pvst`). Concepts:
- **Root placement**: set priority deliberately (`spanning-tree priority` or per-VLAN for rapid-PVST).
- **Edge ports**: `spanning-tree portfast` on host ports and **BPDU guard** to protect them.
- **MLAG peers** act as one logical STP bridge, and the peer-link VLAN is typically excluded from STP.

In a modern **L3 leaf-spine** fabric most or all L2 domains are limited to a rack or an MLAG pair, which shrinks the spanning tree problem and removes blocked links from the uplinks.

:::accuracy
The EOS default is not always the same as the IOS default. Verify with `show spanning-tree` instead of assuming PVST+ behaviour when interoperating with Cisco.
:::

**Common mistakes:** mixing MSTP and rapid-PVST without understanding the boundary behaviour toward a Cisco switch, which can lead to unexpected root election.

### Q8: What is MLAG on Arista, and what are the roles of the peer-link and the heartbeat?

<!-- q: new=true; section=Switching, MLAG and Routing -->

**Answer:** **MLAG (Multi-Chassis Link Aggregation)** lets two switches present themselves as one logical device to a downstream host or switch using a single **LACP port-channel**. The downstream device sees one partner and gets active-active forwarding with no blocked links.

Components:
- **Peer-link**: a port-channel between the two MLAG peers. It carries MLAG control traffic, state sync (MAC addresses, ARP, and so on) and data for hosts that are single-attached or when traffic must cross between the peers.
- **Local interface and peer address**: an SVI (commonly VLAN 4094) in its own VLAN and IP subnet, used for the **MLAG session** between peers.
- **Domain ID**: identifies the pair.
- **Heartbeat**: an optional additional `peer-address heartbeat` over a different path (often the management network) so a peer-link failure can be told apart from a peer failure. It is used to avoid split-brain and is available on newer EOS versions.
- **MLAG system ID**: the shared LACP system ID the pair presents downstream.

Behaviour on failure:
- If the **peer-link** fails but the peer is alive, the secondary peer shuts its MLAG member ports to avoid duplicate forwarding.
- If a peer fails completely, the survivor carries all traffic.

**Common mistakes:** using the peer-link as a thin link, putting it in an STP-forwarded path with the MLAG VLAN allowed on trunks elsewhere, or using a single-link peer-link with no redundancy.

### Q9: Show a basic MLAG configuration with the key verification commands.

<!-- q: new=true; section=Switching, MLAG and Routing -->

**Answer:** The pattern is a dedicated VLAN and SVI, a port-channel peer-link, and the `mlag configuration` block. Each member port-channel on the two peers gets the same `mlag` ID.

**Arista EOS configuration (peer A):**
```
vlan 4094
   trunk group MLAG-PEER
no spanning-tree vlan-id 4094
interface Port-Channel1
   description MLAG-PEER-LINK
   switchport mode trunk
   switchport trunk group MLAG-PEER
interface Vlan4094
   ip address 10.255.255.1/30
mlag configuration
   domain-id POD1
   local-interface Vlan4094
   peer-address 10.255.255.2
   peer-link Port-Channel1
interface Port-Channel10
   switchport mode trunk
   mlag 10
```

Peer B mirrors this with the addresses swapped (`10.255.255.2/30`, `peer-address 10.255.255.1`). Member interfaces of Port-Channel1 use `channel-group 1 mode active`.

Verification:
- `show mlag` for the state (should show state Active, peer-link Up and negotiation status Connected).
- `show mlag detail` for timers and session details, and `show mlag config-sanity` for configuration mismatches between peers.
- `show mlag interfaces` for each member port-channel's status (active-full is the healthy state).
- `show port-channel` and `show lacp` outputs for LACP.

A `reload-delay mlag` setting controls how long after boot the MLAG ports wait before coming up, which avoids black-holing traffic while the peer is still converging.

**Common mistakes:** inconsistent VLAN lists or STP mode between peers, which MLAG flags as a configuration mismatch.

### Q10: How do VARP and VRRP differ for first-hop redundancy on Arista?

<!-- q: new=true; section=Switching, MLAG and Routing -->

**Answer:** Both provide a default gateway that survives a switch failure, but they work differently.

| Aspect | **VRRP** | **VARP (Virtual ARP)** |
|---|---|---|
| Model | Active/standby: one master answers ARP and routes | **Active-active**: both MLAG peers route |
| Virtual MAC | Protocol-defined | One shared MAC configured globally |
| Protocol traffic | VRRP hellos and election | None between peers; relies on MLAG |
| Scope | Any pair of routers | Designed for MLAG pairs |

**VARP** uses a global virtual MAC and a virtual IP on each SVI, while the real SVI addresses differ per peer.

**Arista EOS configuration:**
```
ip virtual-router mac-address 00:1c:73:00:00:99
interface Vlan10
   ip address 10.10.10.2/24
   ip address virtual 10.10.10.1/24
```

The second peer uses a different real address (for example `10.10.10.3/24`) with the same virtual address. Hosts use `10.10.10.1` as the gateway, and either switch forwards the traffic locally, so no hairpin over the peer-link is needed.

In an **EVPN-VXLAN** fabric the same idea is generalised as an **anycast gateway**, where every leaf holds the same virtual IP and MAC.

**Common mistakes:** using the virtual IP as a source for routing protocols or management (it is not a real interface address), or forgetting the global virtual MAC statement.

### Q11: How are OSPF and BGP used on EOS, and when would you choose one over the other?

<!-- q: new=true; section=Switching, MLAG and Routing -->

**Answer:** EOS supports **OSPF**, **IS-IS** and **BGP** with multi-agent routing in which each protocol runs as its own process. In modern data centres **BGP** is the dominant choice for the fabric, while **OSPF** still appears in smaller networks, campus cores and management.

| Factor | **OSPF** | **BGP** |
|---|---|---|
| Convergence scope | Area-based; whole fabric shares a link-state DB | Per-prefix, policy-driven, easy to limit blast radius |
| Policy | Limited | Rich: route-maps, communities, prefix-lists |
| Scale | Tuning needed in large fabrics | Scales well with careful design |
| Overlay | Not for EVPN | Carries **EVPN** and IPv4/IPv6 |

**Arista EOS configuration (eBGP leaf):**
```
router bgp 65101
   router-id 10.0.255.11
   maximum-paths 4 ecmp 4
   neighbor 10.0.1.0 remote-as 65000
   neighbor 10.0.2.0 remote-as 65000
   redistribute connected
```

Points:
- `maximum-paths` enables **ECMP** over the equal-cost spine links.
- `redistribute connected` is commonly restricted with a **route-map** so only loopbacks and chosen subnets are advertised.
- Use **prefix-lists** and route-maps for filtering, and `bfd` for fast failure detection.

If you only need a simple, small network with automatic adjacency, OSPF is acceptable; if you want one protocol for underlay and overlay, choose BGP.

**Common mistakes:** unfiltered `redistribute connected`, which leaks management or link subnets into the fabric.

### Q12: What is BGP unnumbered or RFC 5549 extended next-hop, and why is it attractive in a leaf-spine fabric?

<!-- q: new=true; section=Switching, MLAG and Routing -->

**Answer:** Traditional eBGP underlays need an IPv4 address on every point-to-point link, which is a lot of subnets to plan and track. **BGP unnumbered** removes that: the BGP session runs over the interface's **IPv6 link-local address**, and **RFC 5549 (extended next-hop encoding)** lets the session carry **IPv4 prefixes with an IPv6 next hop**.

Benefits:
- **No point-to-point IPv4 addressing**: fewer addresses to allocate, less documentation, fewer typos.
- **Easier automation**: each link is identical in structure.
- **Cleaner failure behaviour**: the next hop is the neighbour on the link, not a routed address that may remain reachable by another path.

How it is used on EOS:
- The interface enables IPv6 and the router enables IPv6 interface routing.
- The BGP neighbour is configured by interface name rather than by address, and the IPv4 address family is allowed to use IPv6 next hops.
- The exact commands and defaults vary between EOS releases and platforms, so read the current configuration guide before deploying.

Constraints:
- Troubleshooting is slightly harder because tools and monitoring tend to be IPv4-centric.
- All devices in the fabric must support the feature at the chosen release.
- Some operations teams still prefer numbered links for traceroute readability.

:::update
Support for the extended next-hop approach has expanded across EOS releases and platforms. Verify support for your exact hardware and release before standardising on it.
:::

**Common mistakes:** forgetting that loopbacks still need IPv4 addresses, because VTEP and router-id addresses are not unnumbered.

### Q13: How do route maps, prefix lists and BFD fit together in a typical EOS BGP deployment?

<!-- q: new=true; section=Switching, MLAG and Routing -->

**Answer:** They solve three separate problems.

- **Prefix-lists** match IP prefixes (and optionally lengths). They are the building block for "which routes".
- **Route-maps** apply logic and actions to matching routes: permit or deny, set local preference, MED, communities, AS-path prepends, next hop. They are attached to a neighbour inbound or outbound, or to `redistribute`.
- **BFD (Bidirectional Forwarding Detection)** detects forwarding-path failures in sub-second time, so BGP does not wait for hold timers to expire.

**Arista EOS configuration:**
```
ip prefix-list LOOPBACKS seq 10 permit 10.0.255.0/24 eq 32
route-map RM-CONNECTED permit 10
   match ip address prefix-list LOOPBACKS
router bgp 65101
   neighbor 10.0.1.0 remote-as 65000
   neighbor 10.0.1.0 bfd
   redistribute connected route-map RM-CONNECTED
```

Design notes:
- BFD intervals trade speed against false positives; test on your hardware and keep them consistent on both ends.
- Every route-map ends with an implicit deny, so add a final permit when you want "everything else".
- Use **peer groups** to avoid repeating policy.
- Verify with `show ip bgp summary`, `show bfd peers` and `show ip bgp neighbors ... advertised-routes`.

**Common mistakes:** attaching a route-map that matches nothing, which silently blocks all redistribution.

### Q14: Explain LACP port-channels on EOS and the difference between static, active and passive modes.

<!-- q: new=true; section=Switching, MLAG and Routing -->

**Answer:** A **port-channel** bundles several physical links into one logical interface, giving more bandwidth and redundancy. Members join with `channel-group N mode ...`.

- **active**: the switch sends LACP PDUs and negotiates; this is the recommended mode.
- **passive**: it only replies to LACP PDUs from the other side. Two passive sides never form a bundle.
- **on**: static bundling with no protocol. Mistakes are not detected, so it is best avoided except where required.

**Arista EOS configuration:**
```
interface Ethernet1
   channel-group 10 mode active
interface Ethernet2
   channel-group 10 mode active
interface Port-Channel10
   switchport mode trunk
```

Concepts:
- **Hashing**: traffic is distributed per flow using header fields, so a single flow stays on one link.
- **LACP timers**: a fast rate gives quicker failure detection at the cost of more PDUs.
- **Minimum links**: `port-channel min-links` takes the bundle down if too few members remain.
- **LACP fallback**: lets a member act as a normal port when no PDU is received, useful for ZTP and PXE boot of servers.

Verification: `show port-channel summary` (or `show port-channel`), `show lacp neighbor`, `show interfaces status`.

**Common mistakes:** mismatched speeds or VLAN settings between members, and using the "on" mode where a miscabled link then silently joins the bundle.

### Q15: Describe a layer-3 leaf-spine design with an eBGP underlay and how it scales.

<!-- q: new=true; section=Leaf-Spine and EVPN-VXLAN -->

**Answer:** In a **leaf-spine** fabric every leaf connects to every spine, and servers connect only to leaves. All inter-switch links are **routed**, so there is no spanning tree between tiers and traffic spreads over many equal-cost paths with **ECMP**.

**Underlay with eBGP**:
- Each link is a point-to-point eBGP session.
- Leaves advertise their loopbacks (router-ID and **VTEP** address) and connected networks as required.
- Spines simply re-advertise, offering ECMP to every other leaf.

**ASN design options:**
| Option | Notes |
|---|---|
| **Shared spine ASN, unique ASN per leaf (or per rack/MLAG pair)** | Simple loop prevention, with the spine seeing each leaf as a different AS. Very common in AVD-style designs. |
| **Unique ASN per spine and per leaf (or per MLAG pair)** | Avoids any shared-ASN loop-prevention issues, at the cost of more ASNs to manage. |
| **iBGP with route reflectors** | Possible, but eBGP is simpler to reason about and gives per-path policy. |

Scaling:
- **Horizontal**: add leaves for ports and spines for bandwidth.
- **Oversubscription**: leaf downlink to uplink capacity ratio, for example 3:1 for general-purpose and closer to 1:1 for storage or AI, is a design choice.
- **Super-spine** layers (5-stage Clos) extend the design across pods.

Using **maximum-paths** and consistent policy keeps behaviour predictable.

**Common mistakes:** giving all leaves the same ASN without `allowas-in`-style workarounds, which breaks loop prevention rules and causes missing routes.

### Q16: What problem does VXLAN solve, and what are the VTEP and VNI?

<!-- q: new=true; section=Leaf-Spine and EVPN-VXLAN -->

**Answer:** **VXLAN** is a tunnel that carries Layer 2 frames inside UDP/IP packets, so a VLAN can be stretched across a routed underlay. It addresses the limit of 4094 VLANs (the VNI is 24 bits) and removes the need for spanning tree between racks.

Terms:
- **VTEP (VXLAN Tunnel Endpoint)**: the device that encapsulates and decapsulates. On Arista it is typically the leaf, using a loopback as its source address.
- **VNI (VXLAN Network Identifier)**: the 24-bit segment ID. A **L2 VNI** maps to a VLAN and a **L3 VNI** maps to a VRF.
- **Encapsulation**: the original Ethernet frame gets a VXLAN header, then UDP (destination port 4789) and an outer IP header.

**Arista EOS configuration:**
```
interface Vxlan1
   vxlan source-interface Loopback1
   vxlan udp-port 4789
   vxlan vlan 10 vni 10010
```

Remote VTEP discovery can be static (head-end replication lists) or, preferably, dynamic through **BGP EVPN**.

Because VXLAN adds around 50 bytes of overhead, the underlay **MTU** must be larger than the host MTU, commonly with jumbo frames of 9000 or more in the fabric.

**Common mistakes:** forgetting the MTU increase, so large packets are dropped or fragmented, and using non-routable or duplicate VTEP loopbacks.

### Q17: How does BGP EVPN work as the VXLAN control plane, and what are the route types 2, 3 and 5?

<!-- q: new=true; section=Leaf-Spine and EVPN-VXLAN -->

**Answer:** **EVPN** is an address family in MP-BGP that distributes MAC, IP and VTEP information, replacing flood-and-learn with a control plane. Leaves learn local MACs, advertise them over BGP, and other leaves install them as remote entries.

Key route types:
- **Type 2 (MAC/IP advertisement)**: a host MAC, optionally with its IP. This enables unicast forwarding, ARP suppression and mobility.
- **Type 3 (inclusive multicast)**: each VTEP announces which VNIs it participates in, building the head-end replication list for BUM traffic.
- **Type 5 (IP prefix)**: advertises routed prefixes in a VRF, used to inject external or summarised networks.
- **Type 1 and 4**: Ethernet auto-discovery and Ethernet segment routes, used for **multihoming**.

**Arista EOS configuration:**
```
router bgp 65101
   neighbor SPINE-EVPN peer group
   neighbor SPINE-EVPN ebgp-multihop 3
   neighbor SPINE-EVPN send-community extended
   address-family evpn
      neighbor SPINE-EVPN activate
   vlan 10
      rd 10.0.255.11:10010
      route-target both 10010:10010
      redistribute learned
```

Each **MAC-VRF** (per VLAN) and **IP-VRF** (per tenant) has a **route distinguisher** and **route targets** that control import and export.

Typical topology: EVPN sessions run between leaf loopbacks and spine (or route-server) loopbacks, often multihop eBGP, separate from the underlay sessions.

**Common mistakes:** not activating the neighbour under `address-family evpn`, or mismatched route targets, which make routes appear in the BGP table but never in the VXLAN tables.

### Q18: Explain symmetric IRB and the anycast gateway in an EVPN fabric.

<!-- q: new=true; section=Leaf-Spine and EVPN-VXLAN -->

**Answer:** **IRB (Integrated Routing and Bridging)** means a leaf both bridges within a VLAN and routes between VLANs and VRFs.

- **Anycast gateway**: every leaf serving a VLAN has the same gateway IP and virtual MAC on its SVI, so a host's default gateway is always local, and a moving VM keeps the same gateway.
- **Asymmetric IRB**: the ingress leaf routes and bridges, and the egress leaf only bridges. Every leaf needs every VLAN and VNI, which does not scale well.
- **Symmetric IRB**: both ingress and egress leaves route. Traffic between subnets uses a shared **L3 VNI** per VRF, so a leaf only needs the VLANs it hosts locally plus the VRF's L3 VNI. This is the standard on Arista.

**Arista EOS configuration (excerpt):**
```
ip virtual-router mac-address 00:1c:73:00:00:99
interface Vlan10
   vrf TENANT-A
   ip address virtual 10.10.10.1/24
interface Vxlan1
   vxlan vrf TENANT-A vni 50001
```

Flow: host A in VLAN 10 sends to its local gateway, the ingress leaf routes into the VRF and encapsulates with the L3 VNI toward the egress VTEP, which routes into VLAN 20 and delivers. Type 2 routes with IP info and Type 5 routes provide the reachability.

**Common mistakes:** inconsistent virtual MAC or gateway IP between leaves, or missing the VRF L3 VNI mapping so inter-subnet traffic is dropped.

### Q19: How do MLAG and VXLAN work together, and what is the shared VTEP?

<!-- q: new=true; section=Leaf-Spine and EVPN-VXLAN -->

**Answer:** Servers dual-attached to an **MLAG** pair need both peers to forward for them. In VXLAN, remote VTEPs need one address to tunnel to for those hosts. The solution is a **shared (virtual) VTEP IP**: both MLAG peers use the same secondary loopback address as the VXLAN source, so the pair looks like a single VTEP to the rest of the fabric.

**Concept:**
- Each peer has a unique loopback for BGP and management.
- A second loopback (the VTEP address) is the same on both peers and is the **vxlan source-interface**.
- The underlay advertises that address from both peers, so remote leaves ECMP towards both.
- Both peers advertise EVPN routes with the same VTEP as next hop, and MLAG syncs MAC state between them.

**Arista EOS configuration (excerpt):**
```
interface Loopback1
   description VTEP-SHARED
   ip address 10.0.250.11/32
interface Vxlan1
   vxlan source-interface Loopback1
```

Both peers carry the same `10.0.250.11/32` on Loopback1.

Design considerations:
- The peer-link carries traffic when a host is reachable only through one peer.
- If you do not need MLAG in your design, **EVPN multihoming with ESI** (an Ethernet Segment Identifier) can give active-active attachment using standards-based routes instead of a proprietary peer-link. Platform and release support varies, so verify it.
- Keep MLAG health in the monitoring plan, because MLAG faults can look like VXLAN problems.

**Common mistakes:** using different VTEP addresses on the two peers, which breaks Type 2 next-hop consistency.

### Q20: What is EVPN multihoming with ESI, and how does it compare with MLAG?

<!-- q: new=true; section=Leaf-Spine and EVPN-VXLAN -->

**Answer:** **EVPN multihoming** allows a host or switch to connect to two or more leaves with a LAG, using EVPN routes instead of a dedicated peer-link between the leaves.

Concepts:
- **ESI (Ethernet Segment Identifier)**: a 10-byte identifier shared by all links that attach the same customer device. Leaves that share an ESI form an **Ethernet segment**.
- **LACP system ID**: all leaves in the segment present the same one so the device sees one partner.
- **Designated forwarder (DF) election**: Type 4 routes choose which leaf forwards BUM traffic into the segment, avoiding duplicates.
- **Split horizon and aliasing**: Type 1 routes allow remote leaves to load-balance to every leaf in the segment even before they learn the MAC from each one.

| Aspect | **MLAG** | **EVPN ESI multihoming** |
|---|---|---|
| Pairing | Exactly two peers | More than two leaves possible in principle |
| Peer-link | Required | None |
| Sync mechanism | Proprietary MLAG protocol | Standard BGP EVPN |
| Maturity and support | Long-established | Newer; platform and release dependent |

Both are valid. MLAG is simpler to explain and troubleshoot and is the most common deployment, while ESI suits designs that want a pure standards-based control plane.

:::update
EVPN multihoming support and exact configuration differ by platform and EOS release. Check the current feature matrix before committing to it.
:::

**Common mistakes:** mixing MLAG and ESI on the same server pair, or deploying ESI on platforms that do not support it.

### Q21: What is the role of the spine and border leaf in an EVPN fabric, and how do you connect to external networks?

<!-- q: new=true; section=Leaf-Spine and EVPN-VXLAN -->

**Answer:** In a standard design the **spine** is a pure transit layer. It provides IP connectivity between leaf loopbacks and often acts as the **EVPN route server**, passing EVPN routes between leaves without being a VTEP itself.

**Border leaf** (or service leaf) roles:
- Connects the fabric to firewalls, WAN routers, Internet or other data centres.
- Peers with external routers over a VRF-aware routing protocol (typically eBGP per VRF).
- Injects external prefixes into the fabric as **EVPN Type 5** routes and advertises tenant prefixes outward.

Typical patterns:
- **VRF-lite handoff**: one subinterface and BGP session per VRF towards the external device.
- **Firewall insertion**: traffic between VRFs is steered through a firewall on the border leaf.
- **Data-centre interconnect (DCI)**: separate fabrics are connected by EVPN gateways or by stitching at the border.
- **Default route**: the border leaf advertises a default into the tenant VRFs.

**Arista EOS configuration (excerpt):**
```
router bgp 65101
   vrf TENANT-A
      rd 10.0.255.21:50001
      route-target import evpn 50001:50001
      route-target export evpn 50001:50001
      neighbor 192.0.2.2 remote-as 65200
```

Design considerations: use dedicated border leaves for resilience, filter what is advertised, and size border links for north-south load.

**Common mistakes:** placing external connectivity on regular leaves, which makes policy and capacity management difficult.

### Q22: How would you calculate and tune oversubscription in a leaf-spine fabric?

<!-- q: new=true; section=Leaf-Spine and EVPN-VXLAN -->

**Answer:** **Oversubscription** is the ratio of leaf downlink (server-facing) bandwidth to leaf uplink (spine-facing) bandwidth.

**Worked example (illustrative numbers):** a leaf with 48 server ports at 25G and 6 uplinks at 100G has 1200G down and 600G up, which is **2:1**. With 4 uplinks it is 3:1.

Factors:
- **Number of spines** equals the uplinks per leaf in a simple fabric, so more spines lowers the ratio and raises resilience.
- **Workload**: general virtualisation tolerates 3:1 or more, storage and big data prefer closer to 1:1 or 2:1, and AI training fabrics often target non-blocking.
- **Failure behaviour**: losing one spine in a four-spine fabric reduces uplink capacity by 25 percent, so size for the degraded state.
- **Port speed mix**: faster uplinks than downlinks avoid flow-level collisions on a single link.
- **Hashing**: ECMP is per flow, so a few large flows can still hit one link; look at flow sizes and entropy.

Design guidance:
- Start from application requirements and traffic matrix, then size.
- Leave **spine port headroom** for growth, because adding a spine or pod is easier than re-cabling.
- Monitor with **LANZ**, interface counters and streaming telemetry rather than guessing.
- Buffers matter too: shallow buffers cope with east-west bursts less well when many senders target one receiver (incast).

**Common mistakes:** quoting one ratio for the whole network when the border leaf and storage leaf need different ratios.

### Q23: How does eAPI work, and how do you enable it?

<!-- q: new=true; section=Automation and Telemetry -->

**Answer:** **eAPI** is an HTTP(S) JSON-RPC interface that executes EOS CLI commands and returns results, optionally as JSON. Clients POST to the `/command-api` endpoint with a request that lists commands and the desired output format (`json` or `text`).

**Arista EOS configuration:**
```
management api http-commands
   protocol https
   no shutdown
```

Notes:
- Use **HTTPS** with a proper certificate in production; the HTTP option is for labs.
- Access is controlled by the switch's normal **AAA** and can be limited to a management VRF.
- The same commands you type are the ones you send, which makes it easy to prototype in the CLI first.
- Configuration changes can be sent as a list that begins with `enable` and `configure`, and may use **configuration sessions** for safe commits.
- Output from show commands comes as structured JSON, avoiding screen scraping.

A request looks like a JSON body with fields such as `jsonrpc`, `method: runCmds`, `params` containing `version`, `cmds` and `format`, and an `id`.

Strengths: structured data, no SSH parsing, and wide library support. Limitations: the JSON schema of a command can change between EOS releases, so tests should pin the version.

**Common mistakes:** leaving eAPI on HTTP or exposed on a non-management VRF without an access list.

### Q24: Compare pyeapi, Netmiko and the Ansible arista.eos collection for EOS automation.

<!-- q: new=true; section=Automation and Telemetry -->

**Answer:** All three can configure and query EOS, but they sit at different levels.

| Tool | Transport | Strength | Typical use |
|---|---|---|---|
| **pyeapi** | eAPI over HTTP(S) | Python client with structured responses and helper APIs for common objects (VLANs, interfaces) | Custom scripts, validation tooling |
| **Netmiko** (`device_type="arista_eos"`) | SSH | Works anywhere SSH works, simple screen-based workflows | Quick tasks, mixed-vendor scripts |
| **Ansible `arista.eos`** | `network_cli` (SSH) or `httpapi` (eAPI) | Idempotent modules, inventories, roles, and check mode | Repeatable configuration management |

Points:
- **eAPI** based tools get JSON back; SSH tools parse text.
- Ansible modules such as `eos_config` push configuration lines, and `eos_facts` gather device information. Using the `httpapi` connection with `ansible_network_os=arista.eos.eos` takes advantage of eAPI and sessions.
- For larger designs, avoid hand-writing per-device configs. Generate them from a data model (see **AVD**) and use the above tools only as the delivery mechanism.
- Add **pre-checks and post-checks** so a playbook validates BGP, MLAG and EVPN state after a change.

**Common mistakes:** treating Netmiko screen scraping as a source of truth, or running Ansible against the running config with no check mode and no backups.

### Q25: What is Arista Validated Designs (AVD) and how does the workflow operate?

<!-- q: new=true; section=Automation and Telemetry -->

**Answer:** **AVD (Arista Validated Designs)** is an open-source **Ansible collection** (`arista.avd`) that turns a structured, high-level description of a network into device configuration and documentation, following Arista-tested design patterns.

Workflow:
- **Inventory and variables**: you describe the fabric in YAML, for example node types (spine, leaf), ASNs, IP pools, VLANs, VRFs and tenant networks.
- **`eos_designs` role**: converts this high-level input into a per-device structured configuration model.
- **`eos_cli_config_gen` role**: renders that model into EOS CLI text and generates Markdown documentation.
- **Deployment**: either push with an eAPI-based role to the switches, or upload to **CloudVision** through its AVD roles so changes pass through Change Control.
- **Validation**: roles such as `eos_validate_state` check the resulting network (for example BGP and MLAG state) after deployment.

Benefits:
- **Consistency**: every leaf is built from the same logic.
- **Version control**: the intent lives in Git, so changes have reviews and history.
- **Speed**: adding a leaf or a VLAN is a few lines of data.
- **Testing**: AVD can be used with virtual labs to validate before production.

The exact role names and variables change between AVD releases, so follow the current documentation and pin versions.

**Common mistakes:** hand-editing generated configs, which creates drift from the data model.

### Q26: Explain streaming telemetry on EOS with TerminAttr, gNMI and OpenConfig.

<!-- q: new=true; section=Automation and Telemetry -->

**Answer:** Instead of polling counters with **SNMP**, EOS can **stream** state changes. Because all state lives in **Sysdb**, a streaming agent can subscribe and send only changes.

- **TerminAttr**: Arista's streaming agent. It sends the switch's state to **CloudVision** (and can also send to other collectors) over **gRPC**.
- **gNMI**: a standard gRPC-based interface for subscribing to and setting data. EOS can expose a gNMI server for external collectors.
- **OpenConfig**: vendor-neutral YANG models used as the data schema, supported alongside Arista's native paths.
- **Subscription modes**: **stream** (on change or sampled) or **once/poll**.

**Arista EOS configuration (outline for a gNMI server):**
```
management api gnmi
   transport grpc default
```

Check the current EOS documentation for the transport options, the required certificates, and the OpenConfig agent settings.

Benefits:
- **Timeliness**: event-driven, with per-second or faster visibility.
- **Efficiency**: change-only updates cost less than periodic full polls.
- **Rich data**: includes interface counters, BGP state, hardware tables and environment.
- **Pipeline**: collectors such as Telegraf, Prometheus exporters or Kafka can sit between the switch and a time-series database.

**Common mistakes:** streaming every path at high frequency, which burdens both the switch and the collector.

### Q27: What are sFlow and LANZ, and how do they complement streaming telemetry?

<!-- q: new=true; section=Automation and Telemetry -->

**Answer:** They give visibility that counters alone cannot.

- **sFlow**: a sampling technology. The switch samples one in N packets and exports headers and interface counters to a collector. It reveals who talks to whom (top talkers, application mix) without per-flow state. It is configured with a source, collector destination and sample rate, and then enabled with `sflow run`.
- **LANZ (Latency Analyzer)**: Arista's feature that reports **queue depth** and congestion events in near real time, so you can catch **microbursts** that average interface counters hide. A link that shows 20 percent utilisation over a minute may still drop packets during a 2-millisecond burst. LANZ records when a queue crosses configured thresholds, and can stream records to a collector.
- **Streaming telemetry**: provides state and counters over time via **TerminAttr** or gNMI.

How they fit:
- Use **telemetry** for baselines and alerts (interface errors, BGP state, utilisation).
- Use **sFlow** to explain traffic composition.
- Use **LANZ** when applications complain about latency or drops yet utilisation looks fine.

Support for LANZ and its thresholds is platform-specific, so confirm on the target hardware.

**Common mistakes:** setting a very low sFlow sample rate on high-speed links, which loads the CPU, or ignoring queue drops because link utilisation looks low.

### Q28: What is Zero Touch Provisioning on EOS, and how does the process flow?

<!-- q: new=true; section=Automation and Telemetry -->

**Answer:** **ZTP (Zero Touch Provisioning)** lets a new or factory-reset switch configure itself on first boot without a console session.

Typical flow:
- **Boot**: the switch has no startup configuration and enters ZTP mode.
- **DHCP**: it requests an address on the management interface. The DHCP response carries an option pointing to a **bootstrap** script or URL (the exact option is documented in the EOS guide).
- **Bootstrap**: the switch downloads and runs the script. In a **CloudVision** deployment the script is served by CloudVision. It sets up the management settings and the **TerminAttr** agent with an onboarding token, so the device registers.
- **Registration**: the device appears in CloudVision inventory, and is assigned its configuration and image through the configured workflow.
- **Configuration and upgrade**: CloudVision pushes the configuration and, if required, a different EOS image, often within a change.
- **Done**: the switch leaves ZTP mode and continues streaming.

Without CloudVision, a DHCP and HTTP/TFTP server can supply a configuration or script directly, which is useful for labs and for building a custom flow with Ansible.

Requirements and caveats:
- The management network, DHCP relay and DNS must be reachable.
- Plan for secure bootstrap, because tokens are credentials.
- `zerotouch cancel` leaves ZTP mode, and `zerotouch` commands can reset it on a device; verify syntax in your release.

**Common mistakes:** a DHCP scope without the right option, or a device that cannot reach CloudVision because of firewall rules or a missing proxy setting.

### Q29: What is CloudVision, and how do the on-premises CVP and CVaaS options differ?

<!-- q: new=true; section=CloudVision Fundamentals -->

**Answer:** **CloudVision** is Arista's network management, automation and telemetry platform. It provides inventory, configuration management, change control, image management, historical state and analytics for Arista devices.

**Delivery models:**
| Model | Description |
|---|---|
| **CVP (on-premises)** | Runs as a virtual machine or appliance cluster in your own data centre. You control upgrades, storage, retention and network placement. |
| **CVaaS (CloudVision as-a-Service)** | Arista-hosted SaaS. Devices stream to the cloud endpoint, and Arista operates the platform. |

Trade-offs:
- **Control and compliance**: on-prem suits air-gapped or strictly regulated sites. CVaaS requires outbound connectivity from devices to the service.
- **Operations**: CVaaS removes patching, capacity planning and backups of the platform. On-prem needs sizing for the device count and state retention.
- **Features**: new features commonly arrive on CVaaS first, with on-prem following through releases.
- **Connectivity**: devices connect outbound over **gRPC** (TLS), and CVaaS uses token-based onboarding.

Both use the same core ideas: a streaming agent on the switch, a central **NetDB** state store, and an API surface.

Licensing, scale limits and the feature set differ by release, so verify against current Arista documentation.

**Common mistakes:** choosing on-prem and under-sizing the cluster, or choosing CVaaS without checking that management VRFs can reach the cloud endpoints.

### Q30: Explain CloudVision's architecture: TerminAttr, NetDB and the streaming model.

<!-- q: new=true; section=CloudVision Fundamentals -->

**Answer:** CloudVision is built around **state streaming** instead of polling.

- **TerminAttr** is an agent on each EOS device. It subscribes to the device's **Sysdb** state and streams changes over a secure **gRPC** connection to CloudVision.
- **NetDB** is the CloudVision database. It stores the streamed state as a **time-series**, so each change is recorded with a timestamp, creating a complete history of the network.
- **No polling**: updates are pushed when state changes, so CloudVision does not need to repeatedly query devices. This lowers load and increases accuracy.
- **Applications on top**: dashboards, **Events**, **Change Control**, compliance and analytics all read the same data store.
- **APIs**: the same data is accessible through the **resource APIs**, which clients can query or subscribe to.

**Benefits:**
- **Time-travel**: you can view what the network looked like at a past moment, for example before an outage.
- **Scale**: the model avoids per-device polling cycles.
- **Single source of state**: both the user interface and external tools use the same data.

**Arista EOS configuration (TerminAttr, placeholders):**
```
daemon TerminAttr
   exec /usr/bin/TerminAttr -cvaddr=cv.example.com:443 -cvauth=token,/tmp/token -cvvrf=MGMT -taillogs
   no shutdown
```

The accepted flags and endpoints differ between on-prem and CVaaS and between versions, so use the onboarding instructions that your CloudVision instance generates.

**Common mistakes:** thinking CloudVision polls devices with SNMP, which makes troubleshooting look in the wrong places.

### Q31: What is time-travel (historical state) in CloudVision, and how is it used?

<!-- q: new=true; section=CloudVision Fundamentals -->

**Answer:** Because **NetDB** stores state as a time-series of changes, CloudVision can reconstruct how a device or the network looked at an earlier point in time. This is often called **time-travel** or a **timeline** view.

What it enables:
- **Post-incident analysis**: look at the interface state, BGP neighbours, routing table entries, configuration and logs at the moment of an outage, even after the problem cleared.
- **Change correlation**: line up a configuration change, a software upgrade or a link flap with the symptom.
- **Audit**: show what the configuration and state were during a compliance window.
- **Configuration diff**: compare the running configuration at two points in time.
- **Capacity trends**: view interface and resource usage over the retention period.

How you would use it in practice:
- A user reports a 10-minute application failure yesterday. Open the timeline for the relevant leaf, scroll to that period, and check events, interface errors and routing changes.
- Compare the state before and after a Change Control execution to verify the intended result.

Limits:
- History depth depends on the **retention** and storage allocated (on-prem) or on service settings (CVaaS), so check the current documentation.
- It only has data for devices that were streaming at the time, so a device with a broken TerminAttr agent has a gap.

**Common mistakes:** assuming history exists for all data types and unlimited periods, or forgetting clock synchronisation, which makes timestamps misleading when you compare logs.

### Q32: What are configlets, containers and tags, and how do Studios and Workspaces change that model?

<!-- q: new=true; section=CloudVision Fundamentals -->

**Answer:** **Legacy provisioning model (Network Provisioning):**
- **Configlet**: a snippet of configuration (static text), or a **Configlet Builder** (a script that generates configuration from inputs).
- **Container hierarchy**: devices sit in a tree of containers (for example region, site, role). Configlets attached to a container apply to every device below it, and device-level configlets add specifics.
- **Task**: when assignments change, CloudVision creates tasks that you review and execute, normally through Change Control.
- **Tags**: labels used for grouping and search.

**Newer model: Studios and Workspaces:**
- **Studios** are structured, input-driven workflows: you enter data in forms or through an API, and the studio generates configuration for the devices in scope. Examples include inventory and topology, a L3 leaf-spine design, and campus-oriented studios.
- **Workspaces** are isolated change areas. You make studio edits in a workspace, review the proposed configuration and the diff, and then submit it as a **Change Control**. This behaves like a branch and merge.
- **Tags** drive scoping and assignment in the newer model.

:::update
Arista has been moving from the container and configlet workflow to Studios and Workspaces. Menu names, which model is the default, and whether the older workflow is still present depend on the CloudVision release. Check current Arista documentation instead of relying on this summary for exact paths.
:::

**Common mistakes:** mixing both models on the same devices without a plan, which leads to confusion over which system owns the configuration.

### Q33: How do you onboard a device into CloudVision?

<!-- q: new=true; section=CloudVision Fundamentals -->

**Answer:** Onboarding means getting a switch to register with CloudVision so it appears in inventory and starts streaming.

Common paths:
- **Zero Touch Provisioning**: a new switch boots, gets DHCP, downloads the bootstrap from CloudVision, and registers automatically. This is the standard approach for new equipment.
- **Token-based onboarding for existing devices**: generate an **enrolment token** in CloudVision, copy it to the switch, and configure the **TerminAttr** daemon to use it. This is the approach for brownfield switches, or for CVaaS.
- **Automation**: AVD or scripts can render the same TerminAttr settings and tokens into the configuration.

**Arista EOS configuration (placeholders only):**
```
daemon TerminAttr
   exec /usr/bin/TerminAttr -cvaddr=apiserver.cv.example.com:443 -cvauth=token,/tmp/token -cvvrf=MGMT -taillogs
   no shutdown
```

Steps in order:
- Confirm **management connectivity**, DNS, NTP and the right VRF on the switch.
- Allow outbound traffic from the switch to CloudVision on the documented port (for example HTTPS 443 for CVaaS; on-prem ports vary by release).
- Apply the token and daemon configuration.
- Accept or approve the device in CloudVision if the workflow requires it, and assign it to the right container or studio inventory.

Tokens are short-lived credentials, so treat them as secrets and never commit them to Git.

**Common mistakes:** an expired token, the wrong VRF in `-cvvrf`, or a clock that is far off, which fails TLS validation.

### Q34: How does Change Control work in CloudVision?

<!-- q: new=true; section=CloudVision Operations -->

**Answer:** **Change Control** is CloudVision's mechanism for applying changes to the network in an organised, auditable way.

Core ideas:
- **Change**: a set of actions, such as pushing configuration, upgrading an image, or running a script, ordered into stages and steps. Changes come from provisioning tasks, from a Workspace submission, or are created manually.
- **Review**: someone inspects the proposed configuration diff and the affected devices before execution.
- **Approval**: a separate approver can be required, so the author does not approve their own change. This depends on role and configuration.
- **Scheduling and execution**: run immediately or at a set time. Steps can execute in series or in parallel, and actions can be placed in a sequence, for example upgrading one MLAG peer, waiting, then the other.
- **Pre- and post-change checks**: snapshots of state (for example BGP neighbours or interface status) can be captured before and after, so you can compare.
- **Rollback**: when a change fails or the result is wrong, you can revert the change, depending on the type of action. Not every action is simple to reverse, for example a software upgrade needs a planned reversion.
- **Audit**: who approved and executed what, and when.

Why it matters: it replaces ad hoc SSH changes with a documented pipeline and works well with **AVD** or Studios because those tools produce a reviewable diff.

Exact capabilities and names depend on the release.

**Common mistakes:** approving changes without reading the diff, or building one huge change with no staging, so a failure affects the whole fabric.

### Q35: How do compliance, configuration drift and image management work in CloudVision?

<!-- q: new=true; section=CloudVision Operations -->

**Answer:** CloudVision continuously compares what the devices run with what it expects.

**Compliance and drift:**
- CloudVision knows each device's **designed configuration** (from configlets or studios) and sees the **running configuration** through streaming.
- If someone changes the device directly through the CLI, the two diverge, and CloudVision flags the device as **out of compliance** and shows a diff.
- You can then reconcile by reverting the device to the designed configuration, or by accepting the change into the design.

**Image management:**
- Software images (the **SWI** files) are uploaded to CloudVision and assigned to devices or groups.
- Upgrades are executed through **Change Control**, so they can be staged, scheduled and approved.
- CloudVision tracks the running version against the assigned target, and can flag devices on a non-compliant version.
- Related items such as TerminAttr and EOS extensions can also be managed.

**Operational tips:**
- Upgrade **MLAG pairs** one peer at a time and verify MLAG and BGP health between them, using change stages with checks.
- Use **maintenance** practices such as draining traffic (for example with BGP graceful shutdown or maintenance mode features, where supported) before reload.
- Keep a tested rollback image on the switch.

:::accuracy
EOS upgrade approaches vary. Some platforms and features offer an accelerated or hitless process, but "ISSU" claims need careful verification for the specific platform, feature set and release. Assume a reload with a traffic drain unless the documentation says otherwise for your design.
:::

**Common mistakes:** upgrading both MLAG peers in the same step.

### Q36: What are CloudVision Events and analytics, and how do they support operations?

<!-- q: new=true; section=CloudVision Operations -->

**Answer:** Because CloudVision receives continuous state, it can generate **events** and analytics without extra polling.

- **Events**: notable conditions such as an interface going down, a BGP neighbour flap, an MLAG state change, high CPU, a configuration change, or a device that has stopped streaming. Events carry severity and context, and can be acknowledged and filtered.
- **Notifications**: events can be forwarded to e-mail, webhooks or incident tools, depending on release.
- **Dashboards and topology**: overview of device health, fabric topology and interface utilisation.
- **Historical view**: through time-travel you open an event and see the surrounding state.
- **Fabric-level insights**: network-wide views such as traffic, latency and flows, available in specific analytics features and licences. Check the current product documentation for the exact names and capabilities.
- **Compliance views**: show devices out of configuration or software compliance.

Operational workflow:
- Use events as the **first signal**, then jump to device or interface detail, then to the timeline.
- Tune event rules to reduce noise, and route critical ones to the on-call system.
- Combine with **Change Control** records, so an event can be matched to a recent change.

**Common mistakes:** leaving all events at default thresholds, which causes alert fatigue, or not monitoring "device not streaming", which hides gaps in visibility.

### Q37: How do you secure CloudVision access with RBAC, AAA and the APIs?

<!-- q: new=true; section=CloudVision Operations -->

**Answer:** CloudVision provides several layers of access control.

- **RBAC (role-based access control)**: users get roles that limit what they can view or do, for example read-only, operator, network admin, or change approver. Roles can be scoped, so a team sees only its devices where the release supports scoping.
- **External authentication**: integrate with **TACACS+**, **RADIUS**, **LDAP** or **SAML** single sign-on, so identities come from the corporate directory and **MFA** applies. Local accounts are kept as break-glass.
- **Separation of duties**: author and approver roles in **Change Control** can be separate.
- **Audit**: user actions and changes are logged.
- **API access**: automation uses **service accounts** with **tokens**, and tokens should have the minimum role, an expiry and rotation. Never put them in source control.
- **Device side**: CloudVision connects through the **TerminAttr** session, and device management access (SSH, eAPI) should still use local **AAA** with TACACS+ or RADIUS.
- **Network exposure**: limit who can reach CloudVision with firewall rules, and use TLS everywhere.

On the **CVP cluster** side (on-prem), also protect the VMs, use NTP, and secure backups, because they contain configuration and credentials.

The exact role names and identity provider options vary by release, so confirm with the current documentation.

**Common mistakes:** sharing one admin account across teams, or generating long-lived API tokens with admin rights for a read-only script.

### Q38: A switch is not appearing in CloudVision or shows as not streaming. How do you troubleshoot?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** **Approach:** work from the switch outwards.

**1. Check the agent:**
- `show daemon TerminAttr` confirms the daemon is running, and shows its command line.
- `show running-config section TerminAttr` verifies the configuration (address, token path, VRF).
- Look at the log with `show logging | grep -i terminattr` or the daemon's log options such as `-taillogs`.

**2. Check reachability:**
- Ping the CloudVision address from the right VRF (`ping vrf MGMT ...`); for HTTPS tests from bash, run the tool inside the VRF's network namespace.
- Confirm DNS resolution, route to the cloud or cluster, and firewall rules for the required ports.

**3. Check credentials:**
- Is the **token** file present, valid and not expired? Was it generated for this tenant or cluster?
- Does the `-cvvrf` setting match the management VRF?

**4. Check basics:**
- **NTP**: a wrong clock breaks TLS.
- A proxy or inspection device that breaks the TLS session.
- The `no shutdown` state of the daemon.

**5. Check CloudVision side:**
- Is the device in a pending or unapproved state?
- Is it a duplicate (same serial or system MAC, for example a cloned virtual switch)?
- Is the cluster healthy, with enough capacity?

**Arista EOS commands:**
```
show daemon TerminAttr
show running-config section TerminAttr
ping vrf MGMT cv.example.com
show clock
```

**Common mistakes:** regenerating tokens repeatedly without looking at the logs, which almost always say why the connection fails.

### Q39: An MLAG pair is unhealthy. Which commands do you use and what do you look for?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Start with `show mlag`, which gives the state, the peer-link status, the local and peer addresses and the negotiation result.

**Healthy:** the state is Active, the peer-link is Up, and the negotiation status is Connected.

Typical findings:
- **Disabled or inactive**: the `mlag configuration` is incomplete (domain ID, local interface, peer address or peer-link missing).
- **Connecting**: the peers cannot reach each other on the MLAG SVI. Check the VLAN 4094 trunk-group, the peer-link port-channel, whether the VLAN is allowed, and whether `no spanning-tree vlan-id 4094` is set. Ping the peer address.
- **Peer-link down**: check member interfaces with `show interfaces status` and `show port-channel summary`, and optics and cabling.
- **Config mismatches**: `show mlag config-sanity` lists inconsistent settings between peers such as STP mode, VLANs or the system ID.
- **Domain ID mismatch**: both peers must use the same domain ID.
- **Reload delay**: after a reboot, ports stay down during the **reload-delay** timer, which looks like a failure but is expected.

**Member port-channels:**
- `show mlag interfaces` shows each MLAG ID and its state, such as active-full, active-partial (one side missing) or disabled.
- `show lacp neighbor` and `show port-channel` verify the downstream device.

**Arista EOS commands:**
```
show mlag
show mlag detail
show mlag interfaces
show port-channel summary
show interfaces status
```

**Common mistakes:** changing STP or VLAN settings on one peer only, and not checking logs, which clearly name the inconsistency.

### Q40: VMs behind one leaf cannot reach VMs behind another in an EVPN-VXLAN fabric. What is your troubleshooting sequence?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Work bottom-up: underlay, then overlay control plane, then data plane.

**1. Underlay**
- Can the VTEP loopbacks reach each other? Ping from loopback to loopback (`ping <remote VTEP> source Loopback1`).
- `show ip bgp summary` for underlay sessions, and `show ip route` for the remote VTEP /32 with ECMP.
- Check **MTU**: VXLAN needs extra headroom, so test with larger packets and the don't-fragment bit.

**2. EVPN control plane**
- `show bgp evpn summary` should show established sessions with prefixes received.
- `show bgp evpn route-type mac-ip` to see Type 2 routes for the hosts, and `show bgp evpn route-type imet` for Type 3.
- Check **route targets** and **RDs** match across the leaves.

**3. VXLAN data plane**
- `show interface Vxlan1` for the source interface, VLAN-VNI mappings and status.
- `show vxlan vtep` lists remote VTEPs learned, so a missing leaf indicates a Type 3 or underlay problem.
- `show vxlan address-table` lists remote MACs against the VTEP, confirming the control plane programmed the forwarding table.
- `show vxlan vni` to compare VNI mappings.

**4. Edge**
- Is the VLAN present and the access port up (`show interfaces status`)?
- For inter-subnet traffic, verify the VRF, the SVI and virtual router MAC, and the L3 VNI mapping, then `show ip route vrf TENANT-A`.
- With MLAG, check `show mlag` and that both peers use the same VTEP address.

**Common mistakes:** diving into the host before verifying the underlay MTU and loopback reachability.

### Q41: How do you troubleshoot port-channel, link and interface problems quickly?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Use a layered check from the physical link upwards.

**Physical and link layer**
- `show interfaces status` gives a one-page view of every port: status, VLAN or mode, duplex, speed and type.
- `show interfaces Ethernet1` for detailed counters, including input errors, CRC errors, drops and flaps.
- `show interfaces Ethernet1 transceiver` (or the equivalent) for optical power levels, to detect dirty or failing optics.
- `show logging` for link flaps and error-disable events, and `show interfaces status errdisabled` to find ports shut by protection features.

**Port-channels**
- `show port-channel summary` (or `show port-channel`) for member state.
- `show lacp neighbor` and `show lacp counters` to see whether PDUs are exchanged.
- Common causes of a member being down: mismatched speed, a different partner system ID on one link (miscabling), LACP mode mismatch, or a VLAN or mode difference.

**Layer 2**
- `show spanning-tree` and `show mac address-table` to find blocking ports, topology changes and MAC flapping.

**Layer 3**
- `show ip interface brief`, `show ip route`, and `show arp`.

**Arista EOS commands:**
```
show interfaces status
show interfaces Ethernet1 counters errors
show port-channel summary
show lacp neighbor
```

**Common mistakes:** replacing hardware before checking counters and optics, or ignoring the error-disable cause.

### Q42: Design and roll out a new leaf-spine data-centre fabric with AVD and CloudVision. What is your plan?

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** A company builds a new data centre with 2 spines, 8 racks (each a pair of MLAG leaves) and a border leaf pair. They want repeatable, reviewed changes.

**Design considerations**
- **Topology**: L3 leaf-spine, eBGP underlay, EVPN-VXLAN overlay with symmetric IRB and anycast gateway. Define ASNs (shared spine ASN, one ASN per MLAG pair), loopback pools, and an MTU of 9214 or whatever the platforms support in the fabric.
- **Tenancy**: VRFs per environment, VLAN to VNI mapping convention, and a border design for external connectivity.
- **Capacity**: oversubscription target and spare spine ports.

**Rollout plan**
- **Data model**: describe the fabric in **AVD** YAML in Git (topology, pools, VLANs, VRFs).
- **Lab first**: validate with virtual EOS or a small physical pod and run state validation.
- **Onboarding**: use **ZTP** with CloudVision so devices register and take their initial configuration.
- **Deployment**: the pipeline generates configurations and delivers them to CloudVision as a **Workspace** or configlets, producing a **Change Control** that reviewers approve.
- **Validation**: post-change checks for BGP, MLAG, EVPN, VTEPs and ping tests between hosts.
- **Operations**: enable streaming telemetry, events and compliance, and write runbooks.

**Common mistakes:** hand-edited exceptions that bypass the data model, no MTU validation, and building the whole fabric in one change instead of staged pods.

**Follow-up questions:** how would you add a rack, and how would you roll back?

### Q43: Describe how you would migrate a Cisco-based data centre to Arista with minimal disruption.

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** An aging Cisco three-tier or vPC-based network is being replaced by Arista leaf-spine with EVPN-VXLAN, while applications stay online.

**Approach**
- **Discovery**: inventory VLANs, VRFs, routing, ACLs, QoS, STP topology, vPC domains, FHRP, multicast and special features. Identify what has no direct Arista equivalent.
- **Target design**: define the new fabric and the **interconnect** between old and new.
- **Interconnect**: connect the new border or a transit pair to the old core using trunks and routed links. Extend VLANs temporarily with L2 trunks and run OSPF or BGP between old and new for L3.
- **Stage the move**: migrate **rack by rack** or application by application. Move the default gateway for a VLAN last, once hosts are on the new fabric. Use a consistent gateway cut-over plan (change from HSRP to the **anycast gateway**).
- **Spanning tree care**: control the root and keep the migration boundary limited to avoid loops, because the old side is likely PVST+ and the new side MLAG or EVPN.
- **Equivalent features**: map vPC to **MLAG** (similar concepts, different commands), HSRP to **VARP** or anycast gateway, and ACL and QoS syntax to EOS.
- **Testing and fallback**: pre-built rollback for each stage, maintenance windows, and verification scripts.
- **Operations**: train the team, and use **CloudVision** for visibility and compliance from day one.

:::accuracy
MLAG and vPC look similar but are not compatible with each other. You cannot form a mixed pair, so migrate in whole pairs.
:::

**Common mistakes:** extending L2 for too long, forgetting dependencies such as DHCP relay, firewall rules and monitoring, and migrating all VLANs in one window.

### Q44: Describe a safe change-control workflow for a risky change, such as a fabric-wide BGP policy update.

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** You must update an outbound route-map on all leaves and a mistake could withdraw routes fabric-wide.

**Process**
- **Intent in Git**: change the data model (AVD variables or a studio input), open a pull request, and have it reviewed. Automated checks lint the data and render configs.
- **Lab test**: apply to a virtual fabric or a test pod and run validation (BGP sessions, advertised and received prefixes, reachability).
- **Workspace and diff**: build the change in a CloudVision **Workspace**, or generate configlets, and inspect the per-device configuration diff.
- **Change Control**: create a change with **stages**: one canary leaf pair first, then one rack at a time, then the rest. Add **pre-change** snapshots and **post-change checks** (BGP summary, route counts, MLAG state) and stop the change on failure.
- **Approval**: an independent approver reviews the diff and the plan.
- **Safeguards**: on EOS use a **configuration session** with a **commit timer** on the canary so a loss of connectivity rolls back automatically. Schedule inside an agreed window.
- **Execute and monitor**: watch **Events**, telemetry and application health during the run.
- **Rollback plan**: documented, tested and fast (revert the change or push the previous version).
- **Close-out**: confirm compliance, archive the evidence and record lessons.

**Common mistakes:** no canary, checks that only test control-plane state and not real traffic, and a rollback plan that is untested.

**Follow-up questions:** how would you handle a change that requires a reload of each leaf?

### Q45: Why would you choose Arista, and what are the trade-offs compared with other vendors?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** The decision depends on requirements rather than brand, so frame it as strengths, costs and risks.

**Strengths commonly cited**
- **Single EOS image** across platforms, with a consistent CLI and feature behaviour.
- **State-oriented, Linux-based architecture** with good fault isolation and open access for tooling.
- **Programmability**: **eAPI**, **gNMI**, and a strong open-source automation story with **AVD**.
- **Telemetry**: **TerminAttr** streaming and **CloudVision** time-travel give visibility that is hard to get with polling.
- **Data-centre focus**: strong support for leaf-spine, EVPN-VXLAN, deep and shallow buffer options, and high speeds.
- **Operations**: configuration sessions, rollback and a mature BGP implementation.

**Trade-offs**
- **Ecosystem breadth**: a vendor with one stack across campus, WAN, security and wireless may offer a more integrated suite. Arista's campus and security portfolio is growing, so assess maturity for your needs.
- **Skills**: teams used to another CLI and management platform need training.
- **Management platform**: getting full value means adopting **CloudVision** and its licensing, plus data-model discipline.
- **Feature gaps**: some niche protocols or legacy features may differ, so check requirements against release notes.
- **Cost and support model**: compare total cost, including optics, licences and support, not just port price.

**Architecture perspective**
- Run a **proof of concept** against your workloads, test failure scenarios, and verify the exact features you need on the exact platforms.

**Common mistakes:** deciding on speeds and feeds alone, or underestimating the people and process change that automation brings.
