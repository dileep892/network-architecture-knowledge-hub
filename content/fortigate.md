<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: How does FortiGate process packets in proxy-based vs. flow-based inspection?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Flow-based inspection streams packets through the IPS engine with minimal latency and lower memory overhead, logging after scanning. Proxy-based inspection buffers full content (HTTP/FTP/SMTP) to perform deep inspection and content modification at higher resource cost.



### Q2: What is the role of SPUs (NP7, CP9, SP5) in FortiGate packet processing?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Network Processors (NP7) offload Layer 3/4 forwarding, NAT, IPsec, VXLAN, and DoS protection. Content Processors (CP9) accelerate SSL/TLS handshakes, encryption/decryption, and pattern matching.

![Figure 1: Offloaded sessions stay on the NP7; new and proxy traffic goes to the CPU.](assets/img/fortigate-fig1.webp)



### Q3: Explain the FortiGate packet flow when a new session arrives on an ingress interface.

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Ingress interface receives the frame -> MAC/VLAN check -> Routing/SD-WAN lookup -> Firewall policy match -> Session table creation (or offload to NP) -> NAT & security profile inspection -> Egress interface transmission.

![Figure 2: Order of processing for the first packet of a session.](assets/img/fortigate-fig2.webp)



### Q4: What is an asymmetric routing issue on FortiGate, and how do you mitigate it?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Return traffic hits a different FortiGate or interface without a matching session entry, causing drops. Mitigate via symmetric routing, enabling aux-session / TCP session pickup where supported, or fixing upstream/downstream route metrics.



### Q5: When should you use a Virtual Wire Pair (VWP) vs. an L3 routed interface?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Use a VWP for transparent Layer 2 inline inspection without changing IP subnets or routing topology. Use L3 interfaces when the firewall acts as a default gateway, performs NAT, or participates in dynamic routing.



### Q6: What is a session table entry, and what triggers premature session timeouts?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** It tracks the 5-tuple (src/dst IP, src/dst port, protocol), NAT translations, timers, and offload flags. Premature timeouts occur from short protocol/TTL timers, asymmetric paths, or session table exhaustion.



### Q7: How does FortiGate handle fragmented IP packets?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** FortiGate reassembles fragments in the kernel/SPU before policy and security profile inspection so signatures and policies are not evaded via fragmentation.



### Q8: What is npu offloading, and when can it cause unexpected behavior?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Offloading moves eligible sessions to hardware ASICs for line-rate throughput. It can bypass certain host/CPU-level debugs or interact with specific traffic-shaping/inspection modes if misconfigured.



### Q9: How do you verify if a session is offloaded to an NPU in CLI?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Run diagnose sys session list (or filter first) and inspect npu / no_offload flags in the session output.



### Q10: What is the difference between set ngfw-mode profile-based and policy-based?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Profile-based matches policies using IP/port/user/zone and applies security profiles. Policy-based allows matching applications and URL categories directly inside the firewall policy rule.



### Q11: How does FortiGate perform Reverse Path Forwarding (RPF) checks?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Strict RPF requires the return route to the source IP to exit the exact ingress interface. Feasible RPF allows any valid route in the FIB (including ECMP/backup paths) to prevent drops on asymmetric/multi-path designs.



### Q12: What causes RPF drops in multi-ISP or SD-WAN deployments?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Return traffic arriving on ISP B while the routing table prefers ISP A for the source subnet. Fix with feasible RPF, proper route weights/SD-WAN rules, or set strict-src-check disable only when justified.



### Q13: Explain how VDOMs isolate control and data planes.

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Virtual Domains (VDOMs) create separate routing tables, policies, NAT tables, VPNs, and admin contexts on one physical chassis. The root VDOM handles global/management functions unless delegated. \[1\]

![Figure 3: VDOMs isolate routing, policy and administration on one device.](assets/img/fortigate-fig3.webp)



### Q14: How do you pass traffic between two VDOMs on the same FortiGate?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** Use an vdom-link (inter-VDOM link) consisting of two virtual interfaces—one in each VDOM—and configure routing and firewall policies on both sides.



### Q15: What is sniffer vs. debug flow in FortiGate troubleshooting?

<!-- q: new=false; section=Architecture, Packet Flow & Forwarding -->

**A:** diagnose sniffer packet captures raw wire/interface packets. diagnose debug flow traces internal policy evaluation, routing, NAT, and drop reasons step-by-step.



### Q16: How does FortiGate handle Equal-Cost Multi-Path (ECMP) routing?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** FortiGate installs multiple equal-cost routes in the RIB/FIB and distributes sessions across paths using algorithms like source IP, destination IP, or weighted/usage-based methods.



### Q17: What are the ECMP load-balancing algorithms available in FortiOS?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Source IP (source-ip-based), destination IP (source-dest-ip-based), spill-over (spillover-based), and weighted (weighted).



### Q18: Why might BGP sessions flap on a FortiGate under high load?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Hold-timer expiration due to control-plane CPU contention, link/BFD flaps, MTU mismatches on transit links, or route churn.



### Q19: How do you configure BFD with BGP or OSPF on FortiGate?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Enable bfd enable on the BGP neighbor or OSPF interface/neighbor configuration and tune bfd-min-interval / bfd-multiplier to match peer timers.



### Q20: Explain BGP route reflector and confederation use cases on FortiGate.

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Route reflectors avoid full-mesh iBGP peering inside an AS. Confederations split a large AS into sub-ASes to scale iBGP while preserving a single external AS identity.



### Q21: How do you filter or manipulate BGP attributes (MED, Local Preference, AS-Path prepending) in FortiOS?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Use route-map objects referencing prefix-list or access-list entries, and apply the route-map inbound or outbound on the BGP neighbor.



### Q22: What is the difference between a Policy Route and an SD-WAN rule?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Policy routes match L3/L4 attributes and forward to a single gateway/interface without SLA probing. SD-WAN rules evaluate real-time health SLAs (latency, jitter, packet loss) and dynamically steer traffic across member interfaces.

:::update
Remember the evaluation order: 1) policy routes (PBR) and SD-WAN rules are evaluated **before** the FIB; 2) ISDB/app steering in SD-WAN rules; 3) the routing table (longest prefix then distance/priority). A matching SD-WAN rule overrides the route unless no member meets the rule and `default` handling applies.
:::



### Q23: In what order are routing decisions evaluated in FortiOS?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Policy routes (and SD-WAN rules) are evaluated before the standard RIB/FIB lookup for matching traffic, provided no higher-priority exception applies.



### Q24: How does FortiGate handle OSPF NSSA vs. Stub areas?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Stub areas block Type 5 external LSAs and use a default route. NSSA (Not-So-Stubby Area) allows Type 7 external LSAs from local ASBRs and translates them to Type 5 at the ABR.



### Q25: What causes OSPF neighbors to get stuck in EXSTART/EXCHANGE state?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** MTU mismatch between OSPF interfaces is the most common cause, preventing Database Description (DBD) packets from exchanging cleanly.



### Q26: How do you redistribute static or connected routes into BGP/OSPF safely?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Enable redistribution under router bgp or router ospf and attach a route-map to advertise only intended prefixes rather than leaking default or internal routes.



### Q27: What is BGP Graceful Restart, and why is it useful during HA failover or upgrades?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** It keeps forwarding state active for a grace period while control-plane BGP adjacencies re-establish, reducing traffic blackholing during restarts or failovers.



### Q28: How do you prevent routing loops when redistributing between OSPF and BGP?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Filter routes with route-maps/prefix-lists, set route tags to block re-advertisement back into the source protocol, and align administrative distances carefully.



### Q29: What happens if distance is misconfigured on static vs. dynamic routes?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** A lower administrative distance overrides higher-distance routes. Setting a static route lower than a dynamic route can force static pathing even when dynamic paths are healthier.



### Q30: How do you inspect the active FIB vs. RIB on FortiGate?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Use get router info routing-table all / database for RIB/LSDB/BGP tables, and get router info kernel to inspect the kernel forwarding table.



### Q31: How does FortiGate support VRF (Virtual Routing and Forwarding)?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** FortiOS supports multiple VRFs per VDOM (in supported versions), isolating routing tables on interfaces and allowing controlled route leaking between VRFs.



### Q32: What is route leaking between VRFs, and when is it used?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** It selectively shares specific prefixes between isolated VRFs (e.g., shared services/DNS/management) without merging full routing tables.



### Q33: How do you troubleshoot blackholed traffic caused by a missing return route?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Check diagnose debug flow for reverse-path/policy drops, inspect routing tables on upstream routers and FortiGate, and verify NAT/SNAT translation addresses.



### Q34: What is the impact of link-monitor on static routes?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Link monitor probes a target IP out an interface and can withdraw/bring up dependent static routes when probes fail, enabling automated failover without routing protocols.



### Q35: How do you verify BGP prefix advertisement and receipt on FortiGate?

<!-- q: new=false; section=Dynamic Routing: BGP, OSPF & Policy Routing -->

**A:** Run get router info bgp neighbors <ip> advertised-routes and get router info bgp neighbors <ip> received-routes.



### Q36: What are the core components of FortiGate SD-WAN?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** SD-WAN zones, member interfaces, performance SLAs (health checks), and SD-WAN rules (path selection strategies).

![Figure 4: SD-WAN rules choose a member based on health-check SLA results.](assets/img/fortigate-fig4.webp)



### Q37: Explain the SD-WAN rule strategies: Manual, Best Quality, Lowest Cost (SLA), and Maximize Bandwidth.

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** Manual uses a fixed member order; Best Quality picks the single member with the best metric; Lowest Cost (SLA) prefers SLA-compliant members in priority order; Maximize Bandwidth spreads load across qualifying members.



### Q38: How does FortiGate measure latency, jitter, and packet loss in SD-WAN health checks?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** It sends active probes (ping, HTTP, TWAMP, DNS, TCP-echo) to server targets and calculates RTT, variation between consecutive probes (jitter), and lost probe ratios.



### Q39: Why might a session stay pinned to a degraded WAN link even after SLA failure?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** Existing sessions often remain on their initial interface unless tie-breaker/re-evaluation settings or session clearing/re-steering behaviors apply.



### Q40: How do you steer SaaS traffic (like Microsoft 365) dynamically with SD-WAN?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** Use ISDB (Internet Service Database) or application control objects in SD-WAN rules paired with an SLA targeting optimal latency/packet loss to Microsoft endpoints.



### Q41: What is the advantage of grouping WAN interfaces into SD-WAN zones?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** Zones let you write clean firewall policies against logical groups (e.g., underlay-isp, overlay-vpn) and isolate policies per zone.



### Q42: How do you use SD-WAN over ADVPN (Auto Discovery VPN)?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** ADVPN overlay tunnels are added as SD-WAN members so SD-WAN can measure overlay SLAs and steer traffic dynamically across hub-and-spoke or shortcut tunnels.



### Q43: What is tie-break in an SD-WAN rule?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** It determines how FortiGate chooses between multiple members that meet the SLA criteria—such as by quality metric, load-balancing rule, or configured member order.



### Q44: How do you configure traffic shaping (QoS) alongside SD-WAN?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** Define traffic shapers and shaping policies (shared or per-IP, guaranteed/max bandwidth, DSCP/class priority) and apply them to matching firewall/SD-WAN traffic.



### Q45: What is the difference between policing (drop) and shaping (queueing)?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** Policing immediately drops excess traffic above the rate limit. Shaping buffers excess packets in queues up to a limit to smooth bursts and reduce TCP retransmissions.



### Q46: How does FortiGate handle DSCP preservation and remarking?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** FortiOS can preserve incoming DSCP values or remark DSCP bits in firewall policies and traffic shapers to align with ISP or campus QoS policies.



### Q47: What happens when an SD-WAN member interface goes down physically vs. fails SLA?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** Physical link-down immediately removes the interface from forwarding. SLA failure marks the member out-of-SLA for rules requiring SLA compliance while keeping the interface up if configured.



### Q48: How do you verify active SD-WAN health check status in CLI?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** Use diagnose sys sdwan health-check and diagnose sys sdwan service to view SLA metrics and rule matches.



### Q49: What is ISDB, and how does it simplify policy and SD-WAN management?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** The Internet Service Database is a Fortinet-maintained catalog of cloud, SaaS, and threat IPs/ports/protocols updated via FortiGuard, reducing manual IP/FQDN maintenance.



### Q50: How do you handle asymmetric ISP routing when using dual ISPs with NAT?

<!-- q: new=false; section=SD-WAN, Multi-WAN & Traffic Engineering -->

**A:** Ensure SNAT uses the egress ISP IP (or a dedicated NAT pool per ISP) and configure VIPs/port forwarding on the corresponding ISP interface with matching return paths.



### Q51: Explain Phase 1 and Phase 2 in an IPsec VPN on FortiGate.

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Phase 1 (IKEv1/IKEv2) authenticates peers and negotiates keys/SA parameters for control/management. Phase 2 negotiates child SAs (encryption, integrity/AEAD, PFS, selectors) for actual data encapsulation.



### Q52: What are the key differences between IKEv1 and IKEv2 on FortiGate?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** IKEv2 uses fewer round trips, supports MOBIKE and built-in NAT-T/DPD enhancements, handles rekeying more cleanly, and is preferred for modern site-to-site and ADVPN deployments.



### Q53: How does ADVPN work, and how does a spoke-to-spoke shortcut form?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Spokes learn remote spoke subnets via hub routing (e.g., BGP). When spoke-to-spoke traffic flows through the hub, the hub sends an ADVPN shortcut suggestion, letting spokes negotiate a direct dynamic IPsec tunnel.

![Figure 5: ADVPN shortcut negotiation between two spokes through the hub.](assets/img/fortigate-fig5.webp)



### Q54: What is the role of auto-discovery-sender and auto-discovery-receiver in ADVPN?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** auto-discovery-sender (typically on the hub) sends shortcut messages to spokes; auto-discovery-receiver (typically on spokes) accepts the suggestion and initiates the shortcut tunnel.

:::accuracy
Correct for single-hub topologies. For **multiple hubs** or hub-to-hub shortcuts, an intermediate hub also needs `auto-discovery-forwarder`, and the spokes must have routing for the remote prefixes through the overlay so the shortcut query can be matched. The shortcut is negotiated with IKE and removed after an idle timeout.
:::



### Q55: Why is net-device enable important on route-based IPsec interfaces?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** It gives each IPsec tunnel its own kernel network interface identity so routing protocols, OSPF/BGP neighbors, and per-tunnel diagnostics can distinguish tunnels cleanly.

:::accuracy
Overstated. For a static tunnel the interface already exists and `net-device` has little effect. It matters for **dial-up (hub) phase 1**: with `net-device enable` every spoke gets its own kernel interface (per-tunnel routing, but many interfaces), with `net-device disable` all dial-up tunnels share one interface (common in ADVPN hub designs, routing then relies on BGP/IKE-installed routes). Choose it deliberately, following the Fortinet ADVPN reference design for your version.
:::



### Q56: What causes IPsec tunnel flapping or Phase 2 failures?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Mismatched Phase 1/2 proposals, incorrect PSK/certificates, NAT traversal issues, MTU/fragmentation problems, or DPD timeout mismatches.



### Q57: How does Dead Peer Detection (DPD) work in on-idle vs. on-demand mode?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** on-idle sends DPD probes when no traffic is seen for the idle interval; on-demand sends probes only when outbound traffic is queued and no recent reply was received.



### Q58: What is the MTU overhead of IPsec (ESP + IP + UDP NAT-T), and how do you prevent fragmentation?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Overhead typically adds ~50–70+ bytes depending on IPv4/IPv6, ESP mode, and NAT-T. Mitigate by setting appropriate interface/tunnel MTU and clamping TCP MSS on firewall policies.



### Q59: How do you configure TCP MSS clamping on FortiGate?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Set tcp-mss-sender and tcp-mss-receiver on the firewall policy (or interface/VPN settings) so SYN/SYN-ACK packets advertise a lower MSS that fits inside the tunnel MTU.



### Q60: How does FortiGate handle overlapping subnets across IPsec VPNs?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Use central/source/destination NAT (IP pools or VIPs) on tunnel policies, or isolate conflicting subnets in separate VDOMs/VRFs.



### Q61: What is ZTNA (Zero Trust Network Access) vs. traditional VPN on FortiGate?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Traditional VPN grants broad network-layer access after authentication. ZTNA verifies device posture/tags, identity, and policy per application session, granting granular least-privilege access.

:::update
FortiGate acts as the **ZTNA access proxy**: FortiClient registers with **EMS**, receives ZTNA tags (OS, AV status, vulnerability, AD group), a client certificate is issued, and the FortiGate verifies identity, certificate and tags per request before proxying HTTPS/TCP to the application. Policies reference tags, so posture changes take effect without a VPN reconnect.
:::



### Q62: How do you troubleshoot IPsec IKE negotiation failures in CLI?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Enable diagnose debug application ike -1 and diagnose debug enable (filter by peer IP if needed), then inspect Phase 1/2 exchange errors.



### Q63: How do you clear or reset an IPsec tunnel cleanly?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Use diagnose vpn ike gateway clear <name> or diagnose vpn tunnel up <phase2-name> / diagnose vpn tunnel flush (use with care in production).



### Q64: What is dpd-retrycount and dpd-retryinterval?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** dpd-retryinterval is the time between DPD probes; dpd-retrycount is how many unanswered probes trigger tunnel teardown/failover.



### Q65: Why use BGP over IPsec instead of static routes for multi-site VPNs?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** BGP dynamically withdraws/advertises prefixes on link/tunnel failure, scales better across many spokes, and supports attributes like AS-path prepending and communities for traffic engineering.



### Q66: What happens if add-route is enabled vs. disabled on a route-based IPsec Phase 2?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** add-route automatically installs static routes for Phase 2 selectors; with dynamic routing (BGP/OSPF) over tunnels, you typically disable add-route to let routing protocols control paths.



### Q67: How do you support redundant hubs in an ADVPN design?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Peer spokes to multiple hubs with distinct loopbacks/tunnel interfaces and use BGP metrics/local preference or SD-WAN SLAs to select primary and backup hubs.



### Q68: What is ipsec-interface / interface-mode IPsec vs. policy-based IPsec?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Interface-mode creates a virtual IPsec interface that supports routing protocols, SD-WAN, and standard firewall policies; policy-based binds encryption directly to a policy and is legacy for most modern designs.



### Q69: How does FortiGate handle certificate-based IPsec authentication?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Peers validate X.509 certificates against trusted CA certificates and match Subject/SAN/peer identity fields instead of using a pre-shared key.



### Q70: How do you check active IPsec Security Associations (SAs) in CLI?

<!-- q: new=false; section=IPsec VPN, ADVPN & Remote Access -->

**A:** Run get vpn ipsec tunnel summary and diagnose vpn tunnel list.



### Q71: Compare FGCP Active-Passive and Active-Active HA modes on FortiGate.

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** Active-Passive elects one primary unit to forward traffic while secondary unit(s) stay synchronized for instant failover. Active-Active distributes some session/proxy load across units, though most traffic still flows through the primary unit.

![Figure 6: FGCP cluster: heartbeat, session sync and shared virtual MAC.](assets/img/fortigate-fig6.webp)



### Q72: What is FGSP (FortiGate Session Life Support Protocol) vs. FGCP?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** FGSP synchronizes sessions across independent FortiGates without clustering or shared management/config sync, ideal for active-active multi-path or asymmetric topologies where FGCP isn't desired.



### Q73: What are the requirements for an FGCP HA cluster?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** Matching hardware model (generally), same FortiOS version, synchronized licensing/VDOMs, dedicated heartbeat links, and consistent interface/link states.



### Q74: How does FortiGate elect the primary unit in an FGCP cluster?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** By override (if enabled and higher priority wins), then device priority (higher wins), then uptime/number of monitored ports, and finally serial number as a tie-breaker.

:::accuracy
Order (FortiOS 7.x defaults): (1) cluster member with more monitored interfaces up, (2) higher **age** of uptime (differences above a threshold, 5 minutes by default via `ha-uptime-diff-margin`), (3) higher **priority**, (4) higher serial number. With `override enable` priority is evaluated before age, which is why override can cause fail-back flaps.
:::



### Q75: When should override be disabled in an HA cluster?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** Usually keep override disabled in production to prevent unnecessary failbacks/flapping after a failed primary recovers; only enable when deterministic return to a specific unit is required.



### Q76: What is split-brain in HA, and how do you prevent it?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** Both nodes think they are primary due to heartbeat failure, causing MAC/IP conflicts. Prevent it with redundant/dedicated heartbeat interfaces, proper cabling, and HA monitoring.



### Q77: How does FortiGate perform zero/minimal-downtime firmware upgrades in HA?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** In an A-P cluster, FortiOS upgrades the secondary node first, reboots it onto the new firmware, syncs/fails over to the upgraded node, then upgrades the former primary.



### Q78: What is ha-mgmt-interfaces and why is it recommended?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** It gives each cluster member an independent management IP/route so administrators can reach individual nodes directly for logs, SNMP, or troubleshooting even during failover.



### Q79: How does session pickup (session-pickup) work during HA failover?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** It syncs active session states over heartbeat links so established TCP/UDP/ICMP flows can continue after failover without re-establishing sessions.



### Q80: Which sessions are typically NOT synced or require special care with session-pickup?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** Certain proxy-inspected sessions, specific NAT/offload states, or short-lived flows may re-negotiate; always test critical apps (VoIP, database pools, IPSec/SSL) during failover windows.



### Q81: How does HA handle ARP/MAC address updates after failover?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** The newly active primary sends gratuitous ARPs (GARP) on active interfaces so upstream switches update MAC-to-port tables toward the new primary.



### Q82: Why might upstream switches still send traffic to the old primary after failover?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** Missed GARPs, port-channel/LACP convergence delays, or sticky MAC/ARP entries on upstream gear.



### Q83: How do you monitor critical interfaces/links in HA?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** Configure monitor interfaces under config system ha so link loss on a critical interface lowers the unit's health score and triggers failover to a healthy peer.



### Q84: How do you check HA synchronization status and member health in CLI?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** Run get system ha status and diagnose sys ha checksum cluster to verify config sync and cluster state.



### Q85: What is a configuration checksum mismatch in HA, and how do you resolve it?

<!-- q: new=false; section=High Availability (HA), Upgrades & Resiliency -->

**A:** It means member configurations differ. Check diagnose sys ha checksum show <vdom> and either let sync complete or manually inspect/re-sync the out-of-sync configuration.



### Q86: Explain SNAT, IP Pools (Overload, One-to-One, Fixed Port Range, Port Block Allocation), and DNAT/VIPs.

<!-- q: new=false; section=Troubleshooting -->

**A:** SNAT translates source IPs (interface IP or IP pools: overload shares IPs with port translation, one-to-one maps 1:1, fixed-port-range preserves ports, PBA allocates port blocks per host). DNAT/VIPs translate external destination IPs/ports to internal servers.

:::update
Port Block Allocation (PBA) is used for CGNAT/logging: a block of ports per internal host is allocated and a single log entry per block replaces per-session logging. Fixed-port-range maps an internal range to an external range deterministically. Overload is the default for a single egress address.
:::



### Q87: What is Port Block Allocation (PBA) and why is it used?

<!-- q: new=false; section=Troubleshooting -->

**A:** It assigns a deterministic block of source ports per internal host, improving auditability and NAT table predictability for high-connection clients.



### Q88: How does hairpin NAT (NAT loopback) work on a FortiGate?

<!-- q: new=false; section=Troubleshooting -->

**A:** An internal client accesses an internal server via its public VIP; the VIP translates the destination and SNAT/policy translates the source so return traffic goes back through the FortiGate without bypassing NAT.



### Q89: Explain deep SSL/TLS inspection vs. certificate inspection.

<!-- q: new=false; section=Troubleshooting -->

**A:** Certificate inspection examines only the TLS handshake/certificate (SNI/CN) without decrypting payload. Deep inspection acts as a proxy/MITM using a trusted CA cert to decrypt and scan full encrypted traffic.

:::update
Deep inspection breaks for certificate-pinned apps, mutual-TLS and some QUIC/HTTP3 traffic (block QUIC so clients fall back to TLS-over-TCP). TLS 1.3 is supported; exempt by FortiGuard category (finance, health) or address, and distribute the inspection CA through GPO/MDM. Use 'certificate-inspection' for exempt traffic so web filtering still works by SNI.
:::

![Figure 7: Certificate inspection compared with deep SSL inspection.](assets/img/fortigate-fig7.webp)



### Q90: What happens if client devices do not trust the FortiGate CA certificate during deep inspection?

<!-- q: new=false; section=Troubleshooting -->

**A:** Browsers and applications throw certificate trust errors or block TLS connections, especially for apps using certificate pinning.



### Q91: How do you exempt sensitive traffic (like banking or healthcare) from deep SSL inspection?

<!-- q: new=false; section=Troubleshooting -->

**A:** Create an SSL/SSH inspection profile with exemptions by URL category, FortiGuard category, or IP/address group so exempt traffic is bypassed or only certificate-inspected.



### Q92: How does DoS Policy differ from a standard Firewall Policy?

<!-- q: new=false; section=Troubleshooting -->

**A:** DoS policies sit earlier in the packet path and apply rate-based anomaly thresholds (SYN flood, ICMP flood, UDP flood, port scans) per source/destination IP.



### Q93: What is central-nat vs. policy-based NAT?

<!-- q: new=false; section=Troubleshooting -->

**A:** Policy-based NAT configures SNAT/IP pools directly inside each firewall policy. Central NAT separates NAT rules into a dedicated table evaluated in order, which can simplify complex multi-rule NAT designs.



### Q94: How do you diagnose why a firewall policy is NOT matching traffic?

<!-- q: new=false; section=Troubleshooting -->

**A:** Check policy order (first match wins), source/destination interfaces/zones, addresses, services, schedule, authentication/user group, and run diagnose debug flow.



### Q95: How do you filter diagnose debug flow to inspect only one host or protocol?

<!-- q: new=false; section=Troubleshooting -->

**A:** Set diagnose debug flow filter addr <ip> and diagnose debug flow filter proto <num>, set diagnose debug flow show-function-name enable (optional), set diagnose debug flow trace start <count>, and enable debug.



### Q96: What are common session drop reasons seen in diagnose debug flow?

<!-- q: new=false; section=Troubleshooting -->

**A:** Denied by forward policy check, Reverse path check drop, no session matched, ipsec drop, or shaper drop / npu drops depending on path.



### Q97: How do you check CPU, memory, and conserve mode status on FortiGate?

<!-- q: new=false; section=Troubleshooting -->

**A:** Run get system performance status and diagnose hardware sysinfo memory / diagnose sys mpstat; conserve mode triggers when memory hits high thresholds and temporarily restricts new sessions/proxy inspection.



### Q98: What triggers FortiGate conserve mode, and what are its immediate impacts?

<!-- q: new=false; section=Troubleshooting -->

**A:** High RAM utilization triggers conserve mode, causing FortiGate to drop new sessions requiring proxy/AV/IPS buffering or bypass certain inspection until memory recovers.



### Q99: How do you capture packets on a specific interface with full detail in CLI?

<!-- q: new=false; section=Troubleshooting -->

**A:** Run diagnose sniffer packet <interface> '<filter>' 4 0 l (verbose header + payload, unlimited count, local timestamps), and stop with Ctrl+C.



### Q100: As a Lead Engineer, how do you design a resilient, observable FortiGate architecture for an enterprise?

<!-- q: new=false; section=Troubleshooting -->

**A:** Use redundant HA pairs with dedicated heartbeats and HA management, segment via VDOMs/VRFs/zones, enforce SD-WAN with dual ISPs + ADVPN and health SLAs, use dynamic routing with BFD, apply least-privilege policies + deep SSL inspection with proper exemptions, and centralize logging/telemetry with FortiAnalyzer/FortiManager.



### Q1-2: How do you roll out Deep SSL/TLS Inspection across 10,000 endpoints without breaking business applications?

<!-- q: new=false; section=Security Architect Deep-Dive Questions -->

- **Phased Rollout:** Deploy the enterprise intermediate CA certificate via MDM/GPO first, then enable deep inspection in monitor/pilot groups before broad enforcement.
- **Smart Exemptions:** Exempt regulated categories (finance, healthcare, government) and known certificate-pinned apps using FortiGuard categories and custom ISDB/FQDN bypass lists.
- **Cipher & TLS Hygiene:** Enforce TLS 1.2/1.3, block weak ciphers, and monitor SSL handshake failures in FortiAnalyzer to tune exemptions quickly.



### Q2-2: When would you choose ZTNA over traditional SSL/IPsec remote access VPN?

<!-- q: new=false; section=Security Architect Deep-Dive Questions -->

- **Use ZTNA** for granular, per-application access from managed or BYOD endpoints where continuous device posture checks (FortiClient EMS tags, OS patch level, EDR status) are needed without exposing internal subnets.
- **Keep IPsec VPN** for legacy thick-client protocols, server-initiated traffic to endpoints, or full-tunnel network-layer workflows where per-app HTTP/TCP proxying does not fit.



### Q3-2: How do you architect Zero Trust inside a flat campus or data center network using FortiGate?

<!-- q: new=false; section=Security Architect Deep-Dive Questions -->

- **Macro-Segmentation:** Collapse legacy VLAN sprawl into security zones/VRFs on FortiGate (Users, IoT, Servers, OT, Guest).
- **Identity & Posture:** Integrate FortiGate with **FSSO / LDAP / SAML / FortiClient EMS** so policies match user identity and endpoint security posture rather than static IP addresses.
- **Lateral Movement Control:** Inspect east-west traffic between server tiers with IPS, AntiVirus, and Application Control to block unauthorized SMB, RDP, WMI, and PsExec lateral movement.



### Q4-2: How do you design centralized management, compliance, and observability at scale?

<!-- q: new=false; section=Security Architect Deep-Dive Questions -->

- **FortiManager:** Use ADOMs (Administrative Domains) matching VDOM/regional boundaries, policy blocks, dynamic interface mappings, and revision control for zero-touch provisioning and drift prevention.
- **FortiAnalyzer:** Centralize logs for SOC correlation, automated incident playbooks, SLA reporting, and long-term compliance retention.
- **Out-of-Band Management:** Dedicate ha-mgmt-interfaces on every cluster member into an isolated OOB management VRF with TACACS+/RADIUS + MFA enforcement.



### Q3-3: Lead-Level Troubleshooting & Escalation Drills

<!-- q: new=false; section=Security Architect Deep-Dive Questions -->

| Symptom | Most Likely Architectural / Protocol Root Cause | Exact CLI Verification & Fix |
|---|---|---|
| Voice calls drop or clip during WAN degradation despite SD-WAN SLA failure | Existing UDP sessions remain pinned to the degraded member interface instead of re-evaluating on SLA breach. | Check diagnose sys sdwan service and diagnose sys session list; enable snat-route-change / route-tag session re-evaluation and verify tie-break settings. |
| IPsec tunnel comes up, small pings work, but HTTPS/SMB hangs | PMTU blackhole caused by IPsec ESP + NAT-T overhead exceeding WAN interface MTU while ICMP Fragmentation Needed is blocked. | Verify interface MTU and run diagnose sniffer packet; clamp tcp-mss-sender and tcp-mss-receiver (e.g., 1350–1380) on tunnel firewall policies. |
| HA cluster splits or flaps after a switch maintenance window | Heartbeat VLAN spanning-tree convergence delay or missing LACP fallback on redundant heartbeat/data links. | Run get system ha status and diagnose sys ha dump-by vcluster; isolate heartbeat links on dedicated point-to-point ports/VLANs with PortFast/BPDU Guard. |
| High CPU in ipsengine or wad while overall bandwidth is moderate | Heavy proxy-based deep SSL inspection or unoptimized IPS signatures forcing traffic off NPU onto CPU. | Check diagnose sys top and get system performance status; switch suitable policies to flow-based inspection, tune SSL exemptions, and verify NPU offload flags. |
| BGP routes learned from spoke, but traffic blackholes at hub | next-hop-self or route-reflector next-hop resolution missing over hub-and-spoke overlay, or RPF drop on asymmetric return. | Run get router info bgp network and diagnose debug flow; set next-hop-self / route-reflector-client properly and verify feasible RPF (set strict-src-check disable or symmetric metrics). |



### Q4-3: Behavioral & Leadership Framing for Lead / Architect Interviews

<!-- q: new=false; section=Security Architect Deep-Dive Questions -->

- **Always Lead with Trade-Offs:** Frame every answer around **latency vs. inspection depth**, **operational simplicity vs. tenant isolation**, and **failover speed vs. stability** (e.g., aggressive BFD/DPD timers vs. flapping on noisy links).
- **Quantify Scale & Blast Radius:** Mention session counts, tunnel scale, NPU offloading limits, and how ADOMs/VDOMs/HA upgrades contain failure blast radius.
- **Connect Security to Business Outcomes:** Tie ZTNA, microsegmentation, and SSL inspection directly to reduced mean-time-to-contain (MTTC), audit readiness (PCI/SOC2/ISO), and zero-downtime change execution.



### N1: What is the FortiGate Security Fabric and what does the Fabric root do?

<!-- q: new=true; section=Architecture, Zero Trust and Security Fabric (new) -->

The Security Fabric connects FortiGates (root and downstream), FortiSwitch, FortiAP, FortiAnalyzer, FortiManager, FortiClient EMS, FortiSandbox and third-party devices through **fabric connectors**. The **root** **FortiGate** is the topology and configuration anchor: downstream devices join it, it shows the physical/logical topology, applies fabric-wide settings (for example CSF automation and IOC sharing) and exports to FortiAnalyzer. **Automation stitches** use triggers (events, compromised-host tags) and actions (quarantine via FortiSwitch/NAC, email, webhook, script).

![Figure 8: Fabric components: management, logging, identity and enforcement devices.](assets/img/fortigate-fig8.webp)



### N2: How does NGFW policy-based mode differ from profile-based mode, and what are the constraints?

<!-- q: new=true; section=Architecture, Zero Trust and Security Fabric (new) -->

In **policy-based** NGFW mode (`set ngfw-mode policy-based`, VDOM level) the policy itself matches applications, URL categories and Internet Service Database entries and applies the SSL/SSH inspection profile and security profiles in the same rule; it requires flow-based inspection. In **profile-based** (default) the policy matches by interface, address, service and user, then applies profiles. Policy-based mode simplifies large application rule sets but some features (for example certain proxy-only profiles) are unavailable; test before converting.



### N3: Walk me through a ZTNA deployment with FortiClient EMS.

<!-- q: new=true; section=Architecture, Zero Trust and Security Fabric (new) -->

1. Enable ZTNA fabric connector to EMS and import ZTNA tags.

2. Create the **ZTNA server** (access proxy VIP with an external address/port and a certificate trusted by

clients).

3. Define **ZTNA rules**: match the tag set and user group, then proxy to real servers (HTTPS,

TCP-forwarding for RDP/SSH).

4. Clients register to EMS, receive the cert, and a PAC/ZTNA application rule steers traffic through the

proxy.

5. Tune with verification of the client cert, tag changes, and logs; use for remote and on-net users alike

(no VPN needed).



### N4: What are NPU virtual links and why would you use them between VDOMs?

<!-- q: new=true; section=Architecture, Zero Trust and Security Fabric (new) -->

Standard inter-VDOM links are CPU-processed. **NPU VDOM links** (`npu_vlink`, on hardware with NP6/NP7) are offloaded, so traffic between VDOMs on the same unit runs at ASIC speed. Use them when VDOMs are chained (for example a transit VDOM in front of tenant VDOMs) and the throughput is high; note the maximum count of NPU links per platform.



### N5: What does FortiGuard provide and how do you verify that the licensed services are healthy?

<!-- q: new=true; section=Architecture, Zero Trust and Security Fabric (new) -->

FortiGuard delivers signatures and intelligence: IPS, antivirus, application control, web/DNS filtering, inline CASB, IoT/OT detection, sandbox integration and IP reputation. Verify with `diagnose autoupdate versions`, `get system fortiguard-service status`, update logs, and test web-filter lookups; ensure the FortiGate can reach FortiGuard (DNS, TCP/443, UDP/53 and 8888) or an FDS override server.



### N6: How would you harden a FortiGate for management-plane security?

<!-- q: new=true; section=Architecture, Zero Trust and Security Fabric (new) -->

- Management on a dedicated interface or `ha-mgmt-interface`; **trusted hosts** for every admin; **local-in** **policies** to restrict HTTPS/SSH/SNMP.
- Disable HTTP and Telnet, set TLS 1.2/1.3 for admin HTTPS, use admin certificates, **MFA** (FortiToken) and RADIUS/TACACS or SAML SSO, admin lockout.
- Role-based admin profiles per VDOM; no shared accounts.
- SNMPv3, remote syslog / FortiAnalyzer, config backups with change tracking.
- Patch against FortiGuard PSIRT advisories promptly (SSL-VPN and admin interfaces are common targets); disable features you do not use.



### N7: Which health-check settings control SD-WAN link failover speed?

<!-- q: new=true; section=SD-WAN, Overlay and Routing (new) -->

Per performance SLA: **protocol** (ping, TCP-echo, HTTP, DNS, TWAMP), **interval** (ms between probes), **failtime** (consecutive failures to mark dead), **recoverytime**, **probe-timeout**, and SLA thresholds (latency, jitter, packet loss). Detection time is roughly `interval x failtime`. Faster detection raises the probe load and false positives on noisy links; use `sla-fail-log-period`, `update-static-route` and, for overlays, probe through the tunnel to the hub or a loopback. A member that fails is removed from rule selection automatically.



### N8: Explain SD-WAN rule strategies and how they interact with SLA targets.

<!-- q: new=true; section=SD-WAN, Overlay and Routing (new) -->

Strategies: **Manual**, **Best Quality** (choose by latency, jitter, loss or a custom order), **Lowest Cost (SLA)** (first member meeting the SLA by priority), **Maximize Bandwidth (SLA)** (load-share across all members meeting SLA), and **Lowest cost**. The `sla-compare-method` (order or number) decides how multiple SLA targets are weighed. Rules are evaluated top-down; the implicit rule uses routing/ECMP; use **Internet** **Service Database** or application match for SaaS steering.



### N9: How do you design hub-and-spoke SD-WAN with ADVPN and BGP?

<!-- q: new=true; section=SD-WAN, Overlay and Routing (new) -->

- Each spoke has two or more overlay tunnels per hub (one per ISP); overlays become SD-WAN members in an overlay zone.
- **iBGP** (or eBGP) per overlay over loopbacks/tunnel IPs; hubs act as route reflectors with `neighbor-group` and dynamic `neighbor-range` for spokes.
- Hubs set `auto-discovery-sender`; spokes `auto-discovery-receiver`, and prefixes are preferred via the overlay with BGP attributes (MED or local-pref per overlay).
- Use **BFD** or the SD-WAN SLA for failover, `net-device` and `add-route` settings consistent with the design, and hub-to-hub redundancy with `auto-discovery-forwarder`.
- Add per-tunnel QoS and local-in policies; document the IP plan for tunnel IDs.



### N10: What IKEv2/IPsec parameters would you standardise for a modern fleet?

<!-- q: new=true; section=SD-WAN, Overlay and Routing (new) -->

IKEv2, DH group 20 or 21 (or 19), AES-256-GCM (or AES-256 + SHA-256), PFS enabled with the same group, certificates or strong PSKs, NAT-T on, **DPD on-idle/on-demand** with sensible intervals, rekey margin set, `npu-offload enable`, and mode-config only where needed. Keep proposals identical on both ends; mismatches in proposals and selectors are the top cause of Phase 2 failures.



### N11: Compare FGCP and FGSP, and when would you use FGSP with ECMP or BGP?

<!-- q: new=true; section=SD-WAN, Overlay and Routing (new) -->

**FGCP** is a single logical cluster: one config, one virtual MAC, active-passive or active-active session distribution. **FGSP** is a session-sync between independent units with their own config and interfaces (use `standalone-config-sync` where needed); the surrounding network (ECMP, BGP, ECMP in front of two data centres) decides which unit receives each packet. Use FGSP for geographically separate sites and asymmetric paths where sessions must survive on the peer. It can be layered over FGCP clusters (FGSP of FGCP).



### N12: How are BGP and OSPF best configured for fast convergence on a FortiGate?

<!-- q: new=true; section=SD-WAN, Overlay and Routing (new) -->

Enable **BFD** per neighbour, tune timers conservatively (keepalive/hold for BGP; hello/dead for OSPF), use graceful restart, advertise loopbacks, keep ECMP (`bgp-multipath`, `ecmp-max-paths`), consistent `distance` and priority for static/dynamic routes, and use `link-monitor` / SD-WAN SLA for static default routes. Check with `get router info routing-table all`, `get router info bgp summary` and `diagnose sys session list` after failover.



### N13: Give me a lead-level debug-flow cheat sheet.

<!-- q: new=true; section=Operations, Troubleshooting and Automation (new) -->

```
diagnose debug reset
diagnose debug flow filter addr 10.1.1.10
diagnose debug flow filter port 443
diagnose debug flow show function-name enable
diagnose debug console timestamp enable
diagnose debug flow trace start 100
diagnose debug enable
# reproduce, then
diagnose debug disable
diagnose debug reset
```

Read the output for: allocate a new session, find a route, Allowed by Policy-N or denied (no policy), SNAT, and RPF failures (`reverse path check fail`). Pair with `diagnose sniffer packet any 'host 10.1.1.10 and port` `443' 4 0 l` and `diagnose sys session filter` to see state.

:::accuracy
**How do you troubleshoot an IPsec tunnel that will not establish or keeps**
:::



### N14: flapping?

<!-- q: new=true; section=Operations, Troubleshooting and Automation (new) -->

1. `diagnose vpn ike log-filter dst-addr4 <peer>` then `diagnose debug application ike -1` and `diagnose`

`debug enable`.

2. Phase 1: reachability (UDP 500/4500), PSK/cert, IKE version, proposal and DH mismatch, NAT-T, peer ID.

3. Phase 2: selectors/proxy IDs, PFS, lifetime mismatches, overlapping subnets.

4. After up: `diagnose vpn tunnel list`, routes, policies in both directions, MTU/MSS, DPD, asymmetric

routing.

5. Flapping: ISP packet loss, DPD aggressive, rekey collisions, HA failover, dynamic routing churn.



### N15: What triggers conserve mode and how do you respond?

<!-- q: new=true; section=Operations, Troubleshooting and Automation (new) -->

Conserve mode starts when memory use crosses thresholds (`config system global` `memory-use-threshold-red/extreme/green`); the unit stops accepting new proxy-based inspections and may block or fail-open new sessions depending on `av-failopen`. Investigate with `diagnose sys top-mem`, `get system` `performance status`, `diagnose hardware sysinfo conserve`, session count (`diagnose sys session stat`), and large flow/proxy memory consumers (SSL inspection, IPS, AV, WAD processes). Remedies: reduce inspection scope, move to flow mode, right-size the platform, fix a leaking process via TAC, schedule a restart of WAD.



### N16: How do you upgrade an FGCP HA cluster with minimal disruption?

<!-- q: new=true; section=Operations, Troubleshooting and Automation (new) -->

Check the upgrade path and release notes; back up configs; use the **uninterruptible upgrade** (`set` `uninterruptible-upgrade enable` on HA): the secondary upgrades and reboots first, the cluster fails over, then the former primary upgrades; verify `get system ha status` and session sync before and after. Keep a rollback image, test in a lab clone, and upgrade in a change window because sessions without session-pickup (for example some proxy/UTM sessions) are reset.



### N17: How is a FortiGate deployed in AWS, Azure and GCP, and how does HA work there?

<!-- q: new=true; section=Operations, Troubleshooting and Automation (new) -->

FortiGate-VM runs as active-passive HA using **cloud API failover** (moves EIPs/route tables/secondary IPs) or as an **auto-scaling group behind a Gateway Load Balancer (AWS)** or Azure load balancers with GENEVE/VXLAN-less designs. Use **SDN connectors** to import dynamic address objects (tags, security groups, K8s), deploy per-region hubs with ADVPN to branches, and manage everything as code (Terraform, CloudFormation or Bicep).



### N18: How do you automate FortiGate and FortiManager at scale?

<!-- q: new=true; section=Operations, Troubleshooting and Automation (new) -->

FortiOS **REST API** (token-based), the `fortinet/fortios` Terraform provider, `fortinet.fortios` Ansible collection, and FortiManager **ADOMs, policy packages, meta-variables and CLI/JSON templates** for repeatable rollouts. Keep policy and objects in Git, generate packages from source of truth, run pre-installation checks (FortiManager 'install preview') and rollback with revision history. **Automation** **Stitches** react to events (for example quarantine on an IOC).



### N19: What does FortiSASE add to an SD-WAN deployment?

<!-- q: new=true; section=Operations, Troubleshooting and Automation (new) -->

FortiSASE provides cloud-delivered security for remote and roaming users (FortiClient agent with secure internet access and ZTNA), plus SPA (secure private access) to reach data centre apps through SD-WAN hubs. Branches keep Secure SD-WAN; roaming users get the same FortiGuard policies from cloud points of presence, and one FortiCloud console unifies reporting. Compare it against Prisma Access and Zscaler on feature parity and regional PoP presence.



### N20: What do you monitor for a healthy FortiGate estate?

<!-- q: new=true; section=Operations, Troubleshooting and Automation (new) -->

CPU/memory and NPU counters, session count versus the platform maximum, conserve-mode events, interface errors, IPsec tunnel state and SLA health, HA state and sync checksum, license and certificate expiry, FortiGuard update status, and threat/log volume. Export via SNMPv3, sFlow/NetFlow, syslog and FortiAnalyzer dashboards and alert on deviations, not only on thresholds.

