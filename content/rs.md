<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: How does Spanning Tree Protocol (STP) prevent Layer 2 loops?

<!-- q: new=false; section=Layer 2 Switching, STP & Redundancy -->

STP elects a single root bridge and puts redundant ports into a blocking/discarding state so only one active loop-free path exists between switches. This stops broadcast, unknown unicast, and multicast frames from circulating endlessly.

![Figure 1: STP: root bridge election and port roles in a triangle.](assets/img/rs-fig1.webp)



### Q2: What are the default STP timers and what does each do?

<!-- q: new=false; section=Layer 2 Switching, STP & Redundancy -->

- **Hello Time (2s):** Interval between BPDU transmissions.
- **Forward Delay (15s):** Time spent in Listening and Learning states (30s total in classic STP).
- **Max Age (20s):** How long a switch waits without receiving BPDUs before aging out topology info.



### Q3: What is the default STP bridge priority, and why does it often appear as 32769?

<!-- q: new=false; section=Layer 2 Switching, STP & Redundancy -->

The base default priority is **32768**. In Per-VLAN Spanning Tree (PVST/PVST+), the VLAN ID (such as VLAN 1) is added to the base priority, resulting in **32769**.



### Q4: Compare store-and-forward and cut-through switching.

<!-- q: new=false; section=Layer 2 Switching, STP & Redundancy -->

- **Store-and-forward:** Receives the entire frame, checks the Frame Check Sequence (FCS) for errors, and drops corrupt frames before forwarding—higher latency, better error control.
- **Cut-through:** Begins forwarding as soon as the destination MAC address is read—lower latency, no FCS error checking before forwarding.



### Q5: What happens when a switch receives an unknown unicast frame?

<!-- q: new=false; section=Layer 2 Switching, STP & Redundancy -->

If the destination MAC is not in the MAC/CAM address table, the switch **floods** the frame out of all ports in the same VLAN except the ingress port. Once the destination replies, the switch records its MAC and port.



### Q6: What causes MAC address flapping, and how do you spot it?

<!-- q: new=false; section=Layer 2 Switching, STP & Redundancy -->

MAC flapping occurs when the same MAC address is learned on different switch ports repeatedly, often due to a Layer 2 loop, misconfigured EtherChannel, or VM/host mobility issues. Check logs and interface/MAC tables to isolate the looping segment.



### Q7: Compare LACP, PAgP, and static ("on") EtherChannel modes.

<!-- q: new=false; section=Layer 2 Switching, STP & Redundancy -->

- **LACP (IEEE 802.3ad):** Industry-standard link aggregation protocol using active and passive modes.
- **PAgP:** Cisco-proprietary protocol using desirable and auto modes.
- **Static (on):** Bundles links without negotiation protocol; both sides must be set to on and match parameters.



### Q8: What is Virtual Switching System (VSS)?

<!-- q: new=false; section=Layer 2 Switching, STP & Redundancy -->

VSS combines two physical chassis-based switches into a single logical switch entity. It simplifies control/management and increases link utilization across bundled links.

:::accuracy
VSS is specific to Catalyst 6500/6800 and 4500-X. On Catalyst 9000 the equivalent is **StackWise Virtual**, and on Nexus the equivalent is **vPC** (two independent control planes) rather than one logical control plane. The shared point: a dual-active detection mechanism (Fast Hello, ePAgP, BFD) is mandatory to avoid split brain.
:::



### Q9: What is Storm Control?

<!-- q: new=false; section=Layer 2 Switching, STP & Redundancy -->

Storm control monitors broadcast, multicast, or unknown unicast traffic rates on an interface and drops excess traffic or shuts down/err-disables the port when thresholds are exceeded.



### Q10: How can ARP spoofing be mitigated on a switched network?

<!-- q: new=false; section=Layer 2 Switching, STP & Redundancy -->

Use **Dynamic ARP Inspection (DAI)** (typically paired with DHCP snooping) to validate ARP packets against trusted bindings, and enforce **Port Security** / **802.1X** at the access edge.



### Q11: How does a Layer 3 switch route traffic faster than a software router?

<!-- q: new=false; section=Layer 3 Switching, FHRPs & Virtualization -->

Layer 3 switches use specialized **ASICs** for hardware-based packet forwarding rather than relying solely on a general-purpose CPU.



### Q12: Explain Cisco Express Forwarding (CEF) and its main tables.

<!-- q: new=false; section=Layer 3 Switching, FHRPs & Virtualization -->

CEF pre-builds forwarding tables in hardware for fast, deterministic routing without per-packet control-plane involvement. It relies on the **FIB (Forwarding Information Base)** (derived from the routing table) and the **Adjacency Table** (containing Layer 2 rewrite headers/next-hop MACs).



### Q13: What is an SVI?

<!-- q: new=false; section=Layer 3 Switching, FHRPs & Virtualization -->

A **Switch Virtual Interface (SVI)** is a logical Layer 3 interface on a multilayer switch associated with a VLAN, enabling inter-VLAN routing and default gateway services for that VLAN.



### Q14: How do HSRP, VRRP, and GLBP differ?

<!-- q: new=false; section=Layer 3 Switching, FHRPs & Virtualization -->

- **HSRP:** Cisco-proprietary FHRP with one active router and one standby router sharing a virtual IP/MAC.
- **VRRP:** Standards-based FHRP with one master router and backup router(s) sharing a virtual IP.
- **GLBP:** Cisco-proprietary FHRP that provides redundancy **and** active-active load balancing across multiple gateways using one virtual IP and multiple virtual MACs.

:::update
HSRPv2 and VRRPv3 support IPv6; HSRP defaults hello 3 s / hold 10 s (tunable to millisecond timers), VRRP advertises every 1 s. GLBP is rarely used in modern designs; with anycast gateway (EVPN) or vPC/VSS with first-hop active-active the need for FHRP is shrinking.
:::

![Figure 2: HSRP: one virtual gateway, the Active router forwards and Standby watches Hellos.](assets/img/rs-fig2.webp)



### Q15: Why is preemption important in HSRP?

<!-- q: new=false; section=Layer 3 Switching, FHRPs & Virtualization -->

Without preemption, a higher-priority router that recovers from an outage will not reclaim the Active role even if its priority is higher. Enabling preemption lets it take back Active status once up.



### Q16: How do VLANs differ from VRFs?

<!-- q: new=false; section=Layer 3 Switching, FHRPs & Virtualization -->

- **VLANs** segment Layer 2 broadcast domains within a network.
- **VRFs (Virtual Routing and Forwarding)** create separate Layer 3 routing and forwarding tables on a router/L3 switch, isolating customer or security routing domains on shared hardware.



### Q17: How do Administrative Distance (AD) and metric work together in route selection?

<!-- q: new=false; section=Core Routing, Path Selection & Protocols -->

When multiple routing sources advertise the same prefix, the router first compares **Administrative** **Distance (AD)** (lower AD is more trustworthy—e.g., static route AD is 1). Within the **same** protocol/AD, the router compares the **metric** (cost, hop count, composite metric) to pick the best path.



### Q18: Why do routing loops happen in distance-vector protocols, and what prevents them?

<!-- q: new=false; section=Core Routing, Path Selection & Protocols -->

Slow convergence and outdated topology views can cause routers to advertise routes back toward their source. Mechanisms include **split horizon**, **route poisoning / poison reverse**, **hold-down timers**, and **maximum hop count**.



### Q19: Compare link-state and distance-vector routing protocols.

<!-- q: new=false; section=Core Routing, Path Selection & Protocols -->

- **Distance-vector** protocols share routing table views/vectors with neighbors and rely on hop count or composite metrics (e.g., RIP).
- **Link-state** protocols (e.g., OSPF) flood Link State Advertisements (LSAs) to build a topological map (LSDB) and run Dijkstra's SPF algorithm, generally converging faster with loop-free topology awareness.



### Q20: Why are OSPF area design and LSA types critical in large networks?

<!-- q: new=false; section=Core Routing, Path Selection & Protocols -->

Grouping routers into areas (anchored by Area 0) limits SPF recalculations and LSA flooding to local areas, keeping routing tables smaller and improving stability. Engineers must understand LSA types (such as Router LSAs, Network LSAs, Summary LSAs, and ASBR/External LSAs) to control summarization and redistribution boundaries.



### Q21: Name key BGP path attributes used in best-path selection.

<!-- q: new=false; section=Core Routing, Path Selection & Protocols -->

Common attributes include **Weight** (Cisco-local), **Local Preference** (outbound preference within an AS), **Locally originated / Next-Hop reachability**, **AS_PATH length** (shorter preferred), **Origin**, and **MED** (inbound hint from a neighboring AS).



### Q22: What happens if a BGP peer flaps?

<!-- q: new=false; section=Core Routing, Path Selection & Protocols -->

Route flapping causes repeated route withdrawals and advertisements across peers, increasing CPU/memory churn and instability. Mitigations include **BGP Route Flap Dampening** (where supported/appropriate), **BFD** for fast failure detection, and stabilizing underlying IGP/transport links.

:::update
Dampening is discouraged on Internet-facing sessions (RFC 7196, RIPE-580); prefer BFD, **Graceful Restart / Long-Lived GR (RFC 9494)**, session stability fixes (MTU, TCP-AO, CoPP) and **maximum-prefix** protection. When a session resets, all its routes are withdrawn; when a prefix flaps only that prefix is repeatedly updated.
:::



### Q23: When would you use a floating static route or a null route?

<!-- q: new=false; section=Core Routing, Path Selection & Protocols -->

- **Floating static route:** Configured with a higher AD than a primary route so it stays inactive in the RIB and takes over only if the primary route disappears.
- **Null (Null0) static route:** Discards matching traffic—commonly used for summary routes to prevent routing loops for unallocated subnets within the summary block.



### Q24: Why is a fully specified static route often preferred over interface-only static routes?

<!-- q: new=false; section=Core Routing, Path Selection & Protocols -->

Pointing a static route only to a broadcast interface can trigger excessive ARP requests for every destination IP, while next-hop-only routes require recursive lookups; specifying both next-hop and exit interface avoids those pitfalls.



### Q25: How do you systematically troubleshoot a routing or switching outage?

<!-- q: new=false; section=Troubleshooting & Operations -->

Follow a structured layer-by-layer method (Physical/Layer 1 → Data Link/Layer 2 → Network/Layer 3 → Transport/Services) while checking control and data planes. Combine targeted show commands (such as show spanning-tree, show ip route, show ip bgp summary, interface counters) with ping and traceroute to pinpoint where packets drop or loop.



### Q26: What are the OSPF neighbor states, and why does a router get stuck in EXSTART or EXCHANGE?

<!-- q: new=false; section=Advanced OSPF & IS-IS -->

The states are **Down, Attempt (NBMA), Init, 2-Way, ExStart, Exchange, Loading, and Full**. Getting stuck in ExStart or Exchange almost always indicates an **IP MTU mismatch** between neighbors, duplicate Router IDs, or broken unicast reachability blocking DBD packets.



### Q27: How do OSPF Stub, Totally Stubby, NSSA, and Totally NSSA areas differ?

<!-- q: new=false; section=Advanced OSPF & IS-IS -->

- **Stub:** Blocks Type 5 External LSAs; ABR injects a Type 3 default route (0.0.0.0/0).
- **Totally Stubby:** Blocks Type 5 and Type 3 Summary LSAs; ABR injects only a single Type 3 default route.
- **NSSA (Not-So-Stubby Area):** Blocks Type 5 LSAs from entering, allows local ASBRs to inject Type 7 LSAs (which the ABR translates to Type 5 for Area 0).
- **Totally NSSA:** Combines NSSA with blocking Type 3 Summary LSAs, injecting a default route from the ABR.



### Q28: Why does OSPF require all non-backbone areas to connect to Area 0?

<!-- q: new=false; section=Advanced OSPF & IS-IS -->

OSPF uses a distance-vector-like loop-prevention rule between areas: **Type 3 Summary LSAs** learned from a non-backbone area are ignored by an ABR when calculating inter-area routes. All inter-area traffic must transit Area 0 unless bridged via a **Virtual Link** or GRE tunnel.



### Q29: What is the difference between OSPF Type 1 (E1) and Type 2 (E2) external routes?

<!-- q: new=false; section=Advanced OSPF & IS-IS -->

- **E2 (Default):** Metric remains static as advertised by the ASBR, ignoring internal OSPF path cost to the ASBR (internal cost is only used as a tiebreaker).
- **E1:** Adds the internal OSPF cost to reach the ASBR to the external seed metric, making it better when multiple ASBRs advertise the same external prefix.



### Q30: Compare OSPF and IS-IS in large service provider or data center networks.

<!-- q: new=false; section=Advanced OSPF & IS-IS -->

- **Transport:** OSPF runs directly over IP (Protocol 89), whereas IS-IS runs directly over Layer 2 (CLNS), making it immune to IP-layer spoofing and naturally supporting IPv4 and IPv6 in a single topology (Multi-Topology IS-IS).
- **Scalability & Hierarchy:** In IS-IS, routers belong entirely to Level 1, Level 2, or L1/L2 (area borders sit on links, not inside routers), simplifying backbone scaling.



### Q31: Explain the BGP synchronization rule and why it is usually disabled today.

<!-- q: new=false; section=Advanced BGP & Traffic Engineering -->

Synchronization required an iBGP router not to advertise or use an iBGP-learned route unless the exact same prefix was also learned via an IGP. Because modern transit networks run **full-mesh iBGP**, **Route** **Reflectors**, or **MPLS**, traffic never transits non-BGP routers, so synchronization is turned off.



### Q32: How do BGP Route Reflectors (RRs) prevent loops without full-mesh iBGP?

<!-- q: new=false; section=Advanced BGP & Traffic Engineering -->

RRs use two non-transitive path attributes:

- **ORIGINATOR_ID:** Set to the Router ID of the local route originator; a router drops any update containing its own Router ID.
- **CLUSTER_LIST:** Each RR prepends its Cluster ID; an RR drops updates if its own Cluster ID is already in the list.



### Q33: What is the difference between next-hop-self and changing next-hop on a Route Reflector?

<!-- q: new=false; section=Advanced BGP & Traffic Engineering -->

eBGP sessions change the NEXT_HOP attribute to the advertising router's interface IP, while iBGP preserves the original eBGP next-hop. Configuring **next-hop-self** on edge routers ensures internal peers can reach external prefixes without redistributing edge subnets into the IGP; however, an RR should **not** blindly set next-hop-self on reflected iBGP routes or it will pull transit traffic through itself.



### Q34: How do BGP Communities work, and what are the four well-known communities?

<!-- q: new=false; section=Advanced BGP & Traffic Engineering -->

Communities are 32-bit tags attached to routes to group prefixes and apply routing policies at scale. The four standard well-known communities are:

- **NO_EXPORT:** Do not advertise outside the local AS (or confederation).
- **NO_ADVERTISE:** Do not advertise to any BGP peer (iBGP or eBGP).
- **NO_EXPORT_SUBCONFED (LOCAL_AS):** Do not advertise outside the local confederation sub-AS.
- **INTERNET:** Advertise freely to all peers.

:::accuracy
RFC 1997 defines three well-known communities (NO_EXPORT, NO_ADVERTISE, NO_EXPORT_SUBCONFED / LOCAL_AS). 'INTERNET' (0) is a Cisco keyword meaning no restriction, not an RFC-defined well-known community. Newer well-known values: GRACEFUL_SHUTDOWN 65535:0 (RFC 8326) and BLACKHOLE 65535:666 (RFC 7999). For 4-byte ASNs use **large communities** (RFC 8092).
:::



### Q35: Explain BGP AS-Path Prepending vs. MED for inbound traffic engineering.

<!-- q: new=false; section=Advanced BGP & Traffic Engineering -->

- **AS-Path Prepending:** Adds extra copies of your own ASN to outbound eBGP advertisements to make the path look longer globally; effective across multiple upstream ISPs, though overridden if an ISP enforces higher Local Preference.
- **MED (Multi-Exit Discriminator):** A metric hint sent to a **single** neighboring AS with multiple entry points (lower MED preferred); non-transitive and ignored across different autonomous systems.



### Q36: What is BGP Prefix-Independent Convergence (PIC)?

<!-- q: new=false; section=Advanced BGP & Traffic Engineering -->

BGP PIC pre-computes a backup next-hop in the forwarding plane (FIB) alongside the primary path. When a primary next-hop or edge link fails, the data plane switches traffic to the backup path in **sub-second time** without waiting for control-plane BGP path re-evaluation across hundreds of thousands of prefixes.



### Q37: How does BGP Flowspec mitigate DDoS attacks?

<!-- q: new=false; section=Advanced BGP & Traffic Engineering -->

BGP Flowspec distributes granular firewall-like match rules (source/destination IP, ports, TCP flags, packet length) and actions (drop, rate-limit, redirect to a scrubbing VRF) dynamically across edge routers via a dedicated BGP address family.



### Q38: Why did modern data centers move from STP-based three-tier designs to Spine-Leaf architectures?

<!-- q: new=false; section=Data Center Fabrics, VXLAN & EVPN -->

Three-tier STP designs block redundant uplinks, creating oversubscription and unpredictable east-west latency. Spine-Leaf uses **Layer 3 ECMP (Equal-Cost Multi-Path)** across all uplinks, providing deterministic latency, non-blocking east-west bandwidth, and horizontal scalability.

![Figure 3: Three-tier with STP versus spine-leaf with L3 ECMP.](assets/img/rs-fig3.webp)



### Q39: What problem does VXLAN solve compared to traditional 802.1Q VLANs?

<!-- q: new=false; section=Data Center Fabrics, VXLAN & EVPN -->

Traditional VLANs use a 12-bit VLAN ID, capping networks at **4,094 segments**, and rely on STP. VXLAN encapsulates Layer 2 Ethernet frames inside **Layer 3 UDP packets** using a 24-bit **VNI (VXLAN Network** **Identifier)**, supporting up to **16 million logical segments** over an IP underlay.

![Figure 4: VXLAN encapsulation adds 50 bytes of overhead.](assets/img/rs-fig4.webp)



### Q40: Why is BGP EVPN preferred over flood-and-learn for the VXLAN control plane?

<!-- q: new=false; section=Data Center Fabrics, VXLAN & EVPN -->

Flood-and-learn VXLAN relies on IP multicast in the underlay to flood unknown unicast and ARP traffic. **MP-BGP EVPN** uses **Type-2 (MAC/IP) routes** to distribute host reachability in the control plane, enabling **ARP suppression**, fast VM mobility tracking, and active-active multi-homing.



### Q41: What is Anycast Gateway in a VXLAN EVPN fabric?

<!-- q: new=false; section=Data Center Fabrics, VXLAN & EVPN -->

Every Leaf switch (VTEP) is configured with the **exact same virtual gateway IP and virtual MAC** for a given VLAN/VNI. When a VM moves between racks, its default gateway remains local to whatever Leaf it attaches to, eliminating traffic tromboning.



### Q42: Explain EVPN Type-2, Type-3, and Type-5 routes.

<!-- q: new=false; section=Data Center Fabrics, VXLAN & EVPN -->

- **Type-2 (MAC/IP Advertisement):** Advertises end-host MAC addresses and optionally their IP addresses for Layer 2 and host-route Layer 3 forwarding.
- **Type-3 (Inclusive Multicast Ethernet Tag):** Builds Ingress Replication tunnels between VTEPs to handle BUM (Broadcast, Unknown Unicast, Multicast) traffic without underlay multicast.
- **Type-5 (IP Prefix Route):** Advertises external or summarized IP subnets cleanly between fabrics or external routers.

![Figure 5: EVPN route types used for VXLAN and what each one carries.](assets/img/rs-fig5.webp)



### Q43: Explain the roles of P, PE, and CE routers in an MPLS L3VPN.

<!-- q: new=false; section=MPLS, VPNs & High Availability -->

- **CE (Customer Edge):** Customer router peering with the service provider without MPLS awareness.
- **PE (Provider Edge):** Runs MP-BGP, maintains customer **VRFs**, and pushes/pops MPLS VPN and transport labels.
- **P (Provider Core):** High-speed transit router that swaps only the outer transport MPLS label without holding customer routes or BGP tables.



### Q44: Why does an MPLS L3VPN packet carry at least two labels?

<!-- q: new=false; section=MPLS, VPNs & High Availability -->

- **Outer (Transport) Label:** Used by P routers to forward the packet across the provider core to the egress PE's loopback (often removed one hop early via **Penultimate Hop Popping / PHP**).
- **Inner (VPN) Label:** Identifies which customer **VRF** (or egress interface) on the egress PE owns the packet.

![Figure 6: MPLS L3VPN forwarding with a two-label stack across the core.](assets/img/rs-fig6.webp)



### Q45: How do Route Distinguishers (RDs) and Route Targets (RTs) differ in MPLS/EVPN?

<!-- q: new=false; section=MPLS, VPNs & High Availability -->

- **Route Distinguisher (RD):** Prepended to an IPv4/IPv6 prefix to create a globally unique **VPNv4/VPNv6** prefix so overlapping customer IP ranges (like 10.0.0.0/8) can coexist in BGP.
- **Route Target (RT):** Extended BGP community controlling **import and export** policies—determining which VRFs receive which routes (supporting full-mesh, hub-and-spoke, or extranet topologies).



### Q46: What is Bidirectional Forwarding Detection (BFD), and why use it with routing protocols?

<!-- q: new=false; section=MPLS, VPNs & High Availability -->

BFD is a lightweight, hardware-assisted hello protocol that detects link or forwarding-plane failures in **milliseconds** (e.g., 50ms × 3 = 150ms), notifying BGP, OSPF, or static routes immediately instead of waiting seconds or minutes for native protocol dead timers.



### Q47: Compare Control Plane Policing (CoPP) and Management Plane Protection (MPP).

<!-- q: new=false; section=Enterprise Security, QoS & Troubleshooting -->

- **CoPP:** Applies a QoS service policy to traffic destined **for the router's CPU** (routing protocols, ARP, ICMP, SSH) to protect against CPU exhaustion and DoS floods while allowing legitimate control traffic through.
- **MPP:** Restricts which physical or logical interfaces are permitted to accept management protocols (SSH, SNMP, NETCONF/RESTCONF).



### Q48: What is Unicast Reverse Path Forwarding (uRPF), and compare Strict vs. Loose mode?

<!-- q: new=false; section=Enterprise Security, QoS & Troubleshooting -->

uRPF mitigates IP spoofing by verifying that the source IP of an incoming packet is reachable via the routing table:

- **Strict Mode:** The packet must arrive on the **exact interface** the router would use to reach the source IP—breaks if routing is asymmetric.
- **Loose Mode:** The source IP simply needs to exist anywhere in the FIB (and not point to Null0)—safe for asymmetric multi-homed internet edges.



### Q49: Explain the difference between Traffic Policing and Traffic Shaping in QoS.

<!-- q: new=false; section=Enterprise Security, QoS & Troubleshooting -->

- **Policing:** Drops (or remarks DSCP/CoS on) traffic exceeding the configured rate immediately; causes TCP sawtooth retransmissions, used at ingress/provider boundaries.
- **Shaping:** Buffers excess packets in a queue and smooths bursts over time intervals; avoids packet drops at the cost of added queuing delay, used at egress toward slower WAN links.

:::update
**A user reports intermittent packet loss between two VLANs routed through a**
:::



### Q50: collapsed core, though pings to the default gateway succeed with 0% loss. What do you check first?

<!-- q: new=false; section=Enterprise Security, QoS & Troubleshooting -->

Because ICMP to the SVI/gateway hits the control plane cleanly, focus on the **transit data plane** and **asymmetric paths**:

1. Check **CEF/hardware FIB programming** and TCAM exhaustion on the multilayer switches (show

platform hardware capacity / show ip cef).

2. Verify **asymmetric routing** causing firewall state drops or **uRPF strict-mode** drops on return paths.

3. Inspect **QoS egress queue drops**, interface microbursts, and **MTU / PMTUD blackholes** (blocked

ICMP Type 3 Code 4).



### Q51: What is Reverse Path Forwarding (RPF) in multicast, and why is it mandatory?

<!-- q: new=false; section=IP Multicast Routing -->

Multicast RPF prevents routing loops by checking whether a multicast packet arrived on the **exact** **interface** the unicast routing table uses to reach the **source IP** (or Rendezvous Point). If the ingress interface does not match the unicast RPF interface, the router drops the packet immediately.



### Q52: Compare PIM Dense Mode (PIM-DM) and PIM Sparse Mode (PIM-SM).

<!-- q: new=false; section=IP Multicast Routing -->

- **PIM-DM:** Uses a **push** model that floods multicast traffic everywhere every 3 minutes and prunes branches without receivers—inefficient for large networks.
- **PIM-SM:** Uses an explicit **pull** model where routers send (*,G) Join messages toward a central **Rendezvous Point (RP)**, forwarding traffic only down branches with active receivers.



### Q53: Explain the difference between a Shared Tree (*,G) and a Source Tree (S,G) in PIM-SM.

<!-- q: new=false; section=IP Multicast Routing -->

- **Shared Tree (*,G):** Rooted at the Rendezvous Point (RP), carrying traffic for group G from any source to receivers.
- **Source Tree (S,G):** Rooted directly at the multicast source S. Once traffic flows, the Last-Hop Router triggers an **SPT Switchover** (at 0 kbps by default on Cisco IOS) to build an optimal shortest-path tree directly to S, bypassing the RP.

![Figure 7: PIM-SM: register, shared tree through the RP and switchover to the SPT.](assets/img/rs-fig7.webp)



### Q54: How does IGMP Snooping prevent multicast flooding on a Layer 2 switch?

<!-- q: new=false; section=IP Multicast Routing -->

By default, switches treat Layer 2 multicast frames like broadcasts and flood them out all ports in the VLAN. **IGMP Snooping** inspects IGMP Membership Reports and Leave messages between hosts and the multicast router, programming the CAM table so multicast frames go **only** to ports with interested receivers and the multicast router (mrouter) port.



### Q55: How do Anycast RP and MSDP provide Rendezvous Point redundancy?

<!-- q: new=false; section=IP Multicast Routing -->

Multiple RPs share the **same Anycast IP address** advertised via the IGP so routers automatically reach the nearest RP. **MSDP (Multicast Source Discovery Protocol)** runs between those RPs to share active (S,G) source registration info so receivers joined to one RP discover sources registered with another.



### Q56: How do SLAAC, Stateless DHCPv6, and Stateful DHCPv6 differ, and which Router Advertisement (RA) flags control them?

<!-- q: new=false; section=IPv6 Routing & Dual-Stack Operations -->

- **SLAAC (M=0, O=0):** Hosts generate their own IPv6 address using the RA prefix plus EUI-64 or a randomized interface ID, and learn DNS via RDNSS if configured.
- **Stateless DHCPv6 (M=0, O=1):** Hosts self-generate their IPv6 address via SLAAC but query a DHCPv6 server for other options like DNS servers and domain names.
- **Stateful DHCPv6 (M=1, O=1):** Hosts obtain both their IPv6 address and additional options directly from a DHCPv6 server.

:::update
Remember the RA flags: **M** (managed address, use DHCPv6) and **O** (other config, DNS via DHCPv6). Android does not support DHCPv6 addresses, so use **RDNSS (RFC 8106)** in RAs for DNS. Privacy extensions (RFC 8981) rotate temporary addresses.
:::



### Q57: What is Duplicate Address Detection (DAD) in IPv6, and how does it work?

<!-- q: new=false; section=IPv6 Routing & Dual-Stack Operations -->

Before assigning a unicast IPv6 address to an interface, a host sends a **Neighbor Solicitation (NS)** targeting its own tentative IPv6 address via the **Solicited-Node Multicast address** (ff02::1:ffXX:XXXX). If a **Neighbor Advertisement (NA)** comes back, a duplicate exists and the address is marked DUPLICATE and disabled.



### Q58: Why are Link-Local addresses (fe80::/10) used as next-hops in OSPFv3, EIGRPv6, and BGP?

<!-- q: new=false; section=IPv6 Routing & Dual-Stack Operations -->

Link-local addresses remain stable even if global unicast prefixes are renumbered, cannot be routed off-link (preventing remote next-hop spoofing), and are always present on active IPv6 interfaces.



### Q59: What is IPv6 First-Hop Security (FHS), and what does RA Guard do?

<!-- q: new=false; section=IPv6 Routing & Dual-Stack Operations -->

IPv6 FHS protects the access layer from neighbor-discovery attacks. **RA Guard** inspects incoming ICMPv6 Router Advertisements on switch ports and drops unauthorized RAs from untrusted host ports, preventing rogue routers from hijacking default gateways or triggering MITM attacks.



### Q60: How does modern SD-WAN separate the Control, Data, Management, and Orchestration planes?

<!-- q: new=false; section=SD-WAN, Overlay Tunnels & Edge Security -->

- **Orchestration Plane (e.g., vBond/Orchestrator):** Authenticates devices and facilitates initial discovery/NAT traversal.
- **Management Plane (e.g., vManage/Controller UI):** Centralized configuration, templates, telemetry, and policy push.
- **Control Plane (e.g., vSmart):** Distributes OMP/BGP overlay routes, encryption keys, and traffic policies across the fabric without handling user data.
- **Data Plane (WAN Edge routers):** Forwards encrypted user traffic over IPsec/GRE overlays across MPLS, broadband, or 5G underlays.



### Q61: What is Application-Aware Routing (AAR) in SD-WAN?

<!-- q: new=false; section=SD-WAN, Overlay Tunnels & Edge Security -->

WAN Edge routers continuously measure **loss, latency, and jitter** across every overlay tunnel using BFD probes. AAR dynamically steers critical applications (such as voice or ERP) onto transport paths meeting defined **SLA thresholds**, failing over seamlessly before users notice degradation.



### Q62: Why do GRE-over-IPsec tunnels frequently suffer from TCP fragmentation, and how do you fix it?

<!-- q: new=false; section=SD-WAN, Overlay Tunnels & Edge Security -->

Adding GRE (24 bytes) plus IPsec ESP headers (typically 50–60+ bytes) shrinks effective payload capacity below a standard 1500-byte Ethernet MTU, forcing fragmentation or Path MTU Discovery drops. Fix this by setting **ip mtu 1400** (or 1420) and **ip tcp adjust-mss 1360** on the tunnel interface so TCP endpoints negotiate smaller segments upfront.



### Q63: Explain the difference between Policy-Based Routing (PBR) and traditional destination-based routing.

<!-- q: new=false; section=SD-WAN, Overlay Tunnels & Edge Security -->

Traditional routing forwards packets strictly by looking up the **destination IP** in the FIB. **PBR** intercepts packets on ingress using a route-map to match criteria such as **source IP, application port, protocol, or** **packet size**, overriding the normal routing table to set a custom next-hop or DSCP value.



### Q64: What is BGP Route Redistribution mutual loop risk, and how do you prevent it?

<!-- q: new=false; section=SD-WAN, Overlay Tunnels & Edge Security -->

Redistributing routes bidirectionally between two protocols (e.g., OSPF and EIGRP) at two boundary routers can cause routes learned from Protocol A to be injected into Protocol B and fed back into Protocol A with a better Administrative Distance. Prevent this using **route tags** in route-maps to block tagged routes from re-entering their origin protocol, alongside prefix-lists and AD adjustments.



### Q65: work, but show running-config or large file transfers hang. What is the root cause?

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

This is a classic **Path MTU Discovery (PMTUD) blackhole**. Small packets (SYN, ACK, single keystrokes) fit within the path MTU, while full-sized 1500-byte data segments hit a link with a smaller MTU (like a VPN tunnel or PPPoE link) with the **DF (Don't Fragment)** bit set, and a firewall drops the resulting **ICMP Type** **3 Code 4 ("Fragmentation Needed")** messages.

![Figure 8: PMTUD black hole: large DF packets vanish when ICMP is filtered.](assets/img/rs-fig8.webp)



### Q66: Explain asymmetric routing and why it breaks stateful firewalls but not stateless routers.

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

Asymmetric routing occurs when outbound packets take Path A and return packets take Path B. Stateless routers forward each packet independently using destination lookups, whereas **stateful firewalls** track TCP sequence numbers and session states—dropping return traffic on Path B if they never saw the initial outbound SYN packet.



### Q67: What is TCP Global Synchronization, and how does WRED prevent it?

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

When a congested egress queue uses **tail-drop**, packets from dozens of TCP flows drop simultaneously, causing all senders to halve their congestion windows at once and ramp up together in wasteful waves. **WRED (Weighted Random Early Detection)** randomly drops select packets before the queue completely fills (weighted by IP Precedence/DSCP), staggering sender backoffs and keeping link utilization smooth.



### Q68: What causes high CPU utilization on a multilayer switch (IP Input or CEF-bg), and how do you isolate it?

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

High IP Input CPU indicates packets are being **punted** from hardware ASICs to the software CPU instead of hardware-switched. Common culprits include:

- IP options or TTL=1 packets (traceroute storms).
- Unresolved ARP floods (scanning unknown IPs in a connected subnet).
- Routing loops, ACL logging (log keyword on high-volume ACEs), or TCAM overflow.



### Q69: How does Virtual PortChannel (vPC) or MLAG avoid split-brain dual-active scenarios?

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

vPC/MLAG pairs use two dedicated links between peer switches:

- **Peer-Link (MCT):** Carries control traffic (CFS/ICC), MAC sync, and orphan-port traffic.
- **Peer-Keepalive Link:** Out-of-band Layer 3 heartbeat. If the Peer-Link fails while the Keepalive remains up, the secondary switch suspends its vPC member ports so traffic does not blackhole or duplicate.

![Figure 9: vPC / MLAG presents one LACP partner and avoids split brain.](assets/img/rs-fig9.webp)



### Q70: Why does a BGP session stay stuck in ACTIVE or IDLE?

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

- **IDLE:** The router cannot reach the neighbor IP in its routing table, an administrative shutdown is active, or an inbound/outbound filter blocks the peer.
- **ACTIVE:** The router is actively initiating TCP port 179 connections without receiving a SYN-ACK. Common causes include missing return routes, wrong neighbor IP/AS number, **eBGP multihop** missing for loopback peers, MD5 authentication mismatch, or an ACL blocking TCP 179.



### Q71: What is the difference between soft-reconfiguration inbound and BGP Route Refresh?

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

- **soft-reconfiguration inbound:** Stores a separate, unfiltered copy of all received routes in memory (increasing RAM usage) so inbound policy changes apply without tearing down the session.
- **BGP Route Refresh (RFC 2918):** Dynamically negotiates capability to ask the peer to re-send its current Adj-RIB-Out on demand without resetting the BGP session or wasting extra RAM.



### Q72: How does DHCP Snooping protect against rogue DHCP servers, and what is Option 82?

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

DHCP Snooping classifies switch ports as **trusted** (uplinks to legitimate DHCP servers) or **untrusted** (access ports), dropping any DHCPOFFER or DHCPACK arriving on untrusted ports while building a binding database (MAC + IP + VLAN + Port). **Option 82 (DHCP Relay Agent Information)** inserts switch/port metadata into relayed DHCP requests; if an upstream relay sees Option 82 from an untrusted source with giaddr=0.0.0.0, it drops the packet unless configured to trust it.



### Q73: What happens during ARP Flux on multi-homed Linux/Unix servers, and how does it affect switching?

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

When a host has multiple NICs in the same subnet, Linux by default responds to ARP requests for any local IP on any interface, causing upstream switches to map multiple IPs to the same MAC or flap MAC entries across ports. Fix this on the host using arp_ignore=1 and arp_announce=2, or place each NIC in a separate VLAN/subnet.



### Q74: Compare SPAN, RSPAN, and ERSPAN for packet capture.

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

- **SPAN:** Mirrors traffic from source ports/VLANs to a destination analyzer port on the **same local switch**.
- **RSPAN:** Carries mirrored traffic across Layer 2 trunks to a remote switch using a dedicated **RSPAN** **VLAN** (MAC learning disabled).
- **ERSPAN:** Encapsulates mirrored packets inside **GRE tunnels** so traffic can be routed across any Layer 3 IP network to a centralized packet analyzer.



### Q75: What is Gracefully Restart (NSF/GR) in routing protocols?

<!-- q: new=false; section=Deep Packet-Level & Architecture Troubleshooting -->

Non-Stop Forwarding (NSF) / Graceful Restart allows a router's **data plane** to continue forwarding packets using existing FIB entries while its **control plane** restarts or fails over to a redundant supervisor. Neighboring routers temporarily retain stale routes instead of tearing down adjacencies and triggering network-wide reconvergence.



### Q76: How does Segment Routing (SR-MPLS / SRv6) simplify networks compared to LDP and RSVP-TE?

<!-- q: new=false; section=Segment Routing & Modern Transport -->

Segment Routing eliminates separate label distribution signaling protocols like **LDP** and **RSVP-TE** by encoding forwarding instructions (Segments/SIDs) directly into IGP extensions (**OSPF** or **IS-IS**) and BGP. The ingress node imposes an ordered list of Segment IDs in the packet header, removing per-flow state from transit core routers and enabling native **TI-LFA (Topology-Independent Loop-Free Alternate)** sub-50ms fast reroute.



### Q77: Explain Prefix-SID vs. Adjacency-SID in Segment Routing.

<!-- q: new=false; section=Segment Routing & Modern Transport -->

- **Prefix-SID:** A globally unique segment ID assigned to a node's loopback IP prefix, instructing transit routers to forward packets along the shortest ECMP-aware IGP path to that node.
- **Adjacency-SID:** A locally significant segment ID representing a specific outgoing link/neighbor on a router, allowing traffic engineering controllers to steer packets across strict, non-shortest-path links.



### Q78: What is TI-LFA (Topology-Independent Loop-Free Alternate)?

<!-- q: new=false; section=Segment Routing & Modern Transport -->

TI-LFA uses Segment Routing repair lists (Node-SIDs and Adjacency-SIDs) to pre-compute a guaranteed **post-convergence backup path** for any link or node failure, regardless of network topology. Unlike classic LFA or Remote LFA, TI-LFA achieves **100% topology coverage** with sub-50ms failover without needing targeted LDP sessions.

![Figure 10: TI-LFA repair list along the post-convergence path.](assets/img/rs-fig10.webp)



### Q79: How does EVPN Active-Active Multi-Homing work using Ethernet Segments (ESI)?

<!-- q: new=false; section=Advanced VXLAN EVPN & Data Center Multi-Homing -->

When a server or downstream switch connects to two or more Leaf switches via an LACP port-channel, all participating Leafs are configured with the exact same **10-byte Ethernet Segment Identifier (ESI)**. Leafs advertise **EVPN Type-1 (Ethernet Auto-Discovery)** and **Type-4 (Ethernet Segment)** routes so remote VTEPs can load-balance traffic across all Leafs serving that ESI, while **Designated Forwarder** **(DF)** election ensures only one Leaf forwards BUM traffic to the host to prevent duplicates.

![Figure 11: EVPN all-active multi-homing with an Ethernet Segment (ESI).](assets/img/rs-fig11.webp)



### Q80: Explain Split-Horizon filtering in EVPN multi-homing.

<!-- q: new=false; section=Advanced VXLAN EVPN & Data Center Multi-Homing -->

In an active-active EVPN multi-homed setup, if a host sends a broadcast frame to Leaf-1, Leaf-1 replicates it to Leaf-2 over the VXLAN fabric. Leaf-2 inspects the encapsulated **ESI label** (or source VTEP/ESI mapping) and blocks the frame from exiting back down the same Ethernet Segment toward the originating host, preventing Layer 2 loops without STP.



### Q81: Compare Symmetric IRB and Asymmetric IRB in VXLAN EVPN routing.

<!-- q: new=false; section=Advanced VXLAN EVPN & Data Center Multi-Homing -->

- **Asymmetric IRB:** Routing happens only on the **ingress VTEP**; the ingress VTEP must host both the source and destination VLANs/VNIs, and traffic travels across the fabric bridged inside the destination L2 VNI.
- **Symmetric IRB:** Routing happens on **both** the ingress and egress VTEPs using a dedicated **Layer 3** **VNI (L3VNI)** per tenant VRF. Ingress VTEPs only need to configure VLANs/VNIs for locally attached hosts, making Symmetric IRB far more scalable for large multi-tenant data centers.

![Figure 12: Symmetric IRB: route at the ingress leaf, route again at the egress leaf.](assets/img/rs-fig12.webp)



### Q82: What is ARP Suppression in an EVPN fabric, and how does it reduce BUM traffic?

<!-- q: new=false; section=Advanced VXLAN EVPN & Data Center Multi-Homing -->

Each VTEP caches host MAC-to-IP bindings learned via local ARP snooping and remote **EVPN Type-2** routes. When a local host sends an ARP broadcast request, the local VTEP intercepts it and replies directly with a **proxy ARP unicast response** if the target MAC is in its cache, eliminating broadcast ARP flooding across the spine-leaf fabric.



### Q83: Explain the difference between LLQ (Low Latency Queueing) and CBWFQ.

<!-- q: new=false; section=Advanced QoS & Buffering Architectures -->

- **CBWFQ (Class-Based Weighted Fair Queueing):** Guarantees minimum bandwidth shares to different traffic classes during congestion using separate queues, preventing starvation.
- **LLQ:** Adds a **strict priority queue (PQ)** on top of CBWFQ for delay-sensitive traffic like VoIP (EF), servicing the priority queue first while policing it during congestion so voice cannot starve control or data queues.



### Q84: How does DSCP map to Layer 2 CoS (802.1p), and what happens across a routed boundary?

<!-- q: new=false; section=Advanced QoS & Buffering Architectures -->

Layer 2 802.1Q headers carry a 3-bit **CoS (0–7)** field that disappears whenever a router strips the Ethernet header at a Layer 3 hop. Therefore, edge switches trust or mark the **6-bit DSCP** value inside the persistent IP header (for example, DSCP EF 46 maps to CoS 5, and AF41 34 maps to CoS 4), allowing end-to-end QoS consistency across routed hops.



### Q85: What are microbursts, and why can a link show 20% average utilization yet still drop packets?

<!-- q: new=false; section=Advanced QoS & Buffering Architectures -->

Monitoring tools average interface traffic over 30-second or 5-minute polling intervals, masking sub-millisecond traffic spikes (microbursts) caused by storage replication, TCP bursts, or incast traffic on high-speed links. Even at 20% average utilization, a 1-millisecond burst exceeding 100% line rate overflows shallow switch egress buffers and causes tail drops—detectable via hardware queue drop counters rather than SNMP averages.



### Q86: Compare VoQ (Virtual Output Queueing) and traditional shared-buffer ingress/egress queueing.

<!-- q: new=false; section=Advanced QoS & Buffering Architectures -->

In traditional switches, congested egress ports can cause **Head-of-Line (HoL) Blocking** at ingress buffers, delaying packets destined for uncongested ports. **VoQ** creates dedicated queues at the **ingress** pipeline for each egress port across the switch fabric, ensuring congestion on one destination port never blocks traffic headed to healthy ports.



### Q87: Compare NETCONF, RESTCONF, and gNMI in modern network automation.

<!-- q: new=false; section=Network Automation, Programmability & Telemetry -->

- **NETCONF:** Uses XML encoding over SSH (port 830) with transactional operations (<edit-config>, candidate/running datastores, commit/rollback).
- **RESTCONF:** Provides an HTTP/HTTPS RESTful API using JSON or XML encoding to manipulate YANG data models without full transactional locking.
- **gNMI (gRPC Network Management Interface):** Uses HTTP/2 and Protocol Buffers for high-performance configuration management and **model-driven streaming telemetry** (pushing real-time state updates instead of slow SNMP polling).

:::update
gNMI also provides **Subscribe** (streaming telemetry: sample, on-change, target-defined) and pairs with **gNOI** for operational actions (reboot, file transfer) and **OpenConfig** models. Streaming telemetry has largely replaced SNMP polling for performance data. NETCONF locks datastores and supports confirmed commit.
:::



### Q88: What is a YANG data model, and why is it critical for multi-vendor automation?

<!-- q: new=false; section=Network Automation, Programmability & Telemetry -->

**YANG** (RFC 7950) is a structured data modeling language that defines the hierarchy, data types, and constraints of configuration (config true) and operational state (config false) data. It enables deterministic, vendor-neutral (e.g., OpenConfig) validation and automation via NETCONF, RESTCONF, and gNMI without brittle CLI screen-scraping.



### Q89: Explain idempotency in network automation tools like Ansible or Terraform.

<!-- q: new=false; section=Network Automation, Programmability & Telemetry -->

**Idempotency** guarantees that running an automation playbook or configuration template multiple times produces the exact same end state on the network device without duplicating entries or triggering unnecessary service disruptions after the desired state is already achieved.



### Q90: A company acquires another firm with overlapping 10.10.0.0/16 IP space. How do you interconnect both networks without immediate re-IPing?

<!-- q: new=false; section=Scenarios -->

Use **VRFs** combined with **Dual-NAT (twice NAT / bidirectional NAT)** on boundary routers or firewalls:

1. Place Company A and Company B into separate VRFs (VRF_A and VRF_B).

2. Translate Company A's 10.10.0.0/16 into a unique transit pool (e.g., 172.30.0.0/16) when entering

VRF_B, and translate Company B's 10.10.0.0/16 into 172.31.0.0/16 when entering VRF_A, updating internal DNS views to return the translated addresses.



### Q91: How do you achieve deterministic active/backup WAN failover with BGP across two different ISPs?

<!-- q: new=false; section=Scenarios -->

- **Outbound control:** Set higher **Local Preference** (e.g., 200 vs. 100) on routes received from the primary ISP and advertise a default route into the internal IGP via primary edge routers.
- **Inbound control:** Advertise **more specific prefixes** (e.g., /24s) to the primary ISP and only the **aggregate summary** (e.g., /22) to the backup ISP (using AS-Path prepending as a secondary hint), because longest-prefix match always wins globally regardless of ISP Local Preference.



### Q92: Why would you use BGP Route Origin Validation (RPKI) on an internet edge router?

<!-- q: new=false; section=Scenarios -->

**RPKI (Resource Public Key Infrastructure)** cryptographically binds IP prefixes to authorized origin ASNs via **Route Origin Authorizations (ROAs)**. Edge routers validate received BGP prefixes against a local RPKI cache and drop **Invalid** announcements, protecting the network from accidental BGP route leaks and malicious prefix hijacks.



### Q93: What happens when a switch TCAM table becomes full, and how does it impact forwarding?

<!-- q: new=false; section=Scenarios -->

When the **Ternary Content-Addressable Memory (TCAM)** runs out of space for ACLs, QoS rules, or L3 routes, new entries fail to program in hardware. Depending on platform defaults, traffic matching overflowed entries is either **punted to the CPU** (causing severe latency and CPU spikes) or **dropped/bypassed** (potentially breaking security policies).



### Q94: Explain Control-Plane vs. Data-Plane loop prevention in MPLS L3VPNs when a customer site is dual-homed (SoO).

<!-- q: new=false; section=Scenarios -->

When a customer site connects to two PE routers running BGP, standard AS-Path loop prevention fails if as-override is enabled or if both sites share the same ASN. Configuring **Site of Origin (SoO)**—an extended BGP community tagging routes from a specific customer site—instructs the peer PE router not to advertise those routes back into the same site, preventing routing loops.



### Q95: How does MACsec (IEEE 802.1AE) differ from IPsec?

<!-- q: new=false; section=Scenarios -->

- **MACsec:** Encrypts and authenticates frames at **Layer 2** hop-by-hop across Ethernet links (including ARP, LLDP, and L3 headers) at full line rate in switch/router PHY hardware using **MKA (MACsec Key** **Agreement)**.
- **IPsec:** Encrypts packets at **Layer 3** end-to-end across routed IP networks (including the internet), leaving outer IP headers unencrypted for routing.



### Q96: Why do you configure ip ospf network point-to-point on Ethernet links connecting only two routers?

<!-- q: new=false; section=Scenarios -->

On default broadcast Ethernet interfaces, OSPF elects a **DR and BDR**, adding unnecessary wait timers (Wait Timer = Dead Timer, 40 seconds) during convergence and generating extra Type-2 Network LSAs. Setting point-to-point skips DR/BDR election, speeds up adjacency formation, and trims LSDB size.



### Q97: What is BGP Add-Path, and why is it needed when using Route Reflectors?

<!-- q: new=false; section=Scenarios -->

By default, a Route Reflector advertises only its **single best path** per prefix to clients, hiding redundant exit points and preventing ECMP load-balancing or fast failover (BGP PIC) on edge routers. **BGP Add-Path** **(RFC 7911)** attaches a unique **Path Identifier** to each NLRI, allowing RRs to advertise multiple diverse paths for the same prefix simultaneously.

:::update
RFC 7911 identifies each path with a Path ID; vendors let you advertise 'best N' or 'all paths within a metric'. It is the enabling feature for BGP PIC edge on route-reflector designs.
:::



### Q98: How do you safely perform a hitless software upgrade (ISSU) or maintenance drain on a core router?

<!-- q: new=false; section=Scenarios -->

1. Activate **BGP Graceful Shutdown (g-shut community 65535:0)** or lower Local Preference / raise

IGP metric (max-metric router-lsa in OSPF, set-overload-bit in IS-IS) so peers gracefully shift traffic away before sessions drop.

2. Verify traffic counters drop to zero on transit interfaces.

3. Perform the upgrade/reload, confirm control-plane convergence and FIB sync, and restore normal

metrics.



### Q99: What is the difference between a stateful firewall failover and an FHRP (HSRP/VRRP) failover?

<!-- q: new=false; section=Scenarios -->

FHRP only migrates a **virtual gateway IP and MAC** at Layer 2/3 without awareness of Layer 4–7 connection tables. Stateful firewall HA pairs synchronize **active session tables, TCP sequence** **numbers, and NAT translations** over a dedicated state link so existing TCP/UDP sessions survive failover without resetting.



### Q100: When designing a greenfield enterprise campus network today, what are the core architectural pillars you enforce?

<!-- q: new=false; section=Scenarios -->

- **Layer 3 Routed Access or Spine-Leaf / SD-Access underlay:** Eliminate spanning-tree blocked links and minimize Layer 2 failure domains.
- **Redundant Core & Dual-Homed Uplinks:** Use ECMP routing, BFD, and sub-second convergence protocols.
- **Zero-Trust Access Edge:** Enforce **802.1X**, **MACsec**, **DHCP Snooping**, **DAI**, **IPv6 RA Guard**, and micro-segmentation (VRFs / SGTs).
- **Automation & Observability:** Standardize configurations via YANG/API templates and monitor health using streaming telemetry, NetFlow/IPFIX, and synthetic SLA probes.



### N1: Compare RSTP and MST, and when would you use each?

<!-- q: new=true; section=Layer 2, Campus and First-Hop Security (new) -->

**Rapid PVST+** runs one RSTP instance per VLAN (easy, load balances by VLAN root, but one instance per VLAN consumes CPU and BPDUs). **MST (802.1s)** maps groups of VLANs to a small number of instances, scaling to thousands of VLANs; all switches in a region must share name, revision and VLAN-to-instance mapping, otherwise they fall out of the region. Interop: MST can interoperate with PVST+ via the CST (instance 0). Use Rapid PVST+ for small to mid campuses, MST at scale or in multi-vendor networks.



### N2: Which STP protection features do you deploy on access, distribution and core ports?

<!-- q: new=true; section=Layer 2, Campus and First-Hop Security (new) -->

| Feature | Where | What it does |
|---|---|---|
| PortFast + BPDU Guard | Access ports | Edge port forwards immediately; err-disables if a BPDU arrives |
| Root Guard | Ports that must never become root-facing | Blocks superior BPDUs (root-inconsistent) |
| Loop Guard | Non-designated links | Prevents a blocking port from moving to forwarding when BPDUs stop |
| UDLD | Fibre links | Detects unidirectional links |
| BPDU Filter | Rare | Suppresses BPDUs; dangerous if misused |

The combination of BPDU guard on edge and root guard toward other switches is the baseline.



### N3: How do 802.1X, MAB and dynamic VLAN or SGT assignment work in a campus?

<!-- q: new=true; section=Layer 2, Campus and First-Hop Security (new) -->

A supplicant authenticates through the switch (authenticator) to RADIUS (for example ISE or ClearPass) using EAP; devices without a supplicant fall back to **MAC Authentication Bypass**. The server returns authorisation: VLAN, downloadable ACL, or a **Security Group Tag** (TrustSec / SD-Access) enforced downstream. Use open or low-impact mode during rollout, critical VLAN for RADIUS failure, and MACsec for link encryption.



### N4: How does DHCP Snooping interact with Dynamic ARP Inspection and IP Source Guard?

<!-- q: new=true; section=Layer 2, Campus and First-Hop Security (new) -->

DHCP Snooping builds a binding table (MAC, IP, VLAN, port) from trusted-server replies; **DAI** validates ARP packets against it; **IP Source Guard** filters traffic whose source IP/MAC do not match the binding. Trust uplinks and DHCP server ports only, rate-limit DHCP/ARP on access ports, and for static hosts add static bindings. In EVPN fabrics ARP suppression and anycast gateway partly replace this.



### N5: What is Segment Routing Traffic Engineering (SR-TE) and how does a policy get steered?

<!-- q: new=true; section=Advanced additions (new) -->

An SR policy is identified by (headend, color, endpoint) and holds one or more candidate paths (explicit segment lists or dynamic paths computed by the headend or a PCE based on an optimisation objective such as IGP, TE or latency, with constraints like affinity). BGP routes carrying a **color extended** **community** are steered into the matching policy (automated steering). The packet carries the segment list (labels in SR-MPLS, SIDs in SRv6) so the core holds no per-flow state.



### N6: What is Flex-Algo and how does it differ from RSVP-TE?

<!-- q: new=true; section=Advanced additions (new) -->

Flexible Algorithm lets operators define IGP algorithms (128-255) with their own metric type (IGP, TE, delay) and constraints; each router that participates computes a separate SPF and gets its own Prefix-SID per algorithm. Traffic is steered with a single SID, for example low-latency plane vs cost plane, without per-LSP signalling. RSVP-TE keeps per-flow state and supports bandwidth reservation; SR-TE with Flex-Algo is stateless and simpler to scale.



### N7: What is SRv6 uSID and why is it used?

<!-- q: new=true; section=Advanced additions (new) -->

SRv6 puts SIDs in an IPv6 Segment Routing Header, which is large when many segments are needed. **uSID** **(micro-SID)** compresses several 16-bit micro-segments into one 128-bit IPv6 address, so a 6-hop path fits in the destination address with no SRH overhead. It keeps SRv6's service programmability (L3VPN, EVPN) while reducing header size.



### N8: How do you migrate an MPLS LDP network to Segment Routing?

<!-- q: new=true; section=Advanced additions (new) -->

1. Enable SR in the IGP (OSPF/IS-IS) with an SRGB and Prefix-SIDs on loopbacks.

2. Run **SR and LDP in parallel**; use the SR-LDP mapping server and `segment-routing mpls sr-prefer` to

prefer SR labels once validated.

3. Enable TI-LFA and microloop avoidance.

4. Move services (L3VPN, EVPN) over SR, then remove LDP and RSVP-TE.

Keep MTU and label stack depth (MSD) limits of hardware in mind.



### N9: How does EVPN Multi-Site / DCI extend VXLAN fabrics?

<!-- q: new=true; section=Advanced additions (new) -->

Each site runs its own VXLAN-EVPN fabric; **border gateways (BGWs)** terminate the intra-site VXLAN and re-originate inter-site VXLAN and EVPN routes, so there is one large fault domain broken into several small ones. Features: per-site BGP ASNs with eBGP between sites, anycast BGW, split-horizon and designated forwarder election for BUM, and flood control. Alternatives are Layer 2 DCI (vPC/OTV legacy) or Layer 3 DCI with stretched VNI avoidance.



### N10: How do EVPN route type 1 and type 4 support multi-homing, and what are the DF election options?

<!-- q: new=true; section=Advanced additions (new) -->

Type 1 (Ethernet A-D) per ES/per EVI provides **mass withdraw** (a link failure removes thousands of MACs with one route) and aliasing (load-balancing to all PEs of an ES); Type 4 (Ethernet Segment) discovers the PEs on an ES to elect a **Designated Forwarder** for BUM traffic (modulo or preference-based per RFC 8584). Type 2 carries MAC/IP with the ESI so remote VTEPs know the ES.



### N11: When would you choose IS-IS over OSPF in a design?

<!-- q: new=true; section=Advanced additions (new) -->

IS-IS runs directly over L2 (CLNS) so it is independent of IP addressing, supports one protocol for IPv4 and IPv6 natively, has a simpler flat TLV extension model (SR, TE, flex-algo), and two-level hierarchy that scales well in large SP cores. OSPF has stronger enterprise familiarity and stub/NSSA options for redistribution. In SP and hyperscale cores IS-IS is common; enterprises mostly use OSPF.



### N12: How does BGP Labeled Unicast (BGP-LU) support seamless MPLS?

<!-- q: new=true; section=Advanced additions (new) -->

BGP-LU (RFC 8277) distributes loopback prefixes with MPLS labels across IGP domains, so access, aggregation and core areas can stay as separate small IGP domains while end-to-end LSPs exist between PEs. Border routers re-advertise with next-hop-self and swap labels. SR-MPLS with BGP-LU or SR-PCE inter-domain paths is the modern replacement.



### N13: Compare PIM-SM, PIM-SSM and Bidirectional PIM.

<!-- q: new=true; section=Multicast, IPv6, QoS and Automation (new) -->

| Mode | Tree | Needs RP | Use |
|---|---|---|---|
| PIM-SM | Shared (*,G) then SPT (S,G) | Yes | General ASM |
| PIM-SSM (232/8) | Only (S,G) with IGMPv3/MLDv2 | No | Known sources, simplest and most secure |
| BIDIR-PIM | Shared bidirectional (*,G) | Yes (RPL) | Many-to-many with many sources, low state |

SSM removes RP failure and source discovery issues; use it when applications support IGMPv3.



### N14: How is multicast delivered in a VXLAN-EVPN fabric?

<!-- q: new=true; section=Multicast, IPv6, QoS and Automation (new) -->

Overlay BUM and multicast use either **underlay multicast** (PIM BiDir or SM, one group per VNI or shared) or **ingress/head-end replication** (the source VTEP unicasts copies to each remote VTEP learned through Type-3 routes). Head-end replication needs no multicast underlay but costs bandwidth; with **IGMP** **snooping and EVPN Type-6/7/8** (selective multicast), only interested VTEPs receive the traffic.



### N15: How do you migrate to IPv6 and which transition mechanisms are in use today?

<!-- q: new=true; section=Multicast, IPv6, QoS and Automation (new) -->

Dual stack remains the baseline. For IPv4-only destinations from IPv6-only networks use **NAT64 + DNS64**, or **464XLAT (CLAT)** on mobile devices; IPv6-only data centre fabrics are common in hyperscale. Tunnelling (6rd, 6in4) is legacy. Plan addressing (/48 per site, /64 per VLAN), first-hop security (RA Guard, DHCPv6 Guard, ND inspection) and monitoring for both stacks.



### N16: What are PFC, ECN and DCQCN, and why do they matter for lossless Ethernet (RoCEv2)?

<!-- q: new=true; section=Multicast, IPv6, QoS and Automation (new) -->

**PFC (802.1Qbb)** pauses a single priority class to avoid drops, but can cause head-of-line blocking or deadlocks if overused; **ECN** marks packets (CE) when queues build so endpoints slow down before drops; **DCQCN** is the RoCE congestion-control algorithm using ECN feedback (CNP). Typical design: ECN as the primary tool, PFC as a safety net, with WRED/ECN thresholds tuned per queue and a watchdog for PFC storms.



### N17: How do you design a QoS policy for voice, video and critical data on a campus and WAN?

<!-- q: new=true; section=Multicast, IPv6, QoS and Automation (new) -->

Classify and mark at the edge (trust boundary: IP phones, not PCs), map DSCP: EF (voice) to priority queue with a policer, AF41 (video) to a bandwidth class, AF21 to critical data, CS1 scavenger, default best-effort. On the WAN **shape to the circuit rate** with hierarchical policy (parent shaper, child queues), apply WRED on data classes, and re-mark at the service-provider handoff according to the SP class model.



### N18: What is model-driven telemetry and how does it differ from SNMP?

<!-- q: new=true; section=Multicast, IPv6, QoS and Automation (new) -->

Devices **stream** YANG-modelled data via gNMI/gRPC (or NETCONF notifications) either periodically or on change, encoded in protobuf/JSON at high resolution (seconds or less). SNMP polls MIBs at minute-scale intervals with limited scalability. A typical stack: gNMI collector (Telegraf/gnmic) -> time-series database (Prometheus/InfluxDB) -> Grafana alerts.



### N19: How do you build a network CI/CD pipeline with validation?

<!-- q: new=true; section=Multicast, IPv6, QoS and Automation (new) -->

Source of truth (NetBox/Nautobot) + templates (Jinja2) generate configs; a Git merge request triggers linting, **Batfish** (offline config analysis: reachability, ACL, BGP session checks), **pyATS/Genie** or containerlab/CML tests in a virtual topology, then a controlled deployment with Ansible/Nornir/Terraform and post-checks (gNMI state compare) and an automatic rollback path. Changes move from lab to canary site to production.

