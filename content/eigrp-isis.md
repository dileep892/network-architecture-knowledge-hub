<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is EIGRP and what are its defining characteristics?

<!-- q: new=true; section=EIGRP Fundamentals -->

**Answer:** **EIGRP** (Enhanced Interior Gateway Routing Protocol) is an advanced **distance-vector** protocol that uses the **DUAL** algorithm to guarantee loop-free paths. It began as a Cisco proprietary protocol; the basic functionality was published as informational **RFC 7868** in 2016, but the stub, named-mode and wide-metric extras remain largely Cisco territory.

Key characteristics:

- **Transport:** runs directly over IP **protocol 88** (not TCP/UDP). Hellos go to multicast **224.0.0.10** (IPv6: **FF02::A**).
- **Partial, triggered updates:** after the initial sync there are no periodic full updates. Only changes are sent, and only to the routers affected.
- **Three tables:** the **neighbor table**, the **topology table** (every advertised path, feasible or not) and the **routing table** (best paths only).
- **Composite metric:** bandwidth and delay by default, with optional load and reliability.
- **Administrative distance:** **90** internal, **170** external, **5** for the Null0 summary route.
- **Load sharing:** equal-cost and, uniquely among common IGPs, **unequal-cost** via **variance**.
- **Convergence:** with a **feasible successor** it switches over locally without querying anyone.
- **Scaling tools:** **stub** routers, manual **summarization** anywhere in the topology, and distribute-lists.

There is no area hierarchy. Scope is controlled by summarization and stubs rather than by flooding domains, so good design discipline matters more than in OSPF or IS-IS.

### Q2: Explain feasible distance, reported distance, successor, feasible successor and the feasibility condition.

<!-- q: new=true; section=EIGRP Fundamentals -->

**Answer:** DUAL evaluates every neighbor-advertised path to a prefix using these terms:

- **Reported distance (RD)**, also called advertised distance: the metric the neighbor itself reports to the destination.
- **Feasible distance (FD)**: the best total metric from this router to the destination, which is the neighbor's RD plus the cost of the link to that neighbor.
- **Successor**: the neighbor offering the lowest FD. It is installed in the routing table.
- **Feasible successor (FS)**: a backup neighbor that satisfies the **feasibility condition (FC)**: its **RD is strictly less than the current FD** of the successor.
- The FC is a sufficient, not necessary, loop-free test: a neighbor whose RD is lower than my FD cannot be routing through me, because its own path to the destination is shorter than my whole path.

Example for prefix X on R1:

| Neighbor | RD | FD via neighbor | Role |
|---|---|---|---|
| R2 | 20 | 30 | Successor |
| R3 | 25 | 40 | Feasible successor (25 < 30) |
| R4 | 35 | 50 | Not feasible (35 >= 30), stays in topology table only |

If R2 fails, R1 promotes R3 immediately and stays in **Passive** state. If no FS exists, R1 goes **Active** and sends **Queries**. Note that the FD used for the test is the lowest metric seen since the route last went passive, so a temporarily worse metric does not relax the condition.

### Q3: How is the classic EIGRP metric calculated and what are the K-values?

<!-- q: new=true; section=EIGRP Fundamentals -->

**Answer:** The general **classic metric** formula is:

`metric = 256 x [ (K1 x BW + (K2 x BW)/(256 - load) + K3 x delay) x (K5/(reliability + K4)) ]`

When **K5 = 0** the final reliability term is dropped (treated as 1). **Default K-values are K1=1, K2=0, K3=1, K4=0, K5=0**, which reduces the formula to:

`metric = 256 x ( 10^7 / minimum bandwidth in kbps + cumulative delay in tens of microseconds )`

- **Bandwidth** is the **lowest** interface bandwidth along the path (integer division of 10^7 by kbps).
- **Delay** is the **sum** of interface delays, in tens of microseconds.
- Load and reliability are ignored by default because they fluctuate and would cause constant recomputation.

Worked example: two FastEthernet hops. Minimum bandwidth 100,000 kbps gives 100. Each FastEthernet delay is 100 microseconds, which is 10 units, so the total is 20. Metric = 256 x (100 + 20) = **30720**. A single FastEthernet link is 256 x (100 + 10) = 28160.

:::accuracy
Tune path preference with the interface **delay** command, not **bandwidth**. Bandwidth is a path minimum, so changing it can alter unrelated routes. It also affects QoS percentages and EIGRP's own packet pacing.
:::

K-values must match between neighbors or no adjacency forms, so changing them is rarely worth the risk.

### Q4: What are EIGRP wide metrics and why were they introduced?

<!-- q: new=true; section=EIGRP Fundamentals -->

**Answer:** **Wide metrics** (also called **64-bit metrics**) arrived with **named mode** to fix limits of the classic 32-bit formula:

- **Bandwidth resolution:** the classic formula uses 10^7 divided by kbps, so every link at or above **10 Gbps** collapses to the same bandwidth term. 40G and 100G links cannot be distinguished from 10G.
- **Delay resolution:** classic delay is in tens of microseconds. High-speed, low-latency links are rounded off, so differences vanish.
- **Wide metrics** scale bandwidth with an extra factor of 65536 and measure latency in **picoseconds**, using a 64-bit internal metric. A **RIB-scale** factor then converts it to the 32-bit value the RIB can hold.
- A new constant, **K6**, can weight additional attributes such as jitter and energy. The default K-values are unchanged.
- Wide metrics are used automatically in named mode. A classic-mode router in the same AS interoperates with it, because the metric is converted to a classic-compatible form. Mixed designs should be tested, as path choice can differ slightly.

Practical impact: in a modern fabric with mixed 10G/40G/100G links, classic mode may produce equal-cost paths that you did not intend, while wide metrics give the real preference. Unequal-cost **variance** values also behave on a much larger numeric range, so values chosen for classic mode should be reviewed after conversion.

### Q5: What must match for two routers to form an EIGRP neighbor adjacency?

<!-- q: new=true; section=EIGRP Fundamentals -->

**Answer:** EIGRP is strict about a small set of parameters. All of these must line up:

- **Autonomous system number** (in named mode, the number given in the address-family). A hello with a different AS is silently ignored.
- **K-values** (the metric weights). A mismatch is logged as a K-value mismatch and the neighbor is rejected.
- **Same IP subnet** on the connecting interface (primary addresses). Otherwise you see a "not on common subnet" message.
- **Authentication** settings and keys, if configured on either side. Mismatches show as authentication failures.
- **Interface must not be passive**, and the interface must be covered by a **network** statement (or enabled in named mode).
- **Connectivity for protocol 88**: no ACL, firewall or control-plane policy dropping it, and multicast **224.0.0.10** must work on the segment (or use the **neighbor** command for unicast hellos).

What does **not** have to match:

- **Hello and hold timers.** Each router advertises its own hold time and the neighbor honors it, so asymmetric timers still form an adjacency.
- Classic versus wide metrics, or classic versus named mode.
- Router ID (but duplicate router IDs cause trouble for external routes).

Adjacency states are simple: a router hears a hello, sends its Update with the init flag, and after the exchange both sides are in the table. There is no election and no multi-state machine.

### Q6: What are the EIGRP packet types and how does the Reliable Transport Protocol (RTP) work?

<!-- q: new=true; section=EIGRP Fundamentals -->

**Answer:** EIGRP uses five packet types:

| Packet | Purpose | Delivery |
|---|---|---|
| **Hello** | Discover and keep neighbors alive | Multicast, unreliable |
| **Update** | Carry route information (full at adjacency start, partial afterward) | Unicast at startup, multicast for changes, reliable |
| **Query** | Ask neighbors for a path to a route lost with no feasible successor | Multicast (or unicast), reliable |
| **Reply** | Answer a Query | Unicast, reliable |
| **ACK** | Acknowledge a reliable packet; it is a Hello with no data | Unicast, unreliable |

**RTP** is EIGRP's own reliability layer over IP:

- Reliable packets carry a **sequence number** and require an acknowledgment.
- Per-neighbor **SRTT** and **RTO** values drive retransmission timing, and a **multicast flow timer** paces multicast.
- If a multicast packet is not acknowledged, the sender retransmits it as unicast to the non-responding neighbor.
- After roughly **16 failed retransmissions** the neighbor is declared down, producing the familiar "retry limit exceeded" log message.
- A **conditional receive** mechanism lets reliable multicasts be sent to a group while some slow neighbors are temporarily excluded.
- Only one unacknowledged reliable packet per neighbor is in flight at a time, which is why high-latency WAN links slow convergence.

Hellos and ACKs are unreliable because losing one is tolerable and hold-time expiry handles persistent loss.

### Q7: What are the EIGRP hello and hold timers, and how do the network and passive-interface commands work?

<!-- q: new=true; section=EIGRP Fundamentals -->

**Answer:** Default timers depend on link speed:

- **Hello 5 seconds / hold 15 seconds** on most links.
- **Hello 60 seconds / hold 180 seconds** on **low-speed multipoint NBMA** interfaces (T1 or slower).
- The hold time is advertised in the hello. A neighbor is dropped when it has not heard anything from you for your advertised hold time. This is why the two sides need not match.

The **network** statement uses a wildcard mask. `network 10.1.0.0 0.0.255.255` enables EIGRP on every interface whose primary address falls in that range, causing it to send hellos and advertise the connected prefix.

**Passive-interface** stops hello transmission and reception on the interface. No adjacency can form, but the connected prefix is still advertised. Best practice is to make everything passive by default and enable only transit links.

**Cisco IOS-XE configuration (classic mode):**

```
router eigrp 100
 network 10.0.0.0 0.255.255.255
 passive-interface default
 no passive-interface GigabitEthernet0/0
 eigrp router-id 10.255.0.1
```

On the interface, `ip hello-interval eigrp 100 1` and `ip hold-time eigrp 100 3` shorten failure detection, but BFD is the better tool for sub-second detection.

:::accuracy
Passive-interface does not hide the prefix. If you want a connected network not advertised at all, leave it out of the network statement or filter it.
:::

### Q8: What is the difference between EIGRP classic mode and named mode?

<!-- q: new=true; section=EIGRP Fundamentals -->

**Answer:** **Classic mode** uses `router eigrp <AS>` with per-interface commands such as `ip hello-interval eigrp 100 ...`, `ip summary-address eigrp 100 ...` and `ip authentication mode eigrp 100 md5`. Configuration is scattered across the router and interface contexts, and IPv6 uses a separate `ipv6 router eigrp` process.

**Named mode** uses `router eigrp <NAME>` with a hierarchy:

- **address-family** ipv4 or ipv6 (unicast, vrf) with the AS number inside it.
- **af-interface** sub-mode for interface behavior: passive, hello and hold timers, summary-address, authentication, split-horizon, bandwidth-percent, BFD.
- **topology base** for route-level behavior: variance, maximum-paths, redistribution, distribute-lists.
- **Wide metrics** and K6, and the newer HMAC-SHA-256 authentication, are available only in named mode.

**Cisco IOS-XE configuration (named mode):**

```
router eigrp CORP
 address-family ipv4 unicast autonomous-system 100
  af-interface default
   passive-interface
  exit-af-interface
  af-interface GigabitEthernet0/0
   no passive-interface
   hello-interval 3
  exit-af-interface
  topology base
   variance 2
  exit-af-topology
  network 10.0.0.0 0.255.255.255
  eigrp router-id 10.255.0.1
 exit-address-family
```

The `eigrp upgrade-cli` command converts a classic configuration to named mode. The process name is locally significant, but the AS number must still match neighbors. Use named mode for all new deployments.

### Q9: How does the EIGRP query process work and what causes a Stuck-in-Active (SIA) condition?

<!-- q: new=true; section=EIGRP Advanced and Design -->

**Answer:** When a router loses its successor and has **no feasible successor**, DUAL moves the route to **Active** and sends a **Query** to all neighbors (except stubs and the one it learned the route from in some cases). Each neighbor either replies with a path, or, if it has none, propagates the Query to its own neighbors. The originator stays Active until it has a **Reply from every neighbor**. Then it picks the best path and returns to **Passive**.

**Stuck-in-active** happens when a Reply does not arrive within the **active timer (3 minutes by default)**. The router gives up, resets the unresponsive neighbor, and flushes routes learned from it. This causes large-scale instability.

Typical causes:

- A very **deep or wide query domain** with no summarization or stubs, so Queries spread through the whole network.
- **Slow or lossy WAN links** (congested tunnels, MTU problems, oversubscribed circuits).
- **CPU overload** or a hung router in the query path.
- A neighbor that never replies because of a software bug or one-way connectivity.

**Enhanced SIA** (SIA-Query and SIA-Reply) improves this: roughly halfway through the active timer the querier sends an **SIA-Query**. The neighbor answers with an **SIA-Reply** to say it is still working, so a long but healthy query chain survives. A neighbor is only reset if it fails to answer. This reduces false resets but does not fix the root cause, which is query scope.

### Q10: How do you limit the scope of EIGRP queries, and how does the stub feature work?

<!-- q: new=true; section=EIGRP Advanced and Design -->

**Answer:** Smaller query domains mean faster, safer convergence. The main tools:

- **EIGRP stub**: a router configured with `eigrp stub` tells neighbors in its Hello that it is a stub. Neighbors **do not send it Queries**, and they assume it is not a transit path. By default a stub advertises **connected and summary** routes. Options include **connected, static, summary, redistributed, receive-only** and a **leak-map**.
- **Summarization**: a router that has only a summary in its topology table and no matching specific route replies "unreachable" to a Query for a component prefix immediately, so the query stops there.
- **Distribute-lists or prefix-lists**: filter what is advertised or accepted, so Queries for filtered prefixes are not propagated.
- **Separate autonomous systems or redistribution points** at boundaries, although this adds complexity and is rarely the first choice.

**Cisco IOS-XE configuration (classic mode):**

```
router eigrp 100
 eigrp stub connected summary
```

In named mode the same command is entered under the address-family.

Design guidance for hub-and-spoke WANs: make every spoke a stub, summarize toward the core from each distribution block, and send a default route toward spokes. The hub then never queries 500 branches when a prefix disappears.

:::accuracy
A stub does not stop the stub router from receiving routes. It restricts what it advertises (by default only connected and summary) and removes it from the query path. Without summarization toward the stub, the hub still sends it every route, so combine stubs with a summary or default route to the spokes.
:::

### Q11: How does EIGRP summarization work, and what is auto-summary?

<!-- q: new=true; section=EIGRP Advanced and Design -->

**Answer:** EIGRP can summarize **at any router, on any interface**, not only at area borders.

- **Classic:** configured per interface with `ip summary-address eigrp <AS> <prefix> <mask>`.
- **Named mode:** `summary-address <prefix> <mask>` under the **af-interface**.
- The summarizing router installs a **Null0 route with AD 5**, to prevent loops for traffic to unreachable components. The summary's metric is the **best (lowest) metric of its components**, so it changes if the best component changes. Designs that need stability use a loopback component or a default summary.
- Queries for components within the summary are answered immediately, which bounds the query domain.
- A **leak-map** allows chosen specifics through the summary.

**Cisco IOS-XE configuration:**

```
interface GigabitEthernet0/1
 ip summary-address eigrp 100 10.1.0.0 255.255.0.0
```

**Auto-summary** summarizes to classful boundaries when advertising across a network boundary. It was historically **on** and is **off by default in modern IOS releases**. If enabled it breaks **discontiguous networks**, because two sites with subnets of the same classful network each advertise the same classful summary. Always verify with `no auto-summary`.

Default-route trap: `ip summary-address eigrp 100 0.0.0.0 0.0.0.0` creates a Null0 default with AD 5 on that router, which can override a real default route. Add an administrative distance at the end of the command, for example `... 0.0.0.0 0.0.0.0 200`, to avoid that.

### Q12: How does EIGRP unequal-cost load balancing with variance work?

<!-- q: new=true; section=EIGRP Advanced and Design -->

**Answer:** By default EIGRP installs only equal-cost paths (up to the **maximum-paths** value, 4 by default on many IOS releases). The **variance** multiplier extends this to unequal-cost paths.

A path is installed in the routing table if **both** conditions hold:

- It is a **feasible successor** (its RD is lower than the successor's FD), so it is guaranteed loop-free.
- Its FD is **less than or equal to variance x the successor's FD**.

Example: successor FD 3000, a feasible successor with FD 5500 and RD 2800. With variance 1 only the successor is used. With **variance 2** the threshold is 6000, so both are installed. A third path with FD 7000 is excluded even if it is feasible, and a path with FD 4000 but RD above 3000 is excluded because it fails the feasibility condition.

Traffic is split **in proportion to the metrics** (by default `traffic-share balanced`), approximately inversely to path cost, using CEF hashing weights.

**Cisco IOS-XE configuration (classic mode):**

```
router eigrp 100
 variance 2
 maximum-paths 6
```

In named mode, variance and maximum-paths go under `topology base`.

Cautions: variance is a blunt instrument. Raising it to include slow paths can send more traffic than they can carry. Combined with delay manipulation it allows precise ratios, such as 2:1 over a 100M and a 50M circuit. OSPF and IS-IS have no equivalent to this feature.

### Q13: How does redistribution work with EIGRP, and what is the external AD of 170 for?

<!-- q: new=true; section=EIGRP Advanced and Design -->

**Answer:** Routes redistributed into EIGRP are marked **external** with AD **170**, versus **90** for internal. The external marking records the originating protocol, the originating router ID, the original metric and an optional **route tag**. The higher AD means a native internal route always beats a redistributed copy.

Key rules:

- A **seed metric** (bandwidth, delay, reliability, load, MTU) is required when redistributing from OSPF, BGP, RIP and so on. Without it routes are not advertised. Connected and static routes get a default metric automatically, as do routes between EIGRP processes on the same router.
- In the other direction, EIGRP routes redistributed into OSPF need the **subnets** keyword and receive a default metric (20, type E2).
- With **two-way redistribution at two or more points**, routes can loop back. For example, OSPF AD 110 beats EIGRP external 170, so the original OSPF route wins on the redistributing router, but the AD difference can create feedback elsewhere.

**Cisco IOS-XE configuration (tag-based loop prevention):**

```
route-map OSPF-TO-EIGRP deny 10
 match tag 90
route-map OSPF-TO-EIGRP permit 20
 set tag 110
route-map EIGRP-TO-OSPF deny 10
 match tag 110
route-map EIGRP-TO-OSPF permit 20
 set tag 90
router eigrp 100
 redistribute ospf 1 metric 100000 10 255 1 1500 route-map OSPF-TO-EIGRP
router ospf 1
 redistribute eigrp 100 subnets route-map EIGRP-TO-OSPF
```

Each protocol's routes are tagged on entry and blocked from being redistributed back to where they came from.

### Q14: How is EIGRP authentication configured and what are its limitations?

<!-- q: new=true; section=EIGRP Advanced and Design -->

**Answer:** EIGRP authenticates **every packet** between neighbors. Supported methods:

- **MD5** with a key chain (classic and named mode).
- **HMAC-SHA-256** (named mode only), which is stronger and the preferred choice on current software.
- There is **no clear-text option**.

The **key chain** supplies key IDs, key strings and optional **send-lifetime and accept-lifetime** values, so keys can be rotated without outage. Lifetimes depend on accurate clocks, so use NTP; a clock error can cause key expiry and adjacency loss.

**Cisco IOS-XE configuration (classic mode):**

```
key chain EIGRP-KEYS
 key 1
  key-string UseAStrongSecretHere
interface GigabitEthernet0/0
 ip authentication mode eigrp 100 md5
 ip authentication key-chain eigrp 100 EIGRP-KEYS
```

**Cisco IOS-XE configuration (named mode, under the address-family):**

```
router eigrp CORP
 address-family ipv4 unicast autonomous-system 100
  af-interface GigabitEthernet0/0
   authentication mode md5
   authentication key-chain EIGRP-KEYS
```

Behavior to know:

- A mismatch (different key, mode or missing config on one side) prevents the adjacency and is logged as an authentication failure; `debug eigrp packets` shows the failure.
- Authentication protects the control plane but does not encrypt routes.
- On a multi-access segment, all routers must agree. When rotating, overlap key lifetimes by several minutes.

### Q15: How is EIGRP used over the WAN and in DMVPN designs?

<!-- q: new=true; section=EIGRP Advanced and Design -->

**Answer:** EIGRP is popular on WANs because of its low steady-state traffic, quick convergence, built-in stub support and easy summarization. It is widely deployed over **DMVPN**.

**Design considerations for DMVPN:**

- **Phase 1** (hub-and-spoke): spokes point at the hub. Hub summarizes or sends a default route.
- **Phase 2** (spoke-to-spoke): the hub must **not** rewrite the next hop and must **not** apply split horizon, so spokes learn each other's routes with the originating spoke as next hop.
- **Phase 3**: the hub summarizes or sends a default route and uses NHRP redirect and shortcut for dynamic spoke-to-spoke tunnels. Summarization is allowed again.
- Make spokes **stubs** so the hub never queries them.
- Set an accurate tunnel **bandwidth**, because tunnels default to a very low value that skews metrics and EIGRP pacing. EIGRP packets are limited to **50 percent** of interface bandwidth by default, adjustable with `ip bandwidth-percent eigrp`.
- Use **NHRP multicast mappings** on the hub so hellos and updates reach spokes.

**Cisco IOS-XE configuration (hub tunnel, classic mode, Phase 2):**

```
interface Tunnel0
 no ip split-horizon eigrp 100
 no ip next-hop-self eigrp 100
```

:::accuracy
**OTV** is often discussed alongside EIGRP in data-center interconnect designs, but OTV's own control plane runs on **IS-IS**. EIGRP (or any IGP) runs separately on the routed side of the DCI edge devices.
:::

### Q16: How do you tune EIGRP for fast convergence?

<!-- q: new=true; section=EIGRP Advanced and Design -->

**Answer:** Convergence has three parts: failure detection, local repair and propagation of the change.

**Detection:**

- Use **BFD** for sub-second link or neighbor failure detection. Hello and hold timers can be reduced as a fallback, but aggressive timers add control-plane load and risk false failures.
- Enable fast physical-layer signaling (carrier-delay tuned, no slow Ethernet autonegotiation issues).

**Local repair:**

- Design so that every important prefix has a **feasible successor**. A router that switches to an FS does so locally, without queries, in a few milliseconds. Equal-cost paths provide the same benefit.
- Use **NSF/graceful restart** on dual-supervisor platforms so a failover does not drop neighbors.

**Propagation:**

- **Stub** spokes and **summarize** at block boundaries so Queries and updates stay local.
- Avoid unnecessary Active states: a route in query mode must wait for all replies.
- Raise `ip bandwidth-percent eigrp` on low-bandwidth links if updates are being paced too slowly.

**Cisco IOS-XE configuration (classic mode):**

```
router eigrp 100
 bfd all-interfaces
interface GigabitEthernet0/0
 bfd interval 300 min_rx 300 multiplier 3
```

**Common mistakes:**

- Manipulating **bandwidth** values to steer traffic, which changes more than intended.
- Tuning hold timers to 1-3 seconds on congested WAN links, causing flaps that trigger query storms.
- Ignoring the active timer when links are slow.

### Q17: How does EIGRP for IPv6 differ from the IPv4 implementation?

<!-- q: new=true; section=EIGRP Advanced and Design -->

**Answer:** **EIGRP for IPv6** uses the same DUAL logic, packet types, metric and timers, but it runs as a **separate instance** with its own neighbor, topology and routing tables. Differences:

- **Transport:** hellos to multicast **FF02::A**, sourced from the interface **link-local address**. Neighbors are identified by link-local address, and the next hop in advertised routes is also link-local.
- **Enablement:** classic mode enables EIGRP per interface with `ipv6 eigrp <AS>` rather than a network statement, under a process created by `ipv6 router eigrp <AS>`.
- **Router ID:** it is still a 32-bit dotted value. If the router has no IPv4 address it must be set manually with `eigrp router-id`.
- **Authentication:** supported (MD5 in classic, HMAC-SHA-256 in named mode).
- **Named mode** handles both families as address-families in one process, giving common syntax.

**Cisco IOS-XE configuration (named mode):**

```
router eigrp CORP
 address-family ipv6 unicast autonomous-system 100
  af-interface default
   passive-interface
  exit-af-interface
  af-interface GigabitEthernet0/0
   no passive-interface
  exit-af-interface
  eigrp router-id 10.255.0.1
 exit-address-family
```

An interface can be enabled for IPv4 and IPv6 independently, and an adjacency in one family does not imply the other. Prefix summarization and stubs apply per address family, and `ipv6 unicast-routing` must be enabled globally.

### Q18: How would you migrate a network from EIGRP to OSPF or BGP with minimal disruption?

<!-- q: new=true; section=EIGRP Advanced and Design -->

**Answer:** Run both protocols in parallel and move traffic gradually, using administrative distance and redistribution to control which protocol wins.

**Scenario:** an enterprise campus and WAN on EIGRP AS 100 moves to OSPF.

**Steps:**

1. **Design the target first**: OSPF areas aligned with distribution blocks, summarization points and the address plan.
2. Enable OSPF on every router and link while EIGRP stays active. By default EIGRP internal (**AD 90**) beats OSPF (**AD 110**), so nothing changes in forwarding. Verify the OSPF database and neighbor state against EIGRP.
3. Where one protocol covers only part of the network, use **mutual redistribution** at one controlled point, with **route tags** to prevent loops. EIGRP externals (AD 170) lose to OSPF routes, so be aware of which copy wins.
4. Switch region by region, by lowering the OSPF distance on selected routers or removing EIGRP from them. Compare routing tables before and after.
5. Remove redistribution and finally the EIGRP process after a soak period.

**Considerations for BGP:** eBGP as the sole IGP suits very large fabrics, using a private ASN per node or tier. Plan for BGP's slower default timers (tune with BFD), no automatic neighbor discovery, and the need for policy to emulate EIGRP features like stub behavior.

**Common mistakes:** doing a flag-day cutover, leaving mutual redistribution in two places without tags, and forgetting that metrics are not comparable (EIGRP unequal-cost behavior will not exist in OSPF).

### Q19: Two EIGRP routers will not become neighbors. How do you troubleshoot?

<!-- q: new=true; section=EIGRP Troubleshooting -->

**Answer:** Work from Layer 1 upward, checking the requirements for an adjacency in order.

**Troubleshooting checklist:**

- **Layer 1-3:** the interfaces are up and the routers can ping each other directly. Check that the addresses are in the **same subnet** (secondary addresses do not count).
- **Process and interface:** `show ip eigrp interfaces` should list the interface. If it does not, the **network** statement does not match or the interface is **passive** (`show ip protocols` shows passive interfaces and the network ranges).
- **AS number and K-values:** `show ip protocols` on both routers. Compare the AS and the K1-K5 line.
- **Authentication:** compare modes, key chains, key strings and lifetimes. `debug eigrp packets` shows authentication failures.
- **Filtering:** an interface ACL, firewall or CoPP policy can block **IP protocol 88** or multicast 224.0.0.10. Hellos may be seen one way only.
- **Log messages:** "Neighbor not on common subnet", "K-value mismatch" and authentication errors identify the cause directly.

**Cisco IOS-XE commands:**

```
show ip eigrp neighbors
show ip eigrp interfaces detail
show ip protocols
debug eigrp packets hello
```

Use debugs sparingly in production. If one side sees hellos and the other does not, test with a temporary `neighbor <ip> <interface>` statement to use unicast; success suggests a multicast problem on the transport (for example a Layer 2 overlay, an NBMA cloud or a missing NHRP multicast mapping).

### Q20: An EIGRP neighbor keeps flapping with "retry limit exceeded". What do you check?

<!-- q: new=true; section=EIGRP Troubleshooting -->

**Answer:** The log message `%DUAL-5-NBRCHANGE ... Neighbor ... (interface) is down: retry limit exceeded` means reliable packets (usually Updates, Queries or Replies) were sent repeatedly without an ACK. Hellos often still get through, so the neighbor comes back up and then fails again.

**Typical causes:**

- **MTU mismatch or path MTU problems.** Small hellos pass but a full Update packet is dropped. This is common on tunnels (GRE/IPsec overhead) and Layer 2 services.
- **Unidirectional or lossy transport**: errors, duplex mismatch, congested or policed queues dropping EIGRP traffic, or QoS that does not protect protocol 88.
- **Multicast handling problems** on a Layer 2 overlay or provider service, with unicast working but multicast failing.
- **High CPU** or a very slow peer.

**What to check:**

- `show ip eigrp neighbors detail`: look at **SRTT**, **RTO** and especially **Q Cnt**. A queue count that stays above zero or an RTO at its ceiling shows reliable packets are stuck.
- `show ip eigrp traffic`: retransmissions, and Updates, Queries and ACKs counts.
- Interface counters (`show interfaces`): CRC, drops, input errors.
- Test with large DF-bit pings between the neighbor addresses to detect MTU problems.
- Review QoS and CoPP, and consider `ip bandwidth-percent eigrp` if the link is heavily pacing EIGRP.

The fix is whichever transport defect is found. Reducing hold timers or raising them only hides the symptom.

### Q21: A prefix is in the EIGRP topology table but not the routing table, or there is no backup path. How do you investigate?

<!-- q: new=true; section=EIGRP Troubleshooting -->

**Answer:** The topology table holds all advertised paths; only successors (and variance-eligible feasible successors) reach the routing table. Look at the full detail:

**Cisco IOS-XE commands:**

```
show ip eigrp topology
show ip eigrp topology all-links
show ip eigrp topology 10.1.1.0/24
show ip route 10.1.1.0
```

`show ip eigrp topology` normally lists successors and feasible successors only. **all-links** also shows paths that fail the feasibility condition, with their (FD/RD) pair.

**Common reasons:**

- **Not a feasible successor**: the neighbor's RD is greater than or equal to the current FD. The path is loop-free in reality but EIGRP cannot prove it, so there is no instant backup. Fix by adjusting delay or topology so the RD becomes smaller, or accept querying.
- **Variance not set** or too low, so a valid feasible successor is not installed. Check `show ip protocols` for variance and maximum-paths.
- **Another source has lower AD**: static, OSPF or an external vs internal conflict. Check the RIB entry.
- **Filtering**: distribute-list, prefix-list or route-map inbound or outbound, or a **stub** neighbor advertising only connected and summary routes.
- **Split horizon** on a hub tunnel preventing spokes from learning each other's routes.
- **Route in Active state** (`A` flag). Use `show ip eigrp topology active`.
- **Summary hiding specifics** or an interface-level **next-hop-self** effect.

Compare the (FD/RD) numbers with the metric formula to see why a path does not qualify.

### Q22: Scenario: a branch flap triggers EIGRP SIA events across the WAN. How do you diagnose and fix it?

<!-- q: new=true; section=EIGRP Troubleshooting -->

**Answer:** **Scenario:** a regional hub logs `%DUAL-3-SIA` errors and neighbors reset whenever a branch link bounces. Hundreds of branches exist behind multiple hubs.

**Diagnosis:**

- Run `show ip eigrp topology active` during the event. Routes in Active state show the neighbors still owing replies, flagged with **r**. Repeated appearance of the same neighbor identifies the slow or broken part of the query path.
- Check `show ip eigrp neighbors detail` for that neighbor: SRTT, RTO and Q Cnt.
- Check link utilization, packet loss and CPU on the suspect router and the path to it. An overloaded tunnel with no QoS for EIGRP is a classic cause.
- Look at how far the Query travelled: with no stubs or summaries, a branch prefix loss is queried through all hubs and every other branch.

**Fix, in order of value:**

1. Configure branches as **stub** routers, so they are excluded from query processing.
2. **Summarize** branch prefixes toward the core and send a default route toward branches, so lost specifics stop at the hub.
3. Fix the transport problem: correct MTU, QoS priority or guaranteed bandwidth for EIGRP, and `ip bandwidth-percent eigrp` where links are small.
4. Make sure all routers run software with **enhanced SIA**, which prevents unnecessary resets.
5. Only then consider the active timer value.

**Follow-up questions:** how would you prove the query domain boundary? What happens to queries toward a stub? Why not simply increase the active timer?

### Q23: What is IS-IS and how does NSAP/NET addressing work?

<!-- q: new=true; section=IS-IS Fundamentals -->

**Answer:** **IS-IS** (Intermediate System to Intermediate System, ISO 10589) is a **link-state** protocol originally designed for the OSI **CLNS** stack. **Integrated IS-IS** (RFC 1195) carries IP prefixes as well. It runs **directly over Layer 2**, not over IP, so it does not depend on IP addressing to form adjacencies.

Every IS-IS router needs a **NET (Network Entity Title)**, an **NSAP** address with the N-selector set to zero:

| Field | Meaning |
|---|---|
| **AFI** | Authority and format identifier, for example **49** (private use) |
| **Area ID** | Variable length, for example 0001 |
| **System ID** | Unique router identifier, typically **6 bytes** |
| **NSEL (N-selector)** | **00** for a router |

Example: `49.0001.1921.6800.1001.00`. Here `49.0001` is the area address, `1921.6800.1001` is the system ID (derived from the loopback 192.168.1.1, padded to 192.168.001.001) and `00` is the selector. Total NET length is 8 to 20 bytes.

Rules:

- The **System ID must be unique in the domain** and the same length throughout it.
- Routers in the same area share the area address. A router may have several area addresses (useful for area merges and migrations).
- The area ID matters for **L1 adjacency**; the system ID identifies the node in LSPs.

**Cisco IOS-XE configuration:**

```
router isis CORE
 net 49.0001.1921.6800.1001.00
 is-type level-2-only
 metric-style wide
interface Loopback0
 ip router isis CORE
```

### Q24: Explain IS-IS levels (L1, L2, L1/L2) and how area design works.

<!-- q: new=true; section=IS-IS Fundamentals -->

**Answer:** IS-IS has a two-level hierarchy:

- **Level 1 (L1)**: intra-area routing. L1 routers know only their own area's topology, and use the **nearest L1/L2 router** as their default exit.
- **Level 2 (L2)**: inter-area routing, the **backbone**. L2 routers must form a **contiguous** chain, but the backbone is not tied to a specific area; L2 adjacency forms across areas and within them.
- **Level 1/2**: participates in both, with a separate link-state database per level. It resembles an OSPF ABR.

| Router type | Databases | Notes |
|---|---|---|
| L1 only | L1 | Sees only its area, default via attached L1/L2 |
| L2 only | L2 | Backbone or flat design |
| L1/L2 | L1 and L2 | Default type on Cisco IOS |

Key points:

- Area **boundaries are on links**, not on routers. A router lives in exactly one area, and the border is the link between routers with different area addresses.
- L1 prefixes are **automatically advertised into L2**. L2 prefixes are **not** advertised into L1 unless you configure **route leaking**.
- There is no "area 0" requirement or virtual link.
- Many networks, especially service provider cores, simply run all routers as **L2 only** in a single flat design. It is simple and scales to thousands of nodes with modern CPUs.
- Use L1/L2 hierarchy when you want to hide topology, limit LSP flooding and reduce SPF scope.

Cisco IOS defaults to L1/L2, so set `is-type` explicitly. Junos enables both levels on an interface unless disabled.

### Q25: What are the IS-IS PDU types and what does each do?

<!-- q: new=true; section=IS-IS Fundamentals -->

**Answer:** IS-IS defines four PDU families, each with level-specific versions.

| PDU | Types | Purpose |
|---|---|---|
| **IIH** (IS-IS Hello) | LAN L1 (15), LAN L2 (16), **point-to-point** (17) | Discover neighbors, advertise area addresses and hold time, elect the DIS on LANs |
| **LSP** (Link State PDU) | L1 (18), L2 (20) | Carry topology and prefix information inside **TLVs** |
| **CSNP** (Complete Sequence Number PDU) | L1 (24), L2 (25) | Summarize the entire LSP database (LSP ID, sequence, lifetime, checksum) so peers can compare |
| **PSNP** (Partial Sequence Number PDU) | L1 (26), L2 (27) | Acknowledge LSPs (point-to-point) or request missing or newer LSPs |

Details:

- On **point-to-point** links a single IIH type is used for both levels and a **three-way handshake** confirms bidirectionality.
- On **LANs** separate L1 and L2 hellos go to the multicast MACs for all L1 and all L2 intermediate systems.
- An LSP is identified by **LSP ID = system ID + pseudonode ID + fragment number**.
- LSP content is encoded as **TLVs** (type-length-value), which makes the protocol easy to extend for IPv6, traffic engineering, segment routing and more.
- Default hello interval is **10 seconds** with a multiplier of 3, giving a 30 second hold time. DIS hellos are sent three times faster.

Because these are not IP packets, they cannot be seen by IP ACLs, and troubleshooting uses CLNS-aware tools.

### Q26: How do IS-IS adjacencies form, and which routers form which level of adjacency?

<!-- q: new=true; section=IS-IS Fundamentals -->

**Answer:** Routers exchange IIHs; an adjacency forms per level only if the rules for that level are met.

**Adjacency matrix:**

| Router A | Router B | Same area? | Result |
|---|---|---|---|
| L1 | L1 | Yes | L1 adjacency |
| L1 | L1 | No | **No adjacency** |
| L1 | L2-only | any | **No adjacency** |
| L1 | L1/L2 | Yes | L1 adjacency |
| L1 | L1/L2 | No | **No adjacency** |
| L2 | L2 | any | L2 adjacency |
| L1/L2 | L1/L2 | Yes | L1 **and** L2 adjacencies |
| L1/L2 | L1/L2 | No | **L2 only** |

Other requirements:

- **Unique system IDs** (duplicates break everything).
- Matching **authentication** on hellos, if configured.
- Compatible **MTU**: hellos are padded to the interface MTU, so an MTU mismatch prevents the adjacency instead of silently failing later.
- Hello timers do not need to match: hold time is carried in the hello.
- The interface must be enabled for IS-IS and, on a broadcast interface, the link type must agree.

On a **point-to-point** link, the three-way handshake (adjacency states Down, Initializing, Up) is carried in the hello (RFC 5303). On a LAN the hello lists neighbors seen, giving a two-way check.

On Ethernet with only two routers, set `isis network point-to-point`, which avoids DIS election and the pseudonode, reducing flooding and speeding convergence.

### Q27: How does the DIS election work on broadcast links, and why is there no backup DIS?

<!-- q: new=true; section=IS-IS Fundamentals -->

**Answer:** On a broadcast network IS-IS elects a **Designated Intermediate System (DIS)** per level, similar in purpose to the OSPF DR.

**Election rules:**

- Highest **interface priority** wins (default **64**, range 0-127).
- If tied, the highest **SNPA** (the MAC address on Ethernet) wins.
- The election is **preemptive**: a router that arrives with a higher priority takes over immediately. L1 and L2 elect separately and can have different DIS routers.

**DIS responsibilities:**

- Creates a **pseudonode** and floods an LSP on behalf of the LAN, listing every attached router. This keeps the LSP count from growing as a full mesh.
- Multicasts a **CSNP** every 10 seconds so all routers keep their databases synchronized.
- Sends hellos three times faster (about 3.3 seconds), so a failed DIS is detected quickly.

**No backup DIS:** every router forms adjacencies with **all** other routers on the LAN, not just the DIS, so they all hold the full topology. When the DIS fails, another router is elected within a few hello intervals and the pseudonode LSP is regenerated, with no database loss or resynchronization penalty. A backup would add complexity with no benefit.

:::accuracy
In IS-IS, priority **0 does not make a router ineligible** to be DIS (unlike OSPF). It simply has the lowest priority and can still win if nobody better is present.
:::

**Cisco IOS-XE configuration:**

```
interface GigabitEthernet0/0
 isis priority 100 level-2
```

### Q28: How does IS-IS flood LSPs and keep databases synchronized?

<!-- q: new=true; section=IS-IS Fundamentals -->

**Answer:** Each LSP is identified by **LSP ID** (system ID, pseudonode number, fragment number). A single node can originate up to **256 fragments**. Fragment 00 of pseudonode 00 is the router's own main LSP. Pseudonode LSPs (non-zero pseudonode ID) describe LANs and are originated by the DIS.

**Version comparison** when two copies are received:

- Higher **sequence number** is newer. Sequence numbers are 32 bits.
- With equal sequence numbers, a copy with **remaining lifetime 0** (a purge) is treated as newer. Otherwise the copies are considered identical, and the checksum is used only to detect corruption.

**Aging:** the maximum LSP lifetime is **1200 seconds** and a router refreshes its own LSPs before expiry (Cisco IOS default refresh interval **900 seconds**).

**Reliable flooding differs by link type:**

- **Point-to-point:** when an adjacency comes up, a **CSNP** is sent once. Every LSP is acknowledged with an explicit **PSNP**.
- **Broadcast:** the **DIS multicasts a CSNP periodically** as an implicit acknowledgment. A router that notices a missing or older LSP in the CSNP requests it with a **PSNP**, and a router that sees the DIS holding an older version re-floods its newer one. No per-LSP ACK is sent.

Internally, per-interface flags track what is pending: **SRM** (send routing message) for LSPs to transmit and **SSN** (send sequence number message) for acknowledgments to send.

Triggers: topology or prefix change causes a new LSP with an incremented sequence number. If the LSP content did not change in a way that matters, a refresh still uses the same content with a new sequence number.

### Q29: What is the difference between narrow and wide IS-IS metrics?

<!-- q: new=true; section=IS-IS Fundamentals -->

**Answer:** The original IS-IS metric format is **narrow**; the extended format is **wide**.

| Property | Narrow | Wide |
|---|---|---|
| Interface metric | 6 bits, max **63** | 24 bits, max **16,777,214** |
| Total path metric | 10 bits, max **1023** | 32 bits, max about **4.26 billion** |
| IS reachability TLV | 2 | **22** (extended IS reachability) |
| IP reachability TLV | 128 (internal), 130 (external) | **135** (extended IP reachability) |
| Sub-TLVs (TE, SR) | Not supported | Supported |
| Internal/external distinction | Yes | No (uses up/down bit and tags) |

Why it matters:

- Narrow metrics are too coarse for modern networks, since a 63 maximum per link gives poor path differentiation and a 1023 path ceiling.
- **Traffic engineering, segment routing, multi-topology and prefix tags** all need wide TLVs.
- **Cisco IOS defaults to narrow**, so enable it with `metric-style wide`. The default interface metric is **10** regardless of bandwidth.
- Routers that understand only one format cannot read the other. Use `metric-style transition` temporarily, which sends and accepts both, during migrations.

**Cisco IOS-XE configuration:**

```
router isis CORE
 metric-style wide
interface GigabitEthernet0/0
 isis metric 100
```

Unlike OSPF there is no automatic bandwidth-based cost on most platforms, so you must assign metrics deliberately, usually through a design standard.

### Q30: How does route leaking from L2 to L1 work, and how do the attached bit and default route fit in?

<!-- q: new=true; section=IS-IS Advanced and Design -->

**Answer:** By default L1 routers know only intra-area prefixes. An **L1/L2** router sets the **attached (ATT) bit** in its L1 LSPs when it has an L2 adjacency to a different area. L1 routers then install a **default route 0.0.0.0/0** toward the nearest attached L1/L2 router, by SPF distance within L1.

Consequences:

- It is **simple and small**, but an L1 router chooses the **closest exit**, which may give suboptimal routing toward other areas.
- Services needing specific routes break with defaults alone. For example **MPLS LDP** needs an exact IGP route to remote loopbacks, so loopbacks (and segment routing prefix SIDs) must be leaked into L1.

**Route leaking** redistributes selected L2 routes into L1. Leaked routes carry the **up/down bit** so an L1/L2 router will not send them back up to L2, preventing loops.

**Cisco IOS-XE configuration:**

```
access-list 10 permit 10.255.0.0 0.0.255.255
router isis CORE
 redistribute isis ip level-2 into level-1 distribute-list 10
```

**Junos configuration:**

```
set policy-options policy-statement L2-TO-L1 term 1 from protocol isis
set policy-options policy-statement L2-TO-L1 term 1 from level 2
set policy-options policy-statement L2-TO-L1 term 1 to level 1
set policy-options policy-statement L2-TO-L1 term 1 then accept
set protocols isis export L2-TO-L1
```

**Common mistakes:** leaking everything (defeating the hierarchy), forgetting wide metrics (needed for large metrics and extended features), and relying on the attached bit when the L1/L2 router has lost its real path to the backbone.

### Q31: What is the IS-IS overload bit and when do you use it?

<!-- q: new=true; section=IS-IS Advanced and Design -->

**Answer:** The **overload (OL) bit** is a flag in the LSP header. A router that sets it tells others "do not use me for **transit** traffic". Other routers exclude it from their SPF as an intermediate hop, but still reach its **directly connected prefixes** and loopback.

**Uses:**

- **Maintenance:** set overload before reloading or upgrading a router, so traffic drains gracefully before the failure.
- **Startup:** hold overload for a period, or until BGP has converged, so the router does not attract transit traffic before its BGP and forwarding tables are ready. This avoids black-holing.
- **Resource protection:** an IS-IS router that cannot store the whole LSP database (memory exhausted) is required to set overload, since its view is incomplete.

**Cisco IOS-XE configuration:**

```
router isis CORE
 set-overload-bit on-startup wait-for-bgp
```

`set-overload-bit` alone sets it immediately and until removed.

**Junos configuration:**

```
set protocols isis overload timeout 300
```

Details: the bit is per level. Routes to prefixes behind the overloaded router are lost for other nodes, which is the intended effect. Because it is a protocol-native drain mechanism with no metric changes, it is simpler than adjusting costs, and it is a staple of service provider maintenance procedures.

### Q32: How is IS-IS authentication implemented?

<!-- q: new=true; section=IS-IS Advanced and Design -->

**Answer:** IS-IS authentication is applied at **two scopes**:

- **Hello (IIH) authentication**, per interface and level. A mismatch **prevents the adjacency** from forming.
- **LSP and SNP authentication**, per level and applied under the routing process (area password for L1, domain password for L2). A mismatch **does not break the adjacency** but the LSPs and sequence number PDUs are rejected, so the database is silently incomplete.

**Types:** clear text (insecure), **HMAC-MD5**, and **HMAC-SHA** family (RFC 5310, for example SHA-256), the latter being the recommended modern option. Key chains support lifetimes for rollover, and require accurate time.

**Cisco IOS-XE configuration:**

```
key chain ISIS-KEYS
 key 1
  key-string UseAStrongSecretHere
router isis CORE
 authentication mode md5 level-2
 authentication key-chain ISIS-KEYS level-2
interface GigabitEthernet0/0
 isis authentication mode md5 level-2
 isis authentication key-chain ISIS-KEYS level-2
```

**Troubleshooting insight:** if adjacencies are Up but routes are missing, check LSP authentication first. The neighbor appears healthy because hellos pass, but databases do not sync. Look for authentication failure counters or log messages, and compare `show isis database` between routers.

**Design considerations:**

- Use the same scheme on all routers in a level.
- Plan the rollover with overlapping keys.
- Authentication protects against rogue routers but, because IS-IS is not routed over IP, the attack surface is already limited to the local segment.

### Q33: How does IS-IS support IPv6, and what is multi-topology?

<!-- q: new=true; section=IS-IS Advanced and Design -->

**Answer:** IS-IS carries IPv6 with new TLVs (**232** IPv6 interface address, **236** IPv6 reachability) and the NLPID for IPv6. No new protocol instance is needed, so one process can handle both families.

**Single topology (default):** IPv4 and IPv6 share **one SPF and one set of metrics**. This is simple but requires every IS-IS interface to be enabled for **both** families. If a link supports only IPv4, IPv6 traffic computed over it is black-holed, because the topology is common.

**Multi-topology (MT, RFC 5120):** separate topologies and SPF runs are used per address family. IPv4 stays in the default topology (MT ID 0), and IPv6 unicast uses **MT ID 2** (TLVs 222, 235 and 237). Benefits:

- IPv4-only or IPv6-only links and routers can coexist.
- Different metrics per family, so different paths if needed.
- Safe incremental IPv6 deployment in a core that is already running IPv4.

**Requirements:** **wide metrics** are mandatory for MT and all routers in the area should be consistently configured.

**Cisco IOS-XE configuration:**

```
router isis CORE
 net 49.0001.1921.6800.1001.00
 metric-style wide
 address-family ipv6
  multi-topology
 exit-address-family
interface GigabitEthernet0/0
 ip router isis CORE
 ipv6 router isis CORE
```

**Common mistake:** enabling MT on only some routers, which makes the routers disagree on which topology carries IPv6 and breaks reachability. Roll it out consistently.

### Q34: How is IS-IS used in service provider and data-center networks?

<!-- q: new=true; section=IS-IS Advanced and Design -->

**Answer:** **Service providers** have favored IS-IS for decades for the following reasons:

- It runs at **Layer 2**, independent of IP addressing, so it is less exposed to IP-level errors or attacks and works before IP is configured on a link.
- **TLV extensibility** let new features (traffic engineering, multi-topology, segment routing, flex-algo) be added without redesigning the protocol.
- It scales well with flat **L2-only** designs, or a modest L1/L2 hierarchy for large regional networks.
- The DIS and pseudonode concept is rarely needed because core links are **point-to-point**.

**Data-center and overlay uses:**

- **Cisco FabricPath** and **TRILL** use IS-IS to distribute switch IDs and compute multi-path trees in Layer 2 fabrics.
- **Cisco OTV** uses IS-IS as its overlay control plane to advertise MAC reachability between sites.
- **IEEE 802.1aq (SPB)** uses IS-IS.
- **Cisco ACI** uses IS-IS for fabric infrastructure reachability.
- Proposals such as **OpenFabric** adapt IS-IS to large Clos fabrics with optimized flooding, as an alternative to BGP-only underlays.

**Design considerations:**

- Mixed use cases favor IS-IS because one protocol can carry IP, MAC and label information.
- Staff familiarity is the main drawback. Many enterprises have little IS-IS experience and CLNS addressing feels foreign.
- Tooling and vendor support for IS-IS in campus is thinner than for OSPF.

In new data centers, eBGP underlays and IS-IS or OSPF underlays are all viable. IS-IS is chosen when the platform already uses it for the overlay or when SR is planned.

### Q35: How does IS-IS support Segment Routing, and what is TI-LFA at a conceptual level?

<!-- q: new=true; section=IS-IS Advanced and Design -->

**Answer:** **Segment Routing (SR)** uses source-routed paths built from **segments** (SIDs). IS-IS distributes the SR information, so no separate label distribution protocol (LDP or RSVP-TE) is needed.

**What IS-IS advertises:**

- **Prefix SIDs** (sub-TLVs in extended IP reachability): a globally meaningful identifier for a node loopback, derived from an index into the **SRGB** (SR Global Block).
- **Adjacency SIDs** (sub-TLVs in extended IS reachability): locally significant identifiers for a specific link.
- The SRGB and SR capabilities in the router-capability TLV. A common Cisco default block is 16000 to 23999.
- The same mechanisms can carry **SRv6 locators** and **Flexible Algorithm** definitions for constrained paths.

**Cisco IOS-XR configuration (SR-MPLS in IS-IS):**

```
router isis CORE
 is-type level-2-only
 net 49.0001.0000.0000.0001.00
 address-family ipv4 unicast
  metric-style wide
  segment-routing mpls
 !
 interface Loopback0
  address-family ipv4 unicast
   prefix-sid index 1
```

**TI-LFA (Topology-Independent Loop-Free Alternate):** a **fast reroute** technique. The router precomputes, for each destination, a backup path based on the **post-convergence topology** (the path that would be used after the failure). The **P-space** is the set of nodes the protecting router can reach without crossing the failed link, and the **Q-space** is the set of nodes that can reach the destination without crossing it. If they do not overlap, the backup is built by pushing a short **SID list** to steer around the gap.

- It gives **sub-50 ms** repair target for link, node or SRLG failures.
- It has **100 percent coverage** in many topologies, unlike classic LFA or remote LFA.
- Because the backup is the post-convergence path, it avoids the transient congestion of ordinary backup paths.

TI-LFA is enabled per interface and address-family on the router (the exact keywords vary by release). Micro-loop avoidance complements it when the IGP reconverges.

### Q36: How do you tune IS-IS for fast convergence?

<!-- q: new=true; section=IS-IS Advanced and Design -->

**Answer:** Convergence time is the sum of failure detection, LSP generation and flooding, SPF and route computation, and FIB update.

**Techniques:**

- **BFD** for fast failure detection on links, usually 50-300 ms intervals depending on platform.
- **Point-to-point link type** on Ethernet core links: removes DIS election and pseudonode overhead.
- **LSP generation throttling** (initial wait, secondary wait, maximum wait): the first event is processed quickly, and repeated events back off exponentially to protect the CPU.
- **SPF throttling** with the same exponential backoff logic.
- **PRC (Partial Route Calculation):** when only a prefix changes and the topology does not, only the affected routes are recomputed instead of running full SPF.
- **iSPF (incremental SPF):** recalculates only the affected portion of the tree. The gain on modern CPUs is small and it is not always supported.
- **LSP flooding and pacing tuning**, and prioritizing IS-IS packets in QoS or CoPP.
- **Fast reroute** (LFA, rLFA or TI-LFA) to cover the time until reconvergence completes.

**Cisco IOS-XE configuration:**

```
router isis CORE
 spf-interval 5 50 200
 prc-interval 5 50 200
 lsp-gen-interval 5 50 200
 ispf level-1-2
interface TenGigabitEthernet0/0/0
 isis network point-to-point
 isis bfd
```

The three numbers are maximum wait in seconds, initial wait in milliseconds and secondary wait in milliseconds.

**Common mistakes:** very short timers combined with unstable links causing SPF storms, large flat areas with heavy churn, and BFD set more aggressively than the platform can support.

### Q37: How would you design the IS-IS hierarchy for a large service provider network?

<!-- q: new=true; section=IS-IS Advanced and Design -->

**Answer:** **Scenario:** a national provider with a core and 30 regional PoPs must choose between a flat L2 network and a multi-area L1/L2 hierarchy.

**Option A, flat L2-only:**

- Single level, every router in the backbone. Simplest operations, fully optimal routing, all loopbacks visible so MPLS and SR work without leaking.
- Scales to thousands of nodes on current hardware when prefix churn is controlled. Limits are SPF time, LSP database size and flooding load.

**Option B, L1/L2 hierarchy:**

- Each PoP or region is an **L1 area**, with L1/L2 routers at its edge connecting to a **L2 core**.
- Smaller databases and SPF in the access, and summarization at area borders.
- Cost: **suboptimal routing** via the nearest attached router, and the need for **leaking** of loopbacks into L1 for MPLS LDP, BGP next-hop resolution or SR prefix SIDs. Operations become more complex.

**Design considerations:**

- Start flat unless a real scaling limit exists. Many large providers do.
- If a hierarchy is needed, keep **L1/L2 routers redundant** (at least two per area) and ensure the L2 backbone is contiguous.
- Use **wide metrics**, consistent metric policy and **overload** procedures for maintenance.
- Keep summarization in mind: L1 to L2 summaries hide detail but reduce failure visibility for BGP next-hops.

**Common mistakes:** placing the L2 backbone across a single link with no redundancy, leaking too much, and relying on the attached-bit default in an MPLS network without leaking loopbacks.

### Q38: An IS-IS adjacency will not come up or is stuck in Init. How do you troubleshoot?

<!-- q: new=true; section=IS-IS Troubleshooting -->

**Answer:** Check in this order, since there is no IP-layer dependency to rely on.

**Checklist:**

- **Interface and circuit:** interface up/up, IS-IS enabled on it (`ip router isis <tag>` on IOS) and the right circuit type. Check `show clns interface` or `show isis interface`.
- **Levels and areas:** apply the adjacency matrix. Two L1-only routers with different area addresses will never form an adjacency. An L1-only router facing an L2-only router never forms one either.
- **System ID:** must be unique and the same length.
- **Authentication:** mismatch on hellos blocks the adjacency.
- **MTU:** IS-IS pads hellos to the full interface MTU, so a mismatch causes the larger-MTU side's padded hellos to be dropped by the smaller side. The result is one-way hellos and a neighbor stuck in **Init**. Fix the MTU. Hello padding can be disabled with `no isis hello padding` on the interface as a diagnostic or workaround, but correcting the MTU is the real fix.
- **Link-type mismatch:** one side configured point-to-point and the other broadcast.
- **Filtering:** Layer 2 ACLs or devices that drop CLNS frames. Plain IPsec tunnels carry only IP, so IS-IS needs GRE inside.

**Cisco IOS-XE commands:**

```
show isis neighbors
show clns neighbors detail
show clns interface GigabitEthernet0/0
debug isis adj-packets
```

**Junos commands:** `show isis adjacency detail`, `show isis interface`.

Init on one side and no entry on the other means hellos go one way. Then examine the Layer 2 path, MTU and filters.

### Q39: IS-IS adjacencies are Up but routes are missing. What do you check?

<!-- q: new=true; section=IS-IS Troubleshooting -->

**Answer:** An Up adjacency only proves hellos work. Missing routes point to the LSP database, TLV handling or the SPF/RIB step.

**Checks:**

- **Metric style mismatch:** if one router sends only narrow TLVs and a neighbor accepts only wide (or the reverse), adjacency stays Up but prefixes and links are ignored. Compare `show isis` or `show running-config | section isis` for `metric-style`. Use `transition` during migration.
- **LSP authentication mismatch:** hellos pass, LSPs and SNPs are rejected. Compare databases between routers.
- **Level issues:** a prefix that exists only in L2 is invisible to an L1-only router unless it is **leaked** or an **attached bit** default exists. Confirm the L1/L2 router has an L2 adjacency to another area, so it sets ATT.
- **Interface not advertised:** the loopback or LAN interface is not enabled for IS-IS (`ip router isis`) or is missing from the process; use passive on interfaces you want advertised but with no adjacency.
- **Overload bit** set on a transit router.
- **Filtering or leaking policy** removing prefixes.
- **RIB selection:** another protocol with lower AD (IS-IS is **115** on Cisco) holds the route.

**Cisco IOS-XE commands:**

```
show isis database
show isis database detail
show isis topology
show ip route isis
```

In the database output, the **ATT/P/OL** column shows the attached, partition and overload bits for each LSP. Use `detail` to confirm the TLV with the missing prefix is actually present and to read its metric.

### Q40: IS-IS shows frequent SPF runs or LSP churn, or you suspect a duplicate system ID. How do you investigate?

<!-- q: new=true; section=IS-IS Troubleshooting -->

**Answer:** Constant SPF activity means some LSP keeps changing. Find who is originating it and why.

**Cisco IOS-XE commands:**

```
show isis lsp-log
show isis spf-log
show isis database detail
show isis hostname
```

- `show isis lsp-log` shows recent LSP changes and what triggered them. `show isis spf-log` shows each SPF run, its trigger (for example a new LSP from a given system or an adjacency change) and duration.
- In `show isis database`, repeatedly check the **sequence number** of an LSP. A number rising rapidly across successive runs, or an LSP lifetime that never ages normally, indicates a flapping interface, unstable prefix or competing originators.

**Duplicate system ID:** two routers with the same system ID each regenerate the other's LSP with a higher sequence number. Symptoms are a database that thrashes, sequence numbers racing upward, and routes appearing and disappearing for both nodes. The dynamic hostname mapping may show the conflicting names. Confirm by comparing the NETs on suspected devices, and fix by assigning unique IDs. The common cause is cloned configurations.

**Junos commands:** `show isis spf log`, `show isis database extensive`, `show isis statistics`.

**Other causes of churn:**

- An interface flapping or an unstable external prefix redistributed into IS-IS.
- Redistribution loops between protocols.
- Hold-down or throttle timers set too low, so every event triggers a full computation.

Fix the source first. Throttling timers only limit the damage.

### Q41: Which show commands do you use for IS-IS troubleshooting on Cisco and Junos?

<!-- q: new=true; section=IS-IS Troubleshooting -->

**Answer:** The same questions apply on every platform: are neighbors up, is the database complete, did SPF compute the route, and is the route in the RIB?

| Question | Cisco IOS-XE | Cisco IOS-XR | Junos |
|---|---|---|---|
| Neighbors and adjacency state | `show isis neighbors`, `show clns neighbors` | `show isis neighbors`, `show isis adjacency` | `show isis adjacency` |
| Interfaces, circuit type, level | `show clns interface` | `show isis interface` | `show isis interface` |
| Link-state database | `show isis database`, `show isis database detail` | `show isis database detail` | `show isis database`, `show isis database extensive` |
| SPF tree and routes | `show isis topology`, `show ip route isis` | `show isis route`, `show isis topology` | `show isis route`, `show route protocol isis` |
| SPF activity | `show isis spf-log` | `show isis spf-log` | `show isis spf log` |
| Hostname mapping | `show isis hostname` | `show isis hostname` | `show isis hostname` |
| Counters | `show isis statistics` | `show isis statistics` | `show isis statistics` |

Interpretation tips:

- In a database listing, an asterisk marks the local router's LSPs. A pseudonode LSP has a non-zero pseudonode number, for example `R1.01-00`.
- **ATT/P/OL** flags: attached, partition-repair, overload.
- Narrow versus wide TLVs appear in `detail` or `extensive` output, so you can verify metric style and see leaked routes by their up/down bit.
- For packet-level issues use `debug isis adj-packets` and `debug isis update-packets` on Cisco, or trace options in the Junos IS-IS protocol configuration, and limit the scope as these generate heavy output.

Always confirm the **same LSP ID** has the same sequence number on two routers. A mismatch that persists indicates a flooding or authentication problem.

### Q42: Scenario: you must migrate a live IS-IS network from narrow to wide metrics. How do you do it safely?

<!-- q: new=true; section=IS-IS Troubleshooting -->

**Answer:** **Scenario:** a provider with 200 routers, still on Cisco default **narrow** metrics, wants to use segment routing, traffic engineering and metrics above 63. A direct change on some routers while others stay narrow would partition routing visibility.

**Why it is risky:** a router sending only wide TLVs and a neighbor reading only narrow TLVs will keep the adjacency up, but each ignores the other's links and prefixes. Routing breaks silently.

**Procedure:**

1. **Inventory** software to confirm every router supports wide metrics, and take a baseline of routes and database (`show isis database detail`).
2. Configure `metric-style transition` on **all** routers, in small batches with checks between them. Transition mode sends and accepts both formats. In a stable state it changes no path selection, as long as the metric values are unchanged.
3. Verify that all routers see both TLV types and that route counts match the baseline.
4. Change to `metric-style wide` router by router. Because every router still accepts both formats until the last narrow sender is gone, there is a short mixed state that is safe.
5. Only after every router is wide, assign **new metric values** greater than 63 (a standard based on link speed or latency), preferably one link at a time with before-and-after path checks.
6. Re-check route leaking policies and any redistribution into IS-IS.

**Common mistakes:** changing metrics and metric style in one step, forgetting an old router or a lab device, and leaving transition on indefinitely, which doubles the TLV content and LSP size.

### Q43: Compare EIGRP, OSPF and IS-IS. When would you choose each?

<!-- q: new=true; section=Comparison and Scenarios -->

**Answer:** All three converge quickly when designed properly; the differences lie in operations, openness and extensibility.

| Aspect | EIGRP | OSPF | IS-IS |
|---|---|---|---|
| Algorithm | DUAL (advanced distance-vector) | SPF (link-state) | SPF (link-state) |
| Transport | IP protocol 88 | IP protocol 89 | Directly over Layer 2 (CLNS) |
| AD (Cisco) | 90 internal, 170 external | 110 | 115 |
| Hierarchy | None built in (stubs and summaries) | Areas, backbone area 0 | L1 / L2, boundary on links |
| Metric | Bandwidth + delay (wide metric in named mode) | Cost from reference bandwidth | Manually set (default 10) |
| Unequal-cost multipath | **Yes** (variance) | No | No |
| Multi-vendor | Limited (RFC 7868 exists, features are Cisco) | Universal | Broad (strong in SP) |
| IPv6 | Separate instance or address-family | OSPFv3 | Same process, single or multi-topology |
| Extensibility | Moderate | LSA types, Opaque LSAs | **TLVs**, easiest to extend |

Choose:

- **EIGRP:** a Cisco-only enterprise, especially WAN or DMVPN with many branches and simple operations, or where unequal-cost sharing is valued.
- **OSPF:** the default for multi-vendor enterprise and campus, broad skill base, and rich area types.
- **IS-IS:** service provider cores, large flat L2 designs, networks adopting segment routing or TE, and fabrics using IS-IS-based overlays.

Junos uses different default preferences (OSPF internal 10, IS-IS L1 15 and L2 18), so AD comparisons are vendor-specific.

### Q44: Scenario: you are designing the IGP for a new multi-vendor national backbone with MPLS and segment routing. Which protocol do you choose and how do you lay it out?

<!-- q: new=true; section=Comparison and Scenarios -->

**Answer:** **Scenario:** 400 routers from two vendors, 10G to 400G links, MPLS services today, SR-MPLS and TI-LFA planned, IPv4 and IPv6, strict maintenance windows.

**Choice: IS-IS** (OSPFv2/v3 is a defensible alternative) because:

- **EIGRP** is ruled out by multi-vendor requirements.
- IS-IS supports SR, TE, multi-topology, flex-algo and SRv6 through TLVs, with mature interoperability in provider environments.
- A single process carries IPv4 and IPv6.
- It is independent of IP addressing and is robust during bring-up.

**Design:**

- **Flat L2-only** to start. All loopbacks visible so LDP, BGP next-hops and SR prefix SIDs work without leaking. Revisit hierarchy only if SPF or flooding limits are reached.
- **Wide metrics** from day one, metrics assigned from link speed or measured latency in a documented standard.
- **Point-to-point** link type on all core links, no DIS.
- **Multi-topology** for IPv6 if any link is not dual-stack, or single topology if everything is dual-stack.
- **Authentication** with HMAC-SHA key chains and rollover procedure.
- **Overload bit** on startup and in maintenance workflows, with wait-for-BGP for provider edge routers.
- **BFD** plus throttle tuning, **TI-LFA** on all core interfaces, and micro-loop avoidance.
- Unique system IDs from loopback addresses, a consistent area address, and dynamic hostname enabled.

**Follow-up questions:** how would you introduce a regional L1 area later? What changes for LDP-to-SR migration? Which vendor feature gaps (TI-LFA support, flex-algo) need validating in a lab first?

### Q45: Scenario: two companies merge, one running EIGRP and the other OSPF. How do you integrate and what is the long-term protocol plan?

<!-- q: new=true; section=Comparison and Scenarios -->

**Answer:** **Scenario:** Company A runs EIGRP AS 100 with DMVPN to 300 branches. Company B runs OSPF with a campus and data center. They are being interconnected, with overlapping use of some address space.

**Short term: coexistence**

- Connect the networks at **two redundant border routers** and redistribute **one way or two ways with filtering**. Use **route tags** and prefix-lists so routes cannot loop back, and set explicit seed metrics.
- Remember AD: EIGRP external is 170, OSPF is 110. Where both sides learn a prefix from the other protocol, the preferred copy may not be the intended one, so test each case. Prefer **summaries or a default** across the boundary rather than redistributing everything, which also limits EIGRP queries and OSPF LSAs.
- Resolve **overlapping address space** with NAT or renumbering before routes are exchanged.

**Medium term: choose the target** by weighing the following:

- EIGRP serves the branch DMVPN well, especially with stubs, but is Cisco-centric.
- OSPF already exists in the campus and data center and has a multi-vendor future.
- One protocol everywhere reduces operations and redistribution risk.

A common outcome is standardizing on **OSPF** (or BGP at the WAN edge), migrating the EIGRP regions in phases with the parallel-run method (OSPF initially at higher AD than EIGRP, then flipped region by region).

**Common mistakes:**

- Redistributing at multiple points without tags.
- Treating metrics as comparable between protocols.
- Letting the temporary design become permanent.

**Follow-up questions:** how would you protect the EIGRP query domain from the OSPF side? What monitoring shows a redistribution loop early?
