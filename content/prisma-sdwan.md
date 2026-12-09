<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is Palo Alto Networks Prisma SD-WAN and how did it get its name?

<!-- q: new=true; section=SD-WAN and Prisma Fundamentals -->

**Answer:** **Prisma SD-WAN** is Palo Alto Networks' SD-WAN product. It came from the acquisition of **CloudGenix**, a company that built an **application-defined SD-WAN** around purpose-built branch and data-center appliances called **ION** devices (the name originally stood for Instant-On Network). After the acquisition the product was rebranded as Prisma SD-WAN and placed alongside Prisma Access in the SASE portfolio.

The main pieces are:
- **ION devices** at branches and data centers that forward traffic, build the overlay and enforce policy.
- A **cloud-hosted controller** that holds configuration, distributes policy and collects telemetry.
- A **management portal and API**. The interface has moved over time between the standalone Prisma SD-WAN portal and **Strata Cloud Manager**, Palo Alto's unified management experience.

:::update
Palo Alto Networks renames and repackages products fairly often (CloudGenix, Prisma SD-WAN, Strata Cloud Manager, and so on). In an interview, use the current names but show you know the legacy ones, because documentation, CLI output and older articles still use CloudGenix terms. Check current Palo Alto documentation for the present naming and licence packaging.
:::

**Common mistakes:** assuming Prisma SD-WAN is a feature of the PAN-OS next-generation firewall. It is a separate platform with its own devices and controller, although it integrates with the wider Palo Alto security portfolio.

### Q2: Why do organisations adopt SD-WAN instead of a traditional MPLS-based WAN?

<!-- q: new=true; section=SD-WAN and Prisma Fundamentals -->

**Answer:** Traditional WANs were built around private circuits that carry branch traffic back to a data center, where security and internet access live. That model struggles when most applications are SaaS or cloud-hosted and branch bandwidth demand grows faster than carrier budgets.

**SD-WAN** addresses this by separating the **control and policy plane** (centralised, software-defined) from the **forwarding plane** (the edge devices) and by treating transports as interchangeable capacity.

Typical drivers:
- **Cost and agility**: add commodity broadband or LTE next to, or instead of, MPLS.
- **Cloud and SaaS performance**: break out locally rather than hair-pinning through a data center.
- **Resilience**: use several circuits and fail over based on measured quality, not only on link up/down.
- **Operations**: central policy, zero-touch deployment and per-application visibility.
- **Security integration**: segment and inspect locally or steer to a cloud security service.

SD-WAN is not free of trade-offs. You take on overlay complexity, depend on the quality of the internet underlay, and still need good carrier diversity and a security design. For generic SD-WAN theory see the site's generic **SD-WAN** topic; this topic focuses on how Prisma SD-WAN implements it.

**Common mistakes:** selling SD-WAN as "MPLS replacement" in every case. Some sites keep MPLS for latency-sensitive or contractual reasons, and a hybrid WAN is often the right answer.

### Q3: How is Prisma SD-WAN's application-defined approach different from a transport-centric SD-WAN design?

<!-- q: new=true; section=SD-WAN and Prisma Fundamentals -->

**Answer:** In a **transport-centric** design the engineer thinks first in terms of tunnels, colors or transport classes, and then maps traffic onto them with match rules. In an **application-defined** design the starting point is the **application** and the **business intent** for it, and the system works out which paths can deliver that intent.

In Prisma SD-WAN:
- The ION identifies applications (see the next questions) and keeps per-application, per-flow state.
- Policy is written as **application plus intent**: which paths are preferred, which are backups, and what service-level thresholds apply.
- The system measures path quality continuously and chooses paths for each flow accordingly.

The practical effect is that you describe "this application should prefer these circuits and fail over to those when quality falls below this threshold" instead of building a separate topology and route policy per traffic class.

:::accuracy
This is a difference in emphasis, not a claim that other vendors cannot do application-aware routing. Cisco Catalyst SD-WAN, Fortinet and Versa all offer application-aware path selection. The real differences are how policy is modelled, how deeply application and flow state is kept on the device, and how much of the control plane is routing-protocol driven versus controller driven. Judge it on how it behaves in your design, not on slogans.
:::

**Common mistakes:** thinking application-defined means no underlay or routing design is needed. Routing, addressing, circuits and security still matter.

### Q4: How does Prisma SD-WAN identify applications and provide per-application visibility?

<!-- q: new=true; section=SD-WAN and Prisma Fundamentals -->

**Answer:** The ION inspects the first packets of a flow and classifies it using an **application identification** engine. Palo Alto's firewall technology made **App-ID** well known, but the ION's application identification and application definitions are a Prisma SD-WAN capability in their own right and should not be assumed identical to PAN-OS App-ID. Check current documentation for how application definitions relate to the firewall and Prisma Access products.

Identification draws on several signals:
- Protocol and port, for simple or well-known services.
- Signature and behavioural inspection of the payload or handshake.
- Domain and TLS information such as the server name, since much traffic is encrypted. Full decryption is not required for this.
- **Custom application definitions** that you build from IP prefixes, ports and domains for internal applications.

Once classified, the ION attaches **application-level metrics** to each flow: throughput, flow counts, and per-path quality. That is what feeds application analytics and what policy matches against.

Two operational facts matter. First, classification is not always instant; early packets of a flow may be handled under a generic classification until the application is confirmed. Second, an application's category can change as definitions are updated, so keep an eye on how policy sets reference apps.

**Common mistakes:** not defining custom apps for internal services (they then appear as generic TCP or unknown), or assuming misclassified traffic is a path problem when the policy simply never matched because the application was not identified as expected.

### Q5: What is an application SLA in Prisma SD-WAN and what does it measure?

<!-- q: new=true; section=SD-WAN and Prisma Fundamentals -->

**Answer:** An **application SLA** expresses the minimum network quality an application needs, so the platform can decide whether a path is acceptable for it. It is a combination of measured path characteristics and the thresholds you set:
- **Latency**: round-trip delay.
- **Jitter**: variation in delay, important for voice and video.
- **Packet loss**: fraction of packets lost on the path.

Each VPN path between two ION devices is probed continuously, so the ION always has fresh numbers for every path. When a path crosses a threshold defined for an application, the ION treats it as not meeting the **SLA** for that app and moves new flows to another eligible path in the policy. Thresholds can be tied to a performance policy that you attach to the application in a path policy set.

Design points:
- Different applications need different thresholds. Voice cares about jitter and loss; bulk transfer cares more about throughput and loss.
- Thresholds that are too tight cause path churn; too loose and users suffer before the path is changed. Start from the application vendor's guidance and tune from observed baselines.
- Specific default values and ranges vary by release, so check current Palo Alto documentation rather than quoting numbers.

**Common mistakes:** one global threshold for every application, or setting SLA values below what the circuits can ever deliver so that every path is always "failing".

### Q6: What are the main components of a Prisma SD-WAN deployment?

<!-- q: new=true; section=SD-WAN and Prisma Fundamentals -->

**Answer:** There are three layers.

- **ION devices**: the data plane. Branch IONs terminate local circuits and LAN segments; data-center IONs aggregate branches and connect to the core. They also run routing, firewall and NAT functions.
- **Controller**: a cloud-hosted service that stores configuration, pushes policy, authenticates devices and receives telemetry and events. IONs hold an authenticated management connection to it. If this connection is lost, existing forwarding continues, but configuration changes and monitoring are affected.
- **Management interface and APIs**: the web portal (the Prisma SD-WAN portal or Strata Cloud Manager, depending on tenant and release) and an API for automation.

Around these sit logical constructs: **sites**, **elements** (the ION devices), **circuits**, **policy sets** and **security zones**.

| Layer | Plane | Failure effect |
|---|---|---|
| ION | Data plane and local control | Site traffic affected |
| Controller | Management and policy distribution | Changes and visibility lost; forwarding typically continues |
| Portal and API | Operator access | No new changes, traffic unaffected |

Exact behaviour during prolonged controller loss depends on release, so test it in a lab and read current documentation.

**Common mistakes:** thinking traffic stops if the cloud controller is unreachable, or ignoring that IONs need outbound reachability to the controller during onboarding and ongoing operation.

### Q7: What is the difference between branch and data-center sites, and what are element roles?

<!-- q: new=true; section=Architecture and Components -->

**Answer:** A **site** is the logical unit that groups one or more ION devices at a location. Each site has a **role**, and that role changes how the site behaves in the overlay.

- **Branch site**: a spoke. It typically has one or two IONs, one or more WAN circuits, and LAN segments for users, devices or voice. Branches build VPN links to data-center sites and, depending on the design, to other branches.
- **Data-center site**: a hub. It terminates many branch VPN links, advertises data-center prefixes, usually connects to a core with BGP or OSPF, and can serve as a transit point between branches or to a legacy MPLS.

An **element** is an ION device assigned to a site; a site can have more than one element (for example a dual-ION branch or a larger hub). Interfaces are configured on the element, while circuits and policy bindings are largely site-level concepts.

Hub sites are also where you place shared services: central security stacks, datacenter apps, and gateways to other networks.

**Design considerations:**
- Plan hub capacity from the number of branch VPN links and aggregate throughput, not just branch counts. Check the sizing guide for the ION model concerned.
- Use two or more hub sites in different locations for resilience.
- Decide early whether any sites are both: a regional site acting as hub for a subset of branches.

**Common mistakes:** configuring a site's role inconsistently with how it is actually used, which causes confusing routing and VPN behaviour.

### Q8: What are ION physical and virtual form factors, and how do you choose between them?

<!-- q: new=true; section=Architecture and Components -->

**Answer:** ION comes in **hardware appliances** and **virtual** (software) form factors. Model names, throughput ratings and supported hypervisors or cloud platforms change between releases, so use the current Palo Alto datasheets and sizing tools instead of memorised numbers.

At a concept level:
- **Physical ION**: used at branches and data centers. Smaller models suit small sites with a few Mbps to hundreds of Mbps; larger ones suit big branches and hubs. Branch models often include built-in LAN ports and, on some, a bypass pair for fail-to-wire behaviour.
- **Virtual ION**: deployed on a supported hypervisor or in a public cloud, so you can extend the fabric to a cloud network or to a site where hardware is unwanted. It follows the same claim and policy model.
- Some models support **cellular** connectivity through an add-on or external modem; confirm model support.

How to choose:
- Required **aggregate throughput with security features on**, not the raw port speed.
- **Number of VPN links** and flows for hubs.
- Interface types and counts (copper, SFP, speeds).
- **Power, form factor and environmental** needs, such as a retail closet.
- Whether you need hardware or a VM at a cloud edge.

**Common mistakes:** sizing from the WAN bandwidth only, forgetting that encryption, application inspection and firewall features reduce usable throughput, and picking a model without headroom for growth.

### Q9: How do device claiming and zero-touch provisioning work?

<!-- q: new=true; section=Architecture and Components -->

**Answer:** Onboarding is designed so that a non-technical person at a branch can plug the box in.

1. **Claim** the device: in the portal you register the ION to your tenant using its identifier and a claim credential. Until claimed, the device is not associated with you.
2. **Assign** it to a site and configure the site: circuits, interfaces, policies and routing. This can be prepared before the hardware ships.
3. **Connect** the ION to a WAN or LAN port with outbound internet (often DHCP). On boot it reaches out to the cloud controller, authenticates and downloads its configuration. This is **zero-touch provisioning (ZTP)**.
4. The device builds its VPN links and starts forwarding. Optionally it moves from bypass or a staging state into full service.

**Requirements and gotchas:**
- Outbound HTTPS to the controller and to the services it needs for initial connection must be allowed by any upstream firewall. Check current documentation for the exact destinations and ports.
- If the site has no DHCP-capable upstream, a static address must be set locally through the device's local access method.
- A device that appears in the portal but never goes online is usually blocked by upstream DNS, DHCP, NAT or proxy problems, not a controller fault.

:::accuracy
Claiming is an account-level action and may need to be reversed if hardware is replaced. For RMA devices, check the documented process for reassigning a site to a new element.
:::

**Common mistakes:** shipping hardware to a site with no DHCP and no local console instructions, or applying an unreachable management configuration in a template.

### Q10: How are ION software upgrades handled?

<!-- q: new=true; section=Architecture and Components -->

**Answer:** ION software is managed centrally. The portal lists available releases, and you schedule upgrades for selected devices. The ION downloads the image from the cloud and installs it, typically using a dual-image approach so that a failed upgrade can fall back to the previous version. Exact mechanics and release naming should be taken from current Palo Alto documentation.

Good practice:
- **Read the release notes** for known issues, feature changes and upgrade path requirements before choosing a release.
- **Pilot first**: upgrade a lab or low-risk site, then a small wave, then the rest. Do not upgrade all sites in one change window.
- **Upgrade hubs carefully**: they carry many branches. In a dual-hub design upgrade one hub at a time and confirm that branches failed over cleanly and returned.
- At **dual-ION branches** upgrade one device, verify, then the other, so the site is never fully down.
- Pick maintenance windows by site type: retail outside trading hours, for example.
- Make sure the download does not saturate a small circuit during business hours. Check whether the platform offers any scheduling or throttling.

Also keep an eye on **end-of-support** dates for releases and hardware models.

**Common mistakes:** upgrading both IONs of a pair at the same time, skipping release-note review, and not having a rollback plan with a known good release.

### Q11: What are circuits, circuit categories and labels?

<!-- q: new=true; section=Architecture and Components -->

**Answer:** A **circuit** in Prisma SD-WAN represents a WAN connection at a site: the provider service attached to an ION interface. Each circuit has attributes that policy and the overlay use.

- **Category**: broadly **public** (internet) versus **private WAN** (such as MPLS or another private transport). This affects how the ION treats the circuit: internet circuits can use NAT traversal, can be used for local breakout and are typically encrypted in the overlay; private circuits may carry traffic without public exposure. Check current documentation for how category affects encryption and routing behaviour.
- **Label**: a human-meaningful name that groups circuits across sites, such as "Carrier A MPLS" or "Broadband". Policy refers to these labels, so you can say "prefer MPLS" without naming every site's specific circuit.
- **Bandwidth**: configured upstream and downstream capacity, used for shaping and for bandwidth-aware decisions.
- **Provider details**: static or DHCP addressing, PPPoE, and so on.

**Design considerations:**
- Keep labels **consistent and few**. Policy is far simpler when 200 sites use the same three labels.
- Set bandwidth to the actual provisioned rate, not the interface speed. A 1 Gbps port on a 50 Mbps service must be configured as 50.
- Use labels to separate **cost or quality tiers**, such as LTE versus fibre, so policy can treat metered links as last resort.

**Common mistakes:** inconsistent label naming across sites and over-stating circuit bandwidth, which defeats shaping and capacity-aware logic.

### Q12: How are LAN interfaces, VLANs and sub-interfaces configured, and what is bypass or fail-to-wire?

<!-- q: new=true; section=Architecture and Components -->

**Answer:** An ION has **WAN-facing** and **LAN-facing** interfaces. A LAN interface can be a routed port with an IP address, a **VLAN-tagged sub-interface**, or part of a switched group of ports, depending on model. Typical patterns:
- A routed point-to-point link to a core switch, with static, OSPF or BGP towards the LAN.
- A trunk to a switch with multiple VLAN sub-interfaces for users, voice, guests and IoT, each in a security zone.
- A one-armed design where the ION sits beside an existing router. Use this for staged migration.

Interface settings include addressing (static or DHCP), VLAN IDs, MTU, whether the port is used for DHCP relay or server, and zone assignment.

**Bypass (fail-to-wire)**: some physical models have a hardware pair of ports that, when the ION loses power or fails, electrically connect to each other so that traffic can continue between the existing router and the LAN as if the ION was not there. It is typically used for in-line insertion between a LAN and a legacy router during migration. Which models support it, and how it is configured, should be taken from the hardware guide.

:::accuracy
Bypass keeps the cable path alive but disables SD-WAN features, security and inspection. Use it as a safety net, not as a high-availability design. A second ION is the real HA answer.
:::

**Common mistakes:** inconsistent VLAN-to-zone mapping across sites, and forgetting MTU effects of the overlay on LAN-side traffic.

### Q13: How does the Prisma SD-WAN overlay work, and what are the topology options?

<!-- q: new=true; section=Architecture and Components -->

**Answer:** The overlay is a set of **secure VPN links** between ION devices over each pair of compatible WAN circuits. Two sites with two circuits each can have several VPN links between them, one per usable circuit pairing. The ION measures every link and chooses among them per policy.

Topology options:
- **Hub-and-spoke**: branches connect only to one or more data-center hubs. Branch-to-branch traffic transits a hub. This is simple, easy to scale and puts a control point in the middle.
- **Full mesh**: every branch connects to every other. This gives the best branch-to-branch latency but scales poorly in number of links and state.
- **Dynamic (on-demand) spoke-to-spoke**: branches connect to hubs by default and the system builds direct branch-to-branch VPNs when traffic justifies it, tearing them down when idle. This balances scale and performance.

**Standing vs on-demand:** standing VPNs are always up and continuously measured, so failover is fast. On-demand VPNs reduce state but add setup time to the first packets.

**Design considerations:**
- Voice and video between branches in the same region often benefit from direct paths.
- Hubs must be sized for transit traffic if most branch-to-branch traffic goes through them.
- Use multiple hubs for resilience and for geographic coverage.

Check current documentation for how many VPN links a given model supports and how dynamic VPNs are enabled. For generic topology theory see the site's **SD-WAN** topic.

**Common mistakes:** forcing full mesh on hundreds of sites, or relying on dynamic VPNs without checking that hub sizing and branch model limits can support the resulting link counts.

### Q14: How does overlay encryption work, and how is NAT traversal handled?

<!-- q: new=true; section=Architecture and Components -->

**Answer:** VPN links between IONs are **IPsec-based** tunnels that provide confidentiality, integrity and authentication for traffic across the overlay. Key material and device identity are managed through the controller relationship, so you do not hand-configure pre-shared keys per link in the normal case. The exact key-exchange mechanism, cipher suites, rekey behaviour and certificate details are product specific; check current Palo Alto documentation rather than assuming standard IKE behaviour between IONs.

**NAT traversal**: an ION at a branch commonly sits behind a carrier router or modem that performs NAT. Generic IPsec NAT-T encapsulates ESP in **UDP** (conventionally UDP 4500, with IKE on UDP 500) so that packets survive port translation. The ION overlay is designed to work through NAT, but confirm the exact UDP ports it uses in current documentation. For this to work:
- Upstream firewalls must allow the required outbound UDP traffic.
- Keepalives hold NAT mappings open. Aggressive NAT timeouts on cheap CPE can break idle links.
- Two IONs both behind **strict or symmetric NAT** can be harder to connect directly. The hub, with a public address or static NAT, solves this for hub-and-spoke designs.

**Private circuits**: traffic on MPLS or another private transport may or may not be encrypted depending on the circuit category and policy. Confirm what your design and compliance rules require.

**Common mistakes:** blaming IPsec when the issue is an upstream device blocking the UDP ports the overlay needs, and forgetting the added **MTU overhead** of IPsec and UDP encapsulation. This is a common cause of "pings work, applications hang".

### Q15: What are path policy sets and how is application, path selection and QoS expressed?

<!-- q: new=true; section=Policy and Path Selection -->

**Answer:** Prisma SD-WAN splits intent into separate **policy sets**, which are then bound to sites. Names and menu layout vary by release; the concepts are:

- **Path policy set** (sometimes called a network policy set): decides **which path** traffic takes. A rule matches an application (or a custom app, prefix or other criteria) and says which circuits, labels or paths are active, backup, or load-shared, and what SLA applies.
- **Priority policy set** (QoS): decides **how** traffic is treated while crossing the link: priority class, bandwidth allocation and queuing behaviour for the application.
- **NAT policy set** and **security policy set**: decide how traffic is translated and which zones may communicate.

A typical rule reads: "Voice: prefer MPLS and broadband A; backup LTE; SLA jitter and loss as defined; priority class high". The path half lives in the path policy and the QoS half in the priority policy.

**Why separate?** Path choice is about **where**, QoS is about **how**. You can reuse the same priority policy across all sites while path policies differ by region or circuit mix.

Policy sets are bound to sites, and different sites can have different sets, with a default set as the usual starting point. Check current documentation for current terminology.

**Common mistakes:** trying to fix a queuing problem in the path policy, or the reverse. Congestion delay at the WAN edge is a priority/QoS and shaping matter, while a poor circuit is a path matter.

### Q16: What are priority and QoS policy sets, and how do classes and shaping fit together?

<!-- q: new=true; section=Policy and Path Selection -->

**Answer:** The **priority (QoS) policy** classifies applications into **priority classes** and sets how they share each WAN circuit. At the WAN edge the ION **shapes** to the configured circuit bandwidth and queues traffic by class so that, when the circuit is saturated, important traffic is protected.

Conceptually you decide:
- Which applications are **real-time** (voice, video conferencing), **business-critical**, **default** and **bulk or scavenger**.
- How much of the circuit each class may use when contended, and whether a class has strict priority or a weighted share.
- How traffic is **marked**: DSCP values on the way out and handling of DSCP coming in from the LAN. Marking matters on private WANs where the carrier honours it. On the internet it is usually ignored beyond the first hop.

Shaping matters because the carrier's policer is usually blind to your classes. If you send above the contracted rate, the carrier drops indiscriminately, including voice. By shaping slightly under the real rate you keep the queue, and the drop decision, in your device where you can apply policy.

**Design considerations:**
- Use few classes; many classes are hard to operate.
- Re-check the circuit bandwidth values when carrier contracts change.
- Verify DSCP treatment with carriers for MPLS.

**Common mistakes:** shaping to interface speed rather than service rate, giving too much traffic the highest class, and expecting DSCP markings to be preserved across the public internet.

### Q17: Explain active, backup and load-share paths in a path policy.

<!-- q: new=true; section=Policy and Path Selection -->

**Answer:** A path policy rule defines **ordered groups of paths** for an application. The exact terminology and number of tiers are release dependent; the concepts are:

- **Active paths**: the preferred set. Traffic uses these whenever they meet the SLA. If more than one active path is listed, flows are **load-shared** across them according to the platform's balancing logic, which can weigh by bandwidth and measured quality.
- **Backup paths**: used when active paths are down or fail the SLA. They carry traffic only when needed, so metered or lower-quality circuits are good backup candidates.
- **Last-resort or L3 failure paths**: non-overlay routes such as direct internet or underlay routing, used when no VPN path is usable. Their use must be a deliberate design decision for security reasons.

Paths are referred to by **circuit labels** and site type, so a rule can say "active: MPLS and broadband, backup: LTE".

**Behaviour to remember:**
- When the preferred path returns, whether traffic moves back depends on how long it has met the SLA and whether flows are pinned. Existing flows are often left in place to avoid disruption.
- If no path in any tier meets the SLA, the system picks the best available rather than dropping traffic. Confirm the exact behaviour for your release.

**Common mistakes:** putting an LTE link as an active path with unlimited usage, and treating an L3 fallback as harmless when it may bypass inspection.

### Q18: How is policy evaluated, and what is the stacked policy concept?

<!-- q: new=true; section=Policy and Path Selection -->

**Answer:** Prisma SD-WAN's **stacked policy** concept lets a site be bound to a **stack** of ordered policy sets rather than one monolithic set. You can think of it as layers, for example company-wide rules plus more specific sets for a region or site type. Exact stack composition and naming depend on release. When a new flow arrives, the ION identifies the application and walks the rules in stack order, **top to bottom**, taking the **first match**. That match then fixes the path preference, QoS class and so on for the flow.

Key points at a high level:
- **Order matters.** A broad rule above a specific one hides the specific one.
- **Stacking** lets you define standard sets once and combine them with local exceptions, avoiding hundreds of unique policies.
- Evaluation is per **new flow**, and the result is remembered for that flow. Changing policy mostly affects new flows, and existing flows may continue until they end or are re-evaluated. Test this in a lab.
- There is always a **default rule** for traffic that does not match anything else. Know what it does, since it handles unknown applications.
- Each policy type (path, priority, NAT, security) is evaluated within its own set.

**Design considerations:**
- Keep a clear naming convention for rules and sets, and document intent.
- Put specific, high-value applications (voice, critical SaaS) first.
- Use custom applications for internal traffic to avoid depending on generic categories.

**Common mistakes:** shadowed rules, many per-site exceptions that nobody maintains, and assuming a policy edit moves every existing flow immediately.

### Q19: How do SLA thresholds and brownout detection work together?

<!-- q: new=true; section=Policy and Path Selection -->

**Answer:** A **brownout** is a partial failure: the circuit is up and passes traffic, but it is slow, lossy or jittery. Traditional link-state or interface monitoring misses it entirely. SD-WAN handles it by **continuously probing** every VPN path and comparing the measured **latency, jitter and loss** to the thresholds in the application's SLA.

How it plays out:
1. The ION measures each path at a regular cadence. Exact intervals and averaging windows are product behaviour; check current documentation rather than relying on remembered numbers.
2. When a path's measured values breach the thresholds for an application, that path is considered unsuitable for that app.
3. New flows for the app move to the next eligible path, and flows that are pinned may be moved depending on policy.
4. When the path recovers and stays healthy, it becomes eligible again.

**Tuning considerations:**
- **Hysteresis**: avoid flapping by requiring a path to be healthy for a period before returning traffic to it.
- Probe-based measurement needs enough probes per interval to be statistically meaningful. Very low-bandwidth or idle links give coarse numbers.
- Congestion caused by **your own traffic** can look like a brownout. Check shaping before blaming the carrier.

**Common mistakes:** thresholds set so tight that normal variation triggers failover, and blaming the controller for path changes that were caused by real carrier degradation.

### Q20: How does flow-based path selection work and why does it matter?

<!-- q: new=true; section=Policy and Path Selection -->

**Answer:** Prisma SD-WAN selects paths **per flow** rather than per packet. When a new flow starts, the ION picks a path according to policy and current path quality, and keeps the flow on that path so packets arrive in order and stateful devices see consistent traffic.

Why it matters:
- **TCP performance** suffers from reordering. Per-packet spraying across paths with different latency causes out-of-order delivery and retransmissions.
- **Stateful security** at the far end and NAT on internet paths need all packets of a flow to take the same route.
- **Application experience** is predictable: a voice call does not change paths mid-call unless the path fails.

The trade-off is that a single flow cannot use the combined bandwidth of two circuits. A single large file transfer is limited to one path, while many flows are spread out across paths. Per-flow balancing therefore works well for aggregate use but does not give bonding-like throughput for a single connection. Some products offer packet-level approaches, and any similar feature in Prisma SD-WAN should be checked in current documentation.

**Failover behaviour:** if a path fails or breaches SLA, affected flows may be moved. TCP flows can survive a path change, though they may see a short stall. Real-time flows may glitch.

**Common mistakes:** promising users that two 100 Mbps circuits give one 200 Mbps download, and forgetting that asymmetric path choice can break stateful devices on non-overlay paths.

### Q21: What are FEC and packet duplication, and when would you use them?

<!-- q: new=true; section=Policy and Path Selection -->

**Answer:** Both are techniques to protect **real-time traffic** on lossy paths by sending redundancy, at the cost of extra bandwidth.

- **Forward Error Correction (FEC)**: the sender adds parity or redundancy packets computed over a group of data packets. If a few packets are lost, the receiver reconstructs them without waiting for a retransmission. This works well against random, low-level loss. The cost is extra overhead proportional to the redundancy ratio. Burst loss longer than the FEC group's recovery capability is not repaired.
- **Packet duplication**: the sender sends copies of each packet over **two different paths**, and the receiver keeps the first and discards the duplicate. This protects against loss on either one path, and it also reduces latency to the faster path's value. It consumes up to double the bandwidth.

When to use:
- Voice and interactive video when only lossy broadband or LTE is available.
- A short-term safeguard while a carrier fixes an issue.

When not to use:
- Bulk transfers, where TCP's own recovery is fine.
- Already congested links, where extra load makes things worse.

Whether each feature is available, and how it is enabled and scoped, depends on release and licence, so check current documentation. Either way, apply it selectively to the applications that need it, not globally.

**Common mistakes:** enabling duplication on everything, which doubles the load and starves other traffic, and expecting FEC to fix sustained congestion.

### Q22: How do bandwidth monitoring and WAN back-pressure or shaping work conceptually?

<!-- q: new=true; section=Policy and Path Selection -->

**Answer:** Shaping works best when the ION knows how much capacity a circuit really has. Two related ideas apply.

**Bandwidth monitoring**: the ION observes throughput and, between sites, can estimate usable capacity on a VPN link. This tells you if a circuit is actually delivering what the contract says and can reveal that capacity varies over time, as on a shared cable or wireless service.

**Back-pressure and shaping**: when a link is saturated, queuing and drops should happen where policy can control them. The ION shapes outbound traffic per circuit, and between sites it can use feedback about the remote end's receiving capacity and the measured path capacity to avoid overrunning a slower site or link. Where a hub with a large circuit talks to a branch with a small one, uncontrolled sending from the hub would otherwise fill the carrier's queue at the branch end. Controlled behaviour at the sender prevents this.

The implementation details (how feedback is carried, how it adapts) are product-specific. Describe the concept and refer to current documentation.

**Design considerations:**
- Configure accurate circuit bandwidth values as the baseline.
- Treat variable circuits (LTE, cable) as best-effort and use conservative values.
- Review bandwidth utilisation analytics before and after migrations to catch upgrades that are needed.

**Common mistakes:** leaving default bandwidth values on circuits, and testing throughput only in one direction when downstream and upstream rates are very different.

### Q23: What should you know about QoS marking and multicast in a Prisma SD-WAN design?

<!-- q: new=true; section=Policy and Path Selection -->

**Answer:** **QoS marking**: the ION classifies applications and can mark packets with **DSCP** values before sending them into the WAN. On a private MPLS service, the carrier typically maps DSCP to its classes of service (for example, an expedited class for voice), so the marking must match what the carrier sells. Over the internet markings are generally not honoured. The ION's own shaping and queuing still protect traffic until the carrier's edge.

Also decide what to do with **markings arriving from the LAN**: trust them, rewrite them, or classify by application only. Trust boundaries should be explicit.

**Multicast**: Prisma SD-WAN's multicast support, if needed, is a feature to verify against your specific release, topology and use case. Common multicast needs are video distribution, market data and some building systems. Questions to ask in design:
- Is multicast really needed, or can the application use unicast or a cloud service?
- Does the supported feature set cover the RP, PIM and IGMP needs of the LAN?
- How is multicast distributed across the overlay (hub replication versus direct)?

If support is limited, alternatives are to keep multicast on a separate underlay path, use GRE or similar outside the SD-WAN, or convert to unicast streaming.

**Common mistakes:** assuming multicast works over an overlay just because unicast does, and assuming internet circuits will honour DSCP.

### Q24: Which routing protocols does Prisma SD-WAN support, and how are routes exchanged between branches and data centers?

<!-- q: new=true; section=Routing, Security and Cloud Integration -->

**Answer:** The ION supports **static routes**, **BGP** and **OSPF** towards the LAN and underlay. Check the current release notes for supported versions and features, such as IPv6 coverage.

Between ION sites, reachability is handled by the platform's **overlay control plane**, through which IONs learn which prefixes live at which site (the precise mechanism is product specific). You do not run a routing protocol inside the VPN links in the same way as with traditional tunnels. Instead:
- Each site learns its **local prefixes** from connected networks, static routes and dynamic protocols on its LAN side.
- Those prefixes are advertised across the overlay so that other sites can send traffic to them.
- At a **data-center site**, you commonly peer **BGP** with the core or WAN routers so the data-center and legacy networks are reachable from the branches, and branch prefixes are reachable from the DC.

**Design considerations:**
- Choose summarisable addressing so that hubs advertise few prefixes.
- Use route filters to control what is advertised from the LAN into the overlay and back.
- Pick one routing protocol at each site type. For example, BGP at hubs, static or OSPF at small branches.
- Understand **route preference** between overlay routes and underlay routes, including those learned from a legacy MPLS.

**Common mistakes:** advertising a default route or broad summary into the overlay by accident, and redistributing between protocols at two sites, which can cause loops.

### Q25: Show an example of a data-center BGP peering toward an ION, with communities and prefix control.

<!-- q: new=true; section=Routing, Security and Cloud Integration -->

**Answer:** A typical data-center design has two hub IONs each peering with a pair of core routers, using **eBGP** with a private AS for the SD-WAN fabric. The core imports branch prefixes, but only after filtering, and advertises data-center prefixes to the ION. **Communities** let the core tag routes by origin, for example branches from hub A versus hub B, so policy can prefer one hub in normal times.

The snippet shows the **core router side** only. It is an **example in Cisco IOS-XE style**; adapt to your platform. The ION side is configured through the portal or API, and you should follow current Palo Alto documentation for it.

**Example (core router, IOS-XE style):**
```
ip prefix-list DC-TO-SDWAN seq 10 permit 10.10.0.0/16 le 24
ip prefix-list BRANCH-FROM-SDWAN seq 10 permit 10.96.0.0/12 le 24
route-map TO-ION permit 10
 match ip address prefix-list DC-TO-SDWAN
route-map FROM-ION permit 10
 match ip address prefix-list BRANCH-FROM-SDWAN
 set community 65000:100 additive
 set local-preference 200
router bgp 65000
 neighbor 192.0.2.2 remote-as 65100
 neighbor 192.0.2.2 description ION-HUB-A
 neighbor 192.0.2.2 send-community
 neighbor 192.0.2.2 route-map TO-ION out
 neighbor 192.0.2.2 route-map FROM-ION in
```

Points to explain:
- Prefix lists are the **safety net** against route leaks.
- Local preference differences between hub A and hub B give a primary and secondary hub.
- Whether the ION honours or sets communities and how it treats AS-path manipulation is release specific, so confirm in documentation.

**Common mistakes:** no inbound or outbound filters, and using the same AS on both sides without understanding loop-prevention effects.

### Q26: How are default routes handled, and what about redundancy and asymmetric routing?

<!-- q: new=true; section=Routing, Security and Cloud Integration -->

**Answer:** **Default route handling** depends on where internet traffic should exit.
- **Central breakout**: a hub advertises a default route into the overlay and branches send internet traffic to the data center.
- **Local breakout**: branches use their own internet circuits, and the ION holds a local default route or policy for internet-bound applications.
- **Mixed**: SaaS and trusted applications break out locally while the rest goes to a central or cloud security service.

In a mixed design make sure local default routes and overlay-learned defaults do not conflict. Be clear about which wins and why.

**Redundancy:** use two hubs and two branch circuits so that each branch has multiple VPN links. Hubs advertise the same prefixes with different preferences, such as local preference in BGP at the core, to define primary and backup.

**Asymmetric routing** appears when traffic leaves via one hub or path and returns via another. Stateful firewalls in the data center then see half a flow and drop it. Typical causes:
- Both hubs advertise the same prefixes with equal preference.
- The LAN side prefers one hub while the branch chooses another.
- Overlay and underlay (for example MPLS) both offer a path.

Fixes: consistent preference on both ends, symmetric policy, summarised advertisements, and in some designs, flow state sharing or source NAT at the hub.

**Common mistakes:** advertising equal-cost prefixes from two firewalled data centers without a symmetry plan.

### Q27: How do you integrate Prisma SD-WAN with an existing MPLS network?

<!-- q: new=true; section=Routing, Security and Cloud Integration -->

**Answer:** The usual approach is a **hybrid WAN** with an incremental migration. The ION treats the MPLS as a **private WAN circuit** with a label, and you add internet circuits next to it.

Common integration patterns:
- **Branch ION on the MPLS circuit**: the ION connects to the carrier's PE or CE router and uses the MPLS as one of its transports. The overlay runs over MPLS as well as the internet, so you get SD-WAN policy across both.
- **Hub connectivity to MPLS**: the data-center ION peers with the MPLS CE or core router with **BGP** so that sites not yet migrated remain reachable. The hub acts as the **bridge** between SD-WAN sites and legacy sites.
- **Inline insertion** at a branch: the ION sits between the LAN and the existing router, possibly with bypass for safety.

Design points:
- **Prefix management**: sites exist in both worlds during migration. Make sure there is a clear rule for which side owns each prefix to avoid loops and suboptimal paths.
- **Route preference**: control what wins between the overlay and a route learned from the MPLS.
- **Redistribution** at the bridging hubs should be filtered and tagged (for example with BGP communities).
- Check **carrier restrictions**, as some MPLS services need specific AS numbers or CE configuration.

**Common mistakes:** two bridging points with no loop prevention, and migrating the last site of a region without retiring the temporary routing.

### Q28: How does ION security work with zones, security policy sets and NAT policy?

<!-- q: new=true; section=Routing, Security and Cloud Integration -->

**Answer:** Prisma SD-WAN includes a **zone-based stateful firewall** on the ION, intended for branch-level segmentation and basic access control. It is not the same as a full PAN-OS next-generation firewall, so check current documentation for supported inspection features.

Concepts:
- **Security zones**: logical groups of interfaces or networks, such as LAN, guest, voice, internet, and data center. Zones can be applied to LAN interfaces and to the circuits or the overlay.
- **Security policy sets**: rules that allow or deny traffic between zones, with application matching. They are bound to sites like other policy sets, and use the same first-match logic as other rule lists. A default action applies when nothing matches.
- **NAT policy sets**: define source NAT for internet-bound traffic (such as interface-based NAT to the circuit address), and destination NAT or static mappings for inbound services.

Typical branch rules: allow users to internet and data-center applications, block guest to internal, and allow only specific management flows.

**Design considerations:**
- Keep zone design simple and consistent across sites.
- Decide which sites rely on ION-level filtering alone and which add cloud or central security for deeper inspection.
- Remember that inbound NAT or exposed services need explicit design.

**Common mistakes:** assuming the ION replaces a next-generation firewall for threat prevention, and leaving a permissive default policy on internet-facing zones.

### Q29: How does local internet breakout work, and how does Prisma SD-WAN integrate with Prisma Access?

<!-- q: new=true; section=Routing, Security and Cloud Integration -->

**Answer:** **Local internet breakout** means branch internet traffic goes straight out the local circuit instead of backhauling to a data center. It improves SaaS performance and saves hub bandwidth, but it moves the security boundary to the branch.

Three ways to secure it:
1. **ION firewall only**: zone-based filtering and NAT on the ION. Fast and simple, with limited inspection depth.
2. **Redirect to a cloud security service**: the ION sends internet-bound traffic through an **IPsec tunnel** to a cloud-delivered gateway.
3. **Redirect to a central stack**: backhaul selected traffic over the overlay to a hub firewall.

**Prisma Access** is Palo Alto's cloud-delivered security service. When integrated with Prisma SD-WAN, branch IONs build IPsec tunnels to Prisma Access locations (selected per site or region), so internet and SaaS traffic gets cloud-based inspection while private application traffic stays on the overlay. Policy on the ION decides which applications go where: for example, trusted SaaS locally, general web through Prisma Access. Provisioning and tunnel management can be partly automated by the platform. Check current documentation for how the integration is set up in your tenant.

**Design considerations:**
- Redundant tunnels to two Prisma Access locations.
- Bandwidth and licence sizing for each region.
- Failure behaviour: should internet traffic fail closed, fail open locally, or fail to a hub?

**Common mistakes:** fail-open without deliberate approval from the security team, and not testing what happens when the security tunnel is down but the circuit is up.

### Q30: What are service links and the secure internet gateway concept, and how do third-party cloud security services fit?

<!-- q: new=true; section=Routing, Security and Cloud Integration -->

**Answer:** A **secure internet gateway (SIG)** is a cloud service that inspects and filters internet-bound traffic: URL filtering, DNS security, threat prevention, and so on. The SD-WAN edge forwards traffic to it instead of exiting locally unprotected.

In Prisma SD-WAN terminology, a **service link** is a connection from an ION to such a cloud security service. Technically it is typically an **IPsec tunnel** (or a similar standard encapsulation) from the branch, or from a hub, to a service endpoint. The ION treats it as a destination for selected applications and can monitor it like a path, failing over to another tunnel or a fallback when it is unhealthy. Check current documentation for the exact object names and supported tunnel types.

**Third-party integration** at a concept level:
- Many cloud security vendors accept standard IPsec or GRE from edge devices, so IONs can steer traffic to them.
- Automation may exist through CloudBlades or APIs for some providers. Treat the available list as release-dependent.
- Policy on the ION chooses which traffic goes to which service.

**Design considerations:**
- Tunnel redundancy to two endpoints, ideally in different locations.
- MTU, since encapsulation reduces it.
- Source IP visibility: SaaS may see the cloud provider's egress addresses rather than the branch's, which affects allow-lists and geolocation.

**Common mistakes:** a single tunnel with no monitored fallback, and forgetting that SaaS tenant restrictions that rely on source IP will change.

### Q31: How is high availability designed at branches and data centers?

<!-- q: new=true; section=Routing, Security and Cloud Integration -->

**Answer:** **Branch HA**: deploy two ION devices at the site, each connected to different WAN circuits (and ideally different carriers) and to the LAN. The LAN side typically uses a pair of switches or a first-hop redundancy design so that hosts can use either ION. Both devices build overlay links and share the load or one acts as active and the other as standby, depending on the design. Details such as which interface roles and how the pair coordinate, and what state is shared, should be checked in documentation for your release. Where there is only one ION, resilience comes from **multiple circuits** and, for a single-box failure, from bypass at best.

**Data-center HA**: use **at least two hub sites** in different locations, and in each, more than one ION, connected to redundant core routers. Branches connect to all hubs, so losing an ION or a site shifts traffic to the others. Routing preference at the core sets primary and secondary. For high capacity, scale by adding IONs, and check the current documentation about whether and how devices are clustered or load-balanced.

**Interface and link failover**: path monitoring and routing detect link failures. BFD or fast timers on the LAN side may speed up route convergence where supported.

**Common mistakes:** two IONs fed from the same switch or the same carrier circuit, and testing failover only by removing a cable, rather than by degrading a link.

### Q32: What are CloudBlades and how do cloud on-ramp patterns work?

<!-- q: new=true; section=Routing, Security and Cloud Integration -->

**Answer:** **CloudBlades** are automation integrations that connect Prisma SD-WAN's controller with external platforms, such as public cloud networking and cloud security services. They run through the controller and the APIs and automate the repetitive work of creating tunnels, objects and routes on both sides. The list of supported integrations and their capabilities changes over time, so check the current catalogue.

**Cloud on-ramp patterns** at concept level:
- **Virtual ION in the cloud network**: a virtual ION in an AWS VPC, Azure VNet or GCP VPC acts as a site, giving the overlay direct reach into cloud workloads.
- **IPsec to a cloud gateway**: IONs connect to the cloud provider's VPN gateway or transit service over standard IPsec, with BGP or static routes to exchange prefixes. This needs no virtual appliance but depends on the gateway's limits.
- **Cloud transit integration**: automation builds attachments between the cloud's transit hub and a hub site or virtual ION.
- **Cloud security**: tunnels to a cloud security service, as in the SIG question.

**Design considerations:**
- Overlapping IP ranges between cloud and on-premises need planning.
- Cloud egress charges and gateway throughput limits matter.
- Use two tunnels or two virtual IONs for resilience.

**Common mistakes:** a single cloud-side gateway as a single point of failure, and assuming automation removes the need to understand the cloud routing model.

### Q33: What visibility tools does Prisma SD-WAN provide, and what is Autonomous DEM?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** Visibility is a core part of the platform, because the ION keeps per-flow, per-application and per-path data and streams it to the controller. The portal exposes it through:
- **Dashboards**: site and application summaries, health and trends.
- **Application analytics**: bandwidth, flow counts and quality per application, site and circuit.
- **Flow browser**: lookups of individual flows with their application, path and policy match, useful for answering "which rule did this flow hit".
- **Events and alarms**: device, circuit, VPN, routing and policy events, with severity. Alerts can be sent to external tools.
- **Circuit and VPN monitoring**: latency, jitter, loss and utilisation history.

**Autonomous DEM (ADEM)** is Palo Alto's **digital experience monitoring** capability. At a concept level it measures the end-user's path to an application, hop by hop and over time, so you can tell whether a slow experience is the user's device, the LAN, the WAN, the ISP, the security service or the application itself. It combines synthetic tests with real-user metrics. Availability and how it is integrated with Prisma SD-WAN depend on licensing and release.

**Operational advice:**
- Baseline normal behaviour before problems arise.
- Use the flow browser for policy questions and circuit charts for transport questions.
- Export events to the central monitoring or SIEM system.

**Common mistakes:** relying only on interface utilisation graphs, and not retaining history long enough to compare "before" and "after" a change.

### Q34: How can Prisma SD-WAN be automated through APIs, Terraform and SDKs?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** Because the platform is managed centrally, everything in the portal is backed by an **API**, and Palo Alto and the community provide tooling that uses it. Concept level only; check current documentation for the specifics.

- **REST API**: authenticated programmatic access to the same objects the portal manages (sites, elements, circuits, policies) and to monitoring data. Use it for bulk onboarding, reporting and integration with ticketing or inventory systems.
- **Python SDK**: a library that wraps the API to make scripting easier. Typical uses are exporting configuration, bulk-changing label or policy values and building reports.
- **Terraform provider**: infrastructure-as-code definitions for sites and policy, so configuration is reviewed, versioned and reproducible. Confirm which resources the provider supports in the current version.
- **CloudBlades and webhooks**: event-driven integration with cloud platforms and tools.

**Good practice:**
- Treat credentials as secrets in a vault, and use a service account with limited rights.
- Keep configuration in version control, and run changes through review and a lab or pilot tenant.
- Be careful with bulk changes: test on one site, then roll out in waves.
- Be aware of API rate limits and version changes.

**Common mistakes:** scripting directly against production with an administrator account, and treating the portal and the infrastructure-as-code repository as both authoritative, which causes configuration drift.

### Q35: A new ION is not claimed or will not come online. How do you troubleshoot it?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** Split the problem into three: **is it claimed**, **can it get on a network**, and **can it reach the controller**.

1. **Claim state**: check in the portal that the device is claimed to your tenant and assigned to a site. A device claimed in another tenant or never claimed cannot be provisioned. Verify the serial or identifier carefully.
2. **Local network**: confirm the ION's upstream port has link and receives an address. Check that the right port is used for ZTP, that the DHCP server hands out a gateway and DNS, and that no captive portal or 802.1X on the upstream port is blocking it.
3. **Controller connectivity**: the ION needs outbound access to the controller. Look for upstream firewalls blocking HTTPS, DNS failures, a proxy that is not supported, or NAT exhaustion. Use the destinations in current Palo Alto documentation to build the firewall rule.
4. **Time and certificate issues**: wrong system time can affect secure connections, as can inspection of TLS by an upstream proxy that breaks the device's trust.
5. **Software**: very old images may need an upgrade, and a device may be stuck mid-upgrade.
6. **Local access**: use the device's local console or toolkit to see interface state, addressing and connectivity tests.

Once online, check that the configuration downloaded and the VPN links are up.

**Common mistakes:** assuming it is a controller outage before checking basic DHCP and DNS, and TLS-intercepting proxies at the branch.

### Q36: A VPN link between two sites is down. What do you check?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** Work from the portal's VPN link view, which shows state per link and per circuit pair.

1. **Scope**: one link, all links on a circuit, or all links at a site? One circuit failing points to that circuit or its NAT. All links down points at the ION or the site.
2. **Circuit health**: is the underlying circuit up and with a valid IP? Check addressing, DHCP lease, PPPoE and bandwidth.
3. **Reachability**: can the ION reach the remote end's public or private address? A carrier outage, routing change or upstream ACL can block it.
4. **IPsec and NAT-T**: confirm that the UDP ports the overlay uses (check current documentation; commonly UDP 4500 and 500 for IPsec NAT-T) are allowed through any firewall or CPE, and that NAT mappings are not timing out or being altered.
5. **Remote end**: check the hub's interface, capacity and any hub-side event. A hub that has hit a link or flow limit may refuse new links.
6. **Configuration**: mismatched circuit categories or labels, or an incorrect circuit-type choice, can prevent a link coming up.
7. **Time and software**: version compatibility and clock issues are less common but real.
8. **Events and alarms**: read them for the exact failure reason.

If it flaps rather than stays down, treat it as a quality problem and check the loss and jitter graphs.

**Common mistakes:** changing configuration before determining scope, and not checking whether the problem started with a carrier maintenance event or an upstream device change.

### Q37: A path is not selected as expected, a policy does not match, or an application is misidentified. How do you diagnose it?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** Start with the **flow browser** to see the actual flow, what the ION decided and why.

1. **Application**: what application did the ION assign? If it differs from what you expect (generic TCP, unknown, a different SaaS), the rule written for the expected application cannot match. Fixes: wait for classification on later flows, add a **custom application** with prefixes, ports or domains, or adjust the rule.
2. **Policy set binding**: is the policy set you edited actually bound to this site? Many "policy not matching" cases are an edit to a set that the site does not use.
3. **Rule order**: a broader rule earlier in the stack shadows the specific one. Walk the rules top to bottom.
4. **Path eligibility**: does the rule's active or backup list include the circuit labels this site actually has? A label typo or a missing circuit leaves no eligible path.
5. **SLA state**: is the preferred path currently failing the SLA threshold? Then the choice is correct, even if surprising.
6. **Existing flow**: policy changes may not move established flows. Test with a new flow.
7. **Routing**: routing decides whether a destination is reachable through the overlay at all; policy then picks among paths. A route to the destination through the underlay can bypass the overlay.

**Common mistakes:** troubleshooting by editing multiple rules at once, and testing with an old session instead of a new flow.

### Q38: How do you investigate circuit flaps and brownouts?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** First decide whether it is a **hard flap** (circuit up/down) or a **brownout** (up but degraded).

**Hard flaps:**
- Check interface and circuit events for link state changes: a flap at the ION port suggests cabling, SFP, carrier handoff or CPE problems.
- Check DHCP or PPPoE renewals, which can look like flaps.
- Correlate with carrier tickets and maintenance windows.

**Brownouts:**
- Open the circuit and VPN link charts for latency, jitter and loss over time. Look for patterns: business hours, backups, specific times.
- Distinguish **self-inflicted congestion** from carrier issues. If utilisation is near the shaped bandwidth, the cause is likely local demand, and QoS or bandwidth is the fix. If utilisation is low but loss is high, suspect the carrier or last mile.
- Compare **all links on the same circuit** to different remote sites. If every remote shows the same degradation, the circuit is the problem. If only one remote does, suspect the far end or the path to it.
- Check wireless or LTE signal quality where relevant.

**Policy side:** if thresholds are too tight, the platform may move traffic frequently. Review hysteresis behaviour and thresholds against the actual baseline.

Capture evidence (graphs, timestamps, traceroutes) for the carrier.

**Common mistakes:** raising a carrier ticket with no data, and assuming a flap is a software fault before checking the physical layer.

### Q39: How do you troubleshoot BGP session problems and asymmetric flows?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** **BGP session issues** follow standard BGP logic, applied to the ION's BGP peering with a core, CE or cloud gateway.
- **Session not Established**: check IP reachability between peers, correct neighbour address and AS numbers, authentication (MD5 or similar) match, TCP 179 not blocked, and multihop or TTL settings if peers are not directly connected.
- **Established but no routes**: inbound or outbound filters, prefix lists, route-maps and community handling. Check what the peer sends and what the ION accepts. Check that the ION is permitted to advertise the prefixes you expect.
- **Flapping**: timers, link instability, CPU load on the peer, or max-prefix limits being hit.
- **Wrong best path**: compare local preference, AS path, MED and the preference between overlay and underlay routes.

Use the ION's routing and BGP views in the portal or the device toolkit, and the peer's own `show` commands. Compare both sides.

**Asymmetric flows**:
1. Identify the forward and return paths with a flow lookup at both ends and traceroutes.
2. Look for equal-preference advertisements from two hubs or sites.
3. Check stateful devices (data-center firewalls) that see only one direction.
4. Align route preference so both directions use the same hub, or add source NAT at the hub where acceptable.

**Common mistakes:** looking only at the ION and not at the peer's configuration, and fixing asymmetry with static routes that later contradict dynamic routing.

### Q40: Users say an application is slow over the WAN. What is your approach, and what tools help?

<!-- q: new=true; section=Operations and Troubleshooting -->

**Answer:** Avoid guessing. Identify **where** the delay or loss is introduced.

1. **Define the problem**: which application, which users and sites, since when, and always or intermittently.
2. **Find the flow** in the flow browser: confirm the application, the path chosen, the policy matched and the QoS class.
3. **Check the path**: view latency, jitter and loss on the VPN links and circuit used. Is the SLA being met? Is a backup path in use because the preferred one is degraded?
4. **Check utilisation and shaping**: if the circuit is saturated, the problem may be congestion in a lower-priority class. Confirm the application is in the class you intended.
5. **Check the application side**: server response time, DNS, TLS handshakes, and cloud region. Digital experience monitoring such as **Autonomous DEM** can help separate WAN from application.
6. **Check MTU and fragmentation**: overlay encapsulation lowers the effective MTU. Symptoms are that small requests work but large transfers stall.
7. **Check security services**: a cloud security tunnel or inspection can add latency.
8. **Capture traffic**: the ION has a device toolkit with troubleshooting utilities such as ping, traceroute and packet capture. Use packet captures at both ends for TCP-level analysis (retransmissions, window sizes). Take care with captures containing sensitive data and follow your security policy.

**Common mistakes:** blaming the WAN without evidence, and forgetting TCP throughput limits caused by high latency and small windows.

### Q41: How would you plan a migration from MPLS or from another SD-WAN to Prisma SD-WAN?

<!-- q: new=true; section=Migration, Scenarios and Design -->

**Answer:** **Scenario:** a customer with an MPLS WAN or a different SD-WAN wants to move to Prisma SD-WAN with minimal disruption.

**Design considerations and phases:**
1. **Discovery**: inventory sites, circuits, applications, IP plan, routing, security and any special devices such as voice gateways. Capture performance baselines.
2. **Design**: topology, hubs, labels, policy sets, routing and security model, and addressing.
3. **Pilot**: a lab and two or three representative sites, including one difficult one. Validate failover, application performance and operations.
4. **Hub build**: data-center hubs first, connected to existing networks so migrated branches can reach everything.
5. **Waves**: migrate sites in batches by region or type, using a repeatable runbook. Add internet circuits, then shift traffic gradually.
6. **Coexistence (hybrid WAN)**: keep the old WAN running while sites move. Bridge at hubs with careful route filtering.
7. **Decommission**: retire legacy circuits and devices only after a stabilisation period.

**Rollback:** keep the old router and circuit available until the site is proven. Use bypass or in-line insertion where available, keep the prior configuration, and define a clear go/no-go checkpoint for each site.

**Migrating from another SD-WAN:** the new fabric runs in parallel, with interconnect at hubs or via a shared MPLS or cloud, since two overlays should not both attempt to own the same site's traffic.

**Common mistakes:** big-bang cutover, no documented rollback, and ignoring non-IT devices (alarms, POS, cameras) at branches.

### Q42: How does Prisma SD-WAN compare with Cisco Catalyst SD-WAN, Fortinet Secure SD-WAN and Versa?

<!-- q: new=true; section=Migration, Scenarios and Design -->

**Answer:** All four provide overlay VPNs, multi-transport path selection, application-aware policy, centralised management and security integration. Differences are about architecture and fit, and they change with each release, so verify current capabilities with demos and documentation.

| Aspect | **Prisma SD-WAN** | **Cisco Catalyst SD-WAN** | **Fortinet Secure SD-WAN** | **Versa** |
|---|---|---|---|---|
| Heritage | CloudGenix, purpose-built SD-WAN | Viptela, plus IOS-XE integration | Next-generation firewall with SD-WAN feature | Software-based SD-WAN and SASE |
| Policy model | Application-defined path and priority policy sets | Centralised and localised policies, controller-based control plane (OMP) | SD-WAN rules inside the firewall policy and routing model | Rich policy framework, often with multi-tenant service-provider use |
| Security | Branch zone-based firewall, integration with Prisma Access | Embedded security options and Cisco cloud security integrations | FortiGate NGFW with SD-WAN built in at the edge | Integrated security and SASE options |
| Fit | Often considered by Palo Alto security customers | Often considered by Cisco-centric networks | Often considered where firewall and SD-WAN are consolidated | Often considered by service providers and multi-tenant designs |

For the Cisco architecture see the site's **Cisco Catalyst SD-WAN (Viptela)** topic.

:::accuracy
A fair comparison depends on requirements: scale, existing vendor relationships, security model, skills, price, support and cloud strategy. Any claim that one vendor is simply "better" should be tested in a proof of concept with your own applications and circuits.
:::

**Common mistakes:** comparing datasheet throughput figures taken under different feature sets, and ignoring operational fit and skills.

### Q43: Design a rollout for 200 retail branches with LTE backup.

<!-- q: new=true; section=Migration, Scenarios and Design -->

**Scenario:** a retailer has 200 stores, each with one broadband circuit, a cellular backup requirement, POS, voice and guest Wi-Fi. Payment traffic must be segregated.

**Architecture perspective:**
- **Topology**: hub-and-spoke to two data-center or colo hubs, with dynamic direct links only if store-to-store traffic is needed (rare in retail).
- **Store hardware**: one small physical ION per store, sized for security-enabled throughput. A second ION is rarely justified, so resilience comes from circuits.
- **Circuits**: primary broadband with label "Broadband", and LTE with label "LTE" configured as **backup only**, because LTE is metered and variable. Use a conservative bandwidth value.
- **Segmentation**: zones for POS, corporate, voice and guest. Guest breaks out locally with strict policy. POS traffic follows the overlay to the data center, and its compliance scope should be reviewed with the security team.
- **Policy**: POS and voice highest priority; software updates and backups in scavenger classes; no big downloads over LTE.

**Rollout:**
1. Prepare templates and claim devices in advance.
2. Ship pre-staged hardware with simple instructions, relying on **ZTP**.
3. Pilot with 5 to 10 stores, then waves of 20 to 40.
4. Validate failover by pulling the primary circuit.

**Operations:** alerts for LTE usage (cost), alarms to the NOC, API-based reporting.

**Common mistakes:** LTE used for general traffic after failover with no data cap awareness, and shipping with no on-site contingency or rollback.

### Q44: Design a hybrid MPLS and internet WAN with a resilient data center.

<!-- q: new=true; section=Migration, Scenarios and Design -->

**Scenario:** a company with 60 branches on MPLS wants to add internet circuits and keep MPLS for voice and some critical applications, with two data centers.

**Architecture perspective:**
- **Hubs**: two data-center sites, each with two ION devices, each connected to two core routers and to both transports (MPLS and internet).
- **Branches**: IONs with an MPLS circuit and an internet circuit, building VPN links to both hubs over both transports.
- **Labels**: "MPLS" and "Internet", used consistently in policy.
- **Policy**: real-time applications prefer MPLS and fall back to internet, with loss-mitigation such as FEC where the release supports it. Bulk and SaaS prefer the internet. Business-critical applications use both as active paths, subject to SLA.

**Routing:**
- BGP between hub IONs and the cores, with prefix filters and communities to tag origin.
- Primary hub preferred by local preference at the core, secondary for failover. Avoid equal-preference advertisements that create asymmetry in front of stateful firewalls.
- Legacy non-migrated sites reachable through a filtered bridge to the MPLS.

**Resilience tests:** loss of one ION, one core router, one hub site, MPLS outage, internet outage, and brownout on one transport.

**Design considerations:** hub throughput with encryption, branch internet security model, and cost trade-offs of retaining MPLS.

**Common mistakes:** one data-center ION per hub, or both hubs sharing a single upstream failure domain.

### Q45: Design SaaS performance and secure internet breakout for a distributed workforce.

<!-- q: new=true; section=Migration, Scenarios and Design -->

**Scenario:** users in many branches complain about slow SaaS and video calls because all internet traffic is backhauled to a central firewall. The security team requires inspection.

**Architecture perspective:**
- **Classify**: use application identification to separate **trusted, high-volume SaaS** (collaboration, video, productivity), **general web**, and **unknown or risky** traffic. Create custom applications where needed.
- **Breakout model**:
  - Trusted SaaS: local breakout from each branch, with ION zone-based filtering and NAT, if the security team accepts that.
  - General web and unknown traffic: send through an **IPsec service link** to a cloud security service such as **Prisma Access**, or to a central stack.
  - Private applications: stay on the overlay.
- **Resilience**: two tunnels to two cloud security locations, and an agreed failure mode for when they are unavailable. This is a security decision, not just a technical one.
- **QoS**: video and voice in a priority class, bulk in a lower class, shaping to circuit bandwidth.
- **Measurement**: baseline latency and experience before and after, using application analytics and **Autonomous DEM** where available.

**Considerations:** SaaS tenant restrictions and IP allow-lists change when egress moves, DNS design affects which SaaS front-end users reach, and MTU affects tunnels.

**Rollout:** start with one region, compare metrics, and extend.

**Common mistakes:** breaking out everything locally with no inspection, and migrating without agreeing the failure mode with security.
