<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is MPLS and why do service providers and enterprises use it?

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:** **Multiprotocol Label Switching (MPLS)** forwards packets using short fixed-length **labels** instead of a longest-prefix IP lookup at every hop. Packets are classified once at the network edge into a **Forwarding Equivalence Class (FEC)**, given a label, and then switched along a **Label Switched Path (LSP)** by swapping labels. It sits between Layer 2 and Layer 3, which is why it is called a "2.5" protocol.

Why it is used:

- **L3VPN and L2VPN services**: many customers share one backbone with isolated routing tables (VRFs) and overlapping address space.
- **BGP-free core**: core (P) routers only need IGP routes to loopbacks and labels, not the full Internet or customer table.
- **Traffic engineering**: **RSVP-TE** or **Segment Routing** steer traffic over non-shortest paths and provide **fast reroute**.
- **QoS**: the 3-bit **TC** field carries class information across the core.

:::accuracy
A common misconception is that MPLS exists because it is "faster". Hardware CEF/ASIC lookups removed any real speed advantage years ago. The value is **service flexibility** (VPNs, TE, FRR), not raw forwarding speed.
:::

**Common mistake:** equating "MPLS" with a WAN product. MPLS is a forwarding technology; an "MPLS WAN" is typically a provider-run L3VPN built on it.

### Q2: Describe the MPLS label format and the label stack.

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:** An MPLS header entry (sometimes called the **shim header**) is **32 bits**:

| Field | Size | Purpose |
|---|---|---|
| **Label** | 20 bits | Forwarding identifier (values 0-15 are reserved) |
| **TC (Traffic Class)** | 3 bits | QoS marking, formerly called **EXP** |
| **S (bottom of stack)** | 1 bit | Set to 1 on the last label in the stack |
| **TTL** | 8 bits | Loop prevention, normally copied from the IP TTL at ingress |

Entries are stacked, **top label first**, between the Layer 2 header and the IP header. Ethertype is **0x8847** for unicast and **0x8848** for multicast.

Three label operations exist:

- **Push**: ingress LER adds a label (or several).
- **Swap**: LSR replaces the top label.
- **Pop**: label is removed, at the penultimate hop or the egress.

The stack allows hierarchy: in an L3VPN the **outer (transport) label** reaches the egress PE and the **inner (VPN) label** selects the VRF or interface. With TE/FRR or Inter-AS, more labels are added.

**MTU impact:** each label adds **4 bytes**, so two labels add 8 bytes. Core links must carry the customer MTU plus the label stack, or large packets get dropped or fragmented.

### Q3: Explain the roles CE, PE, P, LSR and LER.

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:** These terms describe both **customer/provider roles** and **forwarding roles**.

| Term | Meaning |
|---|---|
| **CE (Customer Edge)** | Customer router connecting to the provider. It has no MPLS awareness and just runs a routing protocol or static routes toward the PE. |
| **PE (Provider Edge)** | Provider router facing customers. It holds **VRFs**, runs **MP-BGP**, and pushes/pops labels. |
| **P (Provider)** | Core router with no customer connections. It only swaps labels and holds no customer routes. |
| **LSR (Label Switching Router)** | Any router that forwards based on labels, i.e. P and PE. |
| **LER (Label Edge Router)** | An LSR at the edge of the MPLS domain that imposes (ingress) or disposes (egress) labels. A PE is normally an LER. |

Key point: **CE/PE/P** is a topological, service-level view, while **LSR/LER** describes the label operation. A PE is an LER; a P is a pure LSR.

**Design notes:**

- Customer routes live only on PEs (and route reflectors), which is why the core scales.
- Some operators use **PE-P combined** devices in small networks; this is valid but increases the blast radius.
- A device may also be an **ASBR** or **route reflector**, roles layered on top of these.

### Q4: How does LDP establish sessions and distribute labels?

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:** **Label Distribution Protocol (LDP)** assigns labels to IGP prefixes and exchanges them with neighbours.

1. **Discovery**: LSRs send **UDP 646 Hello** messages to the all-routers multicast **224.0.0.2** on MPLS-enabled links (targeted LDP uses unicast hellos).
2. **Session**: the router with the **higher transport address** opens a **TCP 646** connection. By default the transport address is the **LDP router-ID**, so that address must be reachable (usually a loopback).
3. **Label exchange**: each LSR advertises a binding for each FEC.

The LDP identifier is a 4-byte router-ID plus a 2-byte label space (0 for platform-wide labels).

Typical modes on Ethernet (frame-mode) MPLS:

- **Downstream unsolicited** advertisement.
- **Liberal label retention**: bindings from all neighbours are kept in the LIB, not only from the current next hop, which speeds convergence.
- **Control mode** (ordered or independent) varies by platform and is covered in Q10; Cisco IOS frame-mode normally behaves as independent control.

**Cisco IOS-XE configuration:**

```
mpls ldp router-id Loopback0 force
interface GigabitEthernet0/0/0
 mpls ip
```

**Common mistakes:** the loopback not being advertised in the IGP (session never forms), ACLs blocking TCP/UDP 646, and summarising loopbacks so the exact /32 FEC has no label. Use **LDP-IGP synchronisation** to avoid black-holing traffic while LDP is down after a link recovers.

### Q5: What is PHP, and what are implicit and explicit null labels?

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:** **Penultimate Hop Popping (PHP)** means the second-to-last LSR removes the transport label before sending the packet to the egress LSR. The egress then avoids a wasted label lookup followed by an IP lookup.

The egress LSR triggers PHP by advertising a special **reserved label** for its own connected or loopback prefix:

| Label | Name | Behaviour |
|---|---|---|
| **3** | **Implicit null** | Upstream router pops the label (PHP). Never appears on the wire. |
| **0** | **IPv4 explicit null** | Label is kept, egress pops it. Preserves the **TC** bits. |
| **2** | **IPv6 explicit null** | Same idea for IPv6. |
| **1** | Router alert | Forces software processing. |

Implicit null is the **default** on Cisco. Use **explicit null** when the egress must see the TC value, for example with the **pipe QoS model** where the provider's marking determines egress queuing.

In an L3VPN, thanks to PHP the egress PE receives a packet carrying **only the VPN label**; the transport label was already popped. If you see two labels arriving at the egress PE, PHP is not in play (explicit null, or a different design).

**Pitfall:** PHP exposes the inner header to the penultimate router, which is harmless for L3VPN but matters for features that expect labels on the final hop (some OAM and QoS designs).

### Q6: Explain the difference between RIB, LIB, LFIB and FIB (CEF).

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:**

- **RIB**: IP routing table, populated by IGP/BGP/static.
- **LIB (Label Information Base)**: control-plane table of **all label bindings** learned from LDP neighbours (and local ones), for every prefix.
- **LFIB (Label Forwarding Information Base)**: data-plane table used to forward **labelled** packets. It contains only the binding from the **chosen next hop** (the one the RIB selects). Entries: incoming label, action (swap/pop), outgoing label, outgoing interface, next hop.
- **FIB (CEF)**: data-plane table for **unlabelled** IP packets, extended with the outgoing label for packets that must be labelled (push).

Process: the IGP chooses the best path; LDP looks up which neighbour is the next hop for the prefix; the label that neighbour advertised becomes the outgoing label; this is installed in the LFIB (for transit) and CEF (for ingress).

Verification commands on Cisco IOS-XE:

```
show ip route 10.0.0.5
show mpls ldp bindings 10.0.0.5 32
show mpls forwarding-table 10.0.0.5
show ip cef 10.0.0.5 detail
```

:::accuracy
**CEF is mandatory** for MPLS on Cisco platforms. If CEF is disabled, labels are not imposed. Entries showing **No Label** or **Untagged** as the outgoing label mean the next hop has not advertised a binding, usually because LDP is down or the prefix is summarised.
:::

### Q7: What are VRFs, Route Distinguishers and Route Targets, and how do RD and RT differ?

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:** A **VRF** is a separate routing and forwarding table on a PE, used to isolate customers and allow overlapping IP space.

- **Route Distinguisher (RD)**: an **8-byte** value prepended to the 4-byte IPv4 prefix to form a 12-byte **VPNv4 prefix**. It only makes routes **unique** in BGP. It does not control who receives them.
- **Route Target (RT)**: an **extended community** attached to the route that controls **import and export** between VRFs. **Export RT** is attached when the route is advertised into MP-BGP; a VRF imports routes whose RT matches one of its **import RTs**.

Short version: **RD = uniqueness, RT = policy**. A VRF has one RD but can have many import/export RTs.

**Cisco IOS-XE configuration:**

```
vrf definition CUST_A
 rd 65000:100
 address-family ipv4
  route-target export 65000:100
  route-target import 65000:100
 exit-address-family
!
interface GigabitEthernet0/0/1
 vrf forwarding CUST_A
 ip address 192.0.2.1 255.255.255.252
```

**Design tips:**

- Use a **unique RD per VRF per PE** (for example embedding the PE loopback). This lets route reflectors keep multiple paths for the same prefix, enabling multipath and faster convergence.
- Re-enter the IP address after applying `vrf forwarding`, because it removes the existing address.
- RTs must be agreed between sites for the intended topology (full mesh, hub-and-spoke, extranet).

### Q8: Walk through how a packet travels across an MPLS L3VPN.

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:**

**Control plane first:**

1. PE2 learns CE2's prefix through the PE-CE protocol into VRF CUST_A.
2. PE2 exports it into MP-BGP as a **VPNv4 route** with the RD, **export RT**, a **VPN label** (local to PE2), and next hop = PE2's loopback.
3. PE1 receives it (directly or via a route reflector), matches the RT to its import RT and installs the route into VRF CUST_A.
4. Separately, the IGP + **LDP** build an LSP to PE2's loopback.

**Data plane for CE1 to CE2:**

1. CE1 sends an IP packet to PE1 (normal IP).
2. PE1 does a **VRF lookup** and pushes **two labels**: the inner **VPN label** (from BGP) and the outer **transport label** (from LDP to PE2's loopback).
3. P routers **swap only the top label** and never look at the VPN label or customer IP.
4. The penultimate P router **pops** the transport label (PHP).
5. PE2 receives the packet with just the VPN label, looks it up in its LFIB, pops it and sends the IP packet to CE2 (or does a VRF IP lookup, depending on label allocation mode).

**Key insight:** the transport label gets the packet to the right PE; the VPN label tells the PE which customer it belongs to. The loopback of each PE must be a **/32** with an LSP; if it is summarised, the LDP label chain breaks.

### Q9: Show push, swap and pop label operations with a worked example across an L3VPN.

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:** Take the path CE1, PE1, P1, P2, PE2, CE2, with PE2 owning loopback 10.0.0.5/32 and advertising **VPN label 30** for the customer prefix through MP-BGP. LDP has produced these transport bindings: PE2 tells P2 **implicit null (3)** for its loopback, P2 tells P1 label **24**, and P1 tells PE1 label **17**.

| Hop | Incoming | Operation | Outgoing stack (top first) |
|---|---|---|---|
| PE1 (ingress LER) | plain IP from CE1 | **Push** two labels | 17, 30 |
| P1 | 17 | **Swap** top label 17 for 24 | 24, 30 |
| P2 (penultimate) | 24 | **Pop** (PHP, because of implicit null) | 30 |
| PE2 (egress LER) | 30 | **Pop** and forward in the VRF | plain IP to CE2 |

Points worth stating in an interview:

- The **bottom label (30)** is never touched by P routers. They look only at the top label, so they need no customer routes.
- The **S bit** is 0 on the transport label and 1 on the VPN label.
- At the ingress the **TTL** is copied (or set to 255) into each label entry, and **TC** bits are set from the QoS policy. At each swap the TTL is decremented.
- With **PHP** the egress PE sees only the VPN label, so it does one label lookup. With a **per-VRF** label that is followed by an IP lookup in the VRF; with a **per-prefix** or **per-CE** label the lookup points straight at the outgoing interface and next hop.
- A label is **locally significant**: 17, 24 and 30 only mean something to the router that allocated them.

**Common mistake:** saying the P routers swap both labels. Only the top entry is processed; deeper entries are payload to a transit LSR.

### Q10: Explain LDP label allocation and retention modes, targeted LDP sessions and LDP-IGP synchronization.

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:** LDP behaviour is described by three independent choices:

- **Advertisement**: **downstream unsolicited** (a router advertises a binding for every FEC without being asked, the norm on Ethernet) versus **downstream on demand** (the upstream router sends a Label Request and the downstream replies; used on some ATM-era and special cases).
- **Retention**: **liberal** keeps every binding learned from every neighbour, so after a topology change the new next hop's label is already present. **Conservative** keeps only the binding from the current next hop, saving memory but converging slower.
- **Control**: **ordered** only advertises a FEC upstream once a label from the next hop is held (or the router is the egress); **independent** advertises immediately, which risks a label for a path that is not yet label-switched end to end.

**Targeted LDP** forms a session between routers that are not directly connected, using unicast hellos to a configured or accepted peer address. It is used by **pseudowires**, by **LDP over RSVP-TE tunnels**, and by **session protection**, which keeps the session and bindings alive when the direct link fails but an alternative path exists.

**LDP-IGP synchronization** fixes a classic black hole: when a link returns, the IGP may prefer it before the LDP session is up, so labelled traffic is dropped. With synchronization the IGP advertises the link with a very high metric until LDP is established and bindings exchanged.

**Cisco IOS-XE configuration:**

```
router ospf 1
 mpls ldp sync
!
mpls ldp session protection
mpls ldp discovery targeted-hello accept
```

**Common mistake:** assuming LDP is IGP-independent. It follows the IGP best path; it never selects its own paths.

### Q11: How does MPLS affect MTU, and how do you calculate the core MTU and avoid black holes?

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:** Each label entry is **4 bytes**. The core must carry the customer packet plus the full label stack, otherwise large packets are dropped or fragmented. Calculate from the **IP MTU you must support end to end**:

- Plain L3VPN: customer IP packet (1500) plus transport label (4) plus VPN label (4) = **1508 bytes** of MPLS MTU.
- Add **TE or FRR** (tunnel label, bypass label): each extra label adds 4, so 1512 or 1516.
- Add **Inter-AS option B/C** or **CsC**: more labels again, so plan for a stack of up to four to six entries.
- **L2VPN/pseudowire** adds the control word (4 bytes) and the inner Ethernet header (14 bytes, 18 with a VLAN tag) on top of the labels.

A good rule is to carry **jumbo frames in the core** (for example 9000 bytes) so the label stack is never a concern, and keep the customer-facing MTU at 1500. The MPLS MTU is a separate setting from the interface (Layer 2) MTU on many platforms; on Junos the interface MTU includes Layer 2 header overhead, so allow for that.

**Why black holes happen:** a labelled packet bigger than the egress link MTU cannot be fragmented by a P router in the usual way. It may generate an ICMP "fragmentation needed" message, but P routers have no route back to the customer, so the message must be label-switched to the egress and returned; this often fails. Combined with TCP flows that set DF, the session stalls after the handshake.

**Cisco IOS-XE configuration:**

```
interface GigabitEthernet0/0/0
 mtu 9000
 mpls mtu 9000
```

**Mitigation:** raise core MTU, and as a fallback clamp **TCP MSS** at the PE or CE.

### Q12: What is TTL propagation in MPLS, and how do you hide the core from traceroute?

<!-- q: new=true; section=MPLS and L3VPN Basics -->

**Answer:** By default the ingress LER **copies the IP TTL into the MPLS TTL** of the label entry, each LSR decrements it, and the egress copies it back. Result: a customer running traceroute through a provider network sees **every P router** as a hop (as long as the P routers can return ICMP time-exceeded messages, which are label-switched to the egress and back).

Operators often disable propagation so the **core is hidden**: the ingress sets the MPLS TTL to a fixed value (255) instead of copying. The whole LSP then counts as a **single IP hop** to the customer, which hides topology and also stops internal addresses leaking to customers.

- **Cisco IOS-XE:** global command `no mpls ip propagate-ttl`. It has `forwarded` and `local` keywords, so you can hide the core from customer (forwarded) traffic while keeping it visible for traceroutes originated by the provider's own routers, which is what operators usually want.
- **Cisco IOS-XR:** the equivalent is the global MPLS TTL-propagation disable setting (`mpls ip-ttl-propagate disable`, with `forwarded` and `local` options).
- **Junos:** `set protocols mpls no-propagate-ttl`.

**Cisco IOS-XE configuration:**

```
no mpls ip propagate-ttl forwarded
```

**Considerations:**

- Hiding the core makes customer troubleshooting harder; the provider must use **MPLS traceroute** or VRF traceroute from the PEs.
- The setting must be consistent on every ingress PE or customers see an inconsistent hop count.
- It does not change forwarding; it only changes what TTL value is written at the ingress.

### Q13: How does MP-BGP carry VPNv4 and VPNv6 routes between PEs?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** **Multiprotocol BGP** (RFC 4760) extends BGP with new address families. For L3VPN the PEs use **AFI 1/SAFI 128 (VPNv4)** and **AFI 2/SAFI 128 (VPNv6)**.

Each update carries:

- **NLRI**: RD + prefix + the **VPN label**.
- **Route Target(s)** as extended communities.
- **Next hop**: the egress PE's loopback (a VPNv6 next hop is encoded as an IPv4-mapped IPv6 address such as ::FFFF:10.0.0.2).
- Normal attributes (local preference, MED, AS path, communities).

PEs peer **iBGP** from loopbacks, typically via **route reflectors**. By default, a PE discards VPNv4 routes that match no local import RT (the **route-target filter**), which saves memory, but an RR must keep everything.

**Cisco IOS-XE configuration:**

```
router bgp 65000
 neighbor 10.0.0.2 remote-as 65000
 neighbor 10.0.0.2 update-source Loopback0
 address-family vpnv4
  neighbor 10.0.0.2 activate
  neighbor 10.0.0.2 send-community extended
 exit-address-family
 address-family ipv4 vrf CUST_A
  redistribute connected
 exit-address-family
```

**Common mistakes:**

- Extended communities not sent (RT lost, so nothing imports). IOS-XE normally adds this automatically when activating the VPNv4 neighbour, but other platforms may not.
- Forgetting to activate the neighbour in the VPNv4 family.
- Next hop not reachable via a **labelled path**, so the route is unusable.

### Q14: Why and how are route reflectors used for VPNv4, and what are the pitfalls?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** A full iBGP mesh of PEs scales as n(n-1)/2 sessions. A **route reflector (RR)** lets each PE peer with two RRs only. For VPNv4, RRs reflect routes between clients without being in the forwarding path, so they are often dedicated, VRF-less control-plane boxes (physical or virtual).

**Architecture perspective:**

- Deploy **two or more RRs** with different **cluster IDs** (or the same, deliberately) in a redundant design, often per region or per service (VPNv4, VPNv6, EVPN).
- An RR accepts and stores **all VPNv4 routes** because it has no VRFs, so it needs significant memory. The default RT filter is disabled on an RR automatically.
- Scaling features: **RT-constraint** (RFC 4684) lets PEs advertise which RTs they want so the RR sends only relevant routes; **partitioned RRs** can each hold a subset of customers.

**Common mistakes:**

- **Same RD on every PE for a multihomed site**: the RR sees identical prefixes with the same RD and picks only one best path, hiding the alternative. Use **unique RDs per PE** so all paths are reflected, enabling multipath, **BGP PIC**, and faster failover. Alternatively use **BGP add-paths**.
- Forgetting `route-reflector-client` per neighbour in the VPNv4 family.
- RR not reachable via IGP after a core failure, so the entire VPN control plane suffers; always loopback-peer and use diverse paths.

**Follow-up questions:** what happens to the next hop when a route is reflected? (It is unchanged, so PEs still forward directly to the egress PE.)

### Q15: What PE-CE routing options exist and how do you choose between them?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** The PE-CE protocol decides how customer routes enter the VRF and how VPN routes return to the CE. Each option has its own loop-prevention logic.

| Option | Strengths | Concerns |
|---|---|---|
| **Static** | Simple, predictable. Needs redistribution into the VRF's BGP. | No dynamic failover without tracking/BFD; manual at scale. |
| **eBGP** | Most scalable, rich policy (communities, local-preference), natural loop prevention via AS path. **Recommended** in most designs. | Same-ASN sites need **as-override/allowas-in**. |
| **OSPF** | Familiar to enterprises; matching domain-ids keep routes as inter-area. | Needs **domain-id** matching, **sham-link** with backdoor links, DN bit handling. |
| **EIGRP** | Metric preserved across the VPN using extended communities. | Needs the **same AS** at the sites, **SoO** with backdoor links. |
| **RIP** | Legacy only. | Low scalability. |

Typical selection logic: choose **eBGP** for large, policy-heavy or multihomed customers; **static** for small stub sites; **OSPF/EIGRP** only when the customer insists on an IGP end-to-end.

**Design considerations:**

- Redistribution between the VRF's BGP and the PE-CE IGP must be configured in both directions.
- **Backdoor links** between sites (a direct customer path not using the MPLS service) create loops and suboptimal routing with IGPs; use **sham-link** (OSPF) or **SoO** (EIGRP/BGP).
- Use **BFD** for fast failure detection on the PE-CE link, and for BGP consider timers and **graceful restart**.

### Q16: Explain OSPF as the PE-CE protocol: domain-id, DN bit and sham-links.

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** With OSPF, the MPLS backbone acts like a **super-backbone** above area 0, and PEs behave like ABRs/ASBRs.

**Route types:** when a VPN route is redistributed from MP-BGP into OSPF at the remote PE:

- If the **domain-id** matches the originating OSPF process, the route appears as an **inter-area (Type 3 summary)** route.
- If it does not match, it appears as **external (Type 5, E2)**.

The default domain ID is derived from the OSPF process ID, so using the same process number on both PEs usually works; otherwise configure `domain-id` explicitly.

**DN bit:** a PE sets the **Down (DN) bit** on Type 3 LSAs it generates toward the CE (and a route tag on Type 5). Another PE ignores such LSAs when computing routes for redistribution into BGP, preventing loops if a CE site connects to multiple PEs.

**Sham-link:** if two sites have an **intra-area backdoor link** between them, OSPF prefers that intra-area path over the inter-area path through the MPLS VPN, even if the backbone is better. A **sham-link** is a virtual intra-area link between two PE VRF loopbacks (/32s advertised via BGP, not OSPF), making the MPLS path look intra-area so costs can be compared.

**Cisco IOS-XE configuration:**

```
router ospf 100 vrf CUST_A
 area 1 sham-link 10.255.0.1 10.255.0.2 cost 10
```

**Common mistakes:** sham-link loopbacks advertised through OSPF instead of BGP (causes recursion), mismatched area numbers, and mismatched domain IDs producing E2 routes with unexpected preference.

### Q17: How do as-override and allowas-in solve AS-path issues with BGP as the PE-CE protocol?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** Many enterprises use the **same ASN at every site**. Site A's route travels through the provider (65000) and arrives at Site B (also AS 65100). BGP loop prevention at CE-B sees its own ASN in the AS path and **drops the route**.

Two fixes:

- **as-override (on the PE)**: the PE replaces occurrences of the CE's ASN in the AS path with the **provider's ASN** when advertising to that CE. The CE accepts the route because its own ASN is no longer visible.
- **allowas-in (on the CE)**: the CE is told to accept a route containing its own ASN up to N times. It requires CE changes, which providers often cannot enforce.

**Cisco IOS-XE configuration:**

```
router bgp 65000
 address-family ipv4 vrf CUST_A
  neighbor 192.0.2.2 remote-as 65100
  neighbor 192.0.2.2 activate
  neighbor 192.0.2.2 as-override
```

CE alternative:

```
router bgp 65100
 neighbor 192.0.2.1 allowas-in 1
```

**Risks:** both disable normal loop detection. With multihomed sites and backdoor links, a route may loop back. Mitigate using the **Site of Origin (SoO)** extended community to tag the originating site and filter routes returning to it.

**Other points:**

- Unique ASNs per site (often private) avoid the problem altogether.
- `remove-private-as` is a different tool (stripping private ASNs toward the Internet), not a replacement.
- PE-CE eBGP sessions often need `maximum-paths` and BFD for multihoming and fast failover.

### Q18: How do you build a hub-and-spoke VPN with route targets?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** In a default L3VPN all sites import and export the same RT (full mesh). For **hub-and-spoke**, spoke sites should reach each other only via the hub, for example through a central firewall.

**Route-target scheme:**

| VRF | Export RT | Import RT |
|---|---|---|
| **Spoke VRF** (each spoke PE) | SPOKE (65000:2) | HUB (65000:1) |
| **Hub VRF-in** (receives spoke routes) | none | SPOKE (65000:2) |
| **Hub VRF-out** (advertises toward spokes) | HUB (65000:1) | none |

Spokes never import each other's routes. They only know the routes the hub advertises, typically a **default or aggregate**.

**Architecture perspective:**

- Traffic flows spoke to PE, to hub VRF-in, out to the hub CE/firewall, back to the PE through VRF-out, and onward to the destination spoke.
- The hub PE needs **two attachment circuits or subinterfaces** to the hub CE (one per VRF) so the traffic does not loop within a single VRF. A single-link variant exists but is more fragile.
- With eBGP at the hub, the hub CE re-advertises spoke routes; AS-path loop prevention may require **as-override/allowas-in**.

**Cisco IOS-XE configuration (spoke VRF):**

```
vrf definition SPOKE
 rd 65000:20
 address-family ipv4
  route-target export 65000:2
  route-target import 65000:1
 exit-address-family
```

**Common mistakes:** same RD scheme reused so routes collide, hub VRFs importing and exporting the same RT (causing spoke-to-spoke leakage), and forgetting return routing at the hub.

### Q19: How do extranet and shared-services VPNs work, and how do you keep customers isolated?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** An **extranet** or **shared-services VPN** lets multiple VPNs reach a common set of resources (DNS, DHCP, Internet gateway, voice gateways, SaaS) without reaching each other. It is built entirely with **route-target policy**.

**Scheme:**

- The **shared-services VRF** exports RT SHARED and imports each customer's RT.
- Each **customer VRF** exports its own RT and also imports SHARED.
- Customers do **not** import each other's RTs, so isolation holds.

Because the shared VRF receives all customer routes, it must be securely managed. Return traffic flows because the shared VRF knows each customer's prefixes.

**Design considerations:**

- **Overlapping addresses**: shared services cannot import two customers that use the same prefix. Use unique shared-service addressing and **NAT** (for example at a firewall or service VRF) toward customers with overlap.
- **Route filtering**: use **import/export route-maps** so a customer imports only specific shared prefixes, and the shared VRF imports only specific customer prefixes.
- **Internet access**: a common pattern is a VRF default route toward a global table or an Internet VRF; on IOS a static route with the **global** keyword can point a VRF route into the global table.
- **Security**: place a firewall between the shared services and customer VRFs; RT leaking provides routing reachability, not security by itself.

**Common mistakes:** using a wildcard import that leaks customers into each other, and forgetting that **RT leakage is bidirectional**, so a service VRF's own broad advertisements reach all subscribers.

### Q20: Compare Inter-AS MPLS VPN options A, B and C.

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** When a VPN spans two provider ASes, the **ASBRs** must exchange customer routes. Three standard options exist (RFC 4364 section 10).

| Option | How it works | Pros | Cons |
|---|---|---|---|
| **A: back-to-back VRFs** | Each ASBR has a VRF and a (sub)interface per VPN and peers per VRF with eBGP (or another PE-CE protocol). Plain IP crosses the link. | Simple, strong isolation, per-VPN QoS and policy. | Poor scalability: one interface/session per VPN. |
| **B: MP-eBGP VPNv4 between ASBRs** | ASBRs exchange labelled VPNv4 routes and **swap VPN labels** (next-hop-self). No VRFs on the ASBR. | Scales better, no per-VPN interface. | ASBRs hold all VPN routes; RT filtering/translation must be coordinated; trust between providers. |
| **C: multihop eBGP VPNv4 between RRs with labelled IPv4 between ASBRs** | ASBRs exchange **PE loopbacks with labels** (BGP-LU, RFC 8277 style); RRs/PEs exchange VPNv4 directly. | Most scalable for ASBRs, end-to-end LSP. | Needs tight coordination, loopback/label exchange, usually one organisation or very trusted partners. |

**Selection guidance:**

- Few VPNs and strict isolation: **Option A**.
- Many VPNs between partners with moderate trust: **Option B**.
- Same organisation or large-scale interconnect: **Option C**.

A hybrid sometimes called **Option AB** combines per-VPN interfaces (option A isolation) with VPNv4 control plane (option B scaling).

**Common mistakes in B:** ASBR discarding VPNv4 routes because no VRF imports them (the default RT filter must be disabled), and in C: missing labels for remote PE loopbacks.

### Q21: What is Carrier Supporting Carrier (CsC)?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** **Carrier Supporting Carrier (CsC)** is when one provider (the **backbone carrier**) sells MPLS VPN service to another provider (the **customer carrier**), which may be an ISP or another L3VPN provider.

**Problem solved:** the customer carrier has potentially hundreds of thousands of its own customer routes. The backbone carrier does not want those in its VRFs. Instead:

- The customer carrier's **internal routes** (PE and P loopbacks, infrastructure) are carried in a **single VRF** at the backbone carrier.
- The customer carrier's **customer routes** stay in its own BGP (iBGP/VPNv4) between its PEs and are never seen by the backbone.
- The CE-PE link between the carriers is **label-aware**: it exchanges labels using **LDP** or **BGP labelled unicast**, so the backbone carrier can carry labelled packets end-to-end.

**Label stack:** the packet carries extra labels: the customer carrier's own labels (VPN and transport) are inside, and the backbone carrier adds its own **transport + VPN** labels on top. This yields stacks of three or more labels.

**Scaling benefit:** the backbone's table size depends on the number of customer carrier infrastructure routes, not on end-customer routes.

**Design considerations:**

- MTU must be increased for the deeper stack.
- The customer carrier must run MPLS on the interface facing the backbone's CSC-PE.
- Trust boundary and QoS mapping must be defined, because TC bits are copied across the stack.

**Follow-up:** compare with Inter-AS option B, where the ASBRs hold the VPN routes themselves.

### Q22: Explain the transport label and VPN label, and how load balancing works over LSPs in an L3VPN.

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** The **transport (IGP/LDP) label** gets the packet to the egress PE and changes hop by hop. The **VPN (service) label** is allocated by the egress PE, advertised in MP-BGP, and identifies the VRF, the outgoing interface or the next hop. It stays unchanged between PEs. Label allocation modes on the PE are **per-prefix**, **per-VRF** and **per-CE** (next hop); per-VRF uses the fewest labels but needs an extra IP lookup at the egress, while per-prefix and per-CE avoid that lookup.

**Load balancing** happens in two places:

- **At the ingress PE**, when the BGP next hop is reachable over several equal-cost IGP paths, or when **multipath** BGP (`maximum-paths` style configuration) installs several egress PEs for a dual-homed site.
- **At each P router**, which sees only a label stack. The hardware hashes on the **label stack** and, on most platforms, can look beneath it: if the first nibble of the payload looks like IPv4 or IPv6 it hashes on source and destination IP plus ports. If a platform cannot see past the labels, all traffic between a PE pair may land on one link.

Tools that improve distribution:

- **Entropy labels**: the ingress inserts a flow-derived label so transit LSRs hash on a label instead of parsing payload.
- **Flow labels** for pseudowires, because Ethernet payloads cannot be reliably guessed.
- Avoid a single large flow, such as tunnelled backup traffic, which hashes to one path.

**Common mistake:** expecting per-packet balancing. Hashing is **per flow**, so a few large flows can still unbalance links.

### Q23: How can L3VPN customers get Internet access, and what are the design options?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** Customer VRFs are isolated from the global routing table, so Internet access must be designed. Main options:

- **Separate Internet VRF or access**: the customer buys a second link or VLAN to an Internet VRF/global interface. Cleanest isolation, most cost.
- **Default route from VRF to global table**: a static default in the VRF pointing to a next hop in the global table, which makes the PE do global lookups for VRF traffic. On IOS-XE this is a static route with the `global` keyword. The return path needs the customer prefix reachable in the global table too (static route into the VRF, or NAT).
- **Central Internet VRF with import/export**: an Internet-services VRF originates a default route and exports an RT that customer VRFs import. Customers export their prefixes with another RT that only the Internet VRF imports (the hub-and-spoke pattern). Import and export **route maps** restrict what leaks.
- **Dedicated Internet gateway or firewall**: the default points at a central firewall/NAT cluster, often in its own VRF, which separates customer traffic from the global table.

Design considerations:

- **Overlapping address space** cannot leak without NAT.
- Protect the global table: advertise only the needed prefixes, never leak the whole Internet table into VRFs.
- Prefer **NAT** at the edge; the provider core never sees customer RFC 1918 space in the global table.
- Apply **security controls** (uRPF, ACLs, per-VRF limits) because leaking breaks the isolation guarantee.

**Common mistake:** leaking VRF prefixes into the global table without a plan for return traffic, which creates asymmetric or one-way flows.

### Q24: What is RT constraint (RTC) and how does it help scale VPNv4?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** In a plain L3VPN, a route reflector sends **every VPNv4 route to every client**, and each PE then discards routes whose RT matches no local import. For a large provider this wastes bandwidth, memory and CPU on PEs that host only a few VRFs.

**Route Target Constraint (RTC, RFC 4684)** is a BGP address family (AFI 1, SAFI 132 for IPv4) in which a PE advertises **which RTs it wants** as a prefix-like NLRI: origin AS plus RT. The RR (and other BGP speakers) uses those memberships as an **outbound filter** and sends only matching VPN routes toward each peer.

Benefits:

- Fewer updates and smaller tables on PEs and RRs.
- Faster convergence after PE reboot or session reset, because fewer routes are re-sent.
- Better scale for hierarchical RR designs and **Inter-AS option B/C** boundaries, where ASBRs can advertise only what the neighbouring AS needs.

How to deploy:

- Activate the RT-constrain address family (**rtfilter** on IOS-XE, **family route-target** on Junos) between PEs and RRs.
- RTC must be supported and enabled across the full path; mixed networks may fall back to the full table to a peer lacking it.
- It does not remove the need for the RR to hold routes; RRs still store the VPN routes that someone wants.

**Cisco IOS-XE configuration:**

```
router bgp 65000
 address-family rtfilter unicast
  neighbor 10.0.0.100 activate
```

**Common mistake:** treating RTC as a replacement for route reflectors. It is a filter that makes RRs and PEs lighter.

### Q25: How do BGP PIC, add-paths and related features give fast convergence in an L3VPN?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** Classic BGP convergence is slow because the router must withdraw and reinstall potentially hundreds of thousands of VPN prefixes when an egress PE or PE-CE link fails. Fast convergence techniques pre-compute a backup and switch it in hardware.

- **BGP PIC Core**: when an IGP failure changes the path to a BGP next hop, only the IGP/next-hop entry changes. Prefixes share a **hierarchical FIB** entry per next hop, so one update repairs all prefixes at once.
- **BGP PIC Edge**: the PE holds a **precomputed backup path** for a dual-homed prefix (another PE, or another CE link) and the FIB switches to it when the primary is detected as down, independent of prefix count.
- **Add-paths** (RFC 7911): the RR advertises more than one path for a prefix instead of only its best, so a PE can know about the alternate egress PE. Without it, the RR hides the backup.
- **Unique RD per PE per VRF**: lets the RR keep and reflect both PEs' routes as different VPNv4 prefixes. With a shared RD the RR would choose a single best route, defeating the backup.
- **Best-external** and **diverse path** advertisement for the backup PE that prefers an iBGP path.
- **BFD** on PE-CE sessions and next-hop tracking speed up failure detection.

**Design considerations:**

- Backup path recovery depends on the **detection** mechanism; PIC does nothing if the failure is detected after seconds.
- Hierarchical FIB support is **platform dependent**, so verify the line card.
- Trade-off: add-paths increases RR state and update volume.

**Common mistake:** deploying add-paths but keeping the same RD on both PEs.

### Q26: What are 6PE and 6VPE, and how do they differ?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** Both let an **IPv4-only MPLS core** carry IPv6 customer traffic without enabling IPv6 on P routers.

**6PE** carries **global-table IPv6** over the IPv4 core:

- PEs run dual stack toward IPv6 sites and iBGP between them.
- IPv6 prefixes are exchanged as **labelled unicast** (AFI 2, SAFI 4), so a label is bound to each IPv6 prefix.
- The BGP next hop is the PE's IPv4 loopback encoded as an **IPv4-mapped IPv6 address** (::FFFF:a.b.c.d).
- The packet carries two labels: the **IPv4 transport LSP label** to the egress PE and the **BGP-allocated IPv6 label** beneath it.
- P routers only need IPv4 and LDP; they never see IPv6.

**6VPE** is the **L3VPN equivalent for IPv6**:

- Customer IPv6 prefixes live in VRFs.
- PEs exchange **VPNv6** routes (AFI 2, SAFI 128) with an RD and RT, exactly like VPNv4.
- The next hop is again IPv4-mapped IPv6, and the same transport plus VPN label stack is used.

| Aspect | 6PE | 6VPE |
|---|---|---|
| Customer separation | none (global IPv6) | VRFs with RD/RT |
| BGP address family | IPv6 labelled unicast | VPNv6 |
| Typical use | IPv6 Internet transit | IPv6 business VPN |

**Cisco IOS-XE configuration (6PE):**

```
router bgp 65000
 neighbor 10.0.0.2 remote-as 65000
 address-family ipv6
  neighbor 10.0.0.2 activate
  neighbor 10.0.0.2 send-label
```

**Note:** native IPv6 core transport (IPv6-capable LDP or SRv6) is the longer-term alternative. The 6PE/6VPE option is a way to introduce IPv6 services without core changes.

### Q27: How does multicast work in an L3VPN (mVPN) at concept level?

<!-- q: new=true; section=MPLS L3VPN Advanced -->

**Answer:** Customers use multicast inside their VRF, and the provider must carry it across the core without the P routers holding per-customer state. Two generations exist.

**Draft-Rosen (GRE-based) mVPN:**

- Each customer multicast VRF gets a **default MDT** (Multicast Distribution Tree), a provider multicast group joined by all PEs of that VPN, with customer traffic encapsulated in **GRE** inside provider multicast.
- A **data MDT** is created dynamically for high-bandwidth streams so only interested PEs receive them.
- Requires **PIM** in the provider core. Customer PIM adjacencies are formed over the MDT between PEs.

**NG-MVPN (BGP-based, RFC 6513/6514):**

- Uses **BGP MVPN address family** for auto-discovery and signalling, with new route types (such as Intra-AS I-PMSI A-D, Source Active A-D, C-multicast routes).
- Core transport is a **provider tunnel (P-tunnel)** which can be **mLDP** point-to-multipoint LSPs, **RSVP-TE P2MP** LSPs, **ingress replication** (unicast copies per leaf) or PIM.
- Customer joins are carried as BGP C-multicast routes rather than PIM adjacencies over a tunnel.

**Comparison:**

| Item | Draft-Rosen | NG-MVPN |
|---|---|---|
| Signalling | PIM over MDT | BGP |
| Core | multicast IP + GRE | MPLS P2MP LSPs or ingress replication |
| Scale and TE | limited | better, TE-capable |

**Design considerations:** choose ingress replication for few receivers, mLDP for many, and check platform support. Test RPF behaviour carefully because multicast failures are usually **RPF failures** at the PE.

### Q28: Compare L2VPN technologies: VPWS, VPLS and EVPN.

<!-- q: new=true; section=L2VPN and EVPN -->

**Answer:** L2VPN carries customer Ethernet frames across the provider network.

| Technology | Topology | Control plane | Key points |
|---|---|---|---|
| **VPWS** (pseudowire, EoMPLS) | Point-to-point | Targeted **LDP** (or BGP) signals a pseudowire label | Simple, port or VLAN based; no MAC learning in the provider |
| **VPLS** | Multipoint | Full mesh of pseudowires; LDP or BGP auto-discovery | PEs act as a virtual switch: **MAC learning**, flooding of unknown/broadcast, **split horizon** to prevent loops |
| **EVPN** | Multipoint or P2P | **BGP** carries MAC/IP routes | Learning in the control plane, **all-active multihoming**, **ARP/ND suppression**, better load balancing |

**Why EVPN replaces VPLS:**

- VPLS floods and learns in the data plane, and its multihoming is awkward and often active/standby.
- EVPN advertises MACs and IPs through BGP route types 1-5 (listed in Q31) instead of learning them by flooding.
- It supports MPLS or **VXLAN** data planes, so the same technology serves WAN and data centre.

**Design considerations:**

- Pseudowire/VPLS is largely legacy; new designs favour EVPN-VPWS or EVPN.
- Loop prevention: in VPLS rely on split horizon; in EVPN use designated forwarder election.
- MTU: the pseudowire adds control word and labels; the core must carry the customer frame plus overhead.
- L2VPN extends failure domains, so use it only where Layer 2 adjacency is truly required.

### Q29: How are VPWS pseudowires signalled and encapsulated?

<!-- q: new=true; section=L2VPN and EVPN -->

**Answer:** A **pseudowire (PW)** emulates a point-to-point circuit (Ethernet port, VLAN, and historically ATM or Frame Relay) across a packet network. Two PEs each attach to a local **attachment circuit (AC)** and bind it to a PW.

**Signalling options:**

- **LDP (RFC 4447)**: a **targeted LDP** session between PE loopbacks. The PE sends a Label Mapping with **FEC 128** (PW type plus **PW ID**, matched on both ends) or **FEC 129** (generalized ID using AGI/SAII/TAII, suited to auto-discovery). The label inside it is the **PW (VC) label**.
- **BGP signalling (Kompella)** for VPLS and VPWS with auto-discovery, and **EVPN-VPWS** as the modern BGP option.
- Static PWs with manually assigned labels (rare).

**Encapsulation:**

- Label stack: **transport label** (LDP/RSVP/SR) on top, **PW label** at the bottom with S=1.
- Optional **control word**, 4 bytes, for sequencing and to stop mis-hashing of Ethernet payloads as IP on P routers.
- Optional **flow label** beneath the PW label for ECMP.
- PW types: Ethernet (type 5, raw) or Ethernet VLAN (type 4, tagged), which must match on both ends.
- Interface MTU must be **identical** on both ACs, otherwise the PW stays down.

**Cisco IOS-XE configuration:**

```
interface GigabitEthernet0/0/1
 xconnect 10.0.0.2 100 encapsulation mpls
```

Here 10.0.0.2 is the remote PE loopback and 100 is the PW ID.

**Common mistakes:** mismatched PW ID, mismatched MTU, no LDP reachability to the remote loopback, and VLAN handling differences between the two ends.

### Q30: How does VPLS work: full mesh, split horizon, MAC learning and H-VPLS?

<!-- q: new=true; section=L2VPN and EVPN -->

**Answer:** **VPLS** makes the provider network behave like a **virtual Ethernet switch** for a customer. Each PE has a **virtual switching instance (VSI)** with attachment circuits and **pseudowires** to every other PE in the same VPLS.

**Full mesh:** every PE connects to every other PE with a PW. Because no PE forwards between two PWs, there is **no spanning tree needed in the core**.

**Split horizon:** a frame received on one PW must never be forwarded onto another PW. This loop-prevention rule replaces STP across the mesh. Frames can go only from PW to attachment circuit, or from AC to PWs.

**MAC learning:** the PE learns source MACs **in the data plane**, per VSI, from the AC and from PWs. Unknown unicast, broadcast and multicast are **flooded** to all PWs. Entries age out. In a large VPLS this makes MAC table size and flood volume the key scaling limits.

**H-VPLS (hierarchical VPLS):**

- A **hub** layer holds a full mesh among core PEs.
- **Spoke** devices (U-PE or N-PE) connect to hubs via **spoke PWs** or QinQ links.
- Hub-to-spoke PWs are exempt from split horizon, so the hub forwards between spoke and mesh PWs.
- This reduces the number of PWs (n squared growth) and allows cheaper access devices.

**Signalling:** LDP (full-mesh configured manually) or **BGP auto-discovery**, where PEs find peers by BGP and signal labels, avoiding manual configuration of every PW.

**Weaknesses:** flooding, no all-active multihoming, MAC learning in the data plane, and redundant spoke designs which can create loops. These weaknesses are why **EVPN** is preferred for new designs.

### Q31: What are the EVPN route types and how does the MPLS data plane work for EVPN-ELAN and EVPN-VPWS?

<!-- q: new=true; section=L2VPN and EVPN -->

**Answer:** **EVPN** moves MAC learning into the **BGP control plane** using the L2VPN EVPN address family (AFI 25, SAFI 70).

| Type | Name | Purpose |
|---|---|---|
| **1** | **Ethernet Auto-Discovery** | Per-ES: mass withdraw on link failure and the ESI label. Per-EVI: aliasing and backup path info. Also carries the EVPN-VPWS service ID. |
| **2** | **MAC/IP Advertisement** | Advertises a MAC (and optionally its IP) plus the label. |
| **3** | **Inclusive Multicast Ethernet Tag** | Builds the flood list for BUM traffic per EVI. |
| **4** | **Ethernet Segment** | Discovers PEs on the same segment and drives **DF election**. |
| **5** | **IP Prefix** | Advertises IP prefixes for inter-subnet routing (L3 integration). |

**EVPN-ELAN over MPLS** (multipoint service, RFC 7432):

- A **service label** is advertised in Type 2 routes (per MAC, per EVI or per-EVI-per-VLAN) and the ingress PE pushes it under the transport label.
- BUM frames go via ingress replication to the PEs in the Type 3 flood list (or P2MP trees), with a special **ESI label** for **split-horizon** towards multihomed sites.
- The ingress PE learns **remote MACs from BGP**, so unknown unicast flooding is reduced.

**EVPN-VPWS** (RFC 8214):

- Point-to-point service without MAC learning. Each end advertises a **Type 1 per-EVI route** carrying its own local **service ID** (in the Ethernet Tag ID field) and a label; the remote service ID is configured and matched against the received route. No Type 2 routes are needed.
- Supports all-active multihoming and fast mass withdraw.

**Key point:** the control plane is BGP, so existing MPLS transport (LDP, RSVP-TE or SR) is reused. The same route types are also used with VXLAN data plane.

### Q32: Explain EVPN multihoming: ESI, all-active versus single-active, and DF election.

<!-- q: new=true; section=L2VPN and EVPN -->

**Answer:** EVPN multihoming lets a CE or server attach to several PEs. The shared link set is an **Ethernet Segment (ES)** identified by a 10-byte **Ethernet Segment Identifier (ESI)**, configured identically (or derived from LACP system ID) on all PEs attached to it.

**Redundancy modes:**

- **All-active**: all PEs forward traffic for the segment. The CE sees a normal LAG (LACP) over multiple links. Provides per-flow load balancing and uses all bandwidth. Needs **aliasing**: remote PEs learn from **Type 1 per-EVI** routes that a MAC is reachable behind all PEs of the ES, even if the MAC was only learned from one.
- **Single-active**: only one PE forwards for a given VLAN or EVI; the others block. Used when the CE cannot form a LAG. Simpler but wastes bandwidth.

**Supporting mechanisms:**

- **Type 4 routes** let PEs on the same ES discover each other, and elect a **Designated Forwarder (DF)** per VLAN. Default is modulo-based on the VLAN and the ordered PE list; preference-based and HRW algorithms also exist.
- DF forwards **BUM traffic** towards the CE. Non-DF PEs drop BUM for that ES.
- **Split horizon**: with MPLS, an **ESI label** identifies BUM traffic that originated from the same segment so the receiving PE does not send it back.
- **Mass withdraw**: on link failure the PE withdraws a single **Type 1 per-ES** route and all remote PEs invalidate many MAC entries at once, instead of withdrawing each MAC.

**Benefit over VPLS:** true active-active multihoming with fast convergence and no STP in the core.

### Q33: Explain MPLS Traffic Engineering with RSVP-TE and Fast Reroute at a concept level.

<!-- q: new=true; section=Traffic Engineering and Segment Routing -->

**Answer:** The IGP always sends traffic over the shortest path, leaving some links hot and others idle. **MPLS-TE** builds **explicit, unidirectional LSPs (TE tunnels)** that can follow any path subject to constraints (bandwidth, affinity/colour, SRLG, hop limits).

**Mechanics:**

1. IGP extensions (OSPF opaque LSAs, IS-IS TLVs) flood link attributes: **available bandwidth, TE metric, affinity**.
2. The head-end runs **CSPF** (constrained shortest path first) on this TE database.
3. **RSVP-TE** signals the LSP: PATH messages carry an **explicit route object**, RESV messages return labels and reserve bandwidth.
4. Traffic is steered into the tunnel with **autoroute announce**, static routes or policy-based routing.

A full IOS-XE tunnel configuration and the message-level detail are in Q35.

**Fast Reroute (FRR):** a backup tunnel is **pre-signalled** around a protected link or node so the router next to the failure repairs locally within tens of milliseconds (see Q36 for link versus node protection and facility versus one-to-one).

**Trade-offs:** RSVP-TE keeps per-LSP state on every hop and needs full-mesh tunnel management. This is a key reason operators migrate to **Segment Routing**, which keeps state only at the head-end.

### Q34: Explain Segment Routing with MPLS: SRGB, prefix SIDs, adjacency SIDs and TI-LFA.

<!-- q: new=true; section=Traffic Engineering and Segment Routing -->

**Answer:** **Segment Routing (SR)** uses **source routing**: the head-end encodes the path as an ordered list of **segments** (labels in SR-MPLS), and the network executes it. The IGP (IS-IS or OSPF) advertises SIDs, so **LDP and RSVP-TE are not required**.

**Key concepts:**

- **Prefix SID**: a **global** identifier for a prefix, often a node loopback (node SID). It is advertised as an **index**.
- **SRGB (Segment Routing Global Block)**: the label range reserved for prefix SIDs. A common default on Cisco platforms is **16000-23999**. Label = SRGB base + index. With a consistent SRGB, the same label means the same prefix everywhere; with different SRGBs each router computes the label from the **next hop's** base.
- **Adjacency SID**: a **local** label for a specific link, allocated outside the SRGB. It forces traffic over that exact link.
- **SR policy / SR-TE**: a candidate path expressed as a SID list, no per-hop signalling.

**TI-LFA (Topology-Independent Loop-Free Alternate):** pre-computes a repair path on the **post-convergence** topology and encodes it as a short SID list that may use node and adjacency SIDs. It provides **near-100% coverage** for link, node and SRLG failures with sub-50 ms repair and no RSVP.

**Cisco IOS-XR configuration:**

```
router isis CORE
 address-family ipv4 unicast
  metric-style wide
  segment-routing mpls
 interface Loopback0
  address-family ipv4 unicast
   prefix-sid index 11
```

**Why it matters:** SR removes label-distribution protocols and per-flow state, simplifies TE and enables **SRv6** (IPv6 segments) as an alternative data plane.

### Q35: How is an RSVP-TE LSP set up (PATH and RESV messages, ERO, CSPF, IGP extensions)?

<!-- q: new=true; section=Traffic Engineering and Segment Routing -->

**Answer:** The headend computes a path, then signals it hop by hop.

1. **IGP extensions** flood TE data: OSPF uses **opaque LSAs (type 10)**, IS-IS uses extended IS reachability TLV with sub-TLVs. They carry **maximum and unreserved bandwidth** per priority, **administrative groups** (affinity or colours) and the **TE metric**. Every node builds a **Traffic Engineering Database (TED)**.
2. **CSPF** (Constrained SPF) prunes links that do not meet constraints (bandwidth, affinities, excluded nodes) and runs SPF on what is left. The result is an **explicit route**, or the router simply uses the IGP path if no constraint is set.
3. The headend sends a **PATH** message downstream containing the **SESSION**, **SENDER_TEMPLATE**, **SENDER_TSPEC**, **LABEL_REQUEST**, **SESSION_ATTRIBUTE** (setup/hold priorities, FRR flags) and the **ERO** (explicit route object).
4. The tail end answers with a **RESV** message that travels upstream along the reverse path. Each node reserves bandwidth and allocates a **label** (downstream on demand), placed in the **LABEL** object. The **RRO** records the path.
5. The headend installs the label and steers traffic into the tunnel (autoroute, static route or policy).

Other messages: **PathErr**, **ResvErr**, **PathTear**, **ResvTear**. State is soft and refreshed periodically.

**Cisco IOS-XE configuration:**

```
mpls traffic-eng tunnels
ip explicit-path name VIA-P2 enable
 next-address 10.1.2.2
!
interface Tunnel1
 ip unnumbered Loopback0
 tunnel mode mpls traffic-eng
 tunnel destination 10.0.0.9
 tunnel mpls traffic-eng path-option 10 explicit name VIA-P2
 tunnel mpls traffic-eng path-option 20 dynamic
```

The OSPF or IS-IS process also needs TE enabled, and each core interface needs `mpls traffic-eng tunnels` and `ip rsvp bandwidth`.

**Common mistake:** forgetting IGP TE extensions, so CSPF finds no path.

### Q36: Compare MPLS FRR link versus node protection and facility versus one-to-one backup.

<!-- q: new=true; section=Traffic Engineering and Segment Routing -->

**Answer:** **Fast Reroute (FRR)** repairs a TE LSP locally at the **Point of Local Repair (PLR)**, typically in tens of milliseconds, before the headend reroutes. The repaired traffic rejoins the original LSP at the **Merge Point (MP)**.

**What is protected:**

- **Link protection**: the backup (next-hop, NHOP) avoids the protected link and merges at the **next hop**. Protects against link failure only.
- **Node protection**: the backup (next-next-hop, NNHOP) bypasses the next hop router and merges at the router after it. Protects against link and node failure, but needs more topology.

**How backups are built:**

- **Facility backup**: one **bypass tunnel** protects **many LSPs** crossing the same link or node. On failure the PLR pushes the bypass label on top of the label the MP expects, so the stack grows by one. State scales well. This is the common method and the one Cisco IOS supports.
- **One-to-one backup (detour)**: a separate **detour LSP** is signalled per protected LSP, with label swap and no extra stack. More state, but each detour can be optimised. Junos supports both methods (one-to-one detour is its default).

| Aspect | Facility | One-to-one |
|---|---|---|
| Backup count | one per link/node | one per LSP |
| Label stack | extra label | no extra label |
| Scale | better | worse |

After the switch, the PLR sends a **PathErr** to the headend, which then signals a new optimised primary. Failure detection relies on interface loss-of-signal, **BFD** or RSVP Hellos; slow detection ruins the fast repair.

**Cisco IOS-XE configuration:**

```
interface Tunnel1
 tunnel mpls traffic-eng fast-reroute
!
interface GigabitEthernet0/0/1
 mpls traffic-eng backup-path Tunnel100
```

**Common mistake:** no bandwidth or path diversity planning, so the backup shares the same failure risk.

### Q37: How do SR-MPLS and LDP differ, and how does migration or interworking work with the mapping server?

<!-- q: new=true; section=Traffic Engineering and Segment Routing -->

**Answer:** **LDP** is a separate protocol with a TCP session per neighbour that allocates a label per FEC. **SR-MPLS** uses **IS-IS or OSPF extensions** to flood **prefix SIDs** and **adjacency SIDs** from which labels are derived (SRGB base plus index). There is no extra session, labels are consistent network-wide, and state is simpler. Also SR removes **LDP-IGP sync** problems because the IGP carries the labels.

**Migration strategy (typical):**

1. Enable SR in the IGP with a consistent **SRGB** on all nodes and assign unique prefix-SID indexes to loopbacks.
2. Run **SR and LDP together**. Where both labels exist, configure SR to be **preferred**, so SR traffic starts using SR labels while LDP remains as fallback.
3. Verify, then remove LDP from links once all routers (including PEs and RRs) are SR-capable.

**Interworking with LDP-only nodes:** an LDP-only router cannot advertise SIDs. The **SR mapping server (SRMS)** advertises prefix-to-SID mappings **on behalf of** such prefixes, using extended prefix-range advertisements in the IGP. SR-capable routers then build SR labels toward LDP-only destinations, and at the boundary the **SR/LDP interworking node** swaps between SR label and LDP label. Mapping server and client roles are separate: the server advertises, every SR node consumes.

**Design considerations:**

- Mapping server must be redundant and its mappings must not conflict with real SIDs.
- SRGB mismatches between vendors are the classic cause of broken labels.
- SR needs no tunnels for plain shortest paths, but **TE use** (SR-TE) needs a policy.

**Common mistake:** decommissioning LDP before checking services that rely on targeted LDP (such as LDP-signalled pseudowires).

### Q38: Explain SR-TE policies: color, endpoint, candidate paths, binding SID, and how SR-TE compares with RSVP-TE.

<!-- q: new=true; section=Traffic Engineering and Segment Routing -->

**Answer:** An **SR-TE policy** is identified by the triple **headend, color, endpoint**. It holds one or more **candidate paths**, each with a **preference**; the **highest valid preference** is active. A candidate path can be:

- **Explicit**: a configured **segment list** (SIDs).
- **Dynamic**: the headend (or a **PCE** via PCEP and BGP-LS topology) computes a path to optimise a metric (IGP, TE or delay) with constraints such as **affinity** and disjointness. The result is compressed into a segment list.

Multiple segment lists in one candidate path can be given **weights** for load balancing.

**Steering:** a BGP route carrying a **color extended community** whose next hop matches the policy endpoint is steered into the policy automatically (**automated steering**). With **on-demand next hop (ODN)** the headend creates the policy when a colored route arrives. A **Binding SID (BSID)** is a local label that maps to the policy, so upstream nodes or other policies can steer into it with one label, which is useful for stitching and hiding stack depth.

**SR-TE versus RSVP-TE:**

| Aspect | SR-TE | RSVP-TE |
|---|---|---|
| State | only at headend (stack in packet) | per-LSP state on every hop |
| Signalling | none (IGP/BGP-LS plus PCEP) | PATH/RESV |
| ECMP | native | awkward |
| Bandwidth reservation | usually via controller | built in |
| Label stack | can be deep | one label |

**Common mistake:** assuming SR-TE guarantees bandwidth. Without a controller or admission control, it only steers.

### Q39: Explain TI-LFA in detail: how the repair path is computed and what the repair label stack looks like.

<!-- q: new=true; section=Traffic Engineering and Segment Routing -->

**Answer:** **Topology-Independent Loop-Free Alternate (TI-LFA)** gives each protected prefix a precomputed backup that follows the **post-convergence path**, the path the IGP will use after the failure. It works in any topology, unlike classic LFA, and gives around 50 ms repair when detection is fast.

**Computation for protecting a link (or node or SRLG) at the PLR:**

1. Remove the failed element from the topology and run SPF to learn the **post-convergence** shortest path to the destination.
2. Compute the **P-space**: nodes reachable from the PLR without crossing the failure. Compute the **Q-space**: nodes that can reach the destination without crossing the failure.
3. If a node in the P-space and Q-space intersection (a **PQ node**) lies on the post-convergence path, the repair is a stack with that node's **prefix SID**.
4. Otherwise it uses additional **adjacency SIDs** to bridge between P and Q nodes (a **repair list** of one or two segments, occasionally more).

**Forwarding:** the PLR pushes the repair stack on top of the existing label (for example, prefix SID of the destination) and sends it. Because the stack encodes the route, **no extra state** is needed on intermediate routers, and no tunnels have to be signalled.

**Additional points:**

- Modes: **link protection**, **node protection**, and **SRLG protection**.
- It provides **microloop avoidance** when combined with delayed convergence behaviour.
- It requires full SR deployment on the relevant path; mapping server prefixes may be less protected.

**Cisco IOS-XR configuration (IS-IS):**

```
router isis 1
 interface GigabitEthernet0/0/0/0
  address-family ipv4 unicast
   fast-reroute per-prefix
   fast-reroute per-prefix ti-lfa
```

**Common mistake:** assuming 50 ms without BFD or fast interface detection.

### Q40: What are flex-algo and seamless MPLS (BGP-LU), and where do they fit in large or data-centre networks?

<!-- q: new=true; section=Traffic Engineering and Segment Routing -->

**Answer:** **Flexible Algorithm (flex-algo)** lets operators define **multiple SPF computations** in one IGP. Algorithms **128 to 255** are user-defined through a **Flex-Algorithm Definition (FAD)**, flooded in the IGP, that states:

- the **metric type** (IGP metric, TE metric or minimum delay),
- **include and exclude affinity** constraints, and optionally SRLG exclusion.

Participating nodes allocate an extra **prefix SID** per algorithm. A packet sent to that SID follows the constrained shortest path, for example a low-latency plane or a plane that avoids a certain link colour. This yields **TE-like behaviour without per-flow policies**, and scales well. Mixed networks keep ordinary algorithm 0 for non-participating nodes.

**Seamless MPLS** extends one end-to-end LSP across a large, multi-domain network (access, aggregation, core) without redistributing everything into one IGP. **BGP Labeled Unicast (BGP-LU, AFI 1 SAFI 4)** carries loopbacks and labels between domains. ABRs set **next-hop-self** and swap labels, forming a hierarchical LSP. Each domain runs its own IGP and LDP or SR, keeping IGP sizes small, while services (L3VPN, L2VPN) are signalled end to end between distant PEs.

**Data-centre fit:**

- Large DC fabrics may use **eBGP with BGP-LU or BGP prefix-SID** (RFC 8669) to distribute loopbacks and labels without an IGP.
- SR in the DC can steer traffic through specific spines or services using SID lists.

**Design considerations:** more domains mean more border-node state and more places for label problems; keep loopback addressing consistent and use summarisation carefully, because BGP-LU requires the exact /32.

### Q41: Show a basic L3VPN PE configuration on Cisco IOS-XE and explain each part.

<!-- q: new=true; section=Operations and Vendor Specifics -->

**Answer:** A PE needs five things: a **label transport** (IGP plus LDP), a **VRF**, a customer-facing interface in that VRF, a **PE-CE routing** configuration, and **VPNv4 iBGP** to the other PEs or route reflectors.

**Cisco IOS-XE configuration:**

```
mpls ldp router-id Loopback0 force
!
vrf definition CUST-A
 rd 65000:100
 address-family ipv4
  route-target export 65000:100
  route-target import 65000:100
 exit-address-family
!
interface GigabitEthernet0/0/1
 vrf forwarding CUST-A
 ip address 192.168.10.1 255.255.255.252
!
interface GigabitEthernet0/0/0
 ip address 10.1.1.1 255.255.255.252
 mpls ip
!
router bgp 65000
 neighbor 10.0.0.100 remote-as 65000
 neighbor 10.0.0.100 update-source Loopback0
 address-family vpnv4
  neighbor 10.0.0.100 activate
  neighbor 10.0.0.100 send-community extended
 exit-address-family
 address-family ipv4 vrf CUST-A
  neighbor 192.168.10.2 remote-as 65100
  neighbor 192.168.10.2 activate
 exit-address-family
```

**Explanation:**

- **vrf definition** creates the table, the **rd** makes routes unique, and the **route-target** lines control which routes are exported and imported.
- **vrf forwarding** puts the interface into the VRF. Applying it **removes any existing IP address**, so reapply the address afterwards.
- **mpls ip** enables LDP on the core link.
- The **vpnv4** address family must **activate** the neighbour and send **extended communities**, which carry RTs; without that, no VPN routes import anywhere.
- The **address-family ipv4 vrf** block holds the PE-CE eBGP session in the VRF context.

**Common mistakes:** missing `send-community extended`, loopback not in the IGP or not labelled, using `ip vrf` and `vrf definition` styles together, and forgetting that the CE session needs the VRF address family, not the global one.

### Q42: Show the same basic L3VPN PE configuration on Junos.

<!-- q: new=true; section=Operations and Vendor Specifics -->

**Answer:** On Junos a VRF is a **routing instance of type vrf**. The RD and RT policy live inside the instance, and the PE-CE protocol is configured under the instance.

**Junos configuration:**

```
set interfaces ge-0/0/0 unit 0 family inet address 10.1.1.1/30
set interfaces ge-0/0/0 unit 0 family mpls
set interfaces ge-0/0/1 unit 0 family inet address 192.168.10.1/30
set interfaces lo0 unit 0 family inet address 10.0.0.1/32
set routing-options router-id 10.0.0.1
set routing-options autonomous-system 65000
set protocols mpls interface ge-0/0/0.0
set protocols ldp interface ge-0/0/0.0
set protocols ldp interface lo0.0
set protocols bgp group IBGP type internal
set protocols bgp group IBGP local-address 10.0.0.1
set protocols bgp group IBGP family inet-vpn unicast
set protocols bgp group IBGP neighbor 10.0.0.100
set routing-instances CUST-A instance-type vrf
set routing-instances CUST-A interface ge-0/0/1.0
set routing-instances CUST-A route-distinguisher 65000:100
set routing-instances CUST-A vrf-target target:65000:100
set routing-instances CUST-A vrf-table-label
set routing-instances CUST-A protocols bgp group CE type external
set routing-instances CUST-A protocols bgp group CE peer-as 65100
set routing-instances CUST-A protocols bgp group CE neighbor 192.168.10.2
```

(An IGP such as OSPF or IS-IS covering ge-0/0/0.0 and lo0.0 is also required.)

**Explanation:**

- **vrf-target target:65000:100** is shorthand that applies the same RT for both import and export. For hub-and-spoke or finer control use **vrf-import** and **vrf-export** policies instead.
- **family inet-vpn unicast** is the VPNv4 address family.
- **vrf-table-label** allocates one label per VRF, so the egress PE does an IP lookup in the VRF. Without it, the PE allocates a label per CE next hop (per interface) and forwards straight to that next hop without a VRF IP lookup.
- Junos resolves VPN BGP next hops using the **inet.3** table, which LDP populates; if the loopback is missing there, VPN routes become unusable (hidden).
- The CE BGP session uses the instance's own routing tables, named **CUST-A.inet.0**.

**Common mistakes:** not enabling family mpls on the core interface, not including the loopback in LDP, and mismatched RT communities.

### Q43: Show the same basic L3VPN PE configuration on Cisco IOS-XR, including the route-policy requirement for eBGP.

<!-- q: new=true; section=Operations and Vendor Specifics -->

**Answer:** IOS-XR separates VRF definition (import and export RTs) from the BGP part (the **RD** is configured under the BGP VRF). A key difference: an **eBGP neighbour in IOS-XR does not exchange routes unless a route-policy is attached** in the inbound and outbound direction. This is the so-called default-deny for eBGP.

**Cisco IOS-XR configuration:**

```
mpls ldp
 router-id 10.0.0.1
 interface GigabitEthernet0/0/0/0
!
vrf CUST-A
 address-family ipv4 unicast
  import route-target
   65000:100
  !
  export route-target
   65000:100
  !
 !
!
interface GigabitEthernet0/0/0/1
 vrf CUST-A
 ipv4 address 192.168.10.1 255.255.255.252
!
route-policy PASS
  pass
end-policy
!
router bgp 65000
 address-family vpnv4 unicast
 !
 neighbor 10.0.0.100
  remote-as 65000
  update-source Loopback0
  address-family vpnv4 unicast
  !
 !
 vrf CUST-A
  rd 65000:100
  address-family ipv4 unicast
  !
  neighbor 192.168.10.2
   remote-as 65100
   address-family ipv4 unicast
    route-policy PASS in
    route-policy PASS out
   !
  !
 !
```

**Explanation:**

- **vrf** creates the instance and its **import/export route-targets**; extended communities are sent for VPNv4 neighbours by default.
- The **rd** sits under **router bgp / vrf**.
- **route-policy PASS** is applied in both directions on the CE session. Without it the session can reach Established but no prefixes are accepted or advertised.
- An iBGP session between PEs does not need the policy.
- IOS-XR uses a **commit** model: configuration only takes effect after `commit`.

**Common mistakes:** forgetting the route-policy (the most frequent XR trap), not committing, and putting the RD in the VRF definition where it is not accepted.

### Q44: Compare the L3VPN verification show commands on Cisco IOS-XE, IOS-XR and Junos.

<!-- q: new=true; section=Operations and Vendor Specifics -->

**Answer:** Verify in layers: **interfaces and LDP**, **label tables**, **BGP VPN control plane**, **VRF routing**, then **forwarding**. The table gives the usual commands, using `CUST-A` as the VRF.

| Check | IOS-XE | IOS-XR | Junos |
|---|---|---|---|
| MPLS interfaces | `show mpls interfaces` | `show mpls interfaces` | `show mpls interface` |
| LDP neighbours | `show mpls ldp neighbor` | `show mpls ldp neighbor` | `show ldp neighbor` |
| LDP bindings | `show mpls ldp bindings` | `show mpls ldp bindings` | `show ldp database` |
| Label forwarding | `show mpls forwarding-table` | `show mpls forwarding` | `show route table mpls.0` |
| Transport next hops | `show ip cef 10.0.0.5` | `show cef 10.0.0.5` | `show route table inet.3` |
| VRF list and interfaces | `show vrf` | `show vrf CUST-A` | `show route instance CUST-A` |
| VPNv4 BGP sessions | `show bgp vpnv4 unicast all summary` | `show bgp vpnv4 unicast summary` | `show bgp summary` |
| VPN routes (BGP) | `show bgp vpnv4 unicast all` | `show bgp vpnv4 unicast` | `show route table bgp.l3vpn.0` |
| VRF routing table | `show ip route vrf CUST-A` | `show route vrf CUST-A` | `show route table CUST-A.inet.0` |
| VRF forwarding entry | `show ip cef vrf CUST-A 10.2.2.0` | `show cef vrf CUST-A 10.2.2.0` | `show route forwarding-table table CUST-A` |
| VRF ping | `ping vrf CUST-A 10.2.2.1` | `ping vrf CUST-A 10.2.2.1` | `ping 10.2.2.1 routing-instance CUST-A` |

**Typical order of use:**

1. Is the **LDP neighbour** up and does the PE loopback have a **label**?
2. Does the **VPNv4 table** contain the remote prefix, with the right RT and a **VPN label**?
3. Is the route **installed in the VRF** and in the VRF forwarding table with a **two-label** stack?
4. Does a **VRF-sourced ping** to the remote CE succeed?

**Note:** syntax can vary between software releases, so use `?` completion on the platform when a command is not accepted.

### Q45: How do you troubleshoot LDP and the label-switched path?

<!-- q: new=true; section=MPLS Troubleshooting -->

**Answer:** Troubleshoot bottom-up: IGP, then LDP, then labels, then the LSP end-to-end.

**Troubleshooting steps (Cisco IOS-XE):**

1. **IGP reachability**: confirm the remote PE loopback is a /32 in the RIB: `show ip route 10.0.0.5`.
2. **MPLS enabled on interfaces**: `show mpls interfaces`.
3. **LDP discovery and session**: `show mpls ldp discovery` and `show mpls ldp neighbor`. A healthy neighbour shows state **Oper**. If only hellos appear, TCP 646 to the transport address is failing.
4. **Bindings**: `show mpls ldp bindings 10.0.0.5 32`.
5. **Forwarding**: `show mpls forwarding-table 10.0.0.5`. An outgoing label of **No Label** or **Untagged** is the clue to a missing binding.
6. **CEF label stack**: `show ip cef 10.0.0.5 detail`.
7. **Data-plane test**: `ping mpls ipv4 10.0.0.5/32` and `traceroute mpls ipv4 10.0.0.5/32`, which validate the LSP itself, and show labels per hop.

**Common causes:**

- LDP router-ID/transport address unreachable or not advertised in the IGP.
- Access list blocking UDP/TCP 646, or an authentication password mismatch.
- **Summarised or non-/32 loopbacks**: LDP binds labels to exact IGP prefixes, so an aggregate hides the labels.
- Wrong MTU causing large LDP packets or data to be dropped.
- Interface-level `mpls ip` missing on one side.

**Tip:** if `no mpls ip propagate-ttl` is configured, ordinary customer traceroutes will not reveal core hops, which is useful for security but can mislead troubleshooting.

### Q46: A customer's L3VPN routes are missing or traffic fails. How do you troubleshoot it?

<!-- q: new=true; section=MPLS Troubleshooting -->

**Answer:** Work in layers: **PE-CE, VRF, MP-BGP, LSP, data plane**.

**Troubleshooting (Cisco IOS-XE):**

1. **PE-CE**: `show ip route vrf CUST_A`, `show ip bgp vpnv4 vrf CUST_A summary`, `ping vrf CUST_A 192.0.2.2`.
2. **Export side**: is the prefix in the VRF BGP table and exported? `show ip bgp vpnv4 vrf CUST_A` and `show ip bgp vpnv4 all` (check RD, RT and label).
3. **Import side**: on the remote PE, `show ip bgp vpnv4 all <prefix>` shows the extended communities and next hop; compare the RT with the VRF import RT (`show vrf detail CUST_A`).
4. **Labels**: `show ip bgp vpnv4 all labels` and `show mpls forwarding-table vrf CUST_A`.
5. **Forwarding**: `show ip cef vrf CUST_A 10.20.0.0 detail` should show **two labels** (transport + VPN).

**Common failures and causes:**

| Symptom | Likely cause |
|---|---|
| Route absent on remote PE | RT mismatch or **missing export/import RT** |
| Route received but not imported | RT filter, wrong import RT |
| Route in BGP but not usable | Next-hop PE loopback has **no LSP** (summarised, no label) |
| No routes at all | Missing `send-community extended` or VPNv4 neighbour not activated |
| Small pings work, large fail | **MTU** or fragmentation issue in the core |
| One direction only | Missing redistribution from BGP to the PE-CE IGP |

**MTU checks:** ping with the **DF bit** and increasing sizes: `ping vrf CUST_A 10.20.0.1 size 1500 df-bit`. Each label adds 4 bytes, so core links need at least 1508 or 1512 bytes for two labels, and more for TE/FRR/Inter-AS. Fix with a larger core MTU (or `mpls mtu`), and TCP MSS clamping as a mitigation.

**Common mistake:** assuming ICMP "fragmentation needed" will reach the sender; inside MPLS the P router may not be able to return it for VPN traffic.

### Q47: What do MPLS ping and traceroute test, and what are their limitations?

<!-- q: new=true; section=MPLS Troubleshooting -->

**Answer:** **MPLS OAM (RFC 8029 LSP ping)** tests the **data plane of an LSP** against its control-plane FEC. A normal IP ping tells you only whether IP reachability works; it cannot tell you the label-switched path is intact, because IP may take a different route.

**How it works:** the ingress sends an **MPLS echo request**, a UDP packet to port **3503** with a destination in **127.0.0.0/8** and the **Router Alert** option, **inside the LSP** with the FEC's label stack. The egress (or any transit with a mismatch) validates the **FEC stack** and answers with an **echo reply** over the normal IP path. The 127/8 destination ensures a router that has lost the LSP does not forward it as ordinary IP to the destination.

**Commands:**

- **Cisco IOS-XE** (also IOS-XR with slightly different syntax): `ping mpls ipv4 10.0.0.5/32` and `traceroute mpls ipv4 10.0.0.5/32`.
- **Junos:** `ping mpls ldp 10.0.0.5/32`, `ping mpls rsvp NAME`, and `traceroute mpls ldp 10.0.0.5/32`.

**Traceroute** increments the TTL and reports **each hop's label stack and return code**, so it shows exactly where labels break, and the MRU at each hop, which helps with MTU problems. It can also discover ECMP paths on some platforms.

**Limitations:**

- It validates the **transport LSP to a PE loopback**, not the **VPN label** or the customer VRF path. Follow with a VRF ping.
- With **PHP**, the penultimate hop pops the label, so the last hop is validated differently.
- **ECMP** may hide a bad member link unless multipath options are used.
- Echo replies need a working **IP return path**, and control-plane policing may drop probes.
- Not every vendor or label type (such as some SR cases) behaves identically; confirm support.

### Q48: Give examples of label mismatch and broken LSP problems and how to find them.

<!-- q: new=true; section=MPLS Troubleshooting -->

**Answer:** The usual method is to follow the packet hop by hop with **LFIB and CEF** entries from the ingress until the label chain stops making sense.

**Example 1: missing label because of summarisation.** The PE loopbacks are advertised from an ABR as a summary 10.0.0.0/24. LDP allocates labels only for the exact prefix in the RIB match, so the P router has a label for the summary and none for the /32. Symptom: `show mpls forwarding-table` at the ingress shows **No Label** or **Untagged** for the egress PE loopback; VPN traffic is dropped or goes unlabelled. Fix: advertise /32 loopbacks unsummarised, or use BGP-LU/SR.

**Example 2: one-sided MPLS.** Only one end of a link has `mpls ip`. No LDP neighbour forms (hellos not returned). Symptom: LSP breaks at that link, and traffic follows the IGP path with no labels, which works for IP but fails for VPN traffic. Fix: enable on both ends, and verify `show mpls ldp discovery`.

**Example 3: LDP transport address unreachable.** Hellos are heard, but the TCP session never forms because the router-ID loopback is not in the IGP or is blocked by an ACL for TCP 646.

**Example 4: stale or inconsistent labels.** After a software bug or programming failure, the LFIB points to a label the neighbour does not have; `traceroute mpls` returns a "no label entry" return code from the failing hop. Check by comparing outgoing label at hop N with `show mpls ldp bindings` at hop N+1, then clear the LDP session or investigate programming.

**Checklist:**

- IGP route to loopback exists.
- LDP neighbour is up with a binding from the **IGP next hop**.
- LFIB outgoing label equals the label the neighbour **actually advertised**.
- MPLS ping/trace to the FEC.

**Common mistake:** debugging the VPN layer before the transport LSP is proven.

### Q49: A customer reports that small pings work in the VPN but large transfers hang. Diagnose an MTU black hole.

<!-- q: new=true; section=MPLS Troubleshooting -->

**Scenario:** Site A and site B are connected by an L3VPN. Ping works, SSH login works, but file copies and HTTPS pages stall. The core links are 1500-byte Ethernet.

**Reasoning:** with two labels the core must carry **1500 + 8 = 1508** bytes of MPLS payload. A full 1500-byte customer packet exceeds the 1500 core MTU. If the packet has the DF bit set, it is dropped. Small packets (handshakes, small requests) get through, which is why logins work and bulk transfers die.

**Troubleshooting steps:**

1. From the PE, send **DF-bit pings in the VRF** at increasing sizes. On IOS-XE: `ping vrf CUST-A 10.2.2.1 size 1500 df-bit`. Find the largest size that works (the IOS `size` value includes the IP header, so 1500 should pass on a clean path, whereas Linux `ping -s` counts payload only, 1472 for a 1500-byte packet); a lower maximum inside the VPN points to the core.
2. Run **MPLS traceroute** to the remote PE loopback. It prints the **MRU** per hop; find the hop where it is smaller than 1508.
3. Check interface MTU and `show mpls interfaces` on the core links, especially a backup path, a link through a different vendor, or a leased circuit that quietly has a lower MTU.
4. Confirm whether a P router is **sending ICMP unreachable** (fragmentation needed). If it is not reaching the sender, the customer's path MTU discovery fails.

**Fix:**

- Preferred: raise **core MTU** (jumbo) consistently on every possible path, including backup and TE paths.
- Interim: clamp **TCP MSS** at the PE or CE (`ip tcp adjust-mss` on IOS-XE interfaces), or lower the CE-side MTU.
- Avoid relying on fragmentation, which many networks and firewalls handle badly.

**Common mistakes:** testing only at the default ping size, and fixing one link when a **FRR backup or alternate path** has a smaller MTU, causing intermittent failure only after a failover.

### Q50: A VPNv4 route is on the PE but not in the VRF, or traffic fails. How do you troubleshoot BGP next-hop and VPN label problems?

<!-- q: new=true; section=MPLS Troubleshooting -->

**Answer:** Split the question: is the route **received**, is it **imported**, is the **next hop usable**, and is a **label stack** available?

**1. Route received but not imported (RT mismatch).**

- `show bgp vpnv4 unicast all` shows the prefix in the table with RD, but `show ip route vrf` does not. Compare the route's **extended community RT** with the VRF **import RT**.
- On Junos check `bgp.l3vpn.0`; if the route is in it but not in the instance table, the **vrf-target** or import policy does not match.
- Also check that the **RD is not mistaken for RT**.

**2. Route not received or filtered.**

- A route reflector without the VRF may drop routes with no matching RT unless it is configured to retain them (`no bgp default route-target filter` on IOS-XE, and RTC may also be filtering).
- The extended community may not be sent: `send-community extended` missing on IOS-XE.

**3. Next hop problems.**

- The BGP next hop must be reachable in the **global table**, and have a **label**. A VPNv4 route marked **inaccessible** (or hidden on Junos) means no usable route to the next hop. On Junos, VPN next hops must be in **inet.3**.
- **No label for next hop**: the PE loopback is learned but LDP gave no binding (summarised or filtered). The VPN route is unusable without the transport label.
- With RRs, remember **next-hop-self** matters only when next hops are not already reachable; in **inter-AS option B**, the ASBR must set it and allocate a new label.

**4. VPN label problems.**

- Check that the remote PE advertised a label and that its LFIB has an entry for it (`show mpls forwarding-table vrf` on IOS-XE for per-VRF labels).

**Common mistake:** changing RTs before checking the transport LSP to the next hop.

### Q51: How would you migrate an enterprise from an MPLS L3VPN WAN to SD-WAN or a hybrid WAN?

<!-- q: new=true; section=MPLS Scenarios and Design -->

**Scenario:** A company with 150 branches on a carrier MPLS L3VPN wants to cut cost, use broadband and improve cloud access.

**Answer (architecture perspective):** **SD-WAN** overlays encrypted tunnels across any transport, with centralised policy and application-aware path selection. MPLS can remain as one transport, which is the **hybrid WAN**.

**Trade-offs:**

| Factor | MPLS L3VPN | SD-WAN over broadband | Hybrid |
|---|---|---|---|
| Cost per Mbps | high | low | medium |
| SLA and QoS | carrier SLA | best effort, mitigated by path steering | MPLS for critical traffic |
| Cloud access | backhaul | direct internet breakout | direct |
| Lead time | slow | fast | fast |
| Failure dependency | one carrier | multiple | multiple |

**Phases:**

1. **Discovery**: applications, bandwidth, latency needs, voice and real-time flows, IP plan, and contract end dates.
2. **Design**: segmentation (map VRFs to SD-WAN VPNs or segments), hubs, security stack, and routing handoff.
3. **Pilot**: a few sites plus a data-centre hub with both transports, exchanging routes with the existing network so migrated and unmigrated sites reach each other (the hub connects both worlds).
4. **Wave migration** by region, adding broadband while MPLS stays in place.
5. **Optimise and decommission**: shrink or retire MPLS circuits as contracts allow.

**Rollback:** keep the MPLS circuit and CE routing live during each wave; use **route preference** or BGP local-preference to move traffic back, and set a cut-over window with a tested revert.

**Common mistakes:** forgetting **QoS and voice** requirements, underestimating **security** (direct Internet breakout needs a firewall), breaking routing with **asymmetry** between the two worlds, and ending MPLS contracts before the final wave.

### Q52: Design a small service-provider core: IGP, LDP versus SR, RR placement, PE sizing and failure domains.

<!-- q: new=true; section=MPLS Scenarios and Design -->

**Scenario:** A regional provider needs a core for roughly 40 PEs offering L3VPN and some L2VPN, with good resilience.

**Design considerations:**

- **Topology**: two or more **P routers per site**, with **dual-homed PEs** to different Ps; avoid long chains and design for diverse physical paths.
- **IGP**: **IS-IS** (or OSPF) single level or area is enough at this size. Use **point-to-point** links, loopback /32 for every node, sensible metrics from bandwidth and latency, and **BFD**.
- **Label transport**: choose **SR-MPLS** for new builds (no LDP sessions, TI-LFA available, simple future TE) unless hardware or interworking needs favour **LDP**. With LDP, enable **LDP-IGP sync** and session protection.
- **Route reflectors**: two or more **BGP RRs** for VPNv4/VPNv6/EVPN, ideally **dedicated, not in the forwarding path** for traffic, placed in different sites, using different **cluster IDs** (or the same, consistently) and a **unique RD per PE** for multipath and PIC. Consider **RTC** once VRF counts grow.
- **PE sizing**: size by **VRF count, routes (VPN and internet), BGP sessions, line-card features** (QoS, ACL, hierarchical FIB) and uplink bandwidth with headroom for failure of one uplink.
- **Failure domains**: avoid combining many PEs behind one P pair without capacity; separate the RR from PE roles; keep customer routing instability from touching the core (PE-CE **prefix limits**, dampening or BFD policies).
- **Security**: restrict LDP and BGP sessions with **authentication**, control plane policing, and do not accept labelled packets from customers.
- **Operations**: MTU of at least 1508 with jumbo preferred, TTL propagation policy, monitoring of LSPs and OAM.

**Common mistakes:** a single RR, oversubscribed core links after failure, and ignoring MTU on a rarely used backup path.

### Q53: How would you tune convergence end to end in an MPLS L3VPN network?

<!-- q: new=true; section=MPLS Scenarios and Design -->

**Answer:** Convergence is the sum of **detection**, **propagation**, **computation**, and **FIB update** for each failure type. Optimise each, by failure.

**Core link or node failure (IGP and LDP/SR):**

- **Detection**: use **BFD** on core links (for example 50 ms intervals with a multiplier of 3, if the hardware supports it) or rely on carrier-loss detection on point-to-point optical links. Avoid slow dead timers.
- **Local repair**: **LFA, remote LFA or TI-LFA** (SR), or **RSVP-TE FRR**, repair within tens of milliseconds while the network reconverges.
- **IGP**: tune **SPF and LSA/LSP throttling** to react fast but back off during flapping; use **incremental SPF** or equivalents where supported, **prefix prioritisation** so PE loopbacks are updated first, and enable **LDP-IGP sync**.

**PE-CE and egress PE failure:**

- Use **BFD for the PE-CE session**, or fast external fallover.
- Deploy **BGP PIC Edge** with a **unique RD per PE**, **add-paths** or best-external so the backup path is in the FIB.
- **Next-hop tracking** reacts to IGP loopback loss within seconds rather than waiting for BGP hold timers.
- Reduce **BGP update delay** and advertisement intervals within sensible bounds.

**Cisco IOS-XE BFD example:**

```
interface GigabitEthernet0/0/0
 bfd interval 50 min_rx 50 multiplier 3
!
router ospf 1
 bfd all-interfaces
```

**Measure and verify**: test every failure in a lab, compare to the target (for example sub-second for core, a few seconds for PE failure), and monitor.

**Common mistakes:** aggressive BFD that causes false positives on shared hardware, making timers fast on only some routers, and expecting PIC to help when the backup path is not even in the RR's advertisements.

### Q54: When should an enterprise run its own MPLS or L3VPN in a campus or data centre, versus VXLAN or VRF-lite?

<!-- q: new=true; section=MPLS Scenarios and Design -->

**Answer:** Enterprises need **segmentation** (users, servers, partners, OT). Three common ways:

- **VRF-lite**: VRFs with one routed sub-interface or VLAN **per VRF per link**, and an IGP or BGP instance per VRF. Simple, no new protocol, good for a handful of VRFs. It scales poorly because every hop needs configuration per VRF.
- **Enterprise MPLS L3VPN**: VRFs on edge nodes only, with **MP-BGP VPNv4** and an MPLS or SR core, so the core knows no VRFs. Good when many VRFs span many sites and the network team has provider-style skills. Higher operational complexity, and MPLS support depends on hardware licence level.
- **VXLAN with EVPN** (BGP EVPN control plane): standard in modern **data-centre fabrics**, supports L2 stretch and L3 segmentation, wide vendor support, runs over a plain IP underlay.

| Need | Suitable choice |
|---|---|
| Few VRFs, small campus | **VRF-lite** |
| Many VRFs across many sites or a private WAN you operate | **MPLS L3VPN** (or SR) |
| DC fabric with L2 mobility and multi-tenancy | **VXLAN EVPN** |
| Campus fabric with policy | Often a vendor fabric (VXLAN-based) |

**Design considerations:**

- Team skills and tooling matter more than the technology.
- MPLS gives **TE and FRR** and a mature VPN model but brings label and MTU management.
- VXLAN adds **50 bytes** of overhead and needs jumbo underlay.
- Avoid running **three technologies** where one will do.

**Common mistake:** deploying MPLS because it is "carrier grade" without a requirement that VRF-lite or EVPN cannot meet.

### Q55: In an interview, compare MPLS, VXLAN and SD-WAN. When would you choose each?

<!-- q: new=true; section=MPLS Scenarios and Design -->

**Answer:** They solve overlapping but different problems and sit at different places in the network.

| Aspect | **MPLS** | **VXLAN (EVPN)** | **SD-WAN** |
|---|---|---|---|
| Typical domain | provider core, large private WAN | data centre, campus fabric | enterprise WAN over any transport |
| Encapsulation | label stack (4 bytes each) | MAC in UDP, about 50 bytes | IPsec or similar tunnels over IP |
| Control plane | LDP/RSVP-TE/SR plus MP-BGP | BGP EVPN | vendor controller plus overlay routing |
| Segmentation | VRFs with RD/RT | VNI mapped to VRF or VLAN | segments or VPNs |
| Transport needed | MPLS-enabled core | any IP underlay | any IP, including Internet |
| Traffic engineering | TE, FRR, SR-TE | ECMP, limited | application-aware path selection |
| Encryption | none built in | none built in | built in |
| Operating model | CLI/NMS, specialised skills | fabric tools or automation | central policy, orchestration |

**When to choose:**

- **MPLS**: you are a provider, or an enterprise with a large private core, many VRFs and TE needs, and the skills to run it. Or you buy it as a service from a carrier for SLAs.
- **VXLAN EVPN**: building a data-centre fabric or large campus segmentation over an IP underlay.
- **SD-WAN**: connecting many branches over mixed and low-cost transport, with cloud and Internet breakout and centralised policy.

**Key point for interviews:** they are **not competitors at the same layer**. A carrier may run MPLS under the L3VPN you buy, SD-WAN may ride on top of it or the Internet, and VXLAN lives inside your data centres. A strong answer ties the choice to requirements: scale, SLA, security, skills and cost.
