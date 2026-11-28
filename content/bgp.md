<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is BGP?

<!-- q: new=false; section=BGP Fundamentals -->

**Answer:** **BGP (Border Gateway Protocol)** is a path-vector protocol that exchanges routing and reachability information between different autonomous systems (AS). Each BGP router advertises prefixes it can reach, along with path attributes that describe how to reach those networks.

Unlike IGPs (e.g., OSPF, EIGRP), BGP doesn’t rely on link cost—it relies on **policy and attributes**, making it ideal for controlling traffic between ISPs or large enterprises.

**Example:** If an enterprise connects to two ISPs, BGP ensures outbound traffic takes the most efficient or cost-effective link, while inbound traffic is influenced using tools like **AS Path Prepending** or **Local Preference**.



### Q2: What are the types of BGP?

<!-- q: new=false; section=BGP Fundamentals -->

**Answer:** There are two operational modes of BGP:

- **External BGP (eBGP):**
  - Runs between routers in **different** autonomous systems.
  - Typically used for Internet and inter-organization connections.
  - Default TTL = 1 (neighbor must be directly connected).
- **Internal BGP (iBGP):**
  - Runs between routers **within the same AS**.
  - Used to distribute BGP routes internally once learned via eBGP.
  - Requires a full mesh or route reflectors to prevent loops.
  - Default TTL = 255.

**Example:** In a multi-site enterprise, edge routers form eBGP sessions with ISPs, while core routers form iBGP sessions internally to share those learned routes.



### Q3: Which transport protocol does BGP use?

<!-- q: new=false; section=BGP Fundamentals -->

**Answer:** BGP uses **Transmission Control Protocol (TCP)** on **port 179** for establishing neighbor relationships. TCP ensures reliable delivery of BGP messages and protects against packet loss, retransmissions, and ordering issues—something UDP cannot guarantee.

**Interview Tip:** Mention that because BGP relies on TCP, it does not have its own mechanism for periodic hello packets like OSPF; instead, TCP session state determines connectivity.



### Q4: What is an Autonomous System (AS)?

<!-- q: new=false; section=BGP Fundamentals -->

**Answer:** An **Autonomous System (AS)** is a group of routers under a single administrative authority that follow a unified routing policy. Each AS is assigned a unique **Autonomous System Number (ASN)** by IANA or regional registries.

- **Public ASNs:** Used for Internet-visible routing (1–64511, 131072–4199999999).
- **Private ASNs:** Used within organizations (64512–65534 for 16-bit, 4200000000–4294967294 for 32-bit).

**Example:** AS65001 belongs to a corporate network; AS65002 belongs to an ISP. eBGP sessions between them exchange external routes.



### Q5: What are BGP Path Attributes?

<!-- q: new=false; section=Path Attributes and Best-Path Selection -->

**Answer:** Path attributes define how BGP evaluates routes and makes policy-based routing decisions.

**Common attributes include:**

- **Weight:** Cisco-specific, local to the router (higher = preferred).
- **Local Preference:** Influences outbound traffic within the AS (higher = better).
- **AS-Path:** Sequence of AS numbers; shorter = more preferred.
- **Origin:** Indicates the method of route learning (IGP, EGP, or Incomplete).
- **MED (Multi-Exit Discriminator):** Suggests preferred entry point into an AS (lower = better).
- **Next-Hop:** IP address of the next router for a given prefix.

**Real-world scenario:** When two ISPs advertise the same prefix, you can use **Local Preference** to choose which ISP link to prefer for outbound traffic.



### Q6: Explain the BGP Decision Process.

<!-- q: new=false; section=Path Attributes and Best-Path Selection -->

**Answer:** When multiple routes to the same destination exist, BGP follows a specific decision sequence:

- **Highest Weight** (Cisco proprietary).
- **Highest Local Preference.**
- **Locally originated routes** (via network or aggregate).
- **Shortest AS-Path.**
- **Lowest Origin type** (IGP < EGP < Incomplete).
- **Lowest MED.**
- **eBGP learned routes** preferred over iBGP.
- **Lowest IGP metric** to next-hop.
- **Oldest route preferred** (stability).
- **Lowest Router ID** (tie-breaker).

**Example:** If a router learns 10.1.1.0/24 via two paths, one from ISP1 and another from ISP2, the router evaluates each attribute in the above order until it finds the best route.

![Figure 1: Best-path selection order, highest precedence first.](assets/img/bgp-fig1.webp)



### Q7: What is the difference between iBGP and eBGP?

<!-- q: new=false; section=Path Attributes and Best-Path Selection -->

| Feature | iBGP | eBGP |
|---|---|---|
| AS Relationship | Within same AS | Between different ASes |
| TTL Value | 255 | 1 |
| Route Propagation | Requires full mesh or route reflectors | Automatic between peers |
| Use Case | Internal policy control | External connectivity |
| Next-Hop Behavior | Must be changed manually using next-hop-self | Automatically set to peer IP |
| Administrative Distance | 200 | 20 |

**Example:** In a large enterprise network, iBGP distributes Internet routes from the edge router to all core routers, while eBGP handles communication with external ISPs.

:::accuracy
TTL values are implementation defaults, not protocol rules: Cisco IOS sends eBGP with TTL 1 (changed by ebgp-multihop or GTSM) and iBGP with TTL 255. Likewise AD 20 / 200 are Cisco defaults (Junos uses 170 for both), and can be tuned per router. Also note that OSPF is 110 and EIGRP internal 90, so an iBGP route (200) loses to both.
:::

![Figure 2: eBGP vs iBGP: TTL, session scope and the next-hop behaviour.](assets/img/bgp-fig2.webp)



### Q8: What is BGP Peering?

<!-- q: new=false; section=Path Attributes and Best-Path Selection -->

**Answer:** **BGP Peering** is the process of establishing a TCP session between two routers to exchange routing information. Each router must be able to reach the other's IP address (typically via a loopback interface for iBGP).

**Configuration Example:**

```
router bgp 65001
neighbor 10.1.1.2 remote-as 65002
```

**Verification:**

```
show ip bgp summary
```

Once the state shows as **Established**, the routers begin exchanging routes.

**Troubleshooting Tip:** If a session is stuck in **Active**, check connectivity (ping to peer IP) and ACL/firewall filters blocking port 179.



### Q9: What are BGP States?

<!-- q: new=false; section=Path Attributes and Best-Path Selection -->

**Answer:** BGP operates as a **Finite State Machine (FSM)** with six distinct states:

- **Idle:** BGP process waiting to start a connection.
- **Connect:** Attempting to establish a TCP connection.
- **Active:** Actively trying to connect but not yet successful.
- **OpenSent:** TCP connection established, sending OPEN message.
- **OpenConfirm:** Waiting for Keepalive message from peer.
- **Established:** Peering is active and route exchange occurs.

**Interview Tip:** If BGP is stuck in **Active**, it usually indicates reachability issues or TCP port 179 being blocked.

![Figure 3: BGP finite state machine; stuck in Active means TCP to port 179 is failing.](assets/img/bgp-fig3.webp)



### Q10: What is a BGP Route Reflector (RR)?

<!-- q: new=false; section=Scaling: Route Reflectors and Confederations -->

**Answer:** A **Route Reflector** simplifies iBGP scalability. In standard iBGP, all routers must form a full mesh, which becomes impractical in large networks. RRs allow selected routers (clients) to share routes through the reflector instead of direct peering.

**Configuration Example:**

```
router bgp 65001
bgp cluster-id 1
neighbor 10.1.1.2 route-reflector-client
```

**Benefits:**

- Reduces number of iBGP sessions.
- Simplifies configuration and resource usage.

**Design Note:** Use **at least two RRs per cluster** for redundancy.

:::update
Typical cluster design: two RRs in the same cluster-id or different cluster-ids (different ids give more path diversity but more state). Clients never peer with each other in the same cluster when RRs reflect to them. RFC 4456 loop prevention uses ORIGINATOR_ID and CLUSTER_LIST.
:::

![Figure 4: Full mesh versus a route reflector design and the reflection rules.](assets/img/bgp-fig4.webp)



### Q11: What is a BGP Confederation?

<!-- q: new=false; section=Scaling: Route Reflectors and Confederations -->

**Answer:** A **BGP Confederation** is a logical grouping technique that divides a large AS into multiple smaller sub-ASes to reduce the iBGP full-mesh requirement. Externally, the entire confederation still appears as a single AS.

**Example:** An ISP with AS 65000 can divide into sub-ASes 65001, 65002, and 65003 internally.

**Advantages:**

- Simplifies management in very large ASes.
- Reduces CPU and memory load from too many iBGP sessions.

**Command Example:**

```
router bgp 65001
bgp confederation identifier 65000
bgp confederation peers 65002 65003
```



### Q12: What is the difference between Weight and Local Preference?

<!-- q: new=false; section=Next-Hop -->

| Attribute | Weight | Local Preference |
|---|---|---|
| Scope | Cisco-specific | Standard BGP |
| Propagation | Local router only | Propagated within AS |
| Higher Value Preferred? | Yes | Yes |
| Default Value | 0 (except for locally originated routes = 32768) | 100 |
| Use Case | Influences a single router’s decision | Influences outbound policy for the entire AS |

**Example:** If you want only one edge router to prefer a specific ISP, set a higher **Weight**. If the entire AS should prefer it, use **Local Preference** instead.



### Q13: What is AS Path Prepending?

<!-- q: new=false; section=Next-Hop -->

**Answer:** **AS Path Prepending** is a traffic-engineering technique used to control **inbound routing** by artificially extending the AS Path length.

When an AS advertises a route to multiple upstream ISPs, it can make one route appear “longer” by repeating its own ASN several times. Other networks will prefer the shorter AS Path route, directing most traffic to the preferred ISP.

**Example:**

```
route-map PREPEND permit 10
set as-path prepend 65001 65001 65001
```

**Interview Tip:** Explain that prepending influences **inbound** traffic and should be used carefully to avoid unintended routing asymmetry.

![Figure 5: Prepending makes a path look longer so remote ASes prefer the other provider.](assets/img/bgp-fig5.webp)



### Q14: What is BGP Next-Hop Attribute?

<!-- q: new=false; section=Next-Hop -->

**Answer:** The **Next-Hop** attribute defines the IP address that should be used to reach a destination network. In eBGP, the next hop is automatically set to the neighbor’s IP, while in iBGP, it must often be modified using the next-hop-self command.

**Example:**

```
router bgp 65001
neighbor 10.1.1.2 next-hop-self
```

This ensures that downstream routers can reach external prefixes without requiring knowledge of the external next hop.

**Troubleshooting:** If internal routers can’t reach external networks, check if next-hop-self was configured properly.



### Q15: What is the default BGP Administrative Distance?

<!-- q: new=false; section=Next-Hop -->

**Answer:** BGP uses **administrative distances (AD)** to determine route preference relative to other routing protocols.

| Protocol | AD Value |
|---|---|
| eBGP | 20 |
| iBGP | 200 |
| OSPF | 110 |
| EIGRP | 90 |
| Static Route | 1 |

**Interpretation:**

- Lower AD = Higher priority.
- eBGP routes are preferred over OSPF or iBGP.

**Example:** If the same route exists in both OSPF and eBGP tables, the router will prefer the eBGP path because of its lower administrative distance (20 vs. 110).



### Q16: What is BGP Synchronization Rule?

<!-- q: new=false; section=Next-Hop -->

**Answer:** BGP synchronization ensures that BGP does not advertise routes to external peers until those routes are known to the Interior Gateway Protocol (IGP). This rule prevents black-holing of traffic in networks not yet fully converged.

However, in modern networks with full-mesh iBGP or route reflectors, synchronization is usually disabled.

:::accuracy
Synchronization is disabled by default in all current Cisco IOS releases (and does not exist on Junos / NX-OS). Instead, black-holing is avoided by a full iBGP mesh, route reflectors, or redistributing/ carrying all transit prefixes in the IGP or via MPLS.
:::



### Q17: What are BGP Communities?

<!-- q: new=false; section=Policy, Communities and Filtering -->

**Answer:** BGP communities are **optional transitive attributes** used to group routes for applying common routing policies.

**Example:**

- no-export → Do not advertise outside the local AS.
- no-advertise → Do not advertise to any peer.



### Q18: What is Route Aggregation in BGP?

<!-- q: new=false; section=Policy, Communities and Filtering -->

**Answer:** Route aggregation (summarization) allows combining multiple prefixes into a **single advertisement**. This reduces routing table size and improves efficiency.

**Command Example:**

```
aggregate-address 192.168.0.0 255.255.0.0 summary-only
```



### Q19: What is the difference between Hard Reset and Soft Reset in BGP?

<!-- q: new=false; section=Policy, Communities and Filtering -->

**Answer:**

- **Hard Reset:** Tears down and re-establishes the BGP session; all routes are re-learned.
- **Soft Reset:** Refreshes routing information without interrupting the session.

Soft resets can be **inbound** or **outbound** using the command:

```
clear ip bgp * soft
```

:::accuracy
Prefer the `route-refresh` capability (`clear ip bgp * in` / `soft in`) over stored `soft-reconfiguration inbound`, which consumes memory. `clear ip bgp * soft` does both inbound and outbound refreshes.
:::



### Q20: What is BGP Route Dampening?

<!-- q: new=false; section=Policy, Communities and Filtering -->

**Answer:** Route dampening prevents **unstable (flapping)** routes from impacting the network by temporarily suppressing them. Once the penalty decreases below a threshold, the route is re-advertised.

:::accuracy
RFC 7196 and RIPE-580 recommend against aggressive dampening on the Internet (it can suppress legitimate prefixes for hours). If used, penalty is 1000 per flap, default suppress limit 2000, reuse limit 750, half-life 15 min and max suppress 60 min; modern designs prefer BFD, fast convergence and prefix-limit instead.
:::



### Q21: What is the difference between BGP and OSPF?

<!-- q: new=false; section=Comparisons and Configuration -->

| Feature | BGP | OSPF |
|---|---|---|
| Type | Path Vector | Link State |
| Use Case | Inter-AS Routing | Intra-AS Routing |
| Metric | Path Attributes | Cost |
| Convergence | Slow | Fast |
| Scalability | Very High | Moderate |



### Q22: How do you configure a BGP Neighbor?

<!-- q: new=false; section=Comparisons and Configuration -->

**Answer:** Example on Cisco IOS:

```
router bgp 65001
neighbor 10.1.1.2 remote-as 65002
```

This command establishes an eBGP session between AS 65001 and AS 65002.



### Q23: What is BGP Multipath?

<!-- q: new=false; section=Comparisons and Configuration -->

**Answer:** BGP multipath allows the router to install **multiple equal-cost paths** to the same destination, enabling **load balancing** across several links.

:::update
Multipath requires equal best-path attributes up to the IGP metric step; eBGP multipath across different neighbouring ASes needs `bestpath as-path multipath-relax`. For ECMP in data centres this is the standard design (unique ASN per leaf, RFC 7938).
:::



### Q24: What is Route Reflector Cluster ID?

<!-- q: new=false; section=Comparisons and Configuration -->

**Answer:** A **Cluster ID** identifies a route reflector domain. If multiple RRs exist in a cluster, they must share the same cluster ID to prevent routing loops.



### Q25: What is the BGP TTL Security Feature (GTSM)?

<!-- q: new=false; section=Comparisons and Configuration -->

**Answer:** GTSM (Generalized TTL Security Mechanism) uses TTL values to protect BGP sessions from spoofing or DoS attacks. For eBGP peers, routers typically expect **TTL = 1**, but GTSM enforces higher values to validate peer proximity.

:::accuracy
GTSM is the opposite of what the answer implies: the sender sets TTL = 255 and the receiver accepts only packets with TTL >= 255 - hops (for a directly connected peer, 254 or 255), so off-link spoofers cannot pass. Configure with `neighbor X ttl-security hops N`.
:::



### Q26: What is BGP Route Filtering?

<!-- q: new=false; section=Comparisons and Configuration -->

**Answer:** BGP route filtering controls which routes are advertised or accepted using:

- Prefix lists
- AS-path filters
- Route maps

It ensures routing policies align with business or security needs.



### Q27: What is the BGP Update Message Structure?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

**Answer:** A BGP Update message includes:

- Withdrawn Routes
- Path Attributes
- NLRI (Network Layer Reachability Information)

It is used to advertise or withdraw routes dynamically.



### Q28: How does BGP prevent routing loops?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

**Answer:** BGP uses the **AS Path** attribute — if a router sees its own AS number in the AS Path, it discards the route to prevent looping.



### Q29: What is the difference between BGP Active and Idle states?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

- **Idle:** BGP is waiting to start a connection.
- **Active:** BGP is actively trying to connect but hasn’t succeeded yet.

If a session remains stuck in the **Active** state, it usually indicates connectivity or TCP issues.

:::accuracy
Active does not mean the session is healthy: it means the router is listening and retrying TCP. Idle often means no route to the neighbour, an administrative shutdown, a max-prefix shutdown, or a backoff after earlier errors.
:::



### Q30: What is the significance of Local Preference in BGP?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

**Answer:** Local Preference determines outbound traffic path within an AS. Higher Local Preference = more preferred route. **Default value:** 100



### Q31: What are BGP Attributes Mandatory for All Routes?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

**Mandatory attributes include:**

- ORIGIN
- AS_PATH
- NEXT_HOP

These must be present in all BGP updates.



### Q32: What is BGP MED (Multi-Exit Discriminator)?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

**Answer:** MED influences **inbound routing** by suggesting a preferred entry point into an AS. Lower MED values are more preferred.



### Q33: What is the difference between BGP Route and BGP Path?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

- **Route:** A specific prefix being advertised.
- **Path:** The set of attributes that describe how to reach that route.



### Q34: What is the purpose of BGP Keepalive messages?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

**Answer:** Keepalive messages are exchanged periodically to maintain the BGP **session**. **Default timer:** Every 60 seconds.



### Q35: What are the four BGP message types?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

- OPEN
- UPDATE
- KEEPALIVE
- NOTIFICATION

Each message type serves a specific role in establishing and maintaining sessions.

![Figure 6: Message exchange from TCP setup to NOTIFICATION.](assets/img/bgp-fig6.webp)



### Q36: What is the difference between BGP Confederations and Route Reflectors?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

- **Confederations:** Divide large AS into smaller sub-ASes.
- **Route Reflectors:** Centralize route advertisement within the same AS.

Both solve the full-mesh scalability problem.



### Q37: What is BGP Origin Attribute?

<!-- q: new=false; section=Messages, Loop Prevention and States -->

**Answer:** It identifies the origin of a route:

- **IGP (i)** — learned via internal BGP
- **EGP (e)** — learned via external protocol
- **Incomplete (?)** — learned from static or redistribution



### Q38: What is the purpose of BGP Peer Groups?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:** BGP Peer Groups optimize configuration and update efficiency by allowing routers to share identical outbound policies.



### Q39: What is BGP Route Advertisement Interval?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:** The **Minimum Route Advertisement Interval (MRAI)** defines how often updates can be sent — default is **30 seconds** for eBGP and **5 seconds** for iBGP.

:::accuracy
MRAI defaults: 30 s for eBGP and 0 s for iBGP on Cisco IOS (RFC 4271 suggests 30 s eBGP / 5 s iBGP, but many vendors use 0 for iBGP). Value is per peer and can be changed with `neighbor X` `advertisement-interval`.
:::



### Q40: What is the BGP Backdoor Route?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:** Backdoor routes mark specific prefixes as **less preferred** than IGP routes, ensuring local routes are used instead of BGP ones.

:::accuracy
The `network ... backdoor` command makes the eBGP route learned for that prefix get an AD of 200 (local-like), so an IGP route (AD < 200) wins. It does not advertise the prefix to neighbours.
:::



### Q41: What is the difference between BGP Static and Dynamic Peering?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

- **Static Peering:** Manually configured neighbor IPs.
- **Dynamic Peering:** Uses templates and discovery (e.g., BGP Dynamic Neighbor).

Dynamic peering simplifies large-scale management.



### Q42: What is Graceful Restart in BGP?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:** Graceful Restart allows a router to **restart without tearing down** BGP sessions, maintaining traffic forwarding during control plane restarts.

:::update
Graceful Restart needs the peer to be a helper and the router to keep forwarding state (NSF). Stale routes are retained for the restart / stale time. Long-lived Graceful Restart (LLGR, RFC 9494) extends this for days, with the LLGR_STALE community.
:::



### Q43: What is BGP Route Flap Damping?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:** It suppresses routes that **oscillate frequently**, minimizing network instability.



### Q44: What is BGP Route Selection Policy Control?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:** Network administrators define routing **policies using route maps**, prefix lists, and communities to control how routes are imported and exported.



### Q45: What is the function of BGP Next-Hop-Self Command?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:** The next-hop-self command ensures that the **next-hop IP** of routes advertised to iBGP peers is changed to the advertising router itself.



### Q46: What is BGP Confederation Identifier?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:** A **Confederation Identifier** is the AS number seen externally. Internally, sub-AS numbers are hidden to maintain external consistency.



### Q47: What is the difference between BGP and EIGRP Route Advertisement?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

| Feature | BGP | EIGRP |
|---|---|---|
| Algorithm | Path Vector | DUAL |
| Convergence | Slow | Fast |
| Policy Control | Extensive | Limited |
| Metric | Path Attributes | Composite Metric |



### Q48: What is BGP Graceful Shutdown?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:** It ensures minimal traffic loss during maintenance by marking routes with a **graceful shutdown** community to redirect traffic before tearing down sessions.

:::accuracy
Graceful Shutdown (RFC 8326) uses the well-known community GRACEFUL_SHUTDOWN 65535:0 and sets LOCAL_PREF to 0 on receipt so neighbours pick an alternate path before the session is closed.
:::



### Q49: How does BGP handle IPv6 routes?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:** BGP uses **Multiprotocol Extensions (MP-BGP)** to advertise IPv6 prefixes alongside IPv4 routes within the same session.

:::update
BGP carries IPv6 via MP-BGP (RFC 4760, AFI 2 / SAFI 1). The session can run over an IPv4 or IPv6 transport; next hops are global (plus link-local on directly connected peers). RFC 5549 allows IPv4 NLRI with an IPv6 next hop (unnumbered BGP).
:::



### Q50: What are some common BGP Troubleshooting Commands?

<!-- q: new=false; section=Operations, Resilience and Troubleshooting -->

**Answer:**

- **show ip bgp summary** — Check neighbor states.
- **show ip bgp** — View routing table.
- **debug ip bgp updates** — Monitor update messages.
- **clear ip bgp * soft** — Refresh routes without reset.



### N1: What is RPKI and how does Route Origin Validation (ROV) stop hijacks?

<!-- q: new=true; section=Internet Routing Security (new) -->

RPKI binds an IP prefix to an authorised origin AS using signed **ROAs** (Route Origin Authorizations) issued from the RIR trust anchors.

- A validator (Routinator, rpki-client, OctoRPKI) downloads and validates the ROAs.
- The router receives the validated payload over the **RTR protocol** (RFC 8210).
- Each received route is classified **Valid** (ROA matches origin and max-length), **Invalid** (ROA exists but origin or length mismatches) or **NotFound**.
- Policy: drop Invalid at all eBGP edges; prefer Valid over NotFound where policy allows.

```
route-map RPKI permit 10
 match rpki invalid
 set local-preference 0   ! or deny
```

**Limits:** ROV only checks the origin, not the whole path, so a forged path with the correct origin is still accepted. This is why ASPA and BGPsec exist.

![Figure 7: RPKI origin validation pipeline from ROAs to the router decision.](assets/img/bgp-fig7.webp)



### N2: What is ASPA and how does it improve on ROV?

<!-- q: new=true; section=Internet Routing Security (new) -->

ASPA (Autonomous System Provider Authorization) lets an AS publish the list of its upstream providers in a signed RPKI object. A receiving router can then check that each hop of an AS_PATH is a plausible customer-to-provider (up-ramp) or provider-to-customer (down-ramp) transition.

- Detects **route leaks** and many forged-path hijacks that ROV misses.
- Much lighter than BGPsec because it does not sign each UPDATE.
- It is an IETF draft path to standardisation; support is arriving in RPKI validators and some routers, so mention it as the next step after ROV.



### N3: Why is BGPsec not widely deployed?

<!-- q: new=true; section=Internet Routing Security (new) -->

BGPsec (RFC 8205) signs every AS hop, which gives full path validation, but it:

- requires every AS on the path to sign (no benefit in partial deployment),
- cannot aggregate or share attribute sets between prefixes, causing large UPDATEs and high CPU and memory,
- needs a key per router.

Industry has focused on ROV today and ASPA next instead.



### N4: What are the BGP session security best practices (MD5, TCP-AO, GTSM, max-prefix)?

<!-- q: new=true; section=Internet Routing Security (new) -->

- **TCP-AO** (RFC 5925) replaces the weak TCP MD5 option and supports key rollover.
- **GTSM** (`ttl-security`) drops packets from outside the expected hop distance.
- **maximum-prefix** with a warning threshold protects against leaks and table overload.
- **Prefix and AS-path filters** (or IRR / RPKI-derived) in both directions with every customer; reject bogons and own space.
- **Control-plane policing** and interface ACLs allowing TCP/179 only from configured peers.
- Follow MANRS actions: filtering, anti-spoofing (uRPF), coordination, global validation.



### N5: How would you prevent a route leak to or from your upstream?

<!-- q: new=true; section=Internet Routing Security (new) -->

Combine layered controls:

- Outbound filter: only advertise own and customer prefixes (prefix-list / AS-path regex `^$` for customers' routes policy).
- Tag routes on ingress with communities (customer / peer / provider) and permit export by policy: customer routes to everyone, peer and provider routes only to customers.
- Inbound max-prefix and ROV.
- Role-based BGP (**RFC 9234** roles and the Only-to-Customer attribute, OTC) which makes leaks detectable automatically between neighbours with matching roles.



### N6: How does BGP Add-Path improve convergence in route-reflector networks?

<!-- q: new=true; section=Scaling and Convergence (new) -->

A route reflector advertises only its single best path, hiding alternatives and causing slow convergence and path-oscillation. **Add-Path** (RFC 7911) lets a speaker advertise multiple paths for the same prefix, each identified by a Path ID.

- Enables fast re-route with an already-installed backup (BGP PIC Edge).
- Allows ECMP across more than one egress.
- Cost: more memory and updates; choose 'best N' or 'all paths within X of best'.



### N7: What is BGP PIC (Prefix Independent Convergence)?

<!-- q: new=true; section=Scaling and Convergence (new) -->

PIC gives a convergence time that is independent of the number of prefixes.

- **PIC Core:** the FIB uses a shared next-hop structure; an IGP change updates one pointer, not 900k prefixes.
- **PIC Edge:** a precomputed backup path (via Add-Path, best-external or diverse RDs) is installed in the FIB, and traffic switches as soon as the primary next hop fails.

Result: sub-second failover on routers with a hierarchical FIB.



### N8: Explain BGP best-external and when you need it.

<!-- q: new=true; section=Scaling and Convergence (new) -->

By default, a PE that prefers an iBGP path (high LocalPref) will not advertise its own eBGP route to the RRs, so the network has no backup visible. `bgp advertise-best-external` advertises the best eBGP path anyway so remote nodes can pre-install the backup. Typical in dual-homed MPLS/SD-WAN edges.



### N9: Route reflector vs confederation vs full mesh: how do you decide?

<!-- q: new=true; section=Scaling and Convergence (new) -->

- **Full mesh:** simple, but n(n-1)/2 sessions; fine for <10 routers.
- **Route reflectors:** the default for service providers and DC overlays; run redundant RRs (ideally out of path) and place them hierarchically.
- **Confederations:** make sense after M&A or when separate administrative domains need local policy; adds sub-AS complexity (AS_CONFED_SEQUENCE).

In practice a hybrid is possible. Always control RR path-hiding with Add-Path or diverse cluster-ids.



### N10: What are BGP large communities and when would you use them over standard communities?

<!-- q: new=true; section=Scaling and Convergence (new) -->

A large community (RFC 8092) is 12 bytes: `Global Administrator (4 bytes ASN) : Local data 1 (4) : Local` `data 2 (4)`.

- Standard communities only fit a 2-byte ASN (`AS:value`), which fails for 4-byte ASNs.
- Large communities allow `ASN:function:parameter`, e.g. `64500:1:174` = 'prepend once towards AS 174'.
- Extended communities carry route-targets and cost (bandwidth) data.



### N11: How does BGP FlowSpec work and what are the risks?

<!-- q: new=true; section=Scaling and Convergence (new) -->

FlowSpec (RFC 8955 / 8956) distributes traffic filtering rules via BGP (AFI 1 SAFI 133). Match fields include destination/source prefix, protocol, ports, TCP flags, packet length, DSCP; actions are drop, rate-limit, redirect-to-VRF, mark.

- Excellent for DDoS mitigation across the edge in seconds.
- Risks: rules consume TCAM, a malformed or leaked rule can black-hole good traffic. Mitigate by only accepting FlowSpec from trusted sessions, validating that the rule's destination is originated by the sender (RFC 8955 section 6) and limiting counts.



### N12: Why use eBGP as the underlay in a leaf-spine data center, and how are ASNs assigned?

<!-- q: new=true; section=Data Center, Cloud and Operations (new) -->

RFC 7938 describes eBGP-only fabrics: simple, scalable, with per-hop policy and fast failure detection.

- Common design: all spines share one ASN, each leaf (or ToR pair) has its own ASN (private 4-byte).
- ECMP with `maximum-paths` and `as-path multipath-relax`.
- Use BFD and remove IGP; use unnumbered sessions (RFC 5549) to save addresses.
- Overlay: iBGP or eBGP EVPN (AFI 25 SAFI 70) for VXLAN.



### N13: How does BGP EVPN differ from plain BGP, and which route types matter?

<!-- q: new=true; section=Data Center, Cloud and Operations (new) -->

EVPN is an MP-BGP address family (L2VPN/EVPN) that carries MAC and IP reachability for VXLAN overlays.

| Type | Purpose |
|---|---|
| 1 | Ethernet auto-discovery (multihoming, fast withdraw) |
| 2 | MAC / IP advertisement |
| 3 | Inclusive multicast (BUM replication list) |
| 4 | Ethernet segment (DF election) |
| 5 | IP prefix (inter-subnet / external routes) |



### N14: How do you use BFD with BGP, and what timers are sensible?

<!-- q: new=true; section=Data Center, Cloud and Operations (new) -->

BFD (RFC 5880) gives sub-second failure detection, instead of waiting for the BGP hold time (default 180 s on Cisco, 90 s on Junos).

```
neighbor 10.0.0.2 fail-over bfd
bfd interval 300 min_rx 300 multiplier 3
```

Combine with `bgp fast-external-fallover` only for directly connected eBGP. Beware aggressive timers on shared CPU control planes: use hardware-offloaded BFD.



### N15: What is BGP-LS and what is it used for?

<!-- q: new=true; section=Data Center, Cloud and Operations (new) -->

BGP Link-State (RFC 7752, AFI 16388 / SAFI 71) exports IGP topology (nodes, links, prefixes, TE attributes) to a controller such as a PCE or SDN application.

- Controllers use it to compute SR-TE and RSVP-TE paths.
- A single router per IGP area acts as the BGP-LS speaker.



### N16: How do you troubleshoot a BGP neighbour that will not come up or flaps?

<!-- q: new=true; section=Data Center, Cloud and Operations (new) -->

1. `show ip bgp summary`: state and the uptime / prefix count.

2. Idle: route to peer? `show ip route <peer>`; admin shut; max-prefix hit.

3. Active: TCP unreachable, ACL on 179, MD5 / TCP-AO mismatch, wrong update-source, TTL (eBGP

multihop).

4. OpenSent / OpenConfirm loops: ASN mismatch, hold-time or capability mismatch, router-id duplicate.

`debug bgp ipv4 unicast events` (use carefully) or logs `%BGP-3-NOTIFICATION`.

5. Flapping: interface errors, hold timer expiry (CPU, MTU or fragmentation on large UPDATE), dampening,

BFD.

6. Path issues: `show ip bgp <prefix>`, `show ip bgp neighbors X received-routes / advertised-routes`.



### N17: How does BGP behave in multi-cloud and hybrid designs (Direct Connect / ExpressRoute / Cloud Router)?

<!-- q: new=true; section=Data Center, Cloud and Operations (new) -->

- Providers use eBGP with documented prefix limits (for example AWS Direct Connect accepts a limited number of on-prem prefixes per private VIF, so summarise).
- Influence path with AS-path prepending and communities that the provider documents (e.g. AWS local-preference communities 7224:7100/7200/7300).
- Use BFD and ECMP with multiple VIFs; summarise on-prem prefixes to stay under limits; avoid asymmetric stateful inspection.



### N18: Explain BGP route aggregation and the effects of  |  and  | .

<!-- q: new=true; section=Data Center, Cloud and Operations (new) -->

:::accuracy
`as-set summary-only`
:::

`aggregate-address 10.0.0.0 255.255.0.0` creates a summary when a more specific route exists.

- `summary-only` suppresses the specifics.
- `as-set` retains the AS numbers of the contributing routes (prevents loops, but makes the aggregate flap when a specific changes).
- Use `atomic-aggregate` flagging, and avoid aggregation that hides a more-specific path used for traffic engineering.



### N19: What are the common ways to change the path inbound and outbound?

<!-- q: new=true; section=Data Center, Cloud and Operations (new) -->

| Direction | Tool |
|---|---|
| Outbound (leaving your AS) | Weight (Cisco), LocalPref, community-driven LocalPref from provider |
| Inbound (entering your AS) | AS-path prepend, MED (only between the same neighbour AS), more-specific prefix advertisement, provider communities (no-export to region, prepend toward peer) |

Inbound control is only a request: the remote AS ultimately decides.

