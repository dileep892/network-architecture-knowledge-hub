<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: Why is QoS needed, and how do DiffServ and IntServ differ?

<!-- q: new=true; section=QoS Fundamentals -->

**Answer:** Networks drop, delay and jitter traffic when links become congested. **QoS** does not create bandwidth. It decides **who gets served first and who is dropped** when demand exceeds capacity, protecting latency-sensitive traffic like voice and video and business-critical applications.

**Three models:**

- **Best effort**: no differentiation, FIFO. Simple but no guarantees.
- **IntServ**: per-flow **resource reservation** using **RSVP**. Strong guarantees, but each router maintains per-flow state, so it **does not scale** to large networks. Still used for call admission control in voice/video and in some RSVP-TE contexts.
- **DiffServ**: traffic is grouped into **classes**, marked with a **DSCP**, and every hop applies a **Per-Hop Behavior (PHB)** to each class. State is per-class, not per-flow, so it scales. This is what almost every network uses.

| Aspect | IntServ | DiffServ |
|---|---|---|
| Granularity | Per flow | Per class |
| Signalling | RSVP | None (marking) |
| Scalability | Poor | Good |
| Guarantee | Hard | Statistical, relies on provisioning |

**Impact of congestion:** only when queues build do QoS mechanisms matter; on an idle link markings have no visible effect. QoS also needs **end-to-end consistency**: a single hop with different policy can undo it.

**Common mistake:** treating QoS as a fix for chronic oversubscription; classes still starve if the link is permanently undersized.

### Q2: How are traffic classification and marking done, and what are CoS, IP Precedence, DSCP and TC?

<!-- q: new=true; section=QoS Fundamentals -->

**Answer:** **Classification** identifies traffic (ACLs, existing DSCP/CoS, NBAR application recognition, input interface, protocol). **Marking** writes a value into a header field so downstream devices can classify cheaply.

| Field | Layer | Size | Notes |
|---|---|---|---|
| **CoS / PCP** | L2, 802.1Q tag | 3 bits (0-7) | Lost when crossing a routed hop or untagged link |
| **IP Precedence** | L3 | top 3 bits of ToS | Legacy |
| **DSCP** | L3 | 6 bits (0-63) | Replaces ToS; the lower 2 bits of the byte are **ECN** |
| **MPLS TC** | MPLS shim | 3 bits | Formerly EXP |
| **802.11 UP/WMM** | Wi-Fi | 3 bits | Maps to access categories |

The ToS/Traffic Class byte equals DSCP times 4 plus the 2 ECN bits. For example **EF (46)** equals ToS byte 184 (0xB8).

**Best practices:**

- **Mark as close to the source as possible**, at the trust boundary, and classify by DSCP everywhere else.
- Use few classes (commonly 4 to 8), so troubleshooting stays tractable.
- Map between domains explicitly (for example DSCP to CoS at a switch, DSCP to TC at a PE).

**Cisco IOS-XE configuration:**

```
class-map match-any VOICE
 match dscp ef
policy-map MARK-IN
 class VOICE
  set dscp ef
```

:::accuracy
In MQC, `match dscp` matches both IPv4 and IPv6. `match ip dscp` matches IPv4 only, a frequent cause of IPv6 voice or video falling into class-default.
:::

### Q3: What are the standard PHBs: EF, AF, CS and Default? Give the DSCP values.

<!-- q: new=true; section=QoS Fundamentals -->

**Answer:** A **Per-Hop Behavior** defines how a router treats a marked class.

- **Default (DF/BE)**: DSCP **0**, best effort.
- **Class Selector (CSx)**: backward compatible with IP Precedence; DSCP = x times 8. **CS1=8, CS2=16, CS3=24, CS4=32, CS5=40, CS6=48, CS7=56**.
- **Expedited Forwarding (EF)**: DSCP **46**. Low loss, low latency, low jitter, implemented with a **strict priority** queue plus policing. Used for voice.
- **Assured Forwarding (AFxy)**: four classes (x=1-4) with three **drop precedences** (y=1-3). DSCP = 8x + 2y.

| Class | Low drop (y=1) | Medium (y=2) | High (y=3) |
|---|---|---|---|
| AF1x | AF11 = 10 | AF12 = 12 | AF13 = 14 |
| AF2x | AF21 = 18 | AF22 = 20 | AF23 = 22 |
| AF3x | AF31 = 26 | AF32 = 28 | AF33 = 30 |
| AF4x | AF41 = 34 | AF42 = 36 | AF43 = 38 |

Within an AF class, higher drop precedence is discarded earlier by **WRED** when congestion builds. Higher x classes receive higher scheduling priority only if the operator configures it that way; AF itself only defines relative forwarding.

**Typical mapping:** voice EF, interactive video AF41 (or CS4), call signalling CS3 (Cisco practice) or CS5 (RFC 4594), network control CS6, transactional data AF21, bulk data AF11, scavenger CS1.

:::accuracy
Vendor and RFC recommendations differ: Cisco's classic design uses CS3 for call signalling and CS5 for broadcast video, while RFC 4594 uses CS5 for signalling and CS3 for broadcast video. Pick one scheme and apply it consistently.
:::

### Q4: What is a trust boundary and where should it be placed?

<!-- q: new=true; section=QoS Fundamentals -->

**Answer:** A **trust boundary** is the point in the network where received QoS markings are accepted as valid instead of being reclassified or re-marked. Users can mark their own traffic EF to jump the queue, so markings from untrusted sources must be overwritten.

**Placement:**

- **Ideal**: at the **access switch port**, as close to the source as possible.
- **Conditional trust**: the port trusts markings only if a recognised device (such as a Cisco IP phone, detected by CDP/LLDP) is present; otherwise it treats the port as untrusted. The phone then re-marks or trusts the PC behind it as policy dictates.
- **Untrusted endpoints** (PCs, guest, BYOD): the switch classifies and marks by ACL or application.
- **Servers/data centre**: marked by the owning team or re-marked at the DC access.
- **WAN edge**: the CE re-marks to the **provider's classes**, because the carrier typically honours only a small set of DSCP values and may re-mark everything else to best effort.
- **Wi-Fi**: the AP/controller maps WMM UP to DSCP and vice versa and may restrict what clients can claim.

**Design points:**

- Trust boundaries at routed hops: L2 **CoS is lost**, so rely on **DSCP** end-to-end.
- Policing at ingress prevents a trusted-but-misbehaving device from starving the real priority queue.
- Document the DSCP-to-queue map per platform; hardware queue counts differ (for example 4, 8 or 12 per port).

**Common mistake:** trusting DSCP on all access ports for convenience, which allows any user to mark traffic EF.

### Q5: Compare queuing mechanisms: FIFO, priority queuing, weighted fair queuing.

<!-- q: new=true; section=QoS Fundamentals -->

**Answer:** Queuing only matters when an interface is **congested**. The scheduler decides which queued packet goes next.

| Mechanism | How it works | Weakness |
|---|---|---|
| **FIFO** | Single queue, first in first out. Default on fast interfaces. | No differentiation; bulk flows hurt voice. |
| **PQ (Priority Queuing)** | Strict priority tiers; higher queue always served first. | Lower queues can **starve** if high-priority is unbounded. |
| **Fair queuing / WFQ** | Each flow gets a share of bandwidth; low-volume flows are served promptly, with weights influenced by IP precedence. | Per-flow state, limited class control, no strict priority guarantee. |
| **CBWFQ** | Admin defines classes and a **minimum bandwidth** for each; unused bandwidth is shared. | No strict priority for voice by itself. |
| **LLQ** | CBWFQ plus one (or more) **strict-priority** queue(s). | Priority class must be policed and sized carefully. |

**Related concepts:**

- **Hardware vs software queues**: the physical **transmit ring** is FIFO, so a large ring adds latency ahead of your priority queue; tune it on slow links.
- **Tail drop** occurs when a queue fills; it is blunt and causes **TCP global synchronisation** (addressed by WRED, see the congestion-avoidance question).
- **Serialization delay** matters on slow links: 1500 bytes at 1.544 Mbps takes about 7.8 ms.

**Answer to "what do you use today?"** **CBWFQ with LLQ** is the standard WAN-edge model; **WFQ** is only the fair-share scheduler inside class-default. Modern platforms replace these with hardware schedulers (strict priority, DWRR/WRR) that behave similarly.

### Q6: Explain policing versus shaping, the token bucket, CIR, Bc and Be.

<!-- q: new=true; section=QoS Fundamentals -->

**Answer:** Both enforce a rate limit using a **token bucket**, but they treat excess traffic differently.

- **Policing** measures traffic and **drops or re-marks** excess immediately. It adds no delay, can be applied inbound or outbound, and causes TCP **sawtooth** behaviour.
- **Shaping** **buffers** excess traffic and sends it later, smoothing bursts at the cost of **delay**. It is generally applied **outbound**, for example to match a provider's contracted rate lower than the physical port speed.

**Token bucket terms:**

- **CIR**: committed information rate (bits per second).
- **Bc**: committed burst, bucket depth for conforming traffic.
- **Be**: excess burst, additional tokens allowed for "exceed" traffic.
- **Tc** (time interval) = **Bc / CIR**, and Bc = CIR x Tc.

Example: CIR 2 Mbps and Tc 10 ms gives Bc = 20,000 bits (2,500 bytes).

**Policer flavours:** single-rate two-colour (conform/exceed), **single-rate three-colour** (conform/exceed/violate using Bc and Be), and **two-rate three-colour** (CIR and PIR, as in RFC 2698), allowing markdown rather than drop.

**Cisco IOS-XE configuration:**

```
policy-map POLICE-IN
 class BULK
  police cir 5000000 conform-action transmit exceed-action drop
policy-map SHAPE-OUT
 class class-default
  shape average 10000000
```

**Choosing:** shape toward a lower-rate WAN service (bursts are buffered rather than dropped), police on ingress to enforce a contract or protect a priority class. Excessive shaping buffers add latency, so keep voice in a separate priority class.

### Q7: How does WRED work and what problem does it solve?

<!-- q: new=true; section=QoS Fundamentals -->

**Answer:** With **tail drop**, a full queue discards every new packet. TCP flows lose packets at the same time, back off together and ramp up together, causing **global synchronisation**: the link oscillates between idle and overloaded.

**Random Early Detection (RED)** begins dropping a **small random percentage** of packets as the average queue depth grows, before the queue is full. Different TCP flows slow down at different times, keeping utilisation high and queues short.

**WRED** (weighted RED) uses **different profiles per DSCP or precedence**:

- **Minimum threshold**: below this average depth no packets are dropped.
- **Maximum threshold**: at or above this depth all packets (of that profile) are dropped.
- **Mark probability denominator**: drop probability at the maximum threshold is 1/N.
- Lower-priority markings (for example AF13) have lower thresholds and so are dropped first.

**Important points:**

- WRED works only for **TCP-like responsive traffic**; UDP voice does not slow down. Never apply WRED to the **priority queue**.
- **ECN** lets WRED mark packets (CE) instead of dropping them when both endpoints support ECN.
- The average queue depth uses an **exponential weighting constant**, so short bursts are tolerated.

**Cisco IOS-XE configuration:**

```
policy-map WAN-OUT
 class DATA
  bandwidth remaining percent 30
  random-detect dscp-based
```

**Common mistakes:** enabling WRED in classes full of non-TCP traffic, thresholds left at defaults on high-BDP links, and mixing class DSCPs so profiles do not reflect real priority.

### Q8: Show a typical MQC configuration for a WAN edge and explain each step.

<!-- q: new=true; section=QoS Advanced and Design -->

**Answer:** The **Modular QoS CLI (MQC)** has three building blocks: **class-map** (what), **policy-map** (action) and **service-policy** (where and direction).

**Cisco IOS-XE configuration:**

```
class-map match-any VOICE
 match dscp ef
class-map match-any VIDEO
 match dscp af41 cs4
class-map match-any CRITICAL
 match dscp af21
policy-map WAN-EDGE
 class VOICE
  priority percent 10
 class VIDEO
  bandwidth remaining percent 30
 class CRITICAL
  bandwidth remaining percent 30
 class class-default
  fair-queue
  random-detect dscp-based
interface GigabitEthernet0/0/1
 service-policy output WAN-EDGE
```

**How it works:**

- Classes are evaluated in order; the first match wins; unmatched traffic falls into **class-default**.
- `priority percent 10` creates the **LLQ**. It is implicitly **policed** under congestion to 10% of the interface/shaper rate.
- `bandwidth remaining percent` divides what is left after priority traffic.
- Policies take effect only during **congestion**; counters for queue statistics do not increase on an idle link.

**Design considerations:**

- Apply **output** policies for queuing/shaping and **input** policies for classification, marking or policing.
- On a link faster than the provider's contract, use a **parent shaper** with this as the child (see hierarchical QoS).
- Match **IPv6 too**: `match dscp` handles both families.
- Verify with `show policy-map interface GigabitEthernet0/0/1 output` after generating test traffic.

**Common mistakes:** applying the policy in the wrong direction, a class order that lets a broad ACL steal voice traffic, and attaching a queuing policy to an interface whose real bottleneck is a downstream circuit.

### Q9: What is hierarchical QoS (HQoS) and when do you need it?

<!-- q: new=true; section=QoS Advanced and Design -->

**Answer:** **Hierarchical QoS** nests policies so that a **parent** policy shapes or polices an aggregate rate and a **child** policy schedules classes inside it.

**Why it is needed:** a CE often has a **1 Gbps Ethernet handoff** while the contracted service is 100 Mbps. The interface never sees congestion, so ordinary queuing never engages and the provider drops excess traffic indiscriminately, including voice. A parent **shaper at 100 Mbps** creates artificial congestion on the CE, where the child LLQ/CBWFQ policy makes the drop decisions.

**Cisco IOS-XE configuration:**

```
policy-map CHILD
 class VOICE
  priority percent 10
 class class-default
  fair-queue
policy-map PARENT-100M
 class class-default
  shape average 100000000
  service-policy CHILD
interface GigabitEthernet0/0/1
 service-policy output PARENT-100M
```

**Other hierarchical uses:**

- **Per-VLAN or per-subinterface** shaping for multiple circuits or tenants on one physical port, as on a PE with many customers or a hub with many spokes.
- Three or more levels: port, customer/VLAN, class.
- **Overhead accounting**: the provider counts Layer 2 overhead (Ethernet framing, VLAN tag, sometimes more) so set the shaper slightly below the contracted rate.

**Design considerations:**

- The priority percentage is relative to the **parent shaper**, not the physical port.
- Burst parameters can let short bursts exceed the shaped rate; for strict provider policers, test and tune Bc.
- HQoS support and scale vary by platform (hardware queues limit the number of shaped entities).

### Q10: How does QoS work over tunnels, DMVPN and SD-WAN?

<!-- q: new=true; section=QoS Advanced and Design -->

**Answer:** Encapsulation hides the original packet from the physical interface's classifier, so tunnel QoS needs planning.

**GRE/IPsec behaviour:**

- By default the outer header **copies the inner ToS/DSCP**, so the underlay can still classify by DSCP.
- When the outer policy must classify on **inner fields** (ports, addresses, which IPsec has encrypted) use **QoS pre-classify** (`qos pre-classify` on the tunnel or crypto map on Cisco), which makes the router classify before encapsulating.
- **IPsec anti-replay**: LLQ can reorder packets (voice jumps ahead of data), so the receiver may see sequence numbers outside the replay window and discard packets. Enlarge the **anti-replay window** or avoid reordering heavily.
- Tunnel overhead reduces MTU, so adjust MSS to avoid fragmentation, which hurts voice.

**DMVPN:** the hub has one physical link and many spokes of different speeds. Without **per-tunnel QoS** the hub sends at line rate and overruns slow spokes. Cisco supports per-tunnel shaping using **NHRP groups**: the spoke announces a group name and the hub maps that group to a service policy (`nhrp map group NAME service-policy output POLICY`).

**SD-WAN:** policy is split between **data policy/application-aware routing** (path selection by SLA: loss, latency, jitter) and **localised QoS** (forwarding classes mapped to queues; queue 0 is the low-latency queue in Cisco SD-WAN, with shaping and scheduling per interface). DSCP can be preserved or re-marked per policy.

**Underlay carrier:** remember the provider's class mapping; if the underlay only honours certain DSCPs, re-mark traffic to those on egress.

**Design considerations:** check where markings are applied (before or after encryption), test with realistic voice calls, and monitor per-tunnel drops.

### Q11: Explain the MPLS QoS tunnelling models: uniform, pipe and short-pipe.

<!-- q: new=true; section=QoS Advanced and Design -->

**Answer:** Providers need to apply their own QoS across the core without necessarily altering the customer's DSCP. The three **DiffServ tunnelling models** (RFC 3270) define how the customer's markings interact with the MPLS **TC**.

| Model | Ingress PE | Core | Egress PE | Customer DSCP at delivery |
|---|---|---|---|---|
| **Uniform** | Copies/maps DSCP to TC | Uses TC; may re-mark | **Copies TC back** to DSCP | Can be **changed** by the provider |
| **Pipe** | Provider sets TC independently | Uses TC | Queues on **TC**, then discards TC | **Unchanged** |
| **Short-pipe** | Provider sets TC independently | Uses TC | Queues on the **customer's DSCP** | **Unchanged** |

**How to choose:**

- **Uniform**: when the whole path is one DiffServ domain (for example an enterprise-owned MPLS core).
- **Pipe**: provider-controlled treatment all the way to the CE-facing queue; requires the TC to survive to the egress. Because PHP removes the top label, the egress must receive it with **explicit null**, or the treatment must be applied based on information the egress still has.
- **Short-pipe**: the most common service-provider choice. With PHP the egress PE only sees the IP header (after the VPN label pop), so it naturally schedules by the customer's DSCP towards the CE.

**Cisco IOS-XE configuration (ingress marking):**

```
policy-map PE-INGRESS
 class VOICE
  set mpls experimental imposition 5
```

The CLI keyword still says **experimental** although the field is now the TC.

**Common mistakes:** assuming customer DSCP survives automatically, and forgetting that with only 3 TC bits the provider supports at most 8 classes (usually 3-6 are sold).

### Q12: What network requirements do voice and video impose, and how are they provisioned?

<!-- q: new=true; section=QoS Advanced and Design -->

**Answer:** Real-time media is sensitive to delay, jitter and loss. Common guidelines (ITU-T G.114 and Cisco design guides):

| Traffic | One-way delay | Jitter | Loss |
|---|---|---|---|
| **Voice** | Up to 150 ms is the target; above 400 ms is generally unacceptable (G.114) | Up to 30 ms | Up to 1% |
| **Interactive video** | Up to 150 ms | Up to 30 ms | Up to 1% |
| **Streaming video** | Several seconds, buffered | Not critical | Low |

**Bandwidth:**

- A **G.711** call at 20 ms packetisation carries 160 bytes of payload plus 40 bytes of IP/UDP/RTP headers: 200 bytes x 50 packets per second = **80 kbps** at Layer 3 (more with Layer 2 overhead). **G.729** is about **24 kbps** at Layer 3.
- Voice is **constant rate** and small packets; video is **bursty** and uses large packets, so video needs a bigger burst allowance.

**Provisioning:**

- Put voice in an **LLQ (EF)**, video in its own class (AF4x) with guaranteed bandwidth, signalling in a separate small class.
- A long-standing rule of thumb is to keep **priority traffic under about one third** of link capacity, so data is not starved and queuing delay remains small.
- On slow links (below roughly 768 kbps) use **fragmentation and interleaving** so large packets do not delay voice; serialization of 1500 bytes at 1.544 Mbps is about 7.8 ms.
- Add **call admission control** so extra calls do not degrade every call.

**Common mistakes:** counting only payload bandwidth, ignoring Layer 2 and tunnel overhead, and putting video into the strict-priority queue without sizing, which starves other classes.

### Q13: How is QoS applied in the data centre: PFC, ECN and lossless traffic?

<!-- q: new=true; section=QoS Advanced and Design -->

**Answer:** Data-centre traffic mixes **latency-sensitive**, **throughput-heavy** and **loss-sensitive** flows. Storage (FCoE) and **RoCE** (RDMA over Converged Ethernet) need near-**lossless** Ethernet because retransmission is costly.

**Data Center Bridging (DCB) tools:**

- **PFC (Priority Flow Control, 802.1Qbb)**: per-priority **pause** frames let a congested receiver stop one traffic class without halting the entire link.
- **ETS (Enhanced Transmission Selection, 802.1Qaz)**: bandwidth allocation between traffic classes.
- **DCBX**: negotiates DCB capabilities between neighbours.
- **ECN (RFC 3168)**: switches mark **CE** in the IP header when queues pass a threshold instead of dropping, so endpoints slow down. RoCEv2 uses it (DCQCN) to reduce PFC use.

**Design considerations:**

- Use **ECN first and PFC as a safety net**: pause everywhere can cause **head-of-line blocking**, **PFC storms** and in worst cases **deadlock** in loops.
- In routed (L3) fabrics, VLAN tags are not present on every hop, so **DSCP-based PFC** is preferred over CoS-based.
- Need **buffer headroom** that depends on cable length and speed, and consistent configuration end-to-end including NICs.
- Microbursts and incast (many senders to one receiver) are the main cause of loss; shallow buffers need tuned thresholds and sometimes **WRED/ECN** profiles.
- Enable **PFC watchdog** features where available to break stuck pause states.

**Troubleshooting:** check per-queue drops, pause frame counters, ECN marked counters, and verify that the same priority is lossless on all hops.

### Q14: How do you troubleshoot QoS with show policy-map interface?

<!-- q: new=true; section=QoS Advanced and Design -->

**Answer:** The key command on Cisco IOS-XE is `show policy-map interface <interface> [input | output]`. For each class it displays **matched packets/bytes, offered rate, drop rate**, and for queuing classes the queue depth, packets discarded (**tail drops**), and WRED random/tail drops. The priority class also reports its policing counters.

**Troubleshooting steps:**

1. **Is the policy attached** in the correct direction and on the right interface or sub-interface (`show running-config interface`)?
2. **Is traffic matching the class?** If a class shows zero matches while traffic is flowing, check the real DSCP on the wire (packet capture), classification order, ACLs, `match ip dscp` versus `match dscp`, and whether encapsulation hides the marking.
3. **Is there congestion?** Queuing statistics only change when queues build. Compare offered rate with the shaper/interface rate.
4. **Where are the drops?** Class drops mean your policy is working as designed or under-provisioned; `show interfaces` output drops or hardware queue drops mean the bottleneck is elsewhere.
5. **Priority policing drops**: the LLQ is policed during congestion, so voice drops here mean the class is under-sized.
6. **Parent/child**: check the parent shaper's rate and queue counters.
7. **Remarking**: capture on both sides to see whether DSCP is changed along the path.

**Common causes of "QoS not working":**

- Marking applied after the congested hop.
- Provider ignoring or re-marking your DSCP.
- Bursts exceeding provider policers (add a shaper).
- Wrong **trust** setting on a switch port so values are rewritten to 0.
- Software queues are fine but the hardware **transmit ring** is large.

### Q15: How does LLQ work, and what are the pitfalls of CBWFQ and strict priority?

<!-- q: new=true; section=QoS Advanced and Design -->

**Answer:** **CBWFQ** guarantees each class a **minimum share** of bandwidth. **LLQ** adds a **strict-priority queue** for delay-sensitive traffic so that voice leaves the interface immediately after the packet being serialised.

**How LLQ behaves:**

- The priority class is served first, **but is policed** to its configured rate whenever the interface is congested, preventing starvation of other classes. When there is no congestion, it may exceed the rate.
- `priority percent` and `priority` (kbps) express the rate. Newer platforms support **multi-level priority** (level 1 and level 2) so that, for example, voice precedes video.
- `bandwidth` (absolute or percent) guarantees minimums; `bandwidth remaining percent` divides leftover capacity after priority traffic.

**Design considerations:**

- Keep the total priority share modest, a common rule is no more than around a third of the link.
- A class cannot get what the parent shaper does not provide; priority percentages are relative to the parent.
- Do not combine `priority` with WRED in the same class; WRED is for TCP-like traffic.
- Large `bandwidth` guarantees do not limit a class, since unused capacity is shared. If you need a **ceiling**, add a shaper or policer.

**Common mistakes:**

- Mixing `bandwidth percent` and `bandwidth remaining percent` in a single policy, which is generally not permitted on the same level.
- Putting unmarked or untrusted traffic into the priority class so anyone can steal it.
- Forgetting the Layer 2 overhead in rate calculations.
- Ignoring the **transmit ring** and hardware queue that delay the LLQ on slow links.

**Follow-up:** how would you protect the priority queue from an attacker sending EF-marked traffic? (Police EF at ingress, and re-mark on untrusted ports.)

### Q16: Describe the main IPv6 address types and special prefixes.

<!-- q: new=true; section=IPv6 Fundamentals -->

**Answer:** IPv6 has **unicast, multicast and anycast**. There is **no broadcast**; multicast replaces it.

| Type | Prefix | Notes |
|---|---|---|
| **Global unicast (GUA)** | 2000::/3 | Internet routable |
| **Link-local** | fe80::/10 (in practice fe80::/64) | Required on every interface; used by NDP and routing protocol next hops |
| **Unique local (ULA)** | fc00::/7, in practice **fd00::/8** | Private addressing with a random 40-bit global ID (RFC 4193) |
| **Multicast** | ff00::/8 | Includes scope bits (link-local ff02, site, global) |
| **Loopback** | ::1/128 | Local host |
| **Unspecified** | ::/128 | Source used during DAD |
| **Documentation** | 2001:db8::/32 | Examples only |
| **IPv4-mapped** | ::ffff:0:0/96 | Representation in dual-stack sockets |
| **NAT64 well-known** | 64:ff9b::/96 | Translation prefix |

**Important multicast addresses:** **ff02::1** all nodes, **ff02::2** all routers, **ff02::5/6** OSPFv3 routers and DRs, **ff02::a** EIGRP, **ff02::1:2** DHCPv6 relay agents and servers, and the **solicited-node** multicast **ff02::1:ffXX:XXXX** (formed from the last 24 bits of the unicast address) used for neighbour discovery.

**Anycast:** same address on multiple nodes, the nearest one answers (for example DNS roots, anycast RPs). It is syntactically a unicast address.

**Key points:** an interface typically has multiple addresses (link-local plus one or more global/ULA), and **source address selection** (RFC 6724) decides which one is used. Link-local addresses need an **outgoing interface** specified when pinging or routing, since fe80:: repeats on every link.

### Q17: Explain the IPv6 address and header structure, and how EUI-64 and privacy addresses work.

<!-- q: new=true; section=IPv6 Fundamentals -->

**Answer:** An IPv6 address is **128 bits**, written as eight groups of 16 bits in hex. Rules: drop **leading zeros** in a group, and replace one run of all-zero groups with **::** (only once per address). Typically the first **64 bits** are the **network prefix** and the last **64 bits** the **interface identifier (IID)**.

**EUI-64:** the IID can be derived from the MAC by inserting **FFFE** in the middle and **flipping the U/L bit** (the 7th bit of the first byte). Example: MAC 00:1A:2B:3C:4D:5E gives IID **021A:2BFF:FE3C:4D5E**. It exposes the hardware address, so hosts use **privacy** methods:

- **Temporary addresses (RFC 4941)**: random IIDs that rotate, used for outbound connections.
- **Stable opaque IIDs (RFC 7217)**: stable per prefix but not derived from the MAC.

**Header structure:** a fixed **40-byte** header:

- Version, **Traffic Class** (DSCP + ECN), **Flow Label** (20 bits), Payload Length, **Next Header**, **Hop Limit**, source and destination (16 bytes each).

Versus IPv4:

- **No header checksum** (relies on L2 and L4), faster processing.
- **No fragmentation by routers**; only the source fragments (using an extension header).
- Options moved into **extension headers**.
- Hop Limit replaces TTL.

**Design considerations:** IPv6 has a minimum link MTU of **1280 bytes**, and lower layers must support that. The /64 boundary is assumed by SLAAC, so do not use longer prefixes on host subnets.

### Q18: How do SLAAC, DHCPv6 and Router Advertisements work together?

<!-- q: new=true; section=IPv6 Fundamentals -->

**Answer:** **Router Advertisements (RA)** are the control channel for host configuration. Routers send RAs periodically to **ff02::1** (Cisco default max interval is 200 seconds) and answer **Router Solicitations**.

An RA carries:

- The **default router** (with router lifetime, 1800 seconds by default on Cisco).
- **Prefix Information Option (PIO)** with the prefix, valid/preferred lifetimes (Cisco defaults 30 days and 7 days), the **L flag** (on-link) and **A flag** (autonomous, allows SLAAC).
- **M flag** (managed: use DHCPv6 for addresses) and **O flag** (other: use DHCPv6 for options such as DNS).
- Optional **RDNSS/DNSSL** (RFC 8106) to deliver DNS without DHCPv6.
- MTU and router preference options.

| Mode | Flags | Behaviour |
|---|---|---|
| **SLAAC** | A=1, M=0, O=0 | Host builds its own address; DNS via RDNSS |
| **SLAAC + stateless DHCPv6** | A=1, O=1 | Address from SLAAC; DNS from DHCPv6 |
| **Stateful DHCPv6** | M=1 (and A=0 if no SLAAC) | Server assigns address and tracks leases |

DHCPv6 uses **UDP 546 (client) and 547 (server/relay)** with Solicit/Advertise/Request/Reply, and it supports **prefix delegation (IA_PD)**. DHCPv6 does **not** supply the default gateway; that always comes from the RA.

**Cisco IOS-XE configuration:**

```
ipv6 unicast-routing
interface GigabitEthernet0/0
 ipv6 address 2001:db8:10:1::1/64
 ipv6 nd other-config-flag
```

**Common mistakes:** forgetting `ipv6 unicast-routing` (router does not send RAs), expecting Android devices to use DHCPv6 (they do not), and rogue RAs from end devices.

### Q19: Describe the Neighbor Discovery Protocol, including NS/NA, RS/RA and DAD.

<!-- q: new=true; section=IPv6 Fundamentals -->

**Answer:** **NDP** (RFC 4861) replaces ARP, ICMP router discovery and redirect, using **ICMPv6** messages:

| Message | ICMPv6 type | Purpose |
|---|---|---|
| **Router Solicitation (RS)** | 133 | Host asks for RAs |
| **Router Advertisement (RA)** | 134 | Prefixes, default router, flags |
| **Neighbor Solicitation (NS)** | 135 | Resolve L2 address, DAD, reachability check |
| **Neighbor Advertisement (NA)** | 136 | Reply with the L2 address |
| **Redirect** | 137 | Better first hop |

**Address resolution:** the host sends an NS to the **solicited-node multicast** address of the target, carrying its own source link-layer address option. The target replies with a unicast NA. The result is stored in the **neighbor cache**.

**Neighbor cache states:** **INCOMPLETE, REACHABLE, STALE, DELAY, PROBE**. After a period without confirmation (base reachable time of about 30 seconds), the entry goes STALE and is re-verified when used, a process called **Neighbor Unreachability Detection (NUD)**.

**Duplicate Address Detection (DAD):** before using any unicast address, a host sends an NS with the **unspecified source (::)** to the solicited-node address of the tentative address. If any NA arrives, the address is a duplicate and is not used.

**Security note:** NDP messages must have **hop limit 255**, proving they came from the local link. Routers drop NDP packets with lower values.

**Verification (Cisco IOS-XE):** `show ipv6 neighbors`, `show ipv6 interface GigabitEthernet0/0`. Entries stuck in INCOMPLETE indicate no NA is returned.

### Q20: What are IPv6 extension headers and why do they matter operationally?

<!-- q: new=true; section=IPv6 Fundamentals -->

**Answer:** The base header has a **Next Header** field. Optional information is carried in **extension headers** chained between the base header and the upper-layer header.

Common values:

| Next Header | Meaning |
|---|---|
| 0 | **Hop-by-Hop Options** |
| 43 | **Routing** header |
| 44 | **Fragment** header |
| 50 / 51 | ESP / AH (IPsec) |
| 60 | **Destination Options** |
| 58 | ICMPv6 |
| 6 / 17 | TCP / UDP |
| 59 | No next header |

**Operational points:**

- Only **end hosts** process most extension headers; routers normally look only at the base header. The exception is **Hop-by-Hop**, which every router may have to inspect, so it is often handled in the slow path and dropped or rate-limited by operators.
- **Fragmentation** is done only by the source with the Fragment header. Firewalls and ACLs must reassemble or track fragments; **RFC 7112** requires the first fragment to contain the entire header chain including the upper-layer header, so devices can filter.
- The **Type 0 Routing header (RH0)** was deprecated (RFC 5095) because of amplification attacks. **Segment Routing Header** (routing type 4) is used for SRv6.
- Long header chains can hide Layer 4 information from hardware, defeating ACLs and **RA Guard**.

**Security guidance:** drop unneeded extension headers and unknown types at the edge, rate-limit hop-by-hop, and test that firewalls handle fragments.

**Troubleshooting:** if traffic with extension headers (for example fragments) is dropped by middleboxes, TCP or DNS may fail only for large responses.

### Q21: How do you design an IPv6 addressing plan: /48, /56, /64 and ULA?

<!-- q: new=true; section=IPv6 Fundamentals -->

**Answer:** IPv6 space is abundant, so plan for **clarity and summarisation**, not conservation.

**Typical hierarchy:**

- ISPs/LIRs receive at least a **/32** from a registry.
- **End sites** commonly receive a **/48** (65,536 /64 subnets); home or small sites often receive a **/56** (256 subnets).
- Every LAN gets a **/64**, because SLAAC and many features require it.
- **Point-to-point links**: **/127** (RFC 6164) is recommended on routed links; alternatively reserve a /64 per link but configure /127 to reduce ND exhaustion and ping-pong issues.
- **Loopbacks**: /128.

**Practical plan for a /48:**

| Bits | Use |
|---|---|
| 48-52 (one nibble) | Site, function or region (16 groups) |
| 52-64 | VLAN or subnet ID, for example VLAN 120 as ...:0120::/64 |

Align boundaries on **nibbles** (multiples of 4 bits) for readability and easy reverse DNS delegation, and reserve growth room in each block.

**ULA (fd00::/8):** randomly generated /48 (use a proper random 40-bit global ID, not fd00::/48). Good for internal-only systems and as a stable internal addressing layer. They are **not a substitute** for global addressing for hosts that need Internet access, and using NAT66 is discouraged.

**Provider-independent vs provider-assigned:** PA space changes if you switch ISPs; **PI** space (for example a /48 from the RIR) stays with you and allows multihoming with BGP.

**Common mistakes:** using prefixes longer than /64 on host VLANs, for example /120 (breaks SLAAC and other features), allocating contiguous blocks too tightly, and failing to document a consistent scheme across sites and DCs.

### Q22: What are the main IPv6 first-hop security threats and mitigations, including RA Guard?

<!-- q: new=true; section=IPv6 Advanced and Transition -->

**Answer:** NDP is **unauthenticated by default**, so the first hop is exposed to attacks similar to IPv4 ARP/DHCP abuse, and more.

**Threats:**

- **Rogue RA**: a host (or a Windows machine with Internet Connection Sharing) advertises itself as a router, enabling man-in-the-middle or denial of service.
- **Neighbor cache poisoning / NA spoofing**: forged NAs redirect traffic.
- **ND cache exhaustion**: scanning a /64 forces a router to create thousands of INCOMPLETE entries.
- **DAD denial of service**: an attacker answers every DAD probe so hosts cannot configure addresses.
- **Rogue DHCPv6 servers** and unauthorised prefix delegation.

**Mitigations:**

- **RA Guard (RFC 6105)** on access switch ports: blocks RAs from non-router ports.
- **DHCPv6 Guard** and **ND inspection** / **IPv6 Source Guard** based on a **binding table** built by snooping.
- **ND cache limits** and rate limiting on routers; do not leave huge empty /64s with unbounded ND.
- **SEND** (cryptographic) exists but is rarely deployed.
- Layer 2 controls such as **private VLANs** and port ACLs.

**Cisco IOS-XE configuration (switch):**

```
ipv6 nd raguard policy HOST-POLICY
 device-role host
interface GigabitEthernet1/0/5
 ipv6 nd raguard attach-policy HOST-POLICY
```

**Evasion:** attackers use **fragmentation and extension headers** to hide the ICMPv6 type from simple filters (see RFC 6980 and RFC 7113). Deploy platforms that parse the full header chain and drop fragmented NDP.

**Operations:** run guard features on all access ports, define trusted router ports, and test with a rogue-RA tool before production.

### Q23: Explain IPv6 transition mechanisms: dual stack, tunnelling, NAT64 and DNS64.

<!-- q: new=true; section=IPv6 Advanced and Transition -->

**Answer:** Three families of mechanisms exist.

**1. Dual stack:** hosts and routers run IPv4 and IPv6 in parallel. It is the **preferred** approach. Clients use **Happy Eyeballs (RFC 8305)** to race both families and fall back quickly. Costs: two policies, two routing tables and double the troubleshooting.

**2. Tunnelling:** carries one protocol inside another when part of the path lacks support.

- **6in4/GRE/6rd** (IPv6 over IPv4), and **DS-Lite/MAP** (IPv4 over IPv6) for carriers.
- **6to4, ISATAP and Teredo** are deprecated or obsolete.
- **6PE/6VPE**: IPv6 across an IPv4-only MPLS core, using MP-BGP to exchange IPv6 prefixes with labels (6VPE adds VRFs).

**3. Translation:**

- **NAT64** (RFC 6146) translates IPv6 clients to IPv4 servers, normally with the **well-known prefix 64:ff9b::/96**.
- **DNS64** (RFC 6147) synthesises **AAAA** records from A records by embedding the IPv4 address inside the NAT64 prefix, so IPv6-only clients reach IPv4-only servers transparently.
- **464XLAT**: a client-side translator (CLAT) for apps that use IPv4 literals plus provider NAT64 (PLAT), common in mobile networks.

**Design considerations:**

- IPv6-only access with NAT64/DNS64 shrinks operational overhead and works for most traffic, but it **breaks hard-coded IPv4 literals** and breaks with DNSSEC-validating clients (they cannot validate synthesised answers, unless the resolver is on the host).
- Dual-stack first for servers and edge services, then retire IPv4 internally over time.
- Never rely on tunnelling mechanisms that are difficult to monitor; keep security policies equivalent for both families.

### Q24: Why do IPv6 MTU and PMTUD matter, and which ICMPv6 messages must not be blocked?

<!-- q: new=true; section=IPv6 Advanced and Transition -->

**Answer:** In IPv6 **routers never fragment**. If a packet exceeds the next link's MTU, the router drops it and returns **ICMPv6 Packet Too Big (type 2)**, and the sender reduces its **path MTU** (PMTUD, RFC 8201). The minimum link MTU is **1280 bytes**. If an ACL or firewall blocks type 2, large packets disappear silently: small packets (ping, TCP handshake) work but larger transfers hang, a classic **PMTUD black hole**.

**ICMPv6 that must be permitted (RFC 4890):**

- **Type 1** Destination Unreachable, **Type 2** Packet Too Big, **Type 3** Time Exceeded, **Type 4** Parameter Problem.
- **NDP**: types 133-137 on the local link (hop limit 255).
- **MLD** types 130-132 and 143 for multicast, which NDP depends on (solicited-node groups).
- Echo request/reply (128/129) as policy allows, at least for diagnostics.

:::accuracy
Do not copy the IPv4 habit of dropping "all ICMP". In IPv6 ICMPv6 is part of the control plane (address resolution, PMTUD, RA). Filter by type and scope, not wholesale.
:::

**Tunnels and overlays:** each encapsulation reduces MTU (for example an IPv6-in-IPv4 tunnel typically 1480). Use **MSS clamping** (`ipv6 tcp adjust-mss` on Cisco IOS-XE interfaces) and consistent MTUs. **UDP applications** such as DNS also avoid fragmentation: many resolvers advertise an EDNS buffer of 1232 bytes for this reason.

**Troubleshooting:** ping with increasing sizes (`ping ipv6 ... size 1400`), check for Packet Too Big messages in a capture, and verify that firewalls and load balancers pass ICMPv6 type 2.

**Common mistakes:** fragmenting at the source with no handling by firewalls and assuming IPv4-style DF-bit behaviour.

### Q25: Compare IPv6 routing protocols: OSPFv3, MP-BGP and IS-IS.

<!-- q: new=true; section=IPv6 Advanced and Transition -->

**Answer:** Each major protocol has an IPv6 implementation.

**OSPFv3 (RFC 5340):**

- Runs **per link** rather than per subnet; adjacencies use **link-local** addresses. The router-ID remains a 32-bit value, so IPv6-only routers still need one configured.
- Uses multicast **ff02::5** (all OSPF routers) and **ff02::6** (DRs).
- New LSAs: **Link LSA (type 8)** and **Intra-Area-Prefix LSA (type 9)**; prefixes are separated from topology LSAs.
- Authentication through IPsec or the **authentication trailer** (RFC 7166). **Address families (RFC 5838)** allow OSPFv3 to carry IPv4 too.

**MP-BGP:** uses **AFI 2** (IPv6 unicast). The next hop can be a global address plus a link-local one for directly connected peers. A BGP router-ID is still IPv4-formatted and must be set explicitly on IPv6-only devices.

**IS-IS:** IPv6 support adds **TLV 236** (IPv6 reachability) and **TLV 232** (IPv6 interface address) with NLPID 0x8E. It runs either **single topology** (IPv4 and IPv6 share one SPF and must have identical adjacency topology) or **multi-topology** (separate SPFs, allowing different topologies).

**Cisco IOS-XE configuration:**

```
router ospfv3 1
 router-id 1.1.1.1
 address-family ipv6 unicast
interface GigabitEthernet0/0
 ospfv3 1 ipv6 area 0
```

```
router bgp 65001
 bgp router-id 1.1.1.1
 neighbor 2001:db8:ffff::2 remote-as 65002
 address-family ipv6 unicast
  neighbor 2001:db8:ffff::2 activate
  network 2001:db8:10::/48
```

**Design considerations:** use **/127** on links, summarise at region boundaries, and for static routes via link-local next hops specify the outgoing interface. Prefer the protocol you already operate (OSPFv3 or IS-IS) for the IGP and BGP for external routing.

### Q26: How do you troubleshoot IPv6 connectivity problems?

<!-- q: new=true; section=IPv6 Advanced and Transition -->

**Answer:** Work through **host, first hop, routing, path, and application** layers.

**Troubleshooting steps:**

1. **Host**: does it have a link-local, a global address and a default route? Was the address marked duplicate (DAD failure) or deprecated? Is the **RA** reaching the host (is `ipv6 unicast-routing` enabled, is **RA Guard** dropping it)?
2. **Neighbour resolution**: `show ipv6 neighbors` on the router; INCOMPLETE entries mean NS got no NA. Check VLAN, MLD snooping and any ACL blocking ND.
3. **Routing**: `show ipv6 route`, `show ipv6 ospf neighbor` (or `show ospfv3 neighbor`), BGP summary for the IPv6 family. Missing routes often mean the neighbour is not activated in the IPv6 address family.
4. **Path**: `ping ipv6` and `traceroute ipv6`. Pinging link-local requires specifying the **interface**.
5. **MTU**: look for PMTUD black holes (small pings work, large transfers hang).
6. **DNS/application**: broken AAAA records or unreachable IPv6 can cause slow app startup before **Happy Eyeballs** falls back.

**Pitfalls to remember:**

:::accuracy
On Cisco IOS an IPv6 access list has implicit entries permitting **neighbor discovery** (nd-ns and nd-na) before the final implicit deny. If you add an explicit `deny ipv6 any any` at the end, you also block ND and the interface stops resolving neighbours. Permit ND explicitly first.
:::

- Firewall policy often exists for IPv4 but not for IPv6 (or the reverse), so rules must match.
- Asymmetric routing and **source address selection** (RFC 6724) may choose a temporary or ULA source that the destination cannot return to.
- A different interface address after privacy rotation can confuse logs and ACLs.

**Follow-up:** compare with the IPv4 workflow; the main differences are NDP instead of ARP, RA-driven configuration, and ICMPv6 dependence.

### Q27: Design an enterprise WAN over a provider MPLS L3VPN with voice, video and shared services.

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** An enterprise has 200 branches, two data centres and a headquarters. It buys an MPLS L3VPN from a carrier and also has Internet circuits. It needs segmentation (corporate, guest, payment), voice and video, access to shared services, and fast failover.

**Answer:** Design in layers.

**Architecture perspective:**

- **Segmentation**: three VRFs (CORP, PAYMENT, GUEST). The carrier provides one VPN per segment or VRF-lite/sub-interface handoff per VRF; PAYMENT is isolated with separate RTs.
- **PE-CE routing**: **eBGP** with a unique private ASN per site (or the same ASN per region with **as-override** at the PE). Branch CEs advertise their LANs; DC CEs advertise aggregates and a default route if centralised Internet is used.
- **Shared services**: an **extranet** with an RT exported by the services VRF and imported by CORP. Overlapping prefixes avoided; firewall between segments.
- **Resilience**: dual DC attachments with different local preference by BGP community or **MED**; **BFD** for subsecond failure detection; backup branch path via **DMVPN/IPsec over Internet** with higher administrative cost.

**QoS design:**

- Agree a class model with the carrier (for example 4 to 6 classes: voice, video, critical data, default). Verify the DSCP-to-carrier-class mapping and the **MPLS model** (usually short-pipe).
- On each CE, apply **hierarchical QoS**: parent shaper at the contracted rate, child LLQ for voice (EF), bandwidth for video (AF41) and critical applications, WRED in default.
- Mark at the access trust boundary, re-mark on the CE for the carrier classes.
- Police priority traffic and size it to roughly one third of access bandwidth.

**Common mistakes:** same ASN loops without as-override, using the carrier's best-effort class for video, MTU ignored for IPsec backup paths, and no SLA monitoring.

**Follow-up questions:** how would you add IPv6, and how would you validate the carrier's SLA?

### Q28: Plan an enterprise IPv6 migration with dual stack, security and an MPLS core.

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** A company with campuses, data centres, a cloud presence and an MPLS WAN wants IPv6 within 18 months, with no disruption and the same security posture as IPv4.

**Answer:** Run it as a phased programme.

**Phase 1: assess and design**

- Inventory hardware, OS, applications and security tools for IPv6 support; identify those that fail.
- Obtain address space (a /48 per site cluster or PI /48 plus a ULA /48 for internal-only systems). Build a **hierarchical plan**: nibble-aligned regions, /64 per VLAN, /127 on point-to-point links, /128 loopbacks.
- Define policy for **SLAAC vs DHCPv6**, and DNS (AAAA, reverse zones).

**Phase 2: core and edge**

- Enable **dual stack** in the IGP (OSPFv3 address families or IS-IS multi-topology) and BGP IPv6 address families.
- If the WAN is a provider L3VPN, ask for dual-stack handoffs or VPNv6; inside your own MPLS core use **6PE/6VPE** or SR-MPLS so IPv6 works without upgrading P routers.
- Internet edge: IPv6 BGP with a PI prefix, firewall and DDoS controls.

**Phase 3: access and services**

- Dual stack the data centre and public-facing services first (internet-facing, easiest benefit), then campus/Wi-Fi.
- Apply **first-hop security** (RA Guard, DHCPv6 Guard, ND inspection, ND cache limits).
- Use **NAT64/DNS64** for IPv6-only segments (for example guest or IoT) if IPv4 is to be removed.

**Phase 4: operations**

- Match firewall rules, IPS signatures, logging, monitoring and IPAM for IPv6.
- Test **PMTUD** and ICMPv6 policy end to end.
- Measure traffic share per family; retire IPv4 where it is no longer needed.

**Common mistakes:** treating IPv6 as an afterthought for security (shadow IPv6 on hosts), blocking all ICMPv6, subnetting smaller than /64, and no training for NOC staff.

**Follow-up questions:** how do you validate that IPv6 policy matches IPv4? What would you do about applications with hard-coded IPv4 addresses?
