<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: How do you approach a network design from scratch, starting with requirements?

<!-- q: new=true; section=Design Principles -->

**Answer:** I treat design as a funnel from business intent to configuration, and I do not draw a topology until requirements are written down and agreed.

**Requirements and assumptions**
- **Business requirements**: what the network must enable (new sites, product launch, compliance audit), expected growth over 3-5 years, and the budget envelope.
- **Technical requirements**: bandwidth, latency and jitter targets, number of endpoints and tenants, multicast or L2 needs, and **SLA** targets such as availability and recovery time.
- **Constraints**: existing cabling and power, vendor standards, staff skills, contract terms, regulatory boundaries, and fixed dates.
- **Assumptions** are listed explicitly with an owner and a way to validate them, because an unvalidated assumption is a latent risk.

**Proposed design process**
- Rank requirements (must, should, nice to have) and find the ones that drive the architecture, usually availability, scale and security zoning.
- Generate two or three candidate options, score them against requirements and cost, then recommend one with the reasoning recorded in a decision log.
- Produce a **HLD** first for stakeholder agreement, then the **LLD** for implementers.

**Trade-offs**: more requirements discovery slows the start but avoids rework; I time-box it and mark open items rather than blocking.

**Failure modes of the process**: solutioning before requirements, copying a previous design, and ignoring operational ownership.

**Follow-up questions**
- What do you do when stakeholders give conflicting requirements?
- How do you handle an assumption that turns out to be wrong after build starts?

:::accuracy
A design is not "the topology diagram". The decisions, constraints and rejected options are part of the design and must be kept with it.
:::

### Q2: Compare hierarchical three-tier, collapsed core and spine-leaf. When do you choose each?

<!-- q: new=true; section=Design Principles -->

**Answer:** The choice follows traffic pattern, scale and failure-domain needs, not fashion.

**Requirements and assumptions**: assume a mix of campus and data center workloads and ask whether traffic is mostly north-south (users to servers or internet) or east-west (server to server).

**Proposed design**
- **Three-tier (access, distribution, core)**: modular, with the distribution layer as an aggregation and policy boundary. Best for large campuses with many buildings, where the core is a pure fast L3 transit.
- **Collapsed core**: merges core and distribution. Fewer devices, lower **CAPEX** and simpler operations; suits a single building or small campus. It limits growth because each new distribution block adds full-mesh links to the shared pair.
- **Spine-leaf (Clos)**: every leaf connects to every spine, so any two leaves are the same hop count apart and **ECMP** spreads load. Scale out by adding spines for bandwidth and leaves for ports. Best for east-west heavy data centers.

**Why**: predictable latency and non-blocking-ish capacity in Clos; modular fault isolation in three-tier.

**Trade-offs and failure modes**
- Spine-leaf needs more cabling and optics and a disciplined L3 or EVPN design.
- Collapsed core makes the shared pair a larger **blast radius**.
- Three-tier oversubscription accumulates at each tier and is easy to forget.

**Migration**: collapsed core can grow into three-tier by inserting a core when distribution blocks exceed roughly three or four.

**Follow-up questions**
- Where would you use a 5-stage Clos?
- Why not use spine-leaf in a campus?

### Q3: Why BGP in the data center, and how do OSPF, IS-IS and BGP compare as an underlay?

<!-- q: new=true; section=Design Principles -->

**Answer:** All three can work. The real question is operational fit, scale and policy control.

**Proposed design options**
- **OSPF**: familiar, fast, good for small to medium fabrics. Area design adds constraints, and flooding scales with the whole topology in one area.
- **IS-IS**: runs directly over L2 (not IP), has a clean TLV extensibility model and handles a large single flat level well; common in large fabrics and service providers.
- **eBGP underlay**: each hop is a policy-capable session. Commonly spines share one ASN and each leaf (or rack pair) has its own, using ECMP over many equal paths.

**Why BGP is popular**
- Failures are handled hop by hop with no network-wide flooding, so the **blast radius** of a bad update is smaller.
- Rich policy (communities, route maps) allows controlled drain and maintenance, for example setting local preference or AS-path prepend to move traffic away before work.
- It is the same protocol used by EVPN for the overlay, so one skill set covers both.
- Fast failure detection comes from **BFD** and fast external failover.

**Trade-offs**: eBGP needs ASN planning (private ASN range limits, `allowas-in` or ASN reuse rules), a tuned `maximum-paths` (with multipath relax when peers use different ASNs), and timer tuning. OSPF/IS-IS need less initial configuration.

**Failure modes**: a flat IGP can suffer SPF churn; BGP can black-hole if a leaf advertises routes before forwarding is ready (use delayed advertisement or overload-style features).

**Follow-up questions**
- iBGP with route reflectors versus eBGP for an underlay?
- How do you drain a spine with no packet loss?

### Q4: How do SLAs, RTO and RPO translate into concrete network design decisions?

<!-- q: new=true; section=Design Principles -->

**Answer:** They convert business tolerance for outage and data loss into redundancy level, failover mechanism and cost.

**Definitions**
- **SLA/SLO**: availability promised, for example 99.9% allows about 8.8 hours of downtime a year; 99.99% allows about 52 minutes.
- **RTO**: how long a service may be down. **RPO**: how much data loss is acceptable, which drives replication mode (synchronous or asynchronous) and therefore latency and bandwidth between sites.

**Mapping to design**
- RTO of minutes with no human action requires automatic failover: dual devices, **BFD**, tuned routing convergence, health-checked DNS or anycast.
- RTO of hours can accept manual or scripted failover to a warm site and cheaper links.
- RPO near zero implies synchronous replication, which constrains distance (roughly metro, because every write waits one round trip) and demands a dedicated, low-jitter link.
- A serial chain multiplies availability, so a service depending on five components at 99.9% each is about 99.5%; I calculate end-to-end, not per device.

**Trade-offs**: every extra nine costs disproportionately more, so I ask the business to price downtime and compare it with the redundancy cost.

**Failure modes**: SLAs measured at the wrong point, planned maintenance excluded without agreement, and shared risk such as two carriers in one conduit.

**Follow-up questions**
- How would you prove a design meets 99.99%?
- What do you do when the business wants zero RTO and a small budget?

### Q5: How do you weigh CAPEX against OPEX and manage risk when comparing design options?

<!-- q: new=true; section=Design Principles -->

**Answer:** I compare options on total cost of ownership over the lifecycle and on a risk-adjusted basis, not on purchase price.

**Requirements and assumptions**: a defined planning horizon (often 5 years), a discount for support contracts, and agreement on which risks matter most.

**Proposed approach**
- **CAPEX**: hardware, optics, licences, cabling, build labour. **OPEX**: support contracts, subscriptions, circuits, power and cooling, staffing, training, tooling.
- Build a simple table for each option with one-time costs, annual costs, and growth costs (cost to add the next 20% capacity).
- Add a **risk register**: probability and impact for items like vendor end-of-life, single-engineer knowledge, migration risk and security exposure, with mitigation and a residual score.
- Consider soft factors: skills in the team, vendor lock-in, time to deliver and operational complexity, which often outweigh licence savings.

**Trade-offs**
- Subscription or managed services (SD-WAN, SSE) shift CAPEX to OPEX and speed delivery, but make cost recurring and dependent on the provider.
- Buying more capacity upfront reduces future disruption but ties up capital.

**Failure modes**: ignoring operational cost of complexity, assuming list price, and not costing the migration itself, which can exceed hardware cost.

**Follow-up questions**
- How would you justify spending on redundancy to a finance lead?
- How do you treat end-of-life dates in the design?

### Q6: Design a campus network for a multi-building site. Why routed access?

<!-- q: new=true; section=Campus and Data Center -->

**Answer:** I would use a **hierarchical** design with a routed boundary pushed as close to the user as practical.

**Requirements and assumptions**: for example 4 buildings, 3,000 wired ports, heavy Wi-Fi, voice, IoT and guest segments, and sub-second convergence expected.

**Proposed design**
- **Access**: PoE switches, one VLAN set per closet or building zone, dual uplinks.
- **Distribution**: a redundant pair per building, acting as first-hop gateway and policy point.
- **Core**: two routers or switches carrying only routed links, no VLANs.
- **Routed access** means L3 point-to-point uplinks from each access switch to distribution, so there is no spanning tree between tiers, no dependence on STP convergence and every uplink forwards using **ECMP**.

**Why**: L2 domains shrink, so broadcast storms and loops affect one closet instead of a building. Convergence is governed by IGP/BFD (typically sub-second) rather than STP.

**Trade-offs**
- VLANs cannot span closets, which breaks designs that need building-wide L2 (some legacy devices, wireless roaming on older models, voice VLAN stretch). Fabric or overlay approaches (campus EVPN-VXLAN or vendor fabrics) restore flexibility.
- Higher licensing needs for L3 features at access and more IP addressing planning.

**Failure modes**: black-holing if an access switch loses its uplink but keeps advertising; address summarisation hides failures.

**Migration**: convert one closet at a time, keep the old trunk as fallback until routing is stable.

**Follow-up questions**
- How does a guest or IoT segment cross buildings?
- Where do you terminate wireless controllers?

### Q7: StackWise, vPC and MLAG for access and distribution redundancy. What are the trade-offs?

<!-- q: new=true; section=Campus and Data Center -->

**Answer:** They all present two or more physical switches as one logical attachment, but they differ in control-plane and failure-domain behaviour.

**Proposed options**
- **Stacking / virtual stack** (for example stack cables or a virtual stack over data links): a **single control plane** and one management IP. Simple to operate and cable. The cost is that one software bug, upgrade or split can affect the whole stack, and the stack is one failure domain.
- **vPC** (Nexus-style) and generic **MLAG**: two independent control planes with a peer link and keepalive. Each switch has its own configuration, so upgrades can be done one at a time, while the downstream device sees one LACP partner.

**Why choose which**
- Stack for small access closets where simplicity wins.
- vPC/MLAG for distribution or server access where independent upgrades and fault isolation matter.
- Routed access with ECMP avoids the need for either in many campus designs.

**Trade-offs and failure modes**
- vPC: peer-link failure, orphan ports, **split brain** when the keepalive path shares fate with the peer link, configuration consistency checks, and extra care with routing over vPC.
- Stack: dual-active detection is required, and stack-wide reload during upgrades unless an in-service method is supported.
- Both: the pair is a shared fate unit, so I size each member to carry full load.

**Follow-up questions**
- How do you carry the vPC keepalive?
- Why might you prefer EVPN multihoming over vPC in a fabric?

### Q8: How do you integrate wireless and NAC into a campus design?

<!-- q: new=true; section=Campus and Data Center -->

**Answer:** I design identity-based access as a service layered on the campus, with the wired and wireless paths enforcing the same policy.

**Requirements and assumptions**: corporate, BYOD, guest, IoT and contractor populations, a RADIUS-capable identity source, certificates for corporate devices, and roaming for voice.

**Proposed design**
- **Wireless**: controllers (or cloud management) in a redundant pair, APs on a management VLAN or routed subnet, with tunnelled or locally switched data planes chosen per site. Plan RF using a survey, with channel width and power for density rather than coverage only.
- **NAC**: **802.1X** with EAP-TLS for managed devices, MAC authentication bypass for headless IoT with profiling, and a captive portal or sponsor flow for guests.
- Authorisation returns a role, VLAN or **security group tag** (SGT), and downloadable ACLs, so policy follows identity and not the port.
- Policy decision points (RADIUS servers) are deployed in at least two locations, with local survivability.

**Why**: consistent enforcement, easier audit, and no manual VLAN assignment.

**Trade-offs**: tunnelled wireless eases mobility and centralises policy but concentrates traffic at the controller; local switching scales better.

**Failure modes**: RADIUS outage locking users out (use fail-open or critical VLAN policy), certificate expiry, and 802.1X on devices lacking supplicants.

**Migration**: start in monitor or open mode, collect logs, then enforce site by site.

**Follow-up questions**
- How do you handle printers and medical devices?
- Where does the guest internet breakout happen?

### Q9: Design a data center fabric using leaf-spine and EVPN-VXLAN.

<!-- q: new=true; section=Campus and Data Center -->

**Answer:** I would build an L3 underlay with **leaf-spine** and use a BGP EVPN control plane to deliver VXLAN overlays for L2 and L3 services.

**Requirements and assumptions**: for example 40 racks, mixed virtualised and bare-metal workloads, VM mobility needs, multiple tenants, and 25G server attachment.

**Proposed design**
- **Underlay**: point-to-point routed links, eBGP (or IS-IS/OSPF), loopbacks for VTEPs, jumbo MTU of at least 9000 end to end to carry the VXLAN header (about 50 bytes).
- **Overlay**: EVPN with route type 2 (MAC/IP), type 3 (BUM membership), type 5 (IP prefix). Spines act as route reflectors or eBGP transit.
- **Symmetric IRB** with an L3 VNI per tenant VRF and an L2 VNI per segment.
- **Anycast gateway** on all leaves so any VM keeps its gateway when it moves.
- ARP suppression reduces flooding; BUM handled by ingress replication or underlay multicast.

**Why**: standards-based, multi-vendor, no flood-and-learn across the whole fabric, and clear tenant isolation.

**Trade-offs**: more concepts to learn, MTU discipline, and VNI/route-target planning. Troubleshooting needs overlay and underlay views.

**Failure modes**: MTU mismatches cause silent drops on large frames, duplicate MAC or MAC mobility loops (use mobility damping), and loss of both spines isolating leaves, so use at least four spines in larger fabrics.

**Follow-up questions**
- Asymmetric versus symmetric IRB?
- How do you do multihoming without vPC?

### Q10: Where do the anycast gateway, border leaf and firewalls go in an EVPN fabric?

<!-- q: new=true; section=Campus and Data Center -->

**Answer:** Hosts use a distributed gateway, while services and exits are concentrated on dedicated leaves so the compute leaves stay simple.

**Proposed design**
- **Anycast gateway**: the same IP and virtual MAC configured on every leaf serving a segment, which gives local first-hop routing and seamless workload mobility.
- **Border leaf**: connects the fabric to the WAN, internet and external networks. It runs VRF-lite or MPLS/BGP towards the outside, imports and exports tenant routes and is where default routes enter the overlay.
- **Service leaf** (or the border) attaches firewalls and load balancers.

**Firewall insertion models**
- **Perimeter firewall** between tenant VRFs and external networks: simplest, with L3 attachment and routed handoff.
- **Firewall as gateway** for sensitive segments: the segment has no anycast gateway, so all inter-segment traffic is inspected, at the cost of hairpinning and firewall capacity.
- **Service chaining** with policy-based routing or VRF stitching to force chosen flows through a firewall.

**Trade-offs**: active/standby firewall clusters need symmetric flows, so pin traffic with a single exit or use state sync; active/active clusters add complexity.

**Failure modes**: asymmetric routing dropping stateful flows, firewall becoming a bottleneck for east-west traffic, and border leaf pair failure cutting the fabric from outside, so deploy at least two border leaves per site with dual uplinks.

**Follow-up questions**
- How would you scale firewall throughput?
- Where does NAT live in this design?

### Q11: Multi-pod versus multi-site: how do you design for multiple data centers and DCI?

<!-- q: new=true; section=Campus and Data Center -->

**Answer:** I decide how much control-plane and fault sharing the business will accept between locations.

**Requirements and assumptions**: two or three data centers, some metro-distance, some distant; need for workload mobility, disaster recovery and a single operational view.

**Proposed design**
- **Multi-pod**: separate leaf-spine pods inside one site (or close sites) share a single overlay and control plane via an inter-pod layer. Easier operations but a shared failure domain.
- **Multi-site**: each site is an independent fabric with its own control plane and VNIs, connected by border gateways that re-originate EVPN routes. Failure and configuration errors stay local.
- **DCI**: dark fibre or DWDM for low latency, routed L3 over a provider for most traffic, and L2 extension only for workloads that truly require it.

**Why**: scoped failure domains matter more than a single pane of glass for critical workloads.

**Trade-offs and failure modes**
- Stretched L2 carries broadcast storms and split-brain risk, and encourages **tromboning** traffic across the DCI. I prefer L3 and application-level resilience.
- With a stretched subnet, use anycast gateways and host-route advertisement so traffic enters at the correct site.
- Synchronous storage replication limits distance.

**Migration and rollback**: extend a subnet temporarily for migration, then retire the extension.

**Follow-up questions**
- How do you prevent DCI link failure from causing split brain?
- Active/active data centers: where does state live?

### Q12: How do you design multi-tenancy and east-west segmentation inside the data center?

<!-- q: new=true; section=Campus and Data Center -->

**Answer:** I separate tenants with VRFs at the macro level and then apply policy inside a tenant for the east-west traffic that matters.

**Requirements and assumptions**: internal business units or external customers, overlapping IP space possible, compliance zones such as payment systems, and an audit need.

**Proposed design**
- **Tenant isolation**: one VRF (and L3 VNI) per tenant, with route-targets controlling leaks. Overlapping addresses are supported inside separate VRFs.
- **Shared services** (DNS, NTP, monitoring) live in a shared VRF with controlled route leaking.
- **East-west control** by tiers: switch-fabric ACLs or group-based policy for coarse zones, **distributed firewall** or host agents for per-workload rules, and an inline firewall only where deep inspection is needed.
- Policies are written as intent (tags or groups), not IP lists.

**Why**: perimeter-only controls miss lateral movement; per-flow inspection of every east-west flow is expensive and creates bottlenecks.

**Trade-offs**: more VRFs mean more route-target and leaking complexity; host-based policy needs an agent or hypervisor support.

**Failure modes**: accidental route leaks that merge tenants, default-allow rules left from migration, and policy drift between sites. Use automated compliance checks.

**Common mistakes**: segmenting by subnet only, when workloads move; no logging on denies.

**Follow-up questions**
- How do you validate that tenant A cannot reach tenant B?
- How do you migrate to default-deny without breaking applications?

### Q13: MPLS, internet VPN and SD-WAN: how do you choose a WAN architecture?

<!-- q: new=true; section=WAN and Internet Edge -->

**Answer:** I match transport to application sensitivity, site count, geography and operational model.

**Requirements and assumptions**: for example 150 branches, a mix of SaaS, voice and ERP, two data centers, and a small network team.

**Options**
- **MPLS L3VPN**: carrier-managed, with SLA, class-of-service and predictable latency. Higher cost per Mbps and slow provisioning.
- **Internet VPN** (IPsec, DMVPN): cheap and fast, no SLA, and path quality varies.
- **SD-WAN**: overlay across any transport with centralised policy, **application-aware routing**, zero-touch provisioning and per-path SLA measurement.

**Proposed design**: SD-WAN overlay with two transports per site (a business internet circuit plus a second diverse circuit or LTE/5G), MPLS retained only where a strict SLA or legacy requirement demands it, and regional hubs for DC and cloud access.

**Why**: transport independence, lower cost, faster rollout, and policy by application.

**Trade-offs**: reliance on the vendor's controller and licensing, internet quality outside your control, and security design shifts to the branch edge.

**Failure modes**: controller outage (data plane should keep running), brownouts that do not trigger failover without SLA probes, and underlay and overlay routing conflicts.

**Migration**: pilot sites, run SD-WAN alongside MPLS, then move traffic classes gradually.

**Follow-up questions**
- When would you keep MPLS?
- How is the SD-WAN controller protected?

### Q14: Design a branch with dual carriers, DIA and regional hubs.

<!-- q: new=true; section=WAN and Internet Edge -->

**Answer:** I build a standard branch template with two diverse paths and local internet breakout, backed by regional hubs for private resources.

**Requirements and assumptions**: hypothetical 20 branches per region, voice and POS traffic, SaaS-heavy usage, and an RTO of seconds for failover.

**Proposed design**
- **Two edge devices** in larger branches (or one device with two WAN ports for small ones), each on a different carrier and, ideally, different physical path and last-mile technology.
- **DIA (direct internet access)** for SaaS and general web, secured by a branch firewall feature set or by steering to a cloud security service.
- **Regional hubs** terminating overlay tunnels from branches and providing access to DC and cloud, rather than a full mesh. Dynamic spoke-to-spoke tunnels for voice between branches if needed.
- Routing: BGP or OSPF at LAN edge, overlay routing tuned with SLA-based path selection.

**Why**: local breakout avoids backhauling SaaS traffic, hubs limit tunnel counts and give a place for shared inspection.

**Trade-offs**: DIA expands the attack surface at each branch; hubs add a dependency and potential for suboptimal paths.

**Failure modes**: both carriers sharing a conduit or the same upstream provider, asymmetric return paths through NAT, and hub failure (deploy hubs in pairs across locations).

**Follow-up questions**
- How do you avoid a hub becoming a bandwidth bottleneck?
- What is the branch behaviour if both WAN links fail?

### Q15: How do you design WAN QoS and cloud on-ramp?

<!-- q: new=true; section=WAN and Internet Edge -->

**Answer:** QoS protects critical traffic when links are congested, and cloud on-ramp gives branches a predictable, secure path to cloud workloads and SaaS.

**QoS design**
- Define a small number of **traffic classes** (for example voice, interactive video, business-critical, default, scavenger), typically 4-8.
- Mark at the trust boundary (DSCP), classify by application, and apply **hierarchical shaping** to the contracted rate so queuing happens on your device and not in the carrier.
- Use priority queuing for voice with a cap, and bandwidth guarantees for the rest.
- On the internet the underlay gives no QoS guarantee, so QoS governs only your egress; the overlay compensates with path selection.
- Re-mark to match carrier class mappings on MPLS.

**Cloud on-ramp**
- Options include direct private connection (colocation with dedicated cloud links), a virtual cloud router in the cloud VPC/VNet extending the SD-WAN fabric, or using regional internet breakout to a cloud security service.
- The goal is a short, measured path from user to workload.

**Trade-offs**: dedicated links cost more but give predictable latency; virtual routers add per-hour cost and throughput limits.

**Failure modes**: markings stripped by carriers, shaping set above actual rate, and encryption hiding application signatures.

**Follow-up questions**
- How do you handle SaaS such as video conferencing that uses many ports?
- How do you measure user experience end to end?

### Q16: Design internet multihoming with BGP and the policy behind it.

<!-- q: new=true; section=WAN and Internet Edge -->

**Answer:** I use two or more providers with BGP, applying clear outbound and inbound policy and strong route filtering.

**Requirements and assumptions**: own provider-independent address space and ASN, two upstreams at two sites, target of automatic failover and balanced use.

**Proposed design**
- **Outbound**: choose between default-only, default plus partial table, or full tables. Control with **local preference** per provider and prefer the cheaper or lower-latency one; use full tables only if you need per-destination decisions and the hardware has memory.
- **Inbound**: advertise your prefixes with **AS-path prepending**, provider communities (such as local-pref or prepend triggers), or more-specific prefixes split across providers (IPv4 /24 is typically the smallest accepted).
- **Safety**: prefix lists on both sides, **max-prefix**, bogon and private ASN filtering, **RPKI** origin validation, and BCP38 uRPF to limit spoofing. Never become a transit between providers by accident.
- Use **BFD** for fast peer failure detection.

**Why**: this gives provider diversity, but inbound control is only influence, because other networks decide their best path.

**Trade-offs**: full tables need bigger routers; provider-assigned space is simpler but locks you in.

**Failure modes**: route leaks, accidental transit, session flaps with huge route tables, and both providers sharing a single upstream.

**Follow-up questions**
- How do you balance inbound traffic roughly 50/50?
- What happens when a provider withdraws your /24 incorrectly?

### Q17: Where do DDoS protection, firewalls and NAT/CGNAT sit in the internet edge?

<!-- q: new=true; section=WAN and Internet Edge -->

**Answer:** I layer defences, with the volumetric defence outside the link, stateful controls inside, and NAT placed where logging and scale are manageable.

**Proposed design**
- **Edge routers** terminate BGP, apply filters, and support **RTBH** or **Flowspec** for fast mitigation.
- **DDoS**: volumetric attacks exceed your link, so use an upstream or cloud scrubbing service with traffic diversion (BGP announcement or DNS), and on-premises appliances for application-layer or short attacks. Always-on versus on-demand is a cost and latency trade-off.
- **Firewall**: behind the edge routers, with an outside, DMZ and inside zone split. Stateful firewalls are weak against state-exhaustion floods, so keep them off the path of volumetric traffic where possible.
- **NAT**: source NAT for outbound at the firewall; destination NAT or load balancers for published services. **CGNAT** (shared address space 100.64.0.0/10) is used by service providers to share scarce IPv4 addresses and brings port-block allocation and mandatory logging for traceability.

**Trade-offs**: CGNAT breaks inbound connections and some applications, while IPv6 and NAT64/DNS64 reduce the pressure.

**Failure modes**: firewall session table exhaustion, NAT pool depletion, scrubbing diversion misconfiguration causing outage, and log storage overflow.

**Follow-up questions**
- How fast can you divert to scrubbing, and who triggers it?
- How do you plan IPv6 at the edge?

### Q18: How do you design hybrid cloud connectivity across AWS, Azure and GCP?

<!-- q: new=true; section=Hybrid Cloud and Security Architecture -->

**Answer:** I use private dedicated connectivity for production, an encrypted internet path as backup, and a consistent routing and security model across clouds.

**Requirements and assumptions**: two data centers, workloads in two or three clouds, predictable latency, data egress cost concerns and compliance for some data.

**Proposed design**
- **Dedicated links**: AWS Direct Connect, Azure ExpressRoute and GCP Cloud Interconnect, ordered as two diverse circuits at two locations per cloud for resilience, often via a colocation facility or an interconnect provider that reaches all clouds.
- **Backup**: IPsec VPN over the internet using BGP, with lower preference than the dedicated path.
- **Routing**: BGP everywhere, with communities or local preference to control path choice, and route summarisation to stay within cloud route-table limits.
- **Encryption**: dedicated links are private but not encrypted by default, so use MACsec where the provider and port type support it (check current provider documentation) or overlay IPsec for sensitive data.

**Why**: predictable performance and lower egress rates than internet.

**Trade-offs**: dedicated circuits take weeks to provision; each cloud has different constructs (gateways, hubs, route limits), so abstraction needs a standard model.

**Failure modes**: both links in one facility, asymmetric routing through stateful cloud firewalls, and exceeding route limits.

**Follow-up questions**
- What do you do about multi-cloud-to-multi-cloud traffic?
- When is a cloud exchange worth it?

### Q19: Design a cloud transit hub with shared services and centralised egress inspection.

<!-- q: new=true; section=Hybrid Cloud and Security Architecture -->

**Answer:** A hub-and-spoke model centralises connectivity and control, while each workload account or subscription stays an isolated spoke.

**Proposed design**
- **Transit hub** per region (a managed transit gateway or virtual WAN hub): spokes attach to it, and the hub attaches to on-premises links. Route tables separate environments (prod, non-prod, shared) so spokes cannot reach each other unless allowed.
- **Shared services** spoke for DNS resolvers, identity, logging, artifact repositories and management tools.
- **Egress inspection**: default route from spokes goes to an inspection spoke running firewalls or a managed firewall service behind a gateway load balancer, then to NAT and the internet. East-west inspection between environments can use the same path. To keep flows symmetric, pin each flow to one firewall (for example, same-zone handling or appliance-mode style attachment settings; check current provider documentation).
- **DNS**: private zones linked to spokes, and conditional forwarders or resolver endpoints to on-premises, with a clear zone ownership model.

**Why**: single enforcement point, simple audit, fewer public IPs and controlled outbound destinations.

**Trade-offs**: centralised inspection adds per-GB processing cost and potential bottleneck; cross-zone traffic costs money; a hub is a larger **blast radius**, so run per-region hubs and keep infrastructure as code.

**Failure modes**: asymmetric routing around the firewall, route table limits, and a misapplied route that bypasses inspection.

**Follow-up questions**
- Would you inspect every spoke-to-spoke flow?
- How do you give app teams self-service without losing control?

### Q20: How do you plan the IP address space and handle overlapping addresses across on-premises and cloud?

<!-- q: new=true; section=Hybrid Cloud and Security Architecture -->

**Answer:** I treat addressing as a governed resource with one authoritative plan, and I plan for overlap as an exception, not a norm.

**Requirements and assumptions**: growth for 5-10 years, many cloud accounts, acquisitions, and IPv6 readiness.

**Proposed design**
- **Hierarchical allocation** from a master RFC 1918 plan: big blocks per region, sub-blocks per environment and function, so summarisation works and firewall rules stay short.
- Keep reserved space for growth and for future M&A, and track everything in an **IPAM** or source of truth with an approval workflow.
- Use larger, non-overlapping ranges in cloud (cloud networks are hard to renumber), and consider IPv6 for new services.
- **Overlap handling** when it already exists
  - NAT at the boundary (static one-to-one or a translated range), accepting that applications with embedded addresses may fail.
  - Service-level exposure, such as private link style endpoints or a proxy, so only the service is reachable instead of the whole network.
  - Renumbering the smaller side when practical.
- **DNS** must return translated addresses on each side (split-horizon or DNS rewriting).

**Trade-offs**: NAT adds state and troubleshooting complexity; renumbering is disruptive but permanent.

**Failure modes**: undocumented overlap discovered at connection time, exhausted subnets in cloud, and NAT table limits.

**Follow-up questions**
- How do you reclaim unused space?
- What is your strategy for a /8 shortage after many acquisitions?

### Q21: Explain macro and micro-segmentation in a Zero Trust architecture.

<!-- q: new=true; section=Hybrid Cloud and Security Architecture -->

**Answer:** **Zero Trust** means no implicit trust from network location. Every request is authenticated, authorised and ideally inspected, and segmentation limits what a compromised asset can reach.

**Proposed design**
- **Macro-segmentation**: coarse zones such as users, servers, IoT, guests, PCI, using VRFs, VLANs and firewalls. Easy to understand and audit, with a small set of rules at zone borders.
- **Micro-segmentation**: fine controls between workloads inside a zone, using host firewalls, hypervisor or container policies, or fabric group tags (for example SGTs). Policies are based on identity or labels, not IP addresses.
- **Supporting pillars**: strong identity (MFA, device certificates), device posture checks, least-privilege policies, continuous monitoring and logging of every deny.

**Approach**
- Start by mapping application flows, then define zones, then enforce in monitor mode, and then move to default-deny in stages.
- Prioritise crown-jewel systems and identity infrastructure first.

**Trade-offs**: micro-segmentation yields strong containment but needs accurate application knowledge and operational tooling; too granular rules become unmanageable.

**Failure modes**: policy gaps from unknown flows, break-glass access that becomes permanent, and agent coverage holes.

:::accuracy
Zero Trust is an architecture and operating model, not a product. A firewall or VPN replacement alone does not deliver it.
:::

**Follow-up questions**
- How do you discover dependencies before enforcing?
- How do you segment legacy systems that cannot run agents?

### Q22: Where do SASE, SSE and ZTNA fit, and how do they change the network design?

<!-- q: new=true; section=Hybrid Cloud and Security Architecture -->

**Answer:** They move security enforcement from a central data center perimeter to a distributed, cloud-delivered layer close to users.

**Definitions**
- **SSE** (security service edge): secure web gateway, CASB, **ZTNA**, and often firewall-as-a-service, delivered from the cloud.
- **SASE**: SSE combined with SD-WAN and network services.
- **ZTNA**: per-application access after verifying user identity and device posture, replacing broad network-level VPN access with brokered connections.

**Proposed design**
- Branches use SD-WAN with local internet breakout, and web and SaaS traffic is steered to the nearest SSE point of presence.
- Remote users run a client or agentless access to ZTNA for private applications, with connectors placed in data centers and clouds that make outbound connections only.
- Keep a data center firewall for server segmentation and for traffic that cannot use SSE.

**Why**: users are everywhere, SaaS dominates traffic, and backhauling to a data center adds latency and cost.

**Trade-offs**: dependence on the provider's availability and PoP coverage, inspection limits (certificate pinning, non-web protocols), and licensing cost per user.

**Failure modes**: SSE outage with no bypass policy, identity provider as a single point of failure, and inconsistent policy between SSE and on-premises firewalls.

**Migration**: pilot with one user group, run VPN and ZTNA in parallel, move apps in waves.

**Follow-up questions**
- How do you handle latency-sensitive voice and video?
- What is the failure plan if the SSE provider is down?

### Q23: Active/active versus active/standby: how do you decide?

<!-- q: new=true; section=Resilience and Capacity -->

**Answer:** Active/standby is simpler and predictable; active/active uses capacity better but only if each side can carry the full load after a failure.

**Requirements and assumptions**: required RTO, the nature of the state (stateless routing versus stateful firewalls or databases), and operational maturity.

**Proposed design**
- **Active/standby**: one node forwards, the other waits with synchronised state. Failover is a clear event and troubleshooting is simpler, but half the hardware is idle.
- **Active/active**: both forward, using **ECMP**, anycast, or load-sharing groups. Failure causes loss of half the capacity.
- Stateless layers (L3 fabric, routers) lend themselves to active/active; stateful layers (firewalls, NAT, load balancers) need symmetric flow handling or state sync, which makes active/standby common.

**Why**: choose by failure behaviour, not by utilisation. An active/active pair running at 70% each is effectively not redundant, since one node cannot take 140%.

**Trade-offs**: active/active gives higher aggregate throughput in normal times but is harder to test and reason about.

**Failure modes**: split brain in clusters when the heartbeat fails, flapping failover, and asymmetric traffic into stateful devices.

**Common mistakes**: not testing failover under load, and sharing a power feed or line card between both members.

**Follow-up questions**
- How do you design for stateful active/active across two sites?
- How do you prevent failover loops?

### Q24: Explain failure domains, blast radius and graceful degradation in design.

<!-- q: new=true; section=Resilience and Capacity -->

**Answer:** A **failure domain** is the set of things that fail together; **blast radius** is how much business impact one failure causes. Good design keeps both small and makes failure partial instead of total.

**Proposed design principles**
- **Segment shared fate**: separate L2 domains, routing domains (areas, ASNs, sites) and control planes. For example, multi-site overlays keep a bad configuration push or a flooding event confined to one site.
- **Diverse physical paths**: separate power, conduits, carriers and line cards, and avoid hidden shared risk groups such as two circuits on one fibre route.
- **Limit what a change can touch**: stage rollouts per site, per pod or per pair, so a mistake hits a small part first.
- **Graceful degradation**: design a defined reduced mode, for example when the internet link fails, critical apps use a backup circuit and low-priority traffic is dropped by QoS; when the controller fails, the data plane continues; when DNS fails, caches persist.
- **Size for N+1** so the loss of one element still meets the required performance.

**Trade-offs**: more domains mean more devices, interconnects and cost; extreme isolation can hurt flexibility.

**Failure modes**: control-plane or management-plane dependencies (the out-of-band network that depends on the in-band one), automation pushing a bad change everywhere at once, and cascading overload after a failover.

**Follow-up questions**
- How do you find hidden shared risk in an existing network?
- How do you design the out-of-band network?

### Q25: How would you design disaster recovery for the network and test it?

<!-- q: new=true; section=Resilience and Capacity -->

**Answer:** DR is a documented, rehearsed capability that follows the application recovery plan, with the network ready before the applications need it.

**Requirements and assumptions**: RTO and RPO per application tier, a secondary site (hot, warm or cold), and agreed ownership of the failover decision.

**Proposed design**
- **Pre-built secondary** with equivalent connectivity: WAN, internet, firewalls, load balancers, and cloud links already provisioned and configured, with address space available for the recovered workloads.
- **Traffic steering**: BGP route advertisement or withdrawal, anycast, global load balancing or health-checked DNS with sensible TTLs.
- **Same addressing** at DR if workloads fail over without renumbering, or a planned re-IP with DNS updates.
- **Dependencies first**: DNS, identity, time, monitoring and out-of-band access must be recoverable before business applications.
- **Testing**: tabletop reviews, partial failovers (one application), then a full planned failover with measured RTO, and rollback. Document results and fix gaps.

**Why**: untested DR frequently fails on details such as missing firewall rules, license limits or stale configuration.

**Trade-offs**: a hot site costs near double; a warm or cold site saves money but increases RTO.

**Failure modes**: configuration drift between sites, split brain after partial failover, and DR links with less bandwidth than needed for catch-up replication.

**Follow-up questions**
- How do you keep DR config in sync?
- Who has authority to declare a disaster?

### Q26: How do you approach capacity planning and oversubscription?

<!-- q: new=true; section=Resilience and Capacity -->

**Answer:** I plan from measured demand and growth, set utilisation thresholds, and validate that the network still meets targets after the worst single failure.

**Requirements and assumptions**: baseline traffic data over at least several months, growth forecasts from the business, and application critical periods.

**Proposed design**
- **Measure** with flow data and interface counters, using 95th percentile for steady load and peak plus burst analysis for sizing. Include microbursts, which averages hide, by checking queue drops and buffer statistics.
- **Thresholds**: start planning upgrades at roughly 60-70% sustained utilisation, because lead times for optics, circuits or hardware are long.
- **Oversubscription**: as illustrative, workload-dependent figures, access layers often accept high ratios (for example 20:1 or more) at the edge because users rarely peak together, campus uplinks are often kept at roughly 4:1 or lower, and leaf-spine commonly runs about 1:1 to 3:1. Storage and AI/HPC traffic usually needs 1:1.
- **Failure-case capacity**: model the loss of a spine, a link or a carrier and confirm remaining paths stay below saturation.
- **Review cycle**: quarterly trends and a forecast report to finance.

**Trade-offs**: low oversubscription is costly; high oversubscription risks congestion during synchronised events such as backups or software updates.

**Failure modes**: ECMP hash polarisation making some links hot while others are idle, elephant flows, and cloud egress cost surprises.

**Follow-up questions**
- How would you size a WAN link for a new SaaS rollout?
- How do you detect microbursts?

### Q27: Plan a data center migration to a new facility with minimal downtime.

<!-- q: new=true; section=Migration and Change -->

**Answer:** I migrate by application group on a stable, pre-built target network, with a temporary connectivity bridge and an explicit rollback for each move wave.

**Requirements and assumptions**: a defined list of applications and dependencies, business freeze windows, and a decision on whether IP addresses are retained.

**Proposed design**
- **Discovery**: map dependencies (flows, DNS, firewall rules, hard-coded IPs) and group applications into **move groups** that can migrate together.
- **Build** the new facility completely first: fabric, firewalls, WAN and cloud links, DNS and monitoring. Validate with test workloads.
- **Connect** old and new sites with L3 routing and, where needed, a temporary L2 extension for VLANs that cannot be re-IPed. Keep the extension time-boxed.
- **Move** by wave, using virtualisation tools or replication, then shift routing (for example advertising host routes or the subnet from the new site) or update DNS.
- **Decommission** only after a soak period and confirmation of no remaining flows.

**Trade-offs**: IP retention reduces application risk but needs L2 stretch and careful gateway placement; renumbering is cleaner but needs application owner effort.

**Failure modes**: traffic tromboning between sites, hidden dependencies, asymmetric routing through firewalls, and MTU limits on the interconnect.

**Rollback**: keep source systems intact until acceptance, and define a point of no return with clear criteria.

**Follow-up questions**
- How do you keep stretched L2 from becoming permanent?
- What goes into the go/no-go decision?

### Q28: Design the migration from one firewall vendor to another.

<!-- q: new=true; section=Migration and Change -->

**Answer:** I treat it as a policy and traffic migration, not a hardware swap, and use staging to prove equivalence before cutting over.

**Requirements and assumptions**: a large rule base accumulated over years, VPNs, NAT, routing and HA, and low tolerance for outage.

**Proposed design**
- **Clean up first**: use hit counts and logs to find unused rules, duplicate objects and overly broad rules. Do not migrate noise.
- **Translate** policy with tooling, then manually review. Differences matter: rule evaluation order, implicit deny, application identification versus ports, NAT order of operations, zone models and default inspection behaviour.
- **Build in parallel**: the new firewalls are configured and connected, with logging only or traffic mirroring to compare verdicts.
- **Cutover by zone or segment**: move one network or tenant at a time by changing the next hop or routing, starting with a low-risk segment. Lower DNS TTLs and prepare IPsec peers with new tunnels.
- **Soak** and tune, then retire the old pair.

**Trade-offs**: IP-preserving swaps are simplest at a single maintenance window; staged cutover needs temporary routing and adds weeks.

**Failure modes**: missing NAT rules, session loss during cutover, throughput lower than expected with threat inspection enabled, and licence or feature gaps.

**Rollback**: revert the routing change, keeping the old firewall policy frozen, with a defined time limit.

**Follow-up questions**
- How do you test application-aware rules before cutover?
- How do you manage VPN peers outside your control?

### Q29: How do you migrate a brownfield network to EVPN-VXLAN, or change IGP and BGP designs, safely?

<!-- q: new=true; section=Migration and Change -->

**Answer:** I build the target next to the existing network, interconnect them, and move services in small increments, keeping both paths available until proven.

**Brownfield to EVPN**
- Deploy the new fabric (underlay and overlay) alongside the legacy network.
- Connect through **border leaves** with L2 handoff (trunk to legacy distribution) and L3 handoff (routing to the legacy core).
- Migrate VLAN by VLAN or rack by rack, moving the default gateway last: hosts keep using the legacy gateway across the L2 handoff until the final host moves, then the gateway is cut over once. Never run two active gateways with the same IP and different MACs.
- Remove the L2 handoff once the last host is moved.

**IGP or BGP migration**
- Run both protocols together (**ships in the night**) with administrative distance or preference to control which is used, then flip preference per site.
- Redistribution between domains must use tags and filters to prevent routing loops and feedback, ideally in only one direction at a time.
- For BGP changes (such as adding route reflectors or changing ASNs), add the new sessions first at lower preference, verify the tables, then shift preference.

**Trade-offs**: coexistence doubles complexity temporarily; big-bang is faster but riskier.

**Failure modes**: loops from mutual redistribution, STP topology change events during L2 handoff, MTU mismatch, and duplicate gateway MAC conflicts.

**Rollback**: each step needs a tested revert, like restoring preference or shutting a new session.

**Follow-up questions**
- How do you detect redistribution loops early?
- What pre- and post-checks do you capture?

### Q30: How do you design change management and rollback planning for risky network changes?

<!-- q: new=true; section=Migration and Change -->

**Answer:** I classify changes by risk, shrink the blast radius, and require a rollback that is as rehearsed as the change itself.

**Proposed approach**
- **Risk-based classification**: standard (pre-approved, repeatable), normal (reviewed), emergency (expedited with after-the-fact review). Risk is based on impact scope, reversibility and time of day.
- **Peer review** of the plan and the configuration diff, ideally from templates and automation.
- **Pre-checks and post-checks**: capture routing tables, neighbours, interface errors, and application test results before and after, and compare automatically.
- **Staged execution**: start with a canary device or site, then expand after observation.
- **Rollback plan**: exact commands or a saved configuration, a **decision point** (for example at 50% of the window if validation is not green), and an owner empowered to call it.
- **Communication**: stakeholders, support desk and on-call informed, with a bridge during the change.

**Trade-offs**: heavy process slows delivery, so I automate approvals for standard changes and reserve scrutiny for high risk.

**Failure modes**: rollback that depends on the very path being changed (lose reachability), configuration commit that cannot be reverted automatically, and untested rollback commands. Use commit-confirm or timed revert features where the platform supports them.

**Follow-up questions**
- How do you handle a change that has no real rollback?
- How do you reduce emergency changes over time?

### Q31: What goes into an HLD, an LLD and a MOP, and how do they differ?

<!-- q: new=true; section=Documentation and Leadership -->

**Answer:** They serve different readers at different stages, moving from intent to detail to execution.

**HLD (high-level design)**: audience is stakeholders and reviewers. It explains why and what.
- Requirements, assumptions, constraints, options considered and the decision.
- Logical topology, protocols, security zones, redundancy model, capacity, and risks.

**LLD (low-level design)**: audience is engineers building it. It explains exactly how.
- Device models, interface maps, IP and VLAN/VNI tables, routing policies, QoS, ACLs, and configuration templates and variables.

**MOP (method of procedure)**: audience is the person executing a change.
- Scope, prerequisites, timeline, step-by-step commands, verification after each step, rollback steps and communication plan.

```
MOP outline
1. Purpose, scope, impact, window
2. Pre-requisites and approvals
3. Pre-checks (commands, expected output)
4. Implementation steps (numbered, with verification)
5. Post-checks and acceptance criteria
6. Rollback triggers and steps
7. Contacts and escalation
```

**Why separate**: executives need not read config, and engineers need unambiguous details. Keeping documents versioned with the design repository avoids drift.

**Common mistakes**: LLD that contradicts the HLD, MOPs with steps like "configure routing" without commands, and no expected output.

**Follow-up questions**
- Where do decision records and diagrams live?
- How do you keep documents current after go-live?

### Q32: How do automation and a source of truth fit into network design?

<!-- q: new=true; section=Documentation and Leadership -->

**Answer:** I design the network to be generated and validated from data, so consistency is enforced by the system rather than by people.

**Proposed design**
- A **source of truth** holds intended state: devices, interfaces, IP and VLAN allocations, circuits, tenants and roles, accessed through an API.
- **Templates** (for example Jinja-style) combine data with standard design patterns to produce configurations; standardised roles (leaf, border, edge) reduce special cases.
- A **pipeline** applies changes: linting, a diff against intended state, test in a lab or emulator, peer review, staged deploy, and post-checks.
- **Drift detection** compares running configuration with intent and reports or remediates differences.
- Separate **intent** (what should be) from **operational state** (what is), and keep secrets in a vault.

**Why**: repeatable builds, faster change, auditable history and fewer manual errors.

**Trade-offs**: needs investment in data quality and skills; a poor data model is hard to change later. Start small with one domain (IP management, then config generation).

**Failure modes**: the source of truth becoming stale because people bypass it, a bad template pushed everywhere at once (use staged rollouts and canaries), and automation credentials with excessive rights.

**Design implication**: standard patterns and naming conventions are prerequisites, so I design for uniformity.

**Follow-up questions**
- How do you onboard a brownfield network into the source of truth?
- What do you automate first?

### Q33: How do you design monitoring and observability for a network?

<!-- q: new=true; section=Documentation and Leadership -->

**Answer:** I design from the questions operators must answer during an incident, not from the list of available metrics.

**Requirements and assumptions**: define service-level indicators such as reachability, latency, loss and throughput per critical path, with alert targets aligned to the SLA.

**Proposed design**
- **Metrics**: streaming telemetry (gNMI or similar) for high-resolution data, with SNMP retained for compatibility. Collect interface errors, queue drops, CPU, memory, BGP and optical power.
- **Flow data** (NetFlow/IPFIX/sFlow) for who-talks-to-whom and capacity trends.
- **Logs and events**: syslog, config change events and AAA logs, centralised and correlated with timestamps (accurate NTP).
- **Synthetic probes** from branch and cloud locations to measure application experience independently of device health.
- **Topology and dependency** views, so an alert shows its impact.
- **Alerting**: alert on symptoms and SLO breach, route by ownership, and deduplicate. Avoid alert floods from every downstream device.
- **Out-of-band** monitoring, so you can still observe the network when it fails.

**Trade-offs**: more telemetry costs storage and processing; sampling reduces cost but loses detail.

**Failure modes**: monitoring that depends on the production network it watches, alert fatigue, and blind spots in cloud and SaaS paths.

**Follow-up questions**
- How do you prove a problem is not the network?
- What would you retain for 13 months and why?

### Q34: Design the network integration after an acquisition.

<!-- q: new=true; section=Documentation and Leadership -->

**Answer:** I stage integration by risk: first safe connectivity, then identity and services, then consolidation, with a clear decision on whether to merge or coexist.

**Requirements and assumptions**: the acquired company has unknown security posture, possible address overlap, different vendors, its own identity and internet exit, and business wants day-one email and collaboration.

**Proposed design**
- **Day one**: assess the target (inventory, address space, internet exposure, security findings), then connect through a controlled boundary, such as a firewall with a small set of allowed services, instead of full routing.
- **Addressing**: if ranges overlap, use NAT at the boundary or a translated range for shared resources, and plan renumbering for later.
- **Identity and DNS**: federate identity or set up trusts, and use conditional DNS forwarding.
- **Phase two**: extend core services (logging, vulnerability management, endpoint protection), standardise remote access and move internet breakout to the shared security stack.
- **Consolidation**: decide per site whether to rehome WAN, replace equipment, or leave it until end of life, based on cost and synergy goals. Tie the plan to contract end dates.

**Trade-offs**: speed of integration against the risk of importing compromised systems; early deep integration brings value but also exposure.

**Failure modes**: undocumented shared infrastructure, hidden connections to third parties, and licence or compliance conflicts.

**Rollback**: keep the boundary firewall as the single disconnect point.

**Follow-up questions**
- What do you do if you find an active compromise?
- When would you refuse to connect the networks?

### Q35: How do you run a design review and present trade-offs to executives?

<!-- q: new=true; section=Documentation and Leadership -->

**Answer:** I make the reasoning visible, challenge it with structured review, and translate technical choices into business risk, cost and time.

**Design review practice**
- Circulate the HLD ahead of time, with requirements, options and a recommendation, and invite reviewers from security, operations, application teams and finance.
- Review against a checklist: unclear requirements, **single points of failure** and hidden shared fate, capacity in failure state, operability (who runs it at 3 a.m.), security and compliance, observability, migration and rollback, and exit options from vendors.
- Record decisions and dissent in a decision log.

**Common pitfalls**
- Designing for a headline feature instead of the stated requirement, or for the résumé.
- Complexity without an owner, and over-engineering beyond the SLA.
- Ignoring the migration path, the skills of the team and lifecycle dates.
- Averages instead of failure scenarios.

**Executive communication**
- Lead with the decision needed, the recommendation and the cost.
- Present two or three options with risk, cost, time and what each does not give.
- Express availability as business impact, for example expected downtime per year and what it costs.
- Be honest about uncertainty and give triggers for revisiting the decision.

**Trade-offs**: speed versus thoroughness, so I time-box reviews and tier them by risk.

**Follow-up questions**
- How do you handle a senior stakeholder pushing a poor design?
- How do you measure whether your designs are succeeding after go-live?
