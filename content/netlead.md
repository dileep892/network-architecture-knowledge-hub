<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### R1: Explain the OSI and TCP/IP models and where common devices operate.

<!-- q: new=false; section=Routing and Switching -->

The **OSI model** has seven layers: Physical, Data Link, Network, Transport, Session, Presentation, Application. The **TCP/IP model** collapses these into four: Link, Internet, Transport, Application. OSI is used to reason and troubleshoot; TCP/IP is what is actually implemented.

- **Layer 2 switch**: forwards frames by MAC address. **Router / Layer 3 switch**: forwards packets by IP address.
- **Stateful firewall**: Layers 3 and 4 (plus session state). **NGFW, WAF, load balancer**: up to Layer 7.
- Each unit of data has a name: frame (L2), packet (L3), segment or datagram (L4).

![Figure 1: OSI and TCP/IP models with the devices that work at each level.](assets/img/netlead-fig1.webp)



### R2: What is the difference between a switch, a router and a Layer 3 switch? What are collision and broadcast domains?

<!-- q: new=false; section=Routing and Switching -->

- A **switch** builds a MAC address table and forwards frames within a VLAN. Each switch port is its own **collision domain**; each VLAN is one **broadcast domain**.
- A **router** forwards between IP networks. Each router interface is a separate broadcast domain, so routers contain broadcasts.
- A **Layer 3 switch** does switching and routing in hardware (ASIC), using SVIs or routed ports. It is the normal choice for inter-VLAN routing inside a site. Routers are used where you need WAN interfaces, rich features (NAT, VPN, deep QoS) or BGP at the edge.



### R3: What are VLANs, access ports and trunks? What is the native VLAN?

<!-- q: new=false; section=Routing and Switching -->

A **VLAN** is a logical Layer 2 segment (one broadcast domain) that does not depend on physical location. Valid IDs are 1 to 4094. An **access port** carries one VLAN, untagged. A **trunk** carries many VLANs between switches, tagged with **802.1Q** (4-byte tag with a 12-bit VLAN ID). The **native VLAN** is the one VLAN sent untagged on a trunk.

- Best practice: set the native VLAN to an unused VLAN on both ends, disable DTP (`switchport` `nonegotiate`), and prune trunks to the VLANs actually needed. This reduces VLAN-hopping risk.
- Inter-VLAN routing: router-on-a-stick, or SVIs on a Layer 3 switch.

![Figure 2: Access ports, an 802.1Q trunk and SVIs as gateways.](assets/img/netlead-fig2.webp)



### R4: How does Spanning Tree work? Compare STP, RSTP, PVST+ and MST.

<!-- q: new=false; section=Routing and Switching -->

STP prevents Layer 2 loops by electing a **root bridge** (lowest bridge ID = priority + MAC), then placing every other port into a role: **root port** (best path to root), **designated port** (best path for a segment) or **blocked / alternate**.

| Variant | Key points |
|---|---|
| STP 802.1D | One tree for all VLANs. States: blocking, listening, learning, forwarding. Convergence about 30 to 50 seconds (hello 2 s, forward delay 15 s, max age 20 s). |
| RSTP 802.1w | Rapid convergence (seconds) using a proposal / agreement handshake. States: discarding, learning, forwarding. Adds alternate and backup port roles. |
| PVST+ / Rapid PVST+ | Cisco: one tree per VLAN, which allows load sharing by choosing a different root per VLAN. |
| MST 802.1s | Maps many VLANs onto a few instances, so far fewer trees. Better scaling for large networks. |

**Protection features:** PortFast (edge ports skip listening and learning), **BPDU Guard** (err-disable an edge port that receives a BPDU), **Root Guard** (stop a port becoming the root port), **Loop Guard** and **UDLD** (guard against unidirectional links). Modern data centers avoid STP with vPC, MLAG or a routed spine-leaf design.

![Figure 3: Root bridge election and port roles; one link is blocked to break the loop.](assets/img/netlead-fig3.webp)



### R5: What is EtherChannel? Compare LACP, PAgP and vPC / MLAG.

<!-- q: new=false; section=Routing and Switching -->

- **EtherChannel** (link aggregation) bundles several physical links into one logical link for more bandwidth and redundancy. STP sees it as a single link.
- **LACP** (IEEE 802.3ad / 802.1AX, modes active / passive) is the open standard. **PAgP** is Cisco-proprietary (desirable / auto). Static mode is "on" (no negotiation, riskier).
- Traffic is distributed per flow with a hash (source and destination MAC, IP or ports). One flow never exceeds one member link's speed.
- Member ports must match: speed, duplex, VLANs and trunk settings.
- **vPC** (Cisco Nexus) or generic **MLAG** lets one device build a port channel to **two** separate switches, which gives active-active uplinks with no blocked ports. It needs a peer link and a keepalive.



### R6: Explain first-hop redundancy: HSRP, VRRP and GLBP.

<!-- q: new=false; section=Routing and Switching -->

A first-hop redundancy protocol gives hosts one **virtual IP and virtual MAC** as the default gateway, shared by two or more routers. If the active router fails, a standby takes over without any host change.

|  | HSRP | VRRP | GLBP |
|---|---|---|---|
| Standard | Cisco proprietary | Open (RFC 5798) | Cisco proprietary |
| Roles | Active / Standby | Master / Backup | AVG plus several AVFs |
| Load balancing | Per group (use multiple groups) | Per group (use multiple groups) | Built in, per host |
| Preempt by default | No | Yes | Yes for forwarders |
| Hello transport | UDP 1985, multicast 224.0.0.2 (v1) or 224.0.0.102 (v2) | IP protocol 112, 224.0.0.18 | UDP 3222 |

- Tune with **priority** (default 100), **preempt** and **interface tracking** so a failed uplink lowers priority and moves the gateway.
- Align the active gateway with the STP root for the same VLAN to avoid a sub-optimal path.

![Figure 4: Two routers share a virtual gateway address.](assets/img/netlead-fig4.webp)



### R7: How does OSPF work? Explain areas, LSAs, the DR / BDR and area types.

<!-- q: new=false; section=Routing and Switching -->

OSPF is a **link-state** interior protocol (IP protocol 89, AD 110). Each router floods link-state advertisements (LSAs), builds an identical link-state database for its area, and runs **Dijkstra's SPF** to compute the best paths. Cost is derived from interface bandwidth (reference bandwidth / interface bandwidth; the Cisco default reference is 100 Mbps, so raise it on fast networks).

- **Areas** limit flooding and keep the database small. All areas must connect to **Area 0** (the backbone) through an **ABR**. An **ASBR** injects external routes.
- **Neighbor states**: Down, Init, 2-Way, ExStart, Exchange, Loading, Full. Hello / dead timers are 10 / 40 s on broadcast and point-to-point links, and must match.
- **DR / BDR** are elected on multi-access (broadcast) segments to reduce adjacencies: highest priority wins, then highest router ID. The election is non-preemptive. Use point-to-point network type on links between two routers to skip it.
- **LSA types**: 1 Router, 2 Network, 3 Summary (inter-area), 4 ASBR summary, 5 External, 7 NSSA external.
- **Area types**: **stub** blocks type 5 (uses a default route); **totally stubby** also blocks type 3; **NSSA** is a stub that can still import external routes as type 7.

![Figure 5: Multi-area OSPF with ABRs, area types and LSA types.](assets/img/netlead-fig5.webp)



### R8: Compare OSPF, EIGRP and IS-IS.

<!-- q: new=false; section=Routing and Switching -->

|  | OSPF | EIGRP | IS-IS |
|---|---|---|---|
| Type | Link-state | Advanced distance-vector (DUAL) | Link-state |
| Standard | Open | Cisco (informational RFC 7868) | Open (ISO 10589) |
| Metric | Cost (bandwidth) | Bandwidth and delay by default | Cost (default 10 per link) |
| Admin distance | 110 | 90 internal, 170 external | 115 |
| Transport | Directly over IP (89) | Directly over IP (88) | Directly over Layer 2 (CLNS) |
| Hierarchy | Areas (Area 0 backbone) | Summarization, no areas | Level 1 / Level 2 |
| Typical use | Enterprise, campus, DC | Cisco-only enterprises | Service providers, ACI underlay |

EIGRP uses **DUAL** to keep a loop-free **successor** and a pre-computed **feasible successor**, so failover is fast. It also supports unequal-cost load balancing with the variance setting.



### R9: Explain how BGP works: eBGP vs iBGP, attributes and the best-path order.

<!-- q: new=false; section=Routing and Switching -->

BGP is the **path-vector** protocol of the internet (TCP port 179). **eBGP** runs between different autonomous systems (AD 20, TTL 1 by default); **iBGP** runs inside one AS (AD 200). Session states: Idle, Connect, Active, OpenSent, OpenConfirm, Established.

- **iBGP split horizon**: a route learned from an iBGP peer is not passed to another iBGP peer. So you need a full mesh, **route reflectors** or confederations. Use `next-hop-self` because the next hop is not changed on iBGP.
- **Attribute classes**: well-known mandatory (Origin, AS_PATH, NEXT_HOP), well-known discretionary (LOCAL_PREF), optional transitive (Community), optional non-transitive (MED).
- **Influence outbound** traffic with Local Preference (stays inside your AS). **Influence inbound** traffic with AS-path prepending, MED and communities.
- **Communities** tag routes for policy (for example no-export, or provider-defined actions).

![Figure 6: eBGP and iBGP, with the best-path order.](assets/img/netlead-fig6.webp)



### R10: How does a router choose between routes? What is administrative distance?

<!-- q: new=false; section=Routing and Switching -->

1. **Longest prefix match** always wins first (a /24 beats a /16).

2. If the same prefix comes from several sources, the lowest **administrative distance (AD)** wins: it

ranks how much each source is trusted.

3. Within one protocol, the lowest **metric** wins. Equal metrics give ECMP load balancing.

| Source | AD | Source | AD |
|---|---|---|---|
| Connected | 0 | IS-IS | 115 |
| Static | 1 | RIP | 120 |
| eBGP | 20 | EIGRP external | 170 |
| EIGRP internal | 90 | iBGP | 200 |
| OSPF | 110 | Unknown / unusable | 255 |

A **floating static route** is a static route with a higher AD than the dynamic protocol, so it only appears when the dynamic route disappears (a simple backup path). **Redistribution** between protocols needs care: set metrics, filter with route maps or prefix lists, and avoid loops from mutual redistribution at more than one point.



### R11: Explain NAT: static, dynamic and PAT. What do inside local and inside global mean?

<!-- q: new=false; section=Routing and Switching -->

- **Static NAT**: fixed one-to-one mapping (publishing a server).
- **Dynamic NAT**: one-to-one from a pool of public addresses, first come first served.
- **PAT / NAT overload**: many private hosts share one public IP, distinguished by source port. The most common form (internet access).
- **Inside local** = the private address of the inside host. **Inside global** = the address it appears as on the outside. **Outside global / local** are the equivalents for the remote host.

Trade-offs: NAT breaks end-to-end addressing, complicates IPsec (use NAT-T) and some protocols (SIP, FTP need helpers or ALGs), and hides the real client IP from logs. IPv6 removes most of the need for it.



### R12: Give the key facts about IPv4 subnetting and IPv6.

<!-- q: new=false; section=Routing and Switching -->

- **Subnetting**: a /26 has 26 = 64 addresses, 62 usable (minus network and broadcast). Block size = 256

minus the mask octet: a mask of 255.255.255.192 gives blocks of 64. /30 gives 2 usable hosts (point-to-point), /31 is allowed on point-to-point links (RFC 3021).

- **Private ranges** (RFC 1918): 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.
- **IPv6**: 128-bit addresses, written in hex. Link-local fe80::/10, unique local fc00::/7, global unicast 2000::/3. A standard LAN subnet is a /64.
- **NDP** (ICMPv6) replaces ARP. **SLAAC** lets hosts build addresses from router advertisements; DHCPv6 is the stateful alternative. There is no broadcast; multicast is used instead.
- **Transition**: dual stack is preferred; tunneling and NAT64 / DNS64 are used where needed.



### R13: Compare TCP and UDP. How does the TCP handshake work, and what are MTU and MSS?

<!-- q: new=false; section=Routing and Switching -->

- **TCP**: connection-oriented, reliable, ordered, with flow control (window) and congestion control. **UDP**: connectionless, no guarantee, low overhead (DNS, VoIP, streaming, VXLAN).
- **Handshake**: SYN, then SYN-ACK, then ACK. Close with FIN / ACK exchanges, or abort with RST.
- **MTU** is the largest frame payload on a link (1500 bytes on Ethernet). **MSS** is the largest TCP payload, normally MTU minus 40 bytes of IP and TCP headers (1460 for IPv4).
- Tunnels (IPsec, GRE, VXLAN) add overhead, so the effective MTU shrinks. Fix with a larger underlay MTU (jumbo frames in the data center) or **MSS clamping**. Path MTU discovery depends on ICMP being allowed.



### R14: What are VXLAN and EVPN, and why are they used in data centers?

<!-- q: new=false; section=Routing and Switching -->

**VXLAN** tunnels Layer 2 frames inside UDP (port 4789) across a Layer 3 network. A **VTEP** (usually the leaf switch) encapsulates and decapsulates. The **24-bit VNI** gives about 16 million segments, against 4094 VLANs, and the routed underlay uses ECMP instead of STP.

- **EVPN** is the control plane: it uses MP-BGP to advertise MAC and IP reachability, so the fabric does not rely on flood-and-learn. Route type 2 carries MAC / IP, type 3 handles BUM traffic, type 5 carries IP prefixes.
- **Anycast gateway** and **symmetric IRB** allow distributed routing at every leaf.
- Used by Cisco ACI (built in), Nexus NX-OS VXLAN EVPN, Arista, Juniper and others.

![Figure 7: VXLAN encapsulation between two VTEPs.](assets/img/netlead-fig7.webp)



### R15: Compare a three-tier design with a spine-leaf design.

<!-- q: new=false; section=Routing and Switching -->

- **Three-tier** (core / distribution / access): suits campus, with north-south traffic. Relies on STP or MLAG at Layer 2 and has oversubscription at each tier.
- **Spine-leaf**: every leaf connects to every spine, so any two endpoints are the same number of hops apart. Equal-cost multipath, easy horizontal scaling (add leaves for ports, spines for bandwidth), and good for east-west traffic.
- Use spine-leaf in new data centers; use three-tier or a collapsed core in campus.

![Figure 8: Campus three-tier versus data center spine-leaf.](assets/img/netlead-fig8.webp)



### R16: How does QoS work? What is the difference between policing and shaping?

<!-- q: new=false; section=Routing and Switching -->

1. **Classify and mark** traffic at the trust boundary (DSCP at Layer 3, CoS at Layer 2). Common DSCP

values: EF (46) for voice, AF41 for interactive video, CS6 for network control.

2. **Queue and schedule**: priority queue (LLQ) for voice, class-based weighted fair queuing for the rest.

3. **Avoid congestion**: WRED drops early from low-priority classes.

4. **Police or shape** to enforce rates.

**Policing** drops or re-marks excess traffic immediately (no buffering, can be applied inbound). **Shaping** buffers excess and sends it later, which smooths bursts but adds delay (outbound only). QoS only matters where there is congestion, so it is most important on WAN and oversubscribed links.



### R17: Which Layer 2 and access security features should a network lead know? What is MPLS in one minute?

<!-- q: new=false; section=Routing and Switching -->

- **Port security**: limit MAC addresses per port (violation modes: protect, restrict, shutdown).
- **DHCP snooping** blocks rogue DHCP servers and builds a binding table; **Dynamic ARP Inspection** and **IP Source Guard** use that table to stop ARP spoofing and IP spoofing.
- **802.1X**: supplicant (client), authenticator (switch / AP) and authentication server (RADIUS, such as ISE or ClearPass). Gives per-user or per-device access control and dynamic VLAN assignment.
- **Storm control** limits broadcast, multicast and unknown-unicast floods; **private VLANs** isolate hosts inside a VLAN.

**MPLS** forwards using short labels instead of IP lookups. Roles: **CE** (customer edge), **PE** (provider edge), **P** (core). MPLS L3VPN uses a **VRF** per customer, a **route distinguisher** (RD) to make prefixes unique, **route** **targets** (RT) to control import and export, and MP-BGP to carry VPN routes between PEs. Many enterprises now replace MPLS circuits with internet transport plus SD-WAN.



### P1: Describe the Palo Alto architecture and what App-ID, User-ID and Content-ID do.

<!-- q: new=false; section=Palo Alto Networks (PAN-OS) -->

PAN-OS uses **single-pass parallel processing**: each packet is parsed once, and networking, policy lookup, App-ID, User-ID and Content-ID all run in that one pass on dedicated hardware. The firewall has a separate **management plane** (own CPU, memory and disk for config, logging, reporting) and a **data** **plane** (traffic), so heavy traffic does not lock out the administrator.

- **App-ID**: identifies the application regardless of port, using signatures, protocol decoders, heuristics and SSL / SSH decryption.
- **User-ID**: maps IP addresses to usernames and groups so policy is written for people, not addresses.
- **Content-ID**: threat prevention (antivirus, anti-spyware, vulnerability protection), URL filtering, file blocking, data filtering, and WildFire sandboxing.
- **Device-ID**: policy based on device type and attributes (IoT and unmanaged devices).

![Figure 9: Simplified packet processing and the two planes.](assets/img/netlead-fig9.webp)



### P2: How does App-ID identify applications? What is application override and what do "incomplete" and "unknown" mean?

<!-- q: new=false; section=Palo Alto Networks (PAN-OS) -->

- App-ID combines **application signatures**, **protocol decoding** (it follows a session as it changes from, say, HTTP to a web app), **heuristics** for evasive traffic and **decryption** to see inside TLS.
- Policy should use the **application** plus **application-default** service, so an app is allowed only on its standard ports.
- **Application override** forces a custom application name for given ports and addresses and skips Layer 7 inspection. Use it only for custom internal protocols or where App-ID misbehaves.
- **incomplete**: the handshake finished but no data followed (or the data was not seen). **unknown-tcp /** **unknown-udp**: traffic App-ID cannot identify, which is worth reviewing. **not-applicable**: traffic the firewall dropped before App-ID.



### P3: Explain zones, interface types and the default security rules.

<!-- q: new=false; section=Palo Alto Networks (PAN-OS) -->

Every interface belongs to a **zone**, and policy is written between zones. Interface types: **Tap** (passive monitoring), **Virtual Wire** (transparent bump-in-the-wire, no IP), **Layer 2**, **Layer 3** (routed, the most common), **HA** and **Aggregate Ethernet**.

- Predefined rules: **intrazone-default allows** traffic inside a zone, **interzone-default denies** traffic between zones. Both log nothing unless you enable it, so many teams add an explicit logged deny at the bottom.
- Rules are evaluated **top-down; first match wins**. Rule types are universal (default), intrazone and interzone.

![Figure 10: Zones and policy direction.](assets/img/netlead-fig10.webp)



### P4: How does the security policy work? What are the actions and security profile groups?

<!-- q: new=false; section=Palo Alto Networks (PAN-OS) -->

- A rule matches on **source / destination zone and address, user, application, service, URL** **category** and optionally device.
- **Actions**: Allow, Deny (applies the application's default deny behavior), Drop (silent), Reset client / server / both.
- **Security profiles** (antivirus, anti-spyware, vulnerability, URL filtering, file blocking, WildFire) only run on traffic that an **Allow** rule matches. Attach them as a **profile group** so every rule is consistent.
- **Logging**: log at session end (default). Log at session start only for troubleshooting, as it costs resources.
- **Important detail**: the security policy matches on the **pre-NAT IP address** but the **post-NAT zone** (the egress zone is found after the NAT policy and route lookup).

:::accuracy
**Interview tip:** the pre-NAT address, post-NAT zone rule is a favorite Palo Alto question. Say it explicitly.
:::



### P5: Explain NAT types on PAN-OS and U-turn NAT.

<!-- q: new=false; section=Palo Alto Networks (PAN-OS) -->

- **Source NAT**: Dynamic IP and Port (PAT, many to one), Dynamic IP (pool, no port translation) and Static IP (one-to-one, optionally bidirectional).
- **Destination NAT**: static or dynamic translation of the destination address and optionally port (publishing a server).
- NAT rules are evaluated top-down in their own rulebase, separate from security policy. A NAT rule alone does not allow traffic; a security rule is still needed.
- **U-turn NAT**: internal clients reach an internal server through its public address. It needs a destination NAT rule plus a source NAT rule so the reply returns through the firewall.



### P6: List the Palo Alto security profiles and the protections for the firewall itself.

<!-- q: new=false; section=Palo Alto Networks (PAN-OS) -->

| Profile | Purpose |
|---|---|
| Antivirus | Stream-based malware scanning of files and web traffic. |
| Anti-Spyware | Blocks command-and-control, with DNS sinkholing and DNS Security. |
| Vulnerability Protection | IPS: blocks exploits against known vulnerabilities. |
| URL Filtering | Category-based web control (Advanced URL Filtering adds real-time categorization). |
| File Blocking | Block or alert on file types. |
| WildFire Analysis | Send unknown files to the cloud sandbox for verdicts. |
| Data Filtering | Pattern-based data loss prevention. |
| DoS Protection / Zone Protection | Rate-limit floods and block reconnaissance, malformed packets and spoofing at the zone edge. |



### P7: How does SSL decryption work on a Palo Alto firewall?

<!-- q: new=false; section=Palo Alto Networks (PAN-OS) -->

- **SSL Forward Proxy** (outbound): the firewall terminates the client's TLS session and opens a second one to the server, presenting a certificate signed by a **forward-trust CA** that clients must trust. It uses a forward-untrust certificate when the server certificate is not trusted.
- **SSL Inbound Inspection**: for traffic to your own servers. You import the server's private key and certificate, and the firewall decrypts passively.
- **SSH Proxy** decrypts SSH to detect tunneling.
- Decrypted traffic gets full App-ID and Content-ID. **Exclude** sensitive categories (health, finance), certificate-pinned apps and anything you are not permitted to inspect, using a No Decrypt rule.
- Cost: CPU load, privacy and legal considerations, and the need to distribute the CA certificate.



### P8: What are User-ID and GlobalProtect?

<!-- q: new=false; section=Palo Alto Networks (PAN-OS) -->

- **User-ID** maps IP to user using: monitoring of AD domain controller security logs, the User-ID agent, **Captive Portal**, GlobalProtect logins, syslog or API from NAC. **Group mapping** uses LDAP to learn group membership for policy.
- **GlobalProtect** is the remote-access and always-on VPN: the **portal** hands out configuration and the gateway list, the **gateway** terminates the tunnel and applies policy, and the **agent / app** runs on the

endpoint. Host Information Profile (**HIP**) checks device posture (patch level, disk encryption, antivirus) and can feed policy.

- Internal gateways can be used for User-ID and posture inside the office as well.



### P9: How does Palo Alto HA work?

<!-- q: new=false; section=Palo Alto Networks (PAN-OS) -->

- Modes: **Active / Passive** (most common, simplest) and **Active / Active** (for asymmetric routing and when both units must forward; more complex).
- **HA1** is the control link (config sync and heartbeat; HA1 backup uses the management port). **HA2** is the data link (session, forwarding table and IPsec SA sync). In Active / Active, **HA3** forwards packets to the session owner and **HA4** syncs sessions.
- **Failover triggers**: link monitoring, path monitoring (ICMP to a target), heartbeat loss, and hardware failure. **Preemption** lets the higher-priority unit take back the active role.
- States include initial, active, passive, tentative, non-functional and suspended. Both units must run the same PAN-OS version, hardware model and licenses.

```
show high-availability state
show high-availability all
request high-availability state suspend   # maintenance failover
```

![Figure 11: An active / passive firewall pair with HA and state sync (concept applies to Palo Alto and Fortinet).](assets/img/netlead-fig11.webp)



### P10: What is Panorama and how do Device Groups and Templates differ?

<!-- q: new=false; section=Palo Alto Networks (PAN-OS) -->

- **Panorama** is the central manager and log collector for many firewalls (hardware or virtual appliance).
- **Device Groups** hold **policies and objects**. They are hierarchical, with a Shared level on top. Policies come as **pre-rules** (evaluated before local rules), local rules, and **post-rules** (after local rules).
- **Templates** and **Template Stacks** hold **network and device settings** (interfaces, zones, routing, server profiles). A stack layers several templates, with overrides per device.
- **Commit** to Panorama first (saves the config there), then **Push** to the devices. **Log Collectors** and Collector Groups scale log storage.
- Related feature: **virtual systems (Vsys)** split one firewall into several logical firewalls, each with its own policy, zones and objects; separate virtual routers give routing isolation.

![Figure 12: Panorama with Device Groups (policies) and Templates (network).](assets/img/netlead-fig12.webp)



### F1: What is the Fortinet Security Fabric, and what hardware acceleration does a FortiGate use?

<!-- q: new=false; section=Fortinet FortiGate -->

- The **Security Fabric** links Fortinet products (FortiGate, FortiSwitch, FortiAP, FortiManager, FortiAnalyzer, FortiSandbox, FortiWeb, FortiClient / EMS, FortiAuthenticator) so they share telemetry and automate responses. A root FortiGate shows a fabric-wide topology.
- **FortiASIC** acceleration: the **NP** (network processor) offloads firewall and IPsec forwarding, the **CP** (content processor) handles crypto and pattern matching, and the **SoC** combines them on smaller models. Offloaded sessions skip the CPU, so policy settings that need CPU inspection can reduce throughput.
- **FortiGuard** provides the threat intelligence subscriptions (AV, IPS, web filtering, application control, sandbox).



### F2: Compare flow-based and proxy-based inspection.

<!-- q: new=false; section=Fortinet FortiGate -->

|  | Flow-based | Proxy-based |
|---|---|---|
| How | Inspects packets as they stream through, using the IPS engine, with no full buffering. | Terminates the connection, buffers the whole file or object, then inspects. |
| Speed | Faster, lower latency, less memory. | Slower, more memory. |
| Depth | Good for most threats. | Deeper content analysis; needed for some features (for example some web-proxy and ICAP use cases). |
| Use | Default for most policies. | Explicit proxy and certain advanced profiles. |

Also know **SSL inspection**: certificate inspection only reads the server certificate (low overhead, URL category by SNI), while deep inspection decrypts using a CA certificate installed on clients, like a Palo Alto forward proxy.



### F3: How does a FortiGate firewall policy work? What are VIPs and central NAT?

<!-- q: new=false; section=Fortinet FortiGate -->

- A policy matches on **incoming and outgoing interface (or zone), source, destination, schedule** **and service**. Action: accept or deny. Rules are evaluated **top-down**; the implicit deny at the end drops everything else.
- Attach **security profiles** (AV, IPS, web filter, DNS filter, application control, file filter, DLP) and an **SSL** **inspection** profile to accept policies.
- **Destination NAT** uses a **VIP** object. The VIP is applied **before** the policy lookup, so the policy's destination is the VIP. **Source NAT** is applied after the policy match: enable NAT on the policy (outgoing interface address or an IP pool).
- **Central NAT** mode moves NAT into its own rulebase (like classic firewalls) instead of per-policy NAT settings.
- **Policy routes** and SD-WAN rules are checked before the normal routing table. Reverse path forwarding (anti-spoofing) drops traffic that arrives on an unexpected interface.



### F4: What are VDOMs and when would you use them?

<!-- q: new=false; section=Fortinet FortiGate -->

A **VDOM** (virtual domain) splits one FortiGate into independent virtual firewalls, each with its own interfaces, routing table, policies, VPNs and administrators. Use VDOMs for multi-tenancy, to separate environments (for example DMZ and internal) or to isolate management.

- Modes: **NAT / route** and **transparent**. A **management VDOM** (root by default) reaches FortiGuard and logging services.
- VDOMs talk through **inter-VDOM links**. Most mid-range and large models include 10 VDOMs; more are licensed.
- Trade-offs: more administrative complexity, and resources are shared (you can set per-VDOM resource limits). Compare Palo Alto **virtual systems**.

![Figure 13: VDOMs in one FortiGate, and the order of policy evaluation.](assets/img/netlead-fig13.webp)



### F5: How does routing work on a FortiGate?

<!-- q: new=false; section=Fortinet FortiGate -->

- Supports static routes, **OSPF, BGP, RIP, IS-IS**, and policy-based routing. Static routes have a **distance** and a **priority**; lower is preferred. Equal-cost routes enable ECMP.
- Route lookup order: **policy routes and SD-WAN rules** first, then the routing table (longest prefix match, then distance, then priority).
- **Link monitoring** (dead gateway detection) removes a static route when the next hop stops responding, enabling simple WAN failover.
- **Virtual routing**: one routing table per VDOM; you can leak routes between VDOMs through inter-VDOM links.

```
get router info routing-table all
get router info ospf neighbor
get router info bgp summary
```



### F6: Explain IPsec VPN on FortiGate: Phase 1 and 2, IKEv1 vs IKEv2, route-based vs policy-based and ADVPN.

<!-- q: new=false; section=Fortinet FortiGate -->

- **Phase 1** (IKE SA) authenticates peers and builds a secure channel (proposals, DH group, pre-shared key or certificate). **Phase 2** (IPsec SA) negotiates the traffic protection (ESP, encryption, selectors).
- **IKEv2** is simpler and more reliable than IKEv1 (fewer messages, built-in NAT-T and DPD, better mobility). IKEv1 has main and aggressive modes.
- **Route-based** VPN creates a tunnel interface: routing decides what goes in, and it works with dynamic routing. This is the standard approach. **Policy-based** VPN matches traffic by selectors only.
- **DPD** detects dead peers; **NAT-T** encapsulates ESP in UDP 4500 when NAT is in the path.
- **ADVPN** (Auto-Discovery VPN) is a hub-and-spoke design where spokes can build direct shortcut tunnels between each other on demand.
- SSL VPN: check the release notes for your FortiOS version, because newer releases deprecate or remove SSL VPN tunnel mode in favor of IPsec.



### F7: What is FortiGate SD-WAN and how does it choose a path?

<!-- q: new=false; section=Fortinet FortiGate -->

SD-WAN bundles several WAN links (MPLS, broadband, LTE) into one logical interface made of **members**. **Performance SLAs** (health checks) measure latency, jitter and packet loss on each member. **SD-WAN** **rules** then pick a member per application, user or destination.

- Rule strategies include **manual** (fixed preference), **best quality**, **lowest cost within SLA**, and load-balancing / maximize bandwidth.
- Applications are identified with **application control**, and critical SaaS can be steered to the best link.
- Typically paired with **ADVPN** overlays, BGP over the overlay, and FortiManager templates for large rollouts. Benefits: cheaper bandwidth, faster failover and per-application control.

![Figure 14: FortiGate SD-WAN members with health checks and rules.](assets/img/netlead-fig14.webp)



### F8: Explain FortiGate HA (FGCP and FGSP) and the role of FortiManager and FortiAnalyzer.

<!-- q: new=false; section=Fortinet FortiGate -->

- **FGCP** (FortiGate Clustering Protocol) forms an **active-passive** or **active-active** cluster that acts as one device with shared virtual MAC. Config, sessions and IPsec state sync over **heartbeat** interfaces. Failover is triggered by monitored interface failure, heartbeat loss or a device failure; the primary is chosen by **override**, priority, uptime and serial number.
- **FGSP** (session sync peer) is a looser design: two independent units sync sessions, usually with an external load balancer or routing (for asymmetric or multi-site designs).
- **FortiManager** centralizes configuration: ADOMs, policy packages, device and SD-WAN templates, firmware.
- **FortiAnalyzer** aggregates logs, reports and event handlers, with forensics and SIEM integration.

```
get system ha status
diagnose sys ha status
diagnose sys ha checksum cluster
```



### A1: What is Cisco ACI and what are its components?

<!-- q: new=false; section=Cisco ACI -->

**Application Centric Infrastructure** is Cisco's policy-driven data center fabric on Nexus 9000 switches running ACI mode. You describe what applications need (policy) and the **APIC** controller programs the fabric.

- **APIC**: a cluster of controllers (3 or more) that holds policy and the single point of management and API. It is **not in the data path**: if APIC is down the fabric keeps forwarding, but you cannot change policy.
- **Leaf** switches connect servers, service devices and external networks. **Spine** switches interconnect leaves. Every leaf connects to every spine; there are no leaf-to-leaf or spine-to-spine links.
- **Underlay**: IS-IS and ECMP, with VXLAN encapsulation. **Overlay**: MP-BGP EVPN, with spines acting as route reflectors. Spines also run **COOP**, a protocol that keeps the endpoint database.
- Fabric discovery is automatic (LLDP and DHCP), with a TEP address pool assigned at setup.

![Figure 15: ACI spine-leaf fabric controlled by an APIC cluster.](assets/img/netlead-fig15.webp)



### A2: Explain the ACI policy model: tenant, VRF, bridge domain, EPG and contract.

<!-- q: new=false; section=Cisco ACI -->

- **Tenant**: the top-level administrative container (default tenants: common, infra, mgmt).
- **VRF**: the Layer 3 routing context (isolated routing table).
- **Bridge Domain (BD)**: the Layer 2 forwarding domain, with subnets and gateway; roughly a VLAN plus its SVI. A BD belongs to one VRF.
- **EPG** (endpoint group): a set of endpoints with the same policy (grouped by VLAN, port, VM port group or IP). EPGs sit in an **application profile** and map to one BD.
- **Contract**: the rule between EPGs. One EPG **provides**, another **consumes**. It holds subjects and **filters** (protocol and port).
- ACI is an **allow-list** model: traffic between different EPGs is dropped until a contract permits it.

![Figure 16: Tenant, VRF, bridge domain, EPG and contract.](assets/img/netlead-fig16.webp)



### A3: What are the important bridge domain settings?

<!-- q: new=false; section=Cisco ACI -->

- **Unicast routing** on or off: on makes the BD the gateway for its subnets.
- **L2 unknown unicast**: hardware proxy (default; leaf sends unknown destinations to the spine proxy, no flooding) or flood (needed in some migration cases).
- **ARP flooding**: off by default (ARP handled as unicast); turn on when silent hosts or non-fabric gateways need it.
- **Subnets** and their scope (private to VRF, advertised externally, shared between VRFs).
- **Endpoint learning** and IP learning controls, and BD-level L3Out association.

Best practice is to keep the BD configuration consistent, and to know when a design needs L2-only BD (an external gateway) versus L3 BD (ACI as gateway).



### A4: Explain contracts in detail: scope, taboo contracts, vzAny and preferred groups.

<!-- q: new=false; section=Cisco ACI -->

- A contract consists of **subjects**, each with **filters** (entries for protocol and ports). The subject controls whether the contract applies in both directions and whether to apply a service graph.
- **Scope** limits where the contract applies: application profile, VRF (default), tenant or global (needed between tenants).
- **Taboo contract**: an explicit deny, evaluated before permit contracts.
- **vzAny**: represents all EPGs in a VRF, useful for a shared service such as DNS or NTP, saving contract and TCAM resources.
- **Preferred group**: EPGs in the group talk freely without contracts, while others still need contracts. Useful for migration, but it weakens segmentation.
- **Intra-EPG isolation** blocks endpoint-to-endpoint traffic inside one EPG.
- Contracts are enforced as **zoning rules** in leaf hardware (TCAM), so a large rule count needs planning.



### A5: What are ACI access policies, and why do ports fail to come up?

<!-- q: new=false; section=Cisco ACI -->

Access policies describe how a physical port connects to the fabric. They are a chain of objects, and each must exist and link correctly:

- **Interface Policy Group** (speed, LACP, CDP / LLDP) used by an **Interface Profile** (which ports) attached to a **Switch Profile** (which leaf).
- The policy group references an **AAEP** (Attachable Access Entity Profile), which links to a **Domain** (physical, VMM or L3), which in turn uses a **VLAN Pool**.
- The EPG is then bound to the domain, and a **static path** or VMM binding places it on a port with a VLAN from the pool.
- Three policy families: **access policies** (edge ports), **fabric policies** (fabric-wide, such as NTP, BGP route reflectors) and **tenant policies**.

![Figure 17: The access policy chain from interface policy to EPG.](assets/img/netlead-fig17.webp)



### A6: How does ACI forward traffic and learn endpoints?

<!-- q: new=false; section=Cisco ACI -->

- The ingress leaf learns local endpoints (MAC and IP) and reports them to the spines through **COOP**. Spines hold the full endpoint database (the **spine proxy**).
- For a known destination on another leaf, the ingress leaf encapsulates in VXLAN straight to the remote leaf. For an unknown destination in hardware proxy mode, the packet goes to the spine proxy, which forwards it.
- Remote endpoints are learned conditionally from data-plane traffic and aged out on a timer.
- ACI uses an **anycast gateway**: each leaf holds the BD gateway address, so routing is distributed and traffic does not hairpin.
- In every encapsulated packet the **source EPG** (a policy tag) travels with the traffic, so the destination leaf can apply the contract.



### A7: What is an L3Out and how does ACI connect to external networks?

<!-- q: new=false; section=Cisco ACI -->

- An **L3Out** is the Layer 3 connection from **border leaf** switches to external routers, firewalls or WAN. Protocols: **OSPF, BGP, EIGRP or static routes**, using routed interfaces, sub-interfaces or SVIs.
- An **external EPG** (L3Out EPG / InstP) classifies external subnets so that contracts can apply to them.
- Route control: **route profiles**, import / export subnets and the scope on each subnet decide what is learned and advertised. **Transit routing** lets an L3Out pass routes to another L3Out.
- An **L2Out** / external bridged network extends a Layer 2 domain, mainly for migration.



### A8: What are service graphs and policy-based redirect?

<!-- q: new=false; section=Cisco ACI -->

- A **service graph** inserts Layer 4 to 7 devices (firewall, load balancer) between EPGs, associated to a contract subject.
- **Managed** mode: APIC configures the device through a device package. **Unmanaged** (network-only) mode: APIC steers traffic only, and you configure the device yourself. Unmanaged is the most common today.
- **PBR** (policy-based redirect) redirects matching traffic to the service node without making it the gateway or changing the BD design, which keeps the firewall out of the routing path.



### A9: Explain Multi-Pod, Multi-Site, VMM integration and automation in ACI.

<!-- q: new=false; section=Cisco ACI -->

- **Multi-Pod**: several pods (each its own spine-leaf) joined by an inter-pod network (IPN), under **one APIC** **cluster** and one fault domain. The IPN runs OSPF and multicast (PIM bidir) for BUM traffic.
- **Multi-Site**: separate fabrics, each with its **own APIC cluster**, managed together by Nexus Dashboard Orchestrator (formerly Multi-Site Orchestrator). It gives separate fault domains with consistent policy across sites.
- **VMM integration** (VMware vCenter, Hyper-V, OpenStack, Kubernetes): the EPG appears as a port group, and VLANs or VXLANs are assigned dynamically from a pool.
- **Automation**: everything in ACI is an object reachable through the REST API (JSON / XML). Tools: Python (Cobra SDK, requests), Ansible ACI modules, Terraform ACI provider and the `moquery` CLI.



### L1: What is F5 BIG-IP, and why is it called a full proxy?

<!-- q: new=false; section=F5 BIG-IP LTM -->

**BIG-IP** is F5's application delivery controller, running **TMOS**. **LTM** (Local Traffic Manager) is the core load-balancing module. Other modules: **DNS** (formerly GTM, global load balancing), **Advanced WAF** (formerly ASM), **APM** (access policy and SSO) and **AFM** (network firewall).

A **full proxy** keeps **two separate TCP connections**: client-to-BIG-IP and BIG-IP-to-server, each with its own profile settings. This lets BIG-IP optimize each side independently, offload SSL, rewrite headers, run iRules, multiplex server connections (OneConnect), and shield servers from slow or malicious clients. A packet-based (Layer 4 forwarding) virtual server skips this for raw speed.

![Figure 18: Full proxy: separate client-side and server-side connections.](assets/img/netlead-fig18.webp)



### L2: Explain the LTM object model: virtual server, pool, member, node, monitor, profile.

<!-- q: new=false; section=F5 BIG-IP LTM -->

- **Virtual server**: the listener (IP:port) clients connect to. It is bound to a pool and to profiles, iRules, persistence and SNAT settings.
- **Pool**: a group of servers with a load-balancing method and a monitor.
- **Pool member**: a **node** (server IP) plus a service port. A node can be a member of many pools.
- **Monitor**: a health check at node or member level. **Profile**: behavior settings for a protocol (TCP, HTTP, Client SSL, Server SSL, OneConnect, and so on).

![Figure 19: How LTM objects connect.](assets/img/netlead-fig19.webp)



### L3: What virtual server types are available?

<!-- q: new=false; section=F5 BIG-IP LTM -->

| Type | Behavior |
|---|---|
| Standard | Full proxy with Layer 7 features. The default and most flexible. |
| Performance (Layer 4) | Uses the FastL4 profile; hardware-assisted packet-level handling, high speed, limited L7 features. |
| Performance (HTTP) | Optimized HTTP handling with a fast HTTP profile; lighter than Standard. |
| Forwarding (IP) | Acts like a router for traffic that matches a destination, with no pool and no load balancing. |
| Forwarding (Layer 2) | Bridges frames matching a destination MAC / VLAN. |
| Stateless / Reject / DHCP | Stateless for UDP (such as DNS, syslog), Reject to refuse matched traffic, DHCP for relay. |



### L4: List the load-balancing methods and when you would use each.

<!-- q: new=false; section=F5 BIG-IP LTM -->

| Method | Use |
|---|---|
| Round Robin | Servers are identical and requests are similar; simplest. |
| Ratio (member / node) | Servers of different capacity; weights set the share. |
| Least Connections (member / node) | Long-lived or uneven connections; good general default for variable work. |
| Fastest | Chooses the member with the fewest outstanding layer 7 requests. |
| Observed / Predictive | Dynamic ranking from connection counts and trends over time. |
| Dynamic Ratio | Ratio adjusted from live server metrics (SNMP / WMI). |
| Priority Group Activation | Primary and backup pools in one: backup members activate when the primary group falls below a minimum. |

Member-based methods look at a member (IP and port), while node-based methods look at the whole server across all pools.



### L5: How do health monitors work?

<!-- q: new=false; section=F5 BIG-IP LTM -->

- A monitor probes members on an **interval** and marks them down after the **timeout**. Defaults: interval 5 seconds, timeout 16 seconds (3 x interval + 1).
- Types: ICMP, TCP, HTTP, HTTPS, and others (LDAP, DNS, SQL and custom). Use **send / receive strings** so the monitor checks real application health, not just an open port.
- Monitors apply at **node** level (is the server alive) and at **pool / member** level (is the application alive). A failed monitor marks the object offline; objects can also be disabled manually or forced offline for maintenance.
- **Slow ramp** gradually raises traffic to a recovered member, protecting it from a connection flood.



### L6: What is persistence? Compare the common methods.

<!-- q: new=false; section=F5 BIG-IP LTM -->

**Persistence** sends a client's follow-up requests to the same pool member, which is needed when the application keeps state on the server (shopping carts, sessions).

| Method | How it works | Note |
|---|---|---|
| Source address affinity | Keyed on client IP. | Simple; clients behind one NAT / proxy all stick to one server. |
| Cookie (insert / rewrite / passive) | A cookie identifies the member. | Most common for HTTP; works through NAT. |
| SSL session ID | Uses the TLS session ID. | Not reliable with modern TLS resumption. |
| Hash / Universal | Hash of a header or an iRule-defined key. | Flexible for custom needs. |
| Destination address | Keyed on destination IP. | Used for caches and proxies. |

Set a **fallback persistence** and a timeout. Prefer stateless applications; persistence skews load and complicates failover.



### L7: Why is SNAT needed on BIG-IP, and what are the options?

<!-- q: new=false; section=F5 BIG-IP LTM -->

Return traffic must come back through BIG-IP, because it holds both connections. If the server sends its reply straight to the client, the client sees an unexpected source and the connection fails.

- **Make BIG-IP the servers' default gateway** (no SNAT, and the servers see the real client IP). Often impractical where servers have other roles.
- **SNAT**: BIG-IP replaces the source with its own address. **SNAT Automap** uses a self IP (a floating self IP when in HA); a **SNAT pool** uses dedicated addresses, which avoids port exhaustion at scale.
- **Trade-off**: the server loses the client IP. Preserve it for the application by inserting an `X-Forwarded-For` header in the HTTP profile, or use PROXY protocol.

![Figure 20: BIG-IP HA pair (left) and why SNAT matters (right).](assets/img/netlead-fig20.webp)



### L8: Explain SSL on BIG-IP: Client SSL and Server SSL profiles, offload, bridging and passthrough. What is OneConnect?

<!-- q: new=false; section=F5 BIG-IP LTM -->

- **Client SSL profile**: BIG-IP terminates the client's TLS (needs the certificate and key). **Server SSL** **profile**: BIG-IP originates TLS to the servers.
- **SSL offload**: client SSL only; traffic to servers is clear. Saves server CPU, allows inspection, but internal traffic is unencrypted.
- **SSL bridging (re-encrypt)**: client SSL and server SSL together. BIG-IP can inspect and rewrite, while the backend leg stays encrypted.
- **SSL passthrough**: no profiles; BIG-IP load-balances encrypted traffic at Layer 4 and cannot inspect or use cookies.
- **OneConnect** reuses (multiplexes) server-side TCP connections across many client requests, cutting server connection load. Remember that with OneConnect, each request, not each connection, is load balanced.
- Other profile options: HTTP (headers, XFF, redirects), compression, web acceleration and TCP optimizations (WAN vs LAN profiles).



### L9: What is an iRule? Show two simple examples.

<!-- q: new=false; section=F5 BIG-IP LTM -->

An **iRule** is a script (based on Tcl) that runs on **events** in the traffic flow: for example CLIENT_ACCEPTED, CLIENTSSL_HANDSHAKE, HTTP_REQUEST, LB_SELECTED, SERVER_CONNECTED, HTTP_RESPONSE. Use iRules for logic the GUI cannot express: custom routing, header rewrites, redirects, persistence keys and blocking.

```
# Redirect HTTP to HTTPS
when HTTP_REQUEST {
    HTTP::redirect https://[HTTP::host][HTTP::uri]
}
# Pick a pool by URI path
when HTTP_REQUEST {
    if { [HTTP::uri] starts_with "/api" } {
        pool api_pool
    } else {
        pool web_pool
    }
}
```

**Cautions**: iRules cost CPU, so keep them short and avoid heavy logging. Prefer built-in **LTM policies** or profile features when they can do the job, and test in staging.



### L10: How does BIG-IP HA and config sync work?

<!-- q: new=false; section=F5 BIG-IP LTM -->

- Two (or more) devices form a **device group** (sync-failover for HA, sync-only for config only) after a **device trust** is created.
- A **traffic group** is the unit of failover: it holds virtual addresses, **floating self IPs** and NATs that move together. Active / Standby uses one traffic group active on one device; **Active / Active** uses two traffic groups, one active on each device.
- **ConfigSync** copies configuration (not device-specific settings such as management IP or non-floating self IPs). **Network failover** and the hard-wired option provide heartbeat. **Connection mirroring** keeps existing connections alive across failover.
- Failover triggers: loss of heartbeat, **HA groups**, **VLAN failsafe** and **gateway failsafe**. Auto-sync can be enabled but many teams prefer manual sync with a review.

```
tmsh show cm sync-status
tmsh show sys failover
tmsh run cm config-sync to-group <device-group>
```



### L11: What networking objects does BIG-IP use, and what does BIG-IP DNS do?

<!-- q: new=false; section=F5 BIG-IP LTM -->

- **VLAN** (with interfaces or trunks), **self IP** (the device's address on a VLAN; floating self IPs move on failover; **port lockdown** limits which services answer), **trunks** (LACP) and **routes** (static or dynamic with ZebOS).
- **Route domains** allow overlapping IP spaces on one device; **partitions** divide administration.
- **BIG-IP DNS** (GTM) provides **global server load balancing**: it answers DNS queries with the best data center based on health, geography (topology), round trip time or ratio. Objects: **wide IPs**, GSLB pools,

listeners and data centers.



### N1: How would you describe a layered enterprise network architecture?

<!-- q: new=false; section=Network Lead Topics -->

Describe it as layers with clear roles, redundancy at each layer, and consistent standards: **WAN / internet** **edge** (BGP, SD-WAN, DDoS protection), **perimeter security** (NGFW), **application delivery** (load balancers, WAF), the **data center fabric** (ACI or VXLAN EVPN) and **campus / access** (VLANs, STP, OSPF, FHRP, 802.1X).

- Design principles: modular and repeatable, no single point of failure, segmentation by trust level, simple to operate, scales without redesign.
- Name the interfaces between layers, because most outages and security gaps are at boundaries.

![Figure 21: Where each technology sits in a layered enterprise network.](assets/img/netlead-fig21.webp)



### N2: What documents and standards does a network lead own? Explain HLD and LLD.

<!-- q: new=false; section=Network Lead Topics -->

- **HLD** (high-level design): architecture, topology, technology choices, requirements, constraints and the reasoning behind them. Audience: architects, management, security.
- **LLD** (low-level design): exact configuration detail: IP and VLAN plan, routing design, device models, interface maps, policies. Audience: implementers and operators.
- **Also**: configuration standards and golden templates, IP address plan (IPAM), runbooks and SOPs, as-built diagrams, a change record, and a lifecycle register (end of sale / end of support).



### N3: What is network automation and Infrastructure as Code? Which tools and interfaces matter?

<!-- q: new=false; section=Network Lead Topics -->

- **Goal**: replace manual, per-device CLI changes with versioned, tested, repeatable changes.
- **Tools**: Ansible (agentless, YAML playbooks, many network modules), Terraform (declarative, for cloud and ACI / Fortinet providers), Python with libraries such as Netmiko, NAPALM and Nornir.
- **Interfaces**: REST APIs, **NETCONF / RESTCONF** with **YANG** models, gNMI for streaming telemetry.
- **Source of truth**: a system such as NetBox that holds intended state (devices, IPs, VLANs); automation generates config from it.
- **Workflow**: Git for version control, pull-request review, CI pipeline (lint, validate, pre-checks), staged rollout, post-checks and rollback.



### N4: What is Zero Trust, and how does it relate to segmentation?

<!-- q: new=false; section=Network Lead Topics -->

- **Zero Trust** means "never trust, always verify": no implicit trust based on network location. Every access request is authenticated, authorized and evaluated against identity, device posture and context (NIST SP 800-207).
- **Segmentation** is the supporting control: macro-segmentation (VRFs, zones, VLANs, firewalls) and **micro-segmentation** (per-workload policy such as ACI contracts, host or SG-based rules).
- **ZTNA** gives per-application access instead of a broad VPN. Building blocks: strong identity (MFA, 802.1X), least privilege, continuous monitoring and encryption.



### N5: Define the operational terms: ITIL change, incident and problem management; SLA, SLO, SLI; MTTR; RCA.

<!-- q: new=false; section=Network Lead Topics -->

- **Incident**: restore service quickly. **Problem**: find and remove the root cause so incidents do not recur. **Change**: control risk when modifying production (standard, normal, emergency changes; approval, rollback plan, maintenance window).
- **SLI** is a measured indicator (for example availability, latency). **SLO** is the internal target for it. **SLA** is the contractual commitment, often with penalties.
- **MTTD** / **MTTR**: mean time to detect / to restore. Track them and drive them down.
- **RCA** (root cause analysis) and a blameless post-incident review produce corrective actions with owners and dates.



### N6: How do you monitor a network and plan capacity?

<!-- q: new=false; section=Network Lead Topics -->

- **Metrics**: SNMP (polling and traps), streaming telemetry (gNMI). **Flow data**: NetFlow / IPFIX / sFlow for who talks to whom. **Logs**: syslog to a central platform and SIEM. **Synthetic probes** for end-user experience.
- **Baseline** normal behavior, alert on deviation, and avoid alert fatigue with severity levels and ownership.
- **Capacity planning**: track utilization trends (95th percentile), oversubscription ratios, table sizes (MAC, route, TCAM), firewall sessions and throughput; plan upgrades before reaching about 70 to 80 percent sustained use.
- **Observability** goes beyond up / down: it correlates metrics, logs and traces to explain why.



### N7: What are RTO, RPO and the common redundancy models? What are failure domains?

<!-- q: new=false; section=Network Lead Topics -->

- **RTO** (recovery time objective): how long a service may be down. **RPO** (recovery point objective): how much data loss is acceptable. Network design decides how fast traffic can fail over.
- **N+1**: one spare for N active components. **2N**: a fully duplicated system. **Active-active** vs **active-standby**: higher utilization against simpler operation.
- **Failure domain**: the set of things affected by one fault (a switch, a rack, a VLAN, an AZ, a site). Keep them small (limit VLAN span, use routed boundaries, use separate control planes) so one fault does not become an outage.
- Test failover on a schedule; an untested redundancy design is an assumption.



### N8: What does a network lead own beyond technology?

<!-- q: new=false; section=Network Lead Topics -->

Answer with the pillars, then give one example each from your experience:

- **People**: hiring, mentoring, clear ownership (a RACI), on-call fairness, skills growth and succession.
- **Delivery**: roadmap, prioritization, project estimates, risk management, working with architects, security and application teams.
- **Operations**: runbooks, monitoring quality, incident leadership, post-incident learning, change discipline.
- **Vendors and budget**: lifecycle and EoL planning, renewals and support contracts, CAPEX versus OPEX decisions, vendor escalation.
- **Communication**: translate technical risk into business impact for non-technical stakeholders.

:::accuracy
**Interview tip:** leaders are hired for outcomes. Tie each pillar to a result ("we cut change-related outages by x percent", "we reduced on-call pages by y").
:::

