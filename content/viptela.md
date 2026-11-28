<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is Cisco SD-WAN (Viptela) and what problems does it solve?

<!-- q: new=false; section=Architecture and Fundamentals -->

Cisco SD-WAN (originally Viptela, now **Cisco Catalyst SD-WAN**) is an overlay WAN that separates the **control, management and data planes**. A central control plane distributes routes, policy and encryption keys to WAN edge routers, which build IPsec tunnels over any transport (MPLS, broadband, LTE/5G).

Problems it solves: expensive and slow MPLS provisioning, no application awareness in traditional routing, complex per-box configuration, weak security on direct internet access and poor cloud connectivity. Benefits: transport independence, application-aware path selection, zero-touch provisioning, segmentation, centralized policy and visibility.



### Q2: Describe the SD-WAN architecture and the role of each component.

<!-- q: new=false; section=Architecture and Fundamentals -->

| Component (new name) | Old name | Role |
|---|---|---|
| SD-WAN Manager | vManage | Management plane: GUI/API, templates, policy, software upgrades, monitoring. Uses NETCONF to devices. |
| SD-WAN Controller | vSmart | Control plane: runs OMP, distributes routes, TLOCs, keys and centralized policy. |
| SD-WAN Validator | vBond | Orchestration: first contact point, authenticates devices, tells them where Controllers and Managers are, NAT discovery. |
| WAN Edge | vEdge / cEdge | Data plane: forwards traffic, IPsec tunnels, BFD, local policy, security. |

The Validator must have a reachable public IP; Controllers and Managers can sit behind NAT with static mapping. All components authenticate with certificates.

![Figure 1: Four planes and the component that serves each.](assets/img/viptela-fig1.webp)



### Q3: What is the difference between vEdge and cEdge?

<!-- q: new=false; section=Architecture and Fundamentals -->

**vEdge** runs Viptela OS (a purpose-built OS) on vEdge hardware and VMs (vEdge Cloud); it is end-of-sale and moving out of support. **cEdge** is a Cisco IOS XE router (ISR1000/4000, ASR1000, Catalyst 8000 family, C8000V) running **IOS XE SD-WAN** in controller mode.

Practical differences: cEdge has the full IOS XE feature set (UTD security container, NBAR2, Flexible NetFlow, more routing features) and a different CLI (`show sdwan ...`); vEdge has Viptela CLI (`show omp` `routes`). Both interoperate in one fabric and are configured by Manager templates. New designs should use Catalyst 8000 platforms.



### Q4: What are the SD-WAN planes?

<!-- q: new=false; section=Architecture and Fundamentals -->

- **Orchestration plane:** Validator.
- **Management plane:** Manager.
- **Control plane:** Controller and OMP.
- **Data plane:** WAN edges forwarding encrypted traffic over IPsec tunnels with BFD.

Control-plane traffic does not carry user data, so losing a Controller does not stop forwarding immediately: edges keep the last known state (graceful restart, default 12 hours) and tunnels stay up.



### Q5: What is a TLOC?

<!-- q: new=false; section=Architecture and Fundamentals -->

A **Transport Locator** identifies one WAN attachment of an edge: **system-IP + colour + encapsulation** (ipsec or gre). An edge with MPLS and internet has two TLOCs. TLOC routes advertised through OMP carry the public/private IP and port, preference, weight, tags and the encryption key, and the data plane builds tunnels between TLOC pairs.

![Figure 2: Edge bring-up: Validator, then Controller and Manager.](assets/img/viptela-fig2.webp)



### Q6: What are colours in SD-WAN and what does 'restrict' do?

<!-- q: new=false; section=Architecture and Fundamentals -->

A colour is a label for a transport type. **Public colours** (3g, biz-internet, public-internet, lte, gold, silver, bronze, red, blue, green, custom1-3) assume NAT/internet and use the translated public address. **Private** **colours** (mpls, metro-ethernet, private1-6) assume a private network with direct reachability and use the private IP.

The **restrict** option on a tunnel interface limits tunnels to the same colour: an `mpls` TLOC then only builds tunnels to other `mpls` TLOCs. Without it, tunnels form between any colours that can reach each other, which can cause unwanted internet-to-MPLS tunnels. Use restrict plus a hub-reachable colour design for predictable results.

![Figure 3: Colours and restrict determine which tunnels form.](assets/img/viptela-fig3.webp)



### Q7: What are system-IP, site-ID, organization name and VPN 0/512?

<!-- q: new=false; section=Architecture and Fundamentals -->

- **System-IP:** 32-bit device identity (looks like an IP but need not be routable); unique per device.
- **Site-ID:** identifies the location; all edges at one site share it. Must be unique per site; Controllers use it for policy.
- **Organization name:** must match across all components, part of the certificate trust.
- **VPN 0:** transport/WAN VPN with tunnel interfaces; **VPN 512:** out-of-band management; **VPN 1-511** **(except 512):** service VPNs for LAN segments.

![Figure 4: VPN 0, VPN 512 and service VPNs.](assets/img/viptela-fig4.webp)



### Q8: How does SD-WAN differ from traditional WAN routing?

<!-- q: new=false; section=Architecture and Fundamentals -->

Traditional WAN uses distributed routing protocols with per-box configuration and path selection by metric. SD-WAN uses a centralized controller that advertises overlay routes and policy, with **per-application path** **selection based on measured path quality (BFD)**, transport-independent IPsec tunnels, template-driven configuration, built-in segmentation and encryption by default.



### Q9: What are the Cisco SD-WAN deployment models for controllers?

<!-- q: new=false; section=Architecture and Fundamentals -->

- **Cloud-hosted (Cisco-managed):** Cisco runs Manager, Controller and Validator in the cloud (most common).
- **Customer-hosted on-prem or in own cloud:** you deploy VMs (ESXi/KVM) or cloud instances.
- **MSP-hosted** multitenant.

Scale and resilience: at least two Controllers and two Validators in different locations; a Manager cluster for large networks. Controllers need reachable control-plane addresses and the Validator needs a public address.



### Q10: What are the minimum transport requirements for an edge to join the fabric?

<!-- q: new=false; section=Architecture and Fundamentals -->

An IP address on a VPN 0 interface (static, DHCP or PPPoE/LTE), a default route, DNS (to resolve the Validator FQDN, or a static Validator IP), time synchronization (NTP), reachability to the Validator on UDP 12346, valid certificate and a matching organization name, correct system-IP and site-ID, and a tunnel interface with required `allow-service` entries (dhcp, dns, icmp, sshd, netconf, ntp, stun).



### Q11: Why does SD-WAN use IPsec and what are the alternatives for the encapsulation?

<!-- q: new=false; section=Architecture and Fundamentals -->

IPsec ESP provides authenticated encryption and works across any underlay. SD-WAN edges can also use **GRE** (no encryption) for specific cases such as interop or private lines where encryption is not needed; each TLOC picks encapsulation. Default is IPsec with AES-256-GCM in current software; keys are distributed through OMP rather than negotiated by IKE per tunnel, which is why tunnels form without IKE overhead.



### Q12: What is the difference between overlay and underlay in SD-WAN?

<!-- q: new=false; section=Architecture and Fundamentals -->

The **underlay** is the physical transport (ISP, MPLS) with its own routing; the **overlay** is the IPsec tunnels and OMP routing built on top. Overlay routing is independent of the underlay design, so you can swap carriers without changing site routing. Underlay problems (loss, latency) are what BFD and app-aware routing measure.



### Q13: What is the role of BFD in SD-WAN?

<!-- q: new=false; section=Architecture and Fundamentals -->

BFD runs inside every IPsec tunnel as a liveness and quality probe. Default hello is 1 second and multiplier 7 (tunnel declared down after about 7 seconds of silence). BFD also measures **loss, latency and jitter**, which feed application-aware routing. Unlike BFD for routing protocols, it cannot be switched off for tunnels, though intervals can be tuned per colour (for example slower on metered LTE).



### Q14: What is a service-side vs transport-side interface?

<!-- q: new=false; section=Architecture and Fundamentals -->

Transport-side interfaces are in VPN 0 and face the WAN (tunnel interfaces carry the TLOC). Service-side interfaces are in service VPNs and face the LAN, where you run OSPF, BGP, EIGRP or static routes and connect hosts. OMP carries service-side prefixes across the overlay.



### Q15: What is OMP and how does it work?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

The **Overlay Management Protocol** is a TCP-based protocol (running inside DTLS/TLS) between each WAN edge and the Controllers. It advertises **OMP routes** (prefixes), **TLOC routes** and **service routes**, and distributes encryption keys and policy. Edges send routes to the Controller, which applies policy and reflects them to other edges. It resembles BGP in being route-reflector-based, but there is no full mesh of edges.

Controllers perform best-path selection per VPN by OMP attributes and can advertise up to a configured number of paths (`send-path-limit`, default 4); edges install up to the ECMP limit (default 4).

![Figure 5: OMP route types and recursive resolution.](assets/img/viptela-fig5.webp)



### Q16: What attributes does an OMP route carry and how is best path selected?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

Attributes include: VPN, prefix, originator, TLOC (system-IP/colour/encap), site-ID, origin protocol and metric, tag, path-ID, preference, status and label. Selection order (simplified): valid route; local-originated; lowest administrative distance of origin protocol; highest OMP preference; lowest origin metric; tie-breaks by router-ID. Equal paths are installed as ECMP up to the limit.



### Q17: How do OMP, BGP and OSPF interact at a site?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

Run OSPF/BGP/EIGRP on the service side to learn LAN prefixes and use `advertise` under OMP to redistribute them into the overlay. In the reverse direction, redistribute OMP into the local protocol with route policy. Avoid loops at sites with multiple edges by using tags, AS-path or OSPF route filtering, and by setting preference. When using BGP across several sites, remember BGP AS-path loop prevention treats a repeated AS as a loop.



### Q18: What is a Validator and why is it needed?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

The Validator is the **first contact** for every edge and controller. It authenticates them (certificate and serial/allow-list), gives them the addresses of Controllers and Managers, and acts as the NAT discovery server (STUN-like) so each device learns its public IP and port. It provides orchestration and is not in the data path. Run at least two and publish them under a DNS name with multiple records for resilience.



### Q19: Explain the certificate and authentication model.

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

Every device has a unique **device certificate** and a trusted **root CA** chain. Control connections use mutual DTLS/TLS: each side checks the peer's certificate chain and the peer's presence in the **valid device** **list** (serial numbers uploaded from the PnP/Smart Account for edges, and controller certificates installed from Cisco or an enterprise CA). Organization name in the certificate must match. For edges, the Manager distributes the whitelist/valid serial list to Controllers and Validators.



### Q20: What are the common certificate options for controllers and edges?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

- **Cisco PKI** (automated signing for Cisco-hosted deployments).
- **Enterprise CA** (own PKI) for controllers and optionally edges.
- **Edge devices** use the manufacturer/hardware certificate (SUDI-style on IOS XE) or enterprise-issued certificates.

Check expiry dates: expired controller or root certificates cause control connections to drop (`CRTVERFL`), so monitor and renew early.



### Q21: What are common control-connection failure reasons?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

Look at `show sdwan control connections-history` for the error code:

- **CRTREJSER:** certificate rejected by the server, often the device serial is not in the valid list.
- **CRTVERFL:** certificate verification failed (wrong root, expired certificate, time out of sync).
- **DISCVBD:** cannot reach or discover the Validator (DNS, firewall, VPN 0 route).
- **DCONFAIL:** DTLS connection failed (UDP blocked, NAT problem).
- **SERNTPRES:** serial number not present in the valid list.

Other common causes: wrong org-name, duplicate system-IP, mismatched time, missing `allow-service` or blocked UDP 12346 and nearby ports.



### Q22: Which ports and protocols does SD-WAN use?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

| Purpose | Port |
|---|---|
| Control connections (DTLS) | UDP 12346 base, hops offset by +20 up to 12446 |
| Control connections (TLS) | TCP 23456 base |
| IPsec data plane | UDP 12346 (base), 4500 NAT-T/500 per design |
| NETCONF (Manager to device) | TCP 830 |
| HTTPS GUI/API | TCP 443 |
| BFD | inside IPsec tunnels |

Exact ranges depend on version and `port-hop` settings; verify against the current Cisco port reference.



### Q23: What is port hopping?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

If a device cannot establish a control connection on UDP 12346, port hopping lets it try the next base port in increments (12346, 12366, 12386...) to get through NAT/firewall. It is enabled by default on edges. In locked-down environments, disable it and open the exact port or specify a fixed `port-offset`.



### Q24: How are OMP keys distributed for data-plane encryption?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

Each edge generates an **AES-256 key per TLOC (transport)** and advertises it, encrypted over the control connection, in its TLOC route. Remote edges use that key to encrypt traffic towards it. Keys rekey every 24 hours by default (graceful, with a handoff overlap). Newer releases support **pairwise keys**: a distinct key per tunnel pair, reducing exposure and removing the shared key per TLOC, at the cost of some control-plane scale.



### Q25: What happens if the Controllers go down?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

The data plane keeps running: edges retain routes, TLOCs and keys under **OMP graceful restart** (default 43200 s). New sites and policy changes will not apply, new tunnels cannot form after keys expire, so restore the Controllers within the timer. With two or more Controllers, edges are connected to all and fail over automatically (a `max-controllers` setting limits connections per edge).



### Q26: What is a Controller affinity or controller group?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

A **controller group-id** (affinity) lets you partition edges across Controllers: an edge connects first to Controllers in its preferred group list, supporting regional distribution and scaling. It also prevents every edge from connecting to every Controller in very large networks. Multi-region fabric also uses regions and border routers for scale.



### Q27: What is the Manager cluster and why use it?

<!-- q: new=false; section=Control Plane, OMP and Certificates -->

A Manager cluster (typically 3 nodes, or 6 in larger designs) distributes services (application server, statistics, configuration database, messaging) for scale and resilience. Large deployments need the cluster to handle thousands of devices and statistics; backups and the `request nms configuration-db backup` command protect against failures. Cisco-hosted deployments usually manage this for you.



### Q28: How is the SD-WAN data plane established between two edges?

<!-- q: new=false; section=Data Plane, NAT and Security -->

1. Each edge advertises its TLOCs (with IP, port, keys) to the Controller through OMP.

2. The Controller reflects TLOCs to other edges according to policy.

3. Each edge opens IPsec tunnels to the remote TLOCs (UDP to the advertised address/port).

4. BFD starts inside each tunnel; when BFD is up the tunnel is usable.

5. OMP routes are resolved to a remote TLOC, and traffic is encrypted with that TLOC's key.

Tunnels are built only for TLOC pairs that policy permits and colours that can reach each other.



### Q29: How does SD-WAN handle NAT between sites?

<!-- q: new=false; section=Data Plane, NAT and Security -->

The Validator and the Controller see the edge's translated source address and tell it (NAT discovery). The edge advertises both **private** and **public** TLOC addresses; remote edges use the public address for public colours. Direct tunnels work through full-cone, restricted-cone and port-restricted NAT. If **both** sides are behind symmetric NAT, direct tunnels cannot form; use a hub, a public IP or TLOC extension on one side.

![Figure 6: NAT discovery and tunnel formation.](assets/img/viptela-fig6.webp)



### Q30: What is TLOC extension and when is it used?

<!-- q: new=false; section=Data Plane, NAT and Security -->

TLOC extension lets a router use another router's WAN link in the same site: for example router A has MPLS and router B has internet; router A can reach the internet through router B over a LAN link. It avoids buying every circuit for every router in a dual-router site. Two flavours: L2 (shared interface/subnet) and L3 (routed link).



### Q31: What are the SD-WAN encryption algorithms and the anti-replay mechanism?

<!-- q: new=false; section=Data Plane, NAT and Security -->

Data plane uses ESP with **AES-256-GCM** (or AES-256-CBC with HMAC-SHA depending on configuration). An **anti-replay window** (configurable, default 512 packets) drops duplicates. Rekey every 24 hours by default; control plane uses DTLS or TLS with strong ciphers. Choose GCM unless you need to interop with older code.



### Q32: What security features can run on a cEdge?

<!-- q: new=false; section=Data Plane, NAT and Security -->

- **Enterprise (Zone-Based) Firewall** with application awareness.
- **IPS/IDS (Snort)** using the **UTD** container (Unified Threat Defense).
- **URL filtering**, **Advanced Malware Protection (AMP)** and **DNS/web-layer security** (Umbrella DNS).
- **Secure Internet Gateway (SIG) tunnels** to Cisco Umbrella, Zscaler, Palo Alto and others from the edge.
- Segmentation, ACLs and control-plane protection.

Hardware and memory limit what you can run, so size platforms before enabling UTD.

![Figure 7: Security layers from identity to inline inspection.](assets/img/viptela-fig7.webp)



### Q33: How do you integrate SD-WAN with a cloud security service such as Zscaler or Umbrella?

<!-- q: new=false; section=Data Plane, NAT and Security -->

Create **SIG tunnels** (IPsec/GRE) from the edge to the security cloud, either manually with templates or with the **automated SIG templates**, with primary and secondary tunnels and health checks. Then steer internet-bound traffic with a **data policy** (or the default route in a service VPN) to the SIG, keep SaaS traffic on DIA or Cloud OnRamp, and keep private traffic on the overlay. Remember MTU/MSS adjustments for the tunnel overhead.



### Q34: What is Direct Internet Access (DIA) and how is it configured?

<!-- q: new=false; section=Data Plane, NAT and Security -->

DIA breaks out internet traffic locally at the branch instead of backhauling it to a data centre. Configure a NAT on the VPN 0 interface and either a **default route in the service VPN pointing to VPN 0** (static route with `vpn 0`), or a **centralized data policy** with an action that sends specific traffic via local NAT (`nat` `use-vpn 0` / `local`). Pair with security (firewall, UTD, SIG) so local breakout does not create an unprotected path.



### Q35: What is data-policy-driven FEC and packet duplication?

<!-- q: new=false; section=Data Plane, NAT and Security -->

They are **loss-correction** features in app-route policy for lossy transports. **Forward Error Correction** adds parity packets so receivers recover lost packets; **packet duplication** sends copies over two tunnels. They protect real-time traffic (voice, video) at the cost of extra bandwidth; adaptive modes enable them only when loss crosses a threshold.



### Q36: What is TCP optimization and where does it run?

<!-- q: new=false; section=Data Plane, NAT and Security -->

SD-WAN TCP optimization (SD-WAN TCP-OPT, using the UTD/optimization service container) terminates and re-originates TCP flows to improve throughput over high-latency or lossy WAN links by using larger windows and better retransmission. It is applied by a **data policy** action to selected traffic. Not all platforms support it.



### Q37: How does SD-WAN support multicast?

<!-- q: new=false; section=Data Plane, NAT and Security -->

Edges run **PIM** on the service side and replicate multicast across the overlay. Multicast is configured in the service VPN (PIM with an RP or BSR) and OMP advertises the multicast routes and receivers. Replicators (hub edges) can reduce the replication load on branch routers. Verify scale limits per platform before large multicast designs.



### Q38: What is the SD-WAN Application Quality of Experience (AppQoE) and what does it include?

<!-- q: new=false; section=Data Plane, NAT and Security -->

AppQoE bundles **TCP optimization, Data Redundancy Elimination (DRE)** and **SSL proxy** on the cEdge using a service container, for faster application delivery over WAN. It needs sufficient platform resources and is activated through templates and data policy.



### Q39: What is Multi-Region Fabric (MRF)?

<!-- q: new=false; section=Data Plane, NAT and Security -->

MRF splits the overlay into **regions**, with **border routers** connecting each region to a **core region**. Edges only form tunnels inside their region; inter-region traffic goes through borders, reducing tunnel scale and control-plane load and letting you choose different transports per region. Policies can steer inter-region paths (for example prefer a private core).



### Q40: What are feature templates and device templates?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

A **feature template** configures one function (system, VPN, VPN interface, AAA, BFD, OMP, security, banner, logging, NTP). A **device template** combines feature templates for a specific device model and is attached to devices. Variable fields (for example system-IP, hostname, interface address) are filled per device using a CSV or the GUI. **CLI templates** let you paste CLI for features without a template. Templates are pushed via NETCONF; the device remains unchanged until you attach and commit.

![Figure 8: Device templates versus configuration groups.](assets/img/viptela-fig8.webp)



### Q41: What are Configuration Groups and why were they introduced?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

**Configuration groups** (SD-WAN Manager 20.x) are a profile-based, workflow-driven alternative to device templates, with feature profiles (System, Transport, Service, CLI, Other), reusable parcels and guided workflows (quick connect, site creation). They simplify large deployments and policy groups bring a similar model to policy. Device templates remain supported but Cisco's direction is configuration groups, so check your Manager version.



### Q42: What are the types of SD-WAN policies?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

**Centralized policy** (applied on Controllers): control policy, data policy, app-route policy, VPN membership policy. **Localized policy** (applied through device templates): ACL, QoS, route policy, mirror/rewrite. Centralized control and VPN-membership policy act on the Controller; data and app-route policy are pushed to edges and enforced there.

![Figure 9: Centralized and localized policy types.](assets/img/viptela-fig9.webp)



### Q43: What is the difference between control policy and data policy?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

**Control policy** manipulates routing information (OMP routes, TLOCs, services) before it reaches edges: used for topology (hub-and-spoke), service chaining, path preference and route filtering. **Data policy** matches user traffic on the edge (L3/L4, application, DSCP) and changes forwarding: set next-hop TLOC, VPN, DIA/NAT, loss correction, drop, count, log. Control policy is evaluated on the Controller; data policy on the edge, in the direction from the service side, tunnel side or all.



### Q44: How do you build hub-and-spoke topology with centralized control policy?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

By default every edge builds tunnels to every other edge. Create a **topology control policy** with:

1. Site lists for hubs and spokes and a TLOC list for hub TLOCs.

2. A sequence that **rejects** spoke-to-spoke TLOC routes, or sets the hub TLOC as the next hop for spoke

routes (set TLOC action).

3. Apply the policy to the Controller with `apply-policy site-list ... control-policy ... out` for spokes.

The hub then forwards between spokes (with ECMP across hubs if multiple). Use partial mesh by exempting specific site pairs, and add **dynamic on-demand tunnels** if you want spoke-to-spoke on demand.

![Figure 10: Full mesh by default; control policy creates hub-and-spoke.](assets/img/viptela-fig10.webp)



### Q45: What are dynamic on-demand tunnels?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

On-demand tunnels let spokes keep only the hub tunnels at rest and build **direct spoke-to-spoke** **tunnels when traffic appears**, tearing them down after an inactivity timer. It reduces tunnel count and resource use at large sites while keeping direct paths for heavy flows. Needs a recent software version, a topology policy that permits it and sufficient platform support.



### Q46: How does application-aware routing (AAR) work?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

1. BFD probes measure **loss, latency and jitter** on each tunnel (app-route poll interval defaults to 600 s

with a multiplier of 6; both are tunable).

2. An **app-route policy** defines SLA classes (for example voice: loss 1%, latency 150 ms, jitter 30 ms)

and matches traffic to applications.

3. The edge picks tunnels that meet the SLA; if several meet it, it load-balances; if none, it uses the best

available or a configured fallback.

4. Optional **preferred colour** and **backup preferred colour** influence which transports are used.

Tuning poll interval and multiplier balances fast reaction against flapping.

![Figure 11: BFD measurements drive SLA-based path selection.](assets/img/viptela-fig11.webp)



### Q47: What are SLA classes and how do you set preferred paths?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

An SLA class sets thresholds for loss, latency and jitter. In an app-route policy you attach an SLA class to application lists and specify **preferred colour(s)**: traffic uses those colours while they meet the SLA, and switches to a backup colour or any tunnel that meets SLA otherwise. `strict` prevents fallback; `fallback-to-best-path` allows the best available path when none meets the SLA.



### Q48: How do you make SD-WAN recognize applications?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

cEdge uses **NBAR2** and vEdge uses **Deep Packet Inspection** to classify traffic into application names and families (protocol packs updated periodically). Policies match **application lists**. Make sure software and protocol packs are current, and understand that encrypted traffic is classified by SNI/domain, certificate and heuristics, which is less exact than clear-text DPI.



### Q49: How does QoS work in SD-WAN?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

QoS is a **localized policy**: classify traffic into up to eight queues (low-latency queue for voice), set bandwidth and priority, shape the WAN interface to the real circuit speed, and mark DSCP. Data policy can assign forwarding classes. Because overlay traffic is encapsulated, ensure DSCP is copied to the outer IPsec header and that the carrier honours it (MPLS) or shape in-house (internet). Adaptive QoS adjusts shaping rate based on measured loss.



### Q50: What is service chaining in SD-WAN?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

Service chaining forces traffic through a service (firewall, IDS, load balancer) at a hub or site. The service-side device attaches to an edge that **advertises a service route** (FW, IDS, IDP, netsvc1-4). A **control policy** (or data policy) then sets the next hop for matching traffic to that service, so flows traverse the service before reaching the destination. Used commonly for third-party firewall insertion at hubs.



### Q51: What is VPN membership policy and when do you need it?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

By default each edge receives routes only for VPNs it has configured. A **VPN membership policy** explicitly controls which sites can receive routes for which VPNs, which helps prevent sites from learning VPNs they should not and reduces route scale. It is an optional safeguard rather than a requirement for connectivity.



### Q52: How do you perform route leaking between VPNs?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

Route leaking is done with a **centralized control policy** that matches a prefix in one VPN and exports it to another (`export-to` action), or with local service-side VRF route leaking on cEdge. Use sparingly and with a firewall between segments, because it weakens the isolation that segmentation provides.



### Q53: How do policy changes get activated and what can go wrong?

<!-- q: new=false; section=Templates, Policy and Application-Aware Routing -->

Build the policy in the Manager, then **activate** it; the Manager pushes it to the Controllers via NETCONF and the Controllers distribute data policy to edges. Risks: a bad control policy can drop routes network-wide. Mitigate with: staged site lists, preview/audit, backups, change windows and rollback by deactivating policy. Always test in a lab or pilot site list first.



### Q54: What is Cloud OnRamp for SaaS and how does it choose a path?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

Cloud OnRamp for SaaS measures the quality of the path to a SaaS application (Microsoft 365, Salesforce, Webex and others) and steers traffic over the best one. Edges send HTTP probes over each exit (local DIA, or via a gateway site that has better internet) and compute a **quality score** from loss and latency. The Manager applies the best path automatically, and re-evaluates continuously, with fall back if quality degrades. It works for sites with DIA and for sites reaching SaaS through a regional gateway.

![Figure 12: SaaS path selection and IaaS gateways.](assets/img/viptela-fig12.webp)



### Q55: What is Cloud OnRamp for IaaS / Multicloud?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

It automates connecting the SD-WAN fabric to public cloud (AWS, Azure, GCP). The Manager integrates with cloud accounts, deploys **cloud gateways** (Catalyst 8000V) into transit VPCs/VNets or Cloud WAN / Azure vWAN, and configures the mapping between cloud networks and SD-WAN VPNs. Branches then reach cloud workloads over the overlay with the same policy and security. **Interconnect Gateway** designs use colocation partners (Equinix, Megaport) as a high-quality middle mile between sites and clouds.



### Q56: How does zero-touch provisioning (ZTP / PnP) work?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

A new edge boots, gets an IP via DHCP on a WAN port, and contacts Cisco's **Plug and Play (PnP) Connect** service (or the ZTP service for vEdge). The cloud service redirects it to the customer's Validator based on the serial number in the Smart Account. The edge authenticates, brings up control connections and the Manager pushes the device template or configuration group. Prerequisite: the serial/chassis number must be present in the PnP/Smart Account profile and synced to the Manager. Alternatives: bootstrap config via USB, or manual activation using a one-time password and `request vedge-cloud activate`.

![Figure 13: ZTP / PnP sequence.](assets/img/viptela-fig13.webp)



### Q57: What is the correct software upgrade order?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

Upgrade in the order **Manager first, then Validators, then Controllers, then WAN edges**, because controller versions must not be older than edges and the Manager must be the highest version. Check release notes and compatibility matrices, back up the Manager configuration database, upgrade in waves, and use the Manager's software repository and staged `Activate`/`Set default` with a rollback timer. For edges, stage the image first and activate during a window.



### Q58: List the key CLI commands for verifying a cEdge.

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

```
show sdwan control connections
show sdwan control local-properties
show sdwan omp peers
show sdwan omp routes
show sdwan omp tlocs
show sdwan bfd sessions
show sdwan ipsec outbound-connections
show sdwan app-route stats
show sdwan policy from-vsmart
show sdwan running-config
show ip route vrf 1
show sdwan certificate installed
```

On vEdge the commands omit `sdwan` (for example `show control connections`, `show omp routes`, `show bfd` `sessions`).



### Q59: How do you troubleshoot when an edge is not forming control connections?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

1. **Underlay:** interface up, IP, default route in VPN 0, DNS resolves the Validator, ping works.

2. **Services and firewall:** UDP 12346 outbound (and port hop range), `allow-service` set on tunnel

interface.

3. **Identity:** correct org-name, system-IP, site-ID, valid serial on the whitelist, valid certificate and root

chain, correct time.

4. **Read the history:** `show sdwan control connection-history` for the error code (see Control Plane

section).

5. **Controller side:** check the edge is in the valid device list and the Validator has the right root

certificate.

6. **Packet capture** on VPN 0 to see DTLS hello traffic.

![Figure 14: Layered troubleshooting order with commands.](assets/img/viptela-fig14.webp)



### Q60: How do you troubleshoot BFD sessions that are down?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

Confirm the control connection and OMP TLOCs for the remote are present; check the colour pairing and `restrict`; verify the firewall allows UDP 12346/4500 and ESP; look at NAT type (symmetric NAT on both ends); check MTU and fragmentation; compare `show sdwan bfd history` and `show sdwan ipsec` `outbound-connections`; check for clock or key issues after rekey; and confirm that a policy is not rejecting the remote TLOC.



### Q61: How do you troubleshoot users who cannot reach a remote prefix?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

Work the path: LAN route in the service VPN (`show ip route vrf N`) > OMP route received for that VPN and prefix (`show sdwan omp routes`) > TLOC reachable and BFD up > any data policy or ACL altering the path (`show sdwan policy from-vsmart`) > remote edge has a route back > security policy (ZBFW) allowing it > MTU. Test with `ping vrf N` and `traceroute vrf N` from the edge.



### Q62: What causes MTU problems in SD-WAN and how do you fix them?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

IPsec overhead (about 50-60 bytes depending on mode) reduces the effective MTU; the usual tunnel MTU is 1500 minus overhead (around 1442-1462, depending on version). Symptoms: some sites open but large transfers hang. Fixes: set `tcp-mss-adjust` (1350-1400 depending on design) on the tunnel interface, allow path MTU discovery, set a consistent MTU across the transport, and enable fragmentation only as a last resort.



### Q63: How do you monitor SD-WAN health?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

Use the Manager dashboards (overview, tunnel health, application health, WAN edge health) with alarms and notifications (email, webhook, syslog, ServiceNow integration), per-application and per-tunnel statistics, **Network Wide Path Insight** for flow tracing, **ThousandEyes** agents on cEdge for visibility into underlay and cloud paths, SD-WAN Analytics for long-term trends, and export Flexible NetFlow / syslog / SNMP to external tools. Define SLAs and baselines for loss, latency, jitter and control status.



### Q64: How can SD-WAN be automated?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

Manager exposes a **REST API** (session token with CSRF protection) for devices, templates, policies, monitoring and software. Automate with Python (`catalystwan`/`vManage` SDKs), Ansible, Terraform and CI/CD pipelines; store templates and policies as code; use **sdwan-devnet** samples; and apply config groups and policy groups for bulk changes. Add change approvals and test sites to reduce risk.



### Q65: What are the SD-WAN design best practices for a large enterprise?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

- Redundant Validators, Controllers in separate sites/regions; Manager cluster and tested backups.
- Hub sites in pairs with multiple transports; data centres use cEdge platforms sized for tunnel and throughput scale.
- Consistent colour and TLOC design; limit tunnels using hub-and-spoke or on-demand tunnels, or MRF.
- Segment by business function (VPNs) and enforce inter-segment policy with firewalls.
- Standard site templates and naming; site-ID and system-IP numbering plan.
- Local breakout with security (SIG or UTD), and Cloud OnRamp for SaaS/IaaS.
- Capacity planning for control connections, BFD sessions and IPsec scale per platform.



### Q66: How do you migrate from a traditional WAN to SD-WAN?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

Plan in phases: design overlay (colours, hubs, VPNs, IP plan) and policies; build controllers and a pilot hub and branch; keep the legacy WAN as an underlay or parallel path; migrate sites in waves using **BGP/OSPF** between SD-WAN edges and legacy routers, then adjust metrics to move traffic with a rollback path; validate application behaviour, QoS and security; finally retire legacy circuits where possible. Common pitfalls: routing loops at dual-connected sites, asymmetric routing with firewalls, and MTU.



### Q67: What are the latest Cisco Catalyst SD-WAN capabilities to know?

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

- **Rebranding:** Viptela became Cisco SD-WAN, then **Cisco Catalyst SD-WAN** (vManage/vSmart/vBond renamed Manager/Controller/Validator).
- **Configuration groups and policy groups** replacing templates over time, with guided workflows.
- **Multi-Region Fabric, on-demand tunnels** and **SASE integration** (Umbrella, Zscaler, others).
- **Cloud OnRamp** multicloud and interconnect, **AppQoE**, loss correction.
- **5G/LTE pluggables** and cellular gateways for resilient backup or primary links.
- **ThousandEyes** integration and AIOps-style analytics/predictive path recommendations.
- **Post-quantum and stronger crypto** options and pairwise keys in recent releases.

Always check the release notes of your running version, as features vary by release and platform.



### Q68: Compare Cisco SD-WAN (Viptela) with Meraki SD-WAN and Fortinet Secure SD-WAN conceptually.

<!-- q: new=false; section=Cloud, Operations, Troubleshooting and Current -->

**Cisco Catalyst SD-WAN (Viptela):** most granular control (centralized control/data policy, OMP, segmentation), strong for large and complex enterprise networks, more operational complexity. **Meraki** **SD-WAN:** simple, cloud-managed, auto-VPN with limited policy depth; good for many small/medium sites. **Fortinet Secure SD-WAN:** SD-WAN built into FortiGate with integrated NGFW, ADVPN for dynamic spokes, strong value for security-led designs. Choose by scale, policy depth, security integration, operational skills and existing ecosystem.

