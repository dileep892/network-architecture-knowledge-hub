<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is the OSPF routing protocol?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** OSPF stands for Open Shortest Path First. It is a link-state routing protocol that uses the Shortest Path First (SPF) algorithm to find the best path between the source and the destination router.

It was developed by Internet Engineering Task Force (IETF).  It was developed as an Interior Gateway Protocol (IGP). A protocol has a primary aim to move the packets within a large autonomous system or routing domain.

It is a network layer protocol.



### Q2: What is the area in OSPF?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** The term “area” refers to a collection of OSPF routers, networks, and links with the same identification for the area. The router in an area has to keep an operational database of the area it is part of.



### Q3: What is the Backbone area?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** The area known as the backbone (Area 0) is the center of an OSPF network. The other areas are linked to it, and all communication between the areas has to pass through it. The entire route between regions is carried out through the backbone region.



### Q4: What is an Autonomous System Boundary Router ASBR?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** An Autonomous System Boundary Router (ASBR) is a type of router that is capable of running multiple protocols. It also acts as a gateway for the routers that are placed outside the OSPF domain and to the routers too that operate on different protocols.

An Autonomous System Boundary Router is capable of importing and translating various protocol routes into OSPF via a process called redistribution.



### Q5: What is a Designated Router (DR)?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** A **Designated Router** (DR) is used to reduce the number of adjacencies created. A DR has the responsibility of distributing the LSAs to all the other routers. In a broadcast network, a DR is chosen, and all the other routers share their DBD to this DR.

In a broadcast network, routers make a request to the DR for an update, to which DR answers with an update.

![Figure 1: DR / BDR on a broadcast segment: DROthers form Full only with DR and BDR.](assets/img/ospf-fig1.webp)



### Q6: How OSPF DR and BDR are elected?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** The election between OSPF DR and BDR takes place in the broadcast network or a multiaccess network. The criteria for the selection are as follows:

- DR is declared on the basis of the router priority. The router with the highest priority becomes the DR.
- However, if both routers have the same priority, then the router with the highest router ID is selected.

Firstly, the loopback address (highest) is taken into consideration. However, if, in any case, the loopback is not configured, then the active IP address on the router interface is taken into consideration, and the highest active IP address takes it.



### Q7: What are the OSPF packet types?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** OSPF uses packets to send and receive requests, ensure delivery of Link-state advertisements and establish & maintain adjacencies. Packets are also used to describe the link-state databases. The OSPF packet types are as follows:

- **Hello** – The Hello packet type is used to discover neighbors, build adjacencies and maintain them.
- **DBD (Database Description)**– is used to determine whether the LSDB between two routers is identical. The DBD is like an overview of LSDB.
- **LSR (Link-state request)** – It is used to request link-state records of a specific type from an OSPF neighbour.
- **LSU (Link-state update)**– This packet sends specific links-state records to those who requested them. This packet is similar to an envelope that has multiple LSAs inside.
- **LSAck (Link-state acknowledgements)**– This packet is used to acknowledge others as OSPF is a very reliable protocol.



### Q8: What are the OSPF network types?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** The default OSPF network type is based on the media used for the connection, and it can be changed independently of the media used. Cisco provides five OSPF network types, as listed in the table below.

| Type | Description | DR/BDR Field OSPF Hellos | Timers |
|---|---|---|---|
| Broadcast | Default setting on OSPF-enabled Ethernet Links | Yes | Hello: 10, Wait: 40, Dead: 40 |
| Non Broadcast | Default setting on OSPF-enabled Frame Relay main interface or Frame Relay multipoint subinterfaces | Yes | Hello: 30, Wait: 120, Dead: 120 |
| Point-to-Point | Default setting on OSPF-enabled Frame Relay Point-to-Point subinterfaces | No | Hello: 10, Wait: 40, Dead: 40 |
| Point-to-Multip oint | Not enabled by default on any interface type. Interface advertised as a host route. Sets the next-hop address to the outbound interface. | No | Hello: 30, Wait: 120, Dead: 120 |
| Loopback | Default setting on OSPF-enabled loop-back interfaces. Interfaces is advertised as a host route(/32) | N/A | N/A |



### Q9: Explain OSPF Virtual Link?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** The term “virtual link” does not refer to a physical connection. In fact, it is an intelligent link that uses the cheapest route connecting both the ABR of the area that is not connected to the backbone region and the backbone ABR of the transit zone.

A virtual adjacency along the link is created and routing data will be exchanged.

![Figure 2: A virtual link stitches a disconnected area to the backbone through a transit area.](assets/img/ospf-fig2.webp)



### Q10: Explain the Stub Area and different types of Stub area?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** Sometimes, we need to control the advertisement of external routes into an area. This area is called the stub area, and Stub areas are not capable of importing routes external to OSPF.

LSAs Type 4 & Type 5 get filtered from the stub areas. ABR injects a default route into that area in place of external routes.

**There are 3 restrictions that** **apply to the OSPF stub area: –**

1. Virtual links are not allowed in the stub area.

2. The stub area is not allowed to be a backbone area.

3. Autonomous System Boundary Routers are not allowed.

**Different types of Stub areas are:**

- **Totally Stubby Area**

Like stub areas, the totally stubby area does not receive type4 and type5 LSA from their ABRs. However, they also do not receive type 3 LSAs, and it allows the advertisement of the internal router in that area.

- **Not-So-Stubby Areas**

The motivation behind NSSA is to allow the OSPF stub area to carry external routes. The external router is imported into OSPF NSSA as Type 7 LSA by ASBR. Now, ABR converts the Type 7 LSA back into Type 5 LSA as Type 7 LSA is not allowed to go into area 0.

- **Totally NSSA**

In Totally NSSA, the Type3 also gets filtered with Type4 & Type5.

These are the best OSPF Interview Questions and Answers for Freshers. Let’s move on and see the advanced OSPF Interview Questions for Experienced Candidates.

Advanced OSPF Interview Questions and Answers

Here is a list of most asked advanced OSPF Interview Questions and Answers.

![Figure 3: Area types and which LSAs each one accepts.](assets/img/ospf-fig3.webp)



### Q11: Can you filter the routes using the distribute-list in/out of the command in OSPF?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** OSPF supports distributing list instructions, but only under certain conditions. It differs from distance vector routing protocols such as the Routing Information Protocol and the Enhanced Interior Gateway Routing Protocol. It is also worth noting that OSPF routes cannot be filtered when they enter the OSPF database. The distribute list in the command merely prevents the information from entering the route. It does not prevent link-state packets from propagating.

As a result, the route memory is not preserved in this process. This spread may also damage other routers. It would also assist if you were cautious, as the distribution list in the command must be implemented correctly. Loops are possible if this is not done. This command only applies to the routes of Autonomous System boundary Routers.



### Q12: What exactly is the Link State Retransmit Interval? Which command is used to configure it?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** In OSPF, an acknowledgment is required of every new link state advertisement. This is carried out by sending LS packets. These packets continue to transit until they are acknowledged, and this Link State Retransmit Interval defines retransmissions. The command IP OSPF is used to retransmit the interval and its by default value is 5 seconds.



### Q13: To run OSPF on asynchronous links do you need any special command?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** To run OSPF on asynchronous links we require special commands when they do not occur at a certain predetermined time. In this scenario, we can use the async default routing command on the asynchronous interfaces. This allows the router to keep sending updates to other routers with the same interfaces.

:::accuracy
There is no 'async default routing' command for OSPF. For serial or dial links run PPP and `ip` `ospf network point-to-point`; for ISDN/dial-on-demand use `ip ospf demand-circuit` (RFC 1793), which suppresses periodic Hellos and LSA refreshes once the adjacency is formed.
:::



### Q14: What is the importance of OSPF Area 0?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** In OSPF, Area 0 is referred to as the backbone area. In simple words, we can say, all other areas send their transfers through this Area 0. It is not possible to function without this as the entire routing area is distributed through the Area 0.



### Q15: What is the role of topology, routing, and neighbour tables in OSPF?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** The role of all three are mentioned below:

- Topology table: A topology table comprises all the routes in a specific network area.
- Routing table: A routing table comprises all the best routes for each network.
- Neighbour Table: A neighbour table comprises a list of all neighboring routers.



### Q16: What are the different LSA Types in OSPF?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

Answer – Different types of OSPF LSAs are:

- Type 1 (Router LSA): Represents a router and its connected links within an area.
- Type 2 (Network LSA): Represents a multi-access network and is generated by the Designated Router (DR).
- Type 3 (Summary LSA): Used by ABRs to advertise networks between OSPF areas.
- Type 4 (ASBR Summary LSA): Advertises the location of an ASBR to other areas.
- Type 5 (External LSA): Used to advertise routes redistributed into OSPF from other routing protocols or external sources.
- Type 7 (NSSA External LSA): Used within NSSA areas to advertise external routes before they are translated into Type 5 LSAs.

![Figure 4: LSA types and their flooding scope.](assets/img/ospf-fig4.webp)



### Q17: How can the neighboring ships into adjacency be changed?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** The steps to change neighbouring ships into adjacency are as follows:

**Step 1**: To create a link, we must make a state request and this link will relay information to packets.

**Step 2**: Then, both routers will send database description packets to each other, and this will ensure that the databases are synchronized.

**Step 3**: Once the database is synchronized, the two routers can be measured as adjacent routers.

:::accuracy
Correct sequence: Down, Init (Hello received), 2-Way (own Router-ID seen in neighbour Hello), ExStart (master/slave elected by Router-ID, initial DBD sequence number), Exchange (DBD packets list LSA headers), Loading (LSR requests missing LSAs, neighbour answers with LSU, acknowledged by LSAck), Full. On broadcast and NBMA networks only the DR and BDR become Full with each router; DROthers stay at 2-Way with each other. 'Link' and 'state request' in the original text are not the correct terms.
:::

![Figure 5: Neighbour to adjacency: Hello, DBD exchange, LSR / LSU, Full.](assets/img/ospf-fig5.webp)



### Q18: What are the advantages of OSPF summarization?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** The advantages of the OSPF summarization are given below:

- OSPF minimizes update messages.
- OSPF takes OSPF to a higher level.
- OSPF limits the amount of information stored in the routing table.
- OSPF minimizes the load on the router processor.
- OSPF minimizes bandwidth usage.



### Q19: Is it possible in OSPF to allocate a number to one party and leave the other party without a number?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** No, in OSPF, it is not possible to assign a number to one party and leave the other party without a number. If you attempt to do this, the OSPF database will become inconsistent, and routes will not be entered into the steering table.

:::accuracy
The wording is unclear. If it means the OSPF process ID: it is only locally significant and may differ between routers. If it means the area ID: both ends of a link must use the same area ID, otherwise the Hello is rejected and no adjacency forms. Router-IDs must be unique across the domain; a duplicate Router-ID makes the LSDB inconsistent.
:::



### Q20: What multicast addresses does OSPF allow?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** OSPF allows two multicast addresses, which are 224.0.0.5 and 224.0.0.6

:::update
AllSPFRouters 224.0.0.5 (all OSPF routers) and AllDRouters 224.0.0.6 (DR and BDR). OSPFv3 uses FF02::5 and FF02::6. OSPF runs directly over IP protocol 89, with TTL 1 (except virtual links, which are unicast).
:::



### Q21: How can the reference bandwidth be changed in OSPF?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** Cisco IOS Software Release 11.2 is used to change the bandwidth. You can modify this via the OSPF auto-cost-reference bandwidth command under “Router OSPF”. Bandwidth is 100 Mbps by default and OSPF link expenditure is a 16-bit number. Thus, 65,535 is the high price for this change.



### Q22: Why is IP-OSPF- transmit-delay used?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** It is used to add a specified time to the age field of the update, which is important before sharing any link. If not, LSA propagation time will not be allowed. The default value is 1 second and this is more important on low-speed links for some factors.

:::accuracy
`ip ospf transmit-delay` adds the configured time (default 1 s, range 1-65535 s) to the LS Age of every LSA flooded out of that interface, to account for the transmission and propagation delay on slow links. It does not 'permit' propagation; without it the LSA would look younger than it really is.
:::



### Q23: How many types of OSPF timers are there?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** There are two types of OSPF timers:

- **Dead Interval Timer:** It allows you to specify how long the extended router holds a Hello packet before declaring the neighbour dead.
- **Hello Interval Timer:** It allows you to specify how typically an OSPF router shares Hello packets with other OSPF routers.

:::accuracy
More than two timers exist. Besides Hello and Dead, there are the retransmit interval (default 5 s), transmit delay (1 s), LSA refresh (30 min), MaxAge (60 min), MinLSInterval (5 s), MinLSArrival (1 s), wait timer (equal to the dead interval) and the SPF/LSA throttle timers. Defaults: Hello/Dead 10/40 s on broadcast and point-to-point, 30/120 s on non-broadcast and point-to-multipoint (non-broadcast). The dead interval is the time without Hellos after which the neighbour is declared down, not time that a router 'holds a Hello packet'.
:::



### Q24: Why does OSPF refer to a loop-free protocol?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** OSPF refers to a loop-free protocol due to the existence of a link-state database. In OSPF, the database provides a full view of the network and prevents the routing loops common in distance vector protocols. OSPF avoids loops by implementing an inter-area loop-free topology, which is why it is known as a loop-free protocol.

:::accuracy
Inside an area every router holds an identical LSDB and runs SPF, so the result is a loop-free shortest-path tree. Between areas OSPF behaves like distance-vector through the ABR, which is why the mandatory hub-and-spoke area topology (all areas attach to Area 0) and the ABR rule of not advertising an inter-area route back into the area it was learned from keep the domain loop-free. Misconfigurations such as redistribution in two places can still produce loops.
:::



### Q25: What are the main attributes of OSPF?

<!-- q: new=false; section=OSPF Interview Questions and Answers for Freshers -->

**Answer –** Following are some of the key attributes of OSPF:

- Equal Cost Route Management: CEF Load Compatible
- Protocol Type of OSPF: Link State
- Transport: Give IP (port89) to the Network Walk website
- Metric of OSPF: Cost (Bandwidth)
- Standard: RFC2328 (OSPFv2), RFC2740 (OSPFv3/IPv6)



### Q26: What is the difference between OSPF Intra-Area, Inter-Area, and External Routes?

<!-- q: new=false; section=Intermediate and Advanced Concepts -->

**Answer –** OSPF classifies routes into different categories based on their origin:

- Intra-Area Routes (O): These are learned from routers within the same OSPF area.
- Inter-Area Routes (O IA): These are learned from another OSPF area through an ABR.
- External Routes (O E1/E2): These are redistributed into OSPF from another routing protocol or static routes through an ASBR.



### Q27: How does OSPF calculate the best path to a destination?

<!-- q: new=false; section=Intermediate and Advanced Concepts -->

**Answer –** OSPF uses the Shortest Path First algorithm to calculate the best path to a destination. It was developed by Edsger Dijkstra. The path with the lowest cumulative OSPF cost is selected as the best route.

The OSPF cost is calculated using a formula, which is:

Cost = Reference Bandwidth / Interface Bandwidth

OSPF then builds the shortest path tree and installs the best routes into the routing table.



### Q28: What is the difference between OSPF External Type 1 (E1) and Type 2 (E2) routes?

<!-- q: new=false; section=Intermediate and Advanced Concepts -->

**Answer –** Both E1 and E2 routes are external routes redistributed into OSPF.

- **E1 Route:** These routes include both the external metric and the internal OSPF cost to reach the ASBR.
- **E2 Route:** This one uses only the external metric and ignores the internal OSPF cost.

By default, redistributed routes are advertised as E2 routes.

:::accuracy
E1 metric = external metric + cumulative internal cost to the ASBR (so it grows hop by hop). E2 keeps the external metric constant (default 20, 1 for BGP-redistributed routes on IOS) and the internal cost is only used as a tie-breaker. If the same prefix is available as E1 and E2, the E1 route is preferred. Prefer E1 when multiple ASBRs advertise the same prefix and the closest exit matters.
:::



### Q29: What is the purpose of OSPF LSA throttling?

<!-- q: new=false; section=Intermediate and Advanced Concepts -->

**Answer –** LSA throttling helps control how frequently Link-State Advertisements are generated and flooded. Some of the benefits of OSPF LSA throttling are:

- Reduced CPU utilization
- Improved network stability
- Faster convergence during large topology changes
- Prevention of excessive SPF recalculations

It is very useful in large enterprise networks.

![Figure 6: SPF/LSA throttle: fast first reaction, exponential back-off.](assets/img/ospf-fig6.webp)



### Q30: What is OSPF Graceful Restart and why is it important?

<!-- q: new=false; section=Intermediate and Advanced Concepts -->

**Answer –** OSPF Graceful Restart allows a router to restart its OSPF process without immediately disrupting neighboring adjacencies. It is important because:

- It can reduce routing downtime
- It improves network stability
- It also minimizes traffic disruption
- It also provides faster recovery after maintenance activities

The OSPF Graceful Restart is commonly used in service provider and enterprise networks.

These are the most asked OSPF Interview Questions and Answers for Experienced. Now, it is time to see some scenario-based OSPF Interview Questions and Answers.

Scenario-Based OSPF Interview Questions and Answers

Here are some most-asked scenario-based OSPF Interview Questions with their answers:

![Figure 7: Graceful restart: grace LSAs let neighbours keep forwarding.](assets/img/ospf-fig7.webp)



### Q31: Assume you have a network with multiple routers in a single area. One of these routers is advertising incorrect routes. How would you troubleshoot this issue?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** To troubleshoot this issue, you first need to check the OSPF neighbor adjacencies with the “show ip ospf neighbor”. After that, verify OSPF configurations and check if the router IDs are unique across the network.

Use “show ip ospf database” to compare the OSPF LSAs and ensure they are consistent across all the routers. Now, you should check for incorrect router redistribution in OSPF configuration and confirm if OSPF areas are correctly defined. You can also use commands like “show ip route” and “debug ip ospf events” to troubleshoot issues further.



### Q32: Two routers in the same OSPF area are not able to form a neighbor adjacency. How to troubleshoot this issue?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** First, you need to verify the connectivity between layer 2 and layer 3 of the two routers. After that, check whether the IP Addresses are correctly assigned and it is reachable using the command “ping”.

Now, use the command “show ip ospf interface” to verify that the Hello and Dead Timers are the same on both sides. Also, ensure that both the routers have compatible network types. Lastly, if OSPF authentication is configured on both routers, and if yes, it is consistent on both routers.

:::update
**Suppose that the OSPF routers in your network are generating LSAs of type 1**
:::



### Q33: and 3, but suddenly, some type 5 LSAs start appearing. What could be the reason for that, and how can this issue be addressed?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** Type 5 LSAs are external routes injected by ASBRs and are used to advertise routes learned from the redistribution of other routing protocols, such as BGP. If you see unexcepted type 5 LSAs in your network, you should check for the routers that are acting as ASBRs. Use the command “show ip ospf border-routers” to do so.

To resolve this issue, you should use route filtering or control redistribution using route maps.

:::update
**You have to configure OSPF over a Frame Relay Network. What consideration**
:::



### Q34: should you undertake when configuring OSPF on non-broadcast multi-access networks?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** OSPF has the ability to run on various network types, including broadcast, non-broadcast, point-to-point, or point-to-multicast. OSPF treats Frame Relay or other NBMA networks as non-broadcast networks. So, it requires manual neighbor configuration using the “neighbor” command.

Now, you can choose to configure the OSPF network type as point-to-point or point-to-multicast as per your requirement. It will simplify the neighbor discovering process. You need to use “ip ospf network” to configure the network type on the interface. Now, make sure to define OSPF neighbors manually in NBMA Configurations to a suitable network type as per your topology.

:::accuracy
The text says 'point-to-multicast', which is a typo for **point-to-multipoint**. Frame Relay is end-of-life; the same logic applies today to NBMA-like overlays (DMVPN, Metro-E hub-and-spoke): choose point-to-multipoint (no DR) or point-to-point per tunnel interface to avoid DR placement problems.
:::



### Q35: You have to advertise a default route from an OSPF router to the rest of the OSPF Domain. How will you achieve it?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** To advertise a default route throughout the OSPF Domain, you should configure the router with a static default route (ip route 0.0.0.0 0.0.0.0 \[next-hop\]) and use the “default-information originate” in the OSPF Configuration. It will tell the router to advertise the default route as a Type 5 LSA into other OSPF areas.

However, suppose you want to advertise the default route only when the router has an active default route in its routing table. In that case, you need to use “default-information originate always”.



### Q36: A router receives OSPF routes from neighboring routers but does not install them in the routing table. What could be the cause?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** Some of the possible reasons that can cause this are:

- Another routing protocol has a lower administrative distance.
- The routes fail route selection criteria.
- Route filtering is applied.
- The next-hop address is unreachable.

In this scenario, the routing table should always be checked alongside the OSPF database.



### Q37: How would you investigate this? A network engineer changes the OSPF cost on an interface, but traffic continues to follow the old path.

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** You should check these things to find the cause:

- Whether SPF recalculation has occurred.
- OSPF convergence status.
- Equal-cost load balancing.
- Route summarization.
- Existing routing table entries.

Sometimes the routing table has not yet been updated despite configuration changes.



### Q38: An organization plans to merge two OSPF domains. What design considerations should be kept in mind before implementation?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** You should keep these things in mind before merging two OSPF domains:

- Area numbering strategy.
- Area 0 continuity.
- Route summarization policies.
- Redistribution requirements.
- LSA flooding impact.
- Network scalability.

Proper planning prevents instability during migration.



### Q39: During a network expansion, the SPF calculation time increases significantly. How would you optimize OSPF performance?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** To optimize OSPF performance during a network expansion, you should:

- Design multiple OSPF areas
- Implement route summarization
- Reduce unnecessary LSAs
- Use Stub or NSSA areas
- Optimize SPF and LSA timers

These measures improve scalability and convergence performance.



### Q40: Which OSPF features would you consider implementing if your company wants to reduce routing updates across a WAN link?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** Some of the features you should consider are as follows:

- Route summarization.
- Stub areas.
- Totally stubby areas.
- NSSA areas.
- LSA throttling.

These features reduce unnecessary routing information and improve efficiency.

Let’s move on to some Troubleshooting-related OSPF Interview Questions and Answers.



### Q41: A network with 300 OSPF routers suddenly starts experiencing frequent SPF recalculations. How would you investigate and stabilize the network?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** Frequent SPF recalculations in a large OSPF environment usually mean network instability. Your first step should be to identify what is triggering the SPF runs rather than immediately modifying OSPF timers.

You should examine OSPF logs and use commands such as:

```
show ip ospf
show ip ospf statistics
show ip ospf database
```

to determine whether the SPF events are being triggered by interface flaps, LSA flooding, neighbor changes, or route updates.

If you find a particular router or link generating excessive LSAs, you should investigate that device first. Some of the common things that can cause this are WAN links, faulty interfaces, incorrect OSPF configurations, or excessive route redistribution.

To stabilize the network, you should do these things:

- Fix unstable interfaces.
- Implement route summarization.
- Reduce unnecessary redistribution.
- Use SPF throttling and LSA throttling.
- Review area design to limit LSA propagation.

The objective is to eliminate the root cause rather than simply suppress SPF calculations.



### Q42: How would you troubleshoot if the OSPF convergence time increased significantly after a new branch office was added?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** The addition of a new branch can introduce new LSAs, routes, and topology changes that can impact convergence. You should first compare the OSPF database before and after the branch addition.

After that, you should check for these things:

- Whether the branch was placed in the correct area.
- Whether route summarization is being used.
- The number of LSAs being generated.
- CPU utilization on ABRs and core routers.
- SPF calculation statistics.

If the branch was added directly into Area 0 without proper summarization, it may increase SPF processing across the entire network. In large deployments, if you create additional areas and summarize routes, it can significantly reduce convergence times and improve scalability.



### Q43: An ABR is receiving routes correctly, but routers in another area are not learning them. How would you resolve the issue?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** Since the ABR is already receiving routes correctly, the issue likely exists during route advertisement between areas.

You should verify:

- Whether the routes exist in the ABR’s routing table.
- Whether the ABR is generating Type 3 Summary LSAs.
- Whether the destination area is configured as a Stub or Totally Stubby Area.
- Whether route filtering or summarization is suppressing the routes.
- Whether Area 0 connectivity exists.

The OSPF database on both sides of the ABR is extremely useful during this process because it allows verification of whether LSAs are being generated, received, and installed correctly.



### Q44: How would you troubleshoot an issue when users in one area can reach local resources, but not external routes redistributed from BGP?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** The first thing you should do is verify if the redistributed BGP routes exist in the OSPF domain. You should check:

- The ASBR configuration.
- Redistribution statements.
- Route maps or filtering policies.
- Type 5 External LSAs.
- Area type restrictions.

A common issue that can cause this type of problem is that the affected area has been configured as a Stub Area. Since Stub Areas block external LSAs, users may be able to reach internal resources while failing to reach externally redistributed routes.

You should also check whether the routes appear in the OSPF database but fail to enter the routing table because of administrative distance or route selection issues.



### Q45: OSPF CPU utilization suddenly spikes to 90%. What information would you collect before making configuration changes?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** Making configuration changes in a hurry without understanding the cause of the sudden spike can cause additional problems. So, you should first collect this information:

- CPU utilization history.
- OSPF event logs.
- Neighbor state changes.
- SPF statistics.
- LSA generation statistics.
- Interface status information.

From this information, look specifically for these things:

- Frequent SPF recalculations.
- Excessive LSA flooding.
- Route redistribution loops.
- Flapping interfaces.
- Neighbor instability.

Once you understand the source of the CPU spike, you should consider solutions like route summarization, area redesign, SPF throttling, or redistribution optimization.



### Q46: An NSSA area is not receiving expected external routes. How would you verify whether the issue is related to area type configuration?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** Since NSSA areas handle external routes differently from normal areas, you should first check if the area has been configured consistently on all routers.

After that, you should check for:

- Whether the ASBR is generating Type 7 LSAs.
- Whether the ABR is translating Type 7 LSAs into Type 5 LSAs.
- Whether route filtering policies exist.
- Whether NSSA-specific options have been configured correctly.

The OSPF database is mainly useful because it allows verification of whether Type 7 LSAs are being generated and propagated correctly. If the Type 7 LSAs are totally missing, the issue likely originates at the ASBR. If they exist but are not translated, then the ABR will become the main focus of troubleshooting.

![Figure 8: NSSA: Type 7 inside the area, translated to Type 5 at the ABR.](assets/img/ospf-fig8.webp)



### Q47: Suppose a network engineer reports excessive LSA flooding after a maintenance window. How would you determine the source of the problem?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** LSA flooding mainly occurs because routers believe the network topology has changed. You should first check these things:

- Recently modified devices.
- Interface status changes.
- Routing protocol configuration changes.
- New route redistribution policies.
- Neighbor resets.

You can find which router is originating the largest number of LSAs using OSPF debugging and database analysis. Our goal will be to find:

1. Which router is generating the LSAs?

2. Why does that router believe the topology is changing?

The maintenance window can itself provide valuable insights because the problem usually starts with a recently modified device.

:::update
**Suppose route summarization was recently implemented, and some users lost**
:::



### Q48: connectivity. How would you find whether summarization is responsible for it or not?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** Route summarization has this problem where it can accidentally hide obvious routes and create black-hole routing scenarios.

To ensure that this issue is related to summarization or not, you should check:

- Routing tables before and after summarization.
- OSPF databases.
- Traffic paths.

After that, you should also verify:

- Whether the summary route accurately represents all underlying subnets.
- Whether any subnet has been excluded unintentionally.
- Whether traffic is being forwarded toward a summary route without a valid destination.

There are three ways to find out whether the summarized route is causing traffic to be misdirected or not; these are: packet capture, traceroute, and routing table analysis.



### Q49: How would you troubleshoot an issue where a virtual link was configured to connect a disconnected area to Area 0, but routes are still not propagating?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** Virtual links depend heavily on proper OSPF area design. You should check these things:

- The transit area is not a Stub Area.
- Area IDs are configured correctly.
- Router IDs are correct.
- The virtual link is in the FULL state.
- OSPF authentication settings match.

You should run this command:

“show ip ospf virtual-links”

You should check whether the virtual link is operational or not. If the virtual link fails to reach FULL STATE, Area 0 connectivity will not be restored, and inter-area routes will fail to propagate.



### Q50: OSPF neighbors are stable, but traffic is following an unexpected path. How would you find out why OSPF selected that route?

<!-- q: new=false; section=Scenario-Based and Troubleshooting Questions -->

**Answer –** When OSPF selects an unexpected path, you should first focus on route calculation rather than adjacency formation because the neighbors are already stable.

You should examine:

- OSPF interface costs.
- Reference bandwidth settings.
- Route types (Intra-Area, Inter-Area, E1, E2).
- Summarization effects.
- Equal-cost load balancing.

After that, you should compare the actual routing table against the expected topology.

Many engineers assume OSPF chooses the shortest physical path, but OSPF actually selects the path with the lowest cumulative cost. Two of the most common reasons for unexpected path selection are: Incorrect interface costs or inconsistent reference bandwidth settings.



### Q1-2: What is OSPF, and why is it used?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF (Open Shortest Path First) is a **link-state routing protocol** that determines the shortest and most efficient path for data packets within an IP network. It’s preferred over RIP because it converges faster, scales better, and uses cost metrics rather than hop count.



### Q2-2: What are the different OSPF areas?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- **Backbone Area (Area 0):** The central area to which all others must connect.
- **Standard Area:** A regular area that maintains its own LSDB.
- **Stub Area:** Does not accept external routes (Type 5 LSAs).
- **Totally Stubby Area:** Blocks both external and inter-area routes.
- **NSSA (Not-So-Stubby Area):** Allows limited external routing via Type 7 LSAs.



### Q3-2: How does OSPF establish neighbor relationships?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

Routers send **Hello packets** on OSPF-enabled interfaces. When two routers agree on parameters such as hello/dead intervals, area ID, and authentication, they form a **neighbor adjacency**.



### Q4-2: What are the OSPF router types?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- **Internal Router:** All interfaces within the same area.
- **Backbone Router:** A minimum of one Area 0 interface.
- **Area Border Router (ABR):** Connects two or more areas.
- **Autonomous System Boundary Router (ASBR):** Connects OSPF to external networks.



### Q5-2: What algorithm does OSPF use to calculate routes?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF uses the Dijkstra **Shortest Path First (SPF)** algorithm to compute the optimal route based on link costs.



### Q6-2: What is an LSA in OSPF?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

An **LSA (Link-State Advertisement)** is a packet that contains routing and topology information. LSAs are exchanged between OSPF routers to build a consistent link-state database.



### Q7-2: What are the different LSA types in OSPF?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- Type 1: Router LSA
- Type 2: Network LSA
- Type 3: Summary LSA
- Type 4: ASBR Summary LSA
- Type 5: External LSA
- Type 7: NSSA LSA



### Q8-2: What is the OSPF cost metric?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

The OSPF cost is derived from the reference bandwidth divided by the interface bandwidth. Lower costs indicate preferred paths.

:::update
Cost = reference bandwidth / interface bandwidth. Cisco's default reference bandwidth is 100 Mbps, so all links of 100 Mbps and above get cost 1. Set `auto-cost reference-bandwidth 100000` (or higher) identically on every router in modern networks; Junos defaults to 100 Gbps.
:::



### Q9-2: How can OSPF authentication be configured?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF supports these types of authentication:

- **Null (No Authentication)**
- **Plain Text Authentication**
- **MD5 Authentication** (most secure and commonly used)

:::update
OSPFv2 supports null, simple password and MD5 (legacy); prefer HMAC-SHA with key chains (RFC 5709) in current IOS XE / NX-OS / Junos. OSPFv3 originally relied on IPsec AH/ESP; RFC 7166 adds a native authentication trailer. Add `ip ospf ttl-security` or passive-interface default to reduce exposure.
:::



### Q10-2: What is a Designated Router (DR) and Backup DR?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

On broadcast or NBMA networks, a **Designated Router (DR)** reduces LSA flooding. A **Backup DR (BDR)** provides redundancy. Other routers form adjacencies only with the DR and BDR.



### Q11-2: How does OSPF prevent routing loops?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

By using a **link-state database** with globally synchronized information, OSPF ensures each router has a consistent view of the network topology, eliminating loop possibilities.



### Q12-2: What is an OSPF Area ID?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

The area ID identifies each OSPF area and can be represented in **decimal** or **dotted-decimal format** (e.g., 0 or 0.0.0.0 for Area 0).



### Q13-2: What are OSPF Hello and Dead Intervals?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- **Hello Interval:** Time between Hello packets (default 10 seconds on broadcast links).
- **Dead Interval:** Time before a neighbor is considered down (default 40 seconds).



### Q14-2: What is the difference between OSPFv2 and OSPFv3?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- **OSPFv2:** Works with IPv4.
- **OSPFv3:** Works with IPv6 and uses link-local addressing.

![Figure 9: OSPFv3 differences from OSPFv2.](assets/img/ospf-fig9.webp)



### Q15-2: What happens when the OSPF database changes?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

Routers trigger an **SPF recalculation**, updating their routing tables to reflect the new topology.



### Q16-2: What is an OSPF adjacency state machine?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF adjacency progresses through the following states:

- Down
- Init
- 2-Way
- ExStart
- Exchange
- Loading
- Full

![Figure 10: Neighbour state machine from Down to Full.](assets/img/ospf-fig10.webp)



### Q17-2: What are virtual links in OSPF?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

**A virtual** link connects a non-backbone area to Area 0 through another area, ensuring full OSPF area connectivity.



### Q18-2: What are OSPF network types?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- Broadcast
- Non-Broadcast Multi-Access (NBMA)
- Point-to-Point
- Point-to-Multipoint



### Q19-2: How does OSPF handle route summarization?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

Route summarization can be configured on **ABRs** (for inter-area) and **ASBRs** (for external routes) to minimize routing table size.



### Q20-2: What is an OSPF dead timer mismatch?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

If two routers have different hello/dead interval settings, they will not form an adjacency, leading to neighbor failure.



### Q21-2: Can OSPF run on a single area?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

Yes, a single-area OSPF (Area 0 only) design is common for small networks. However, multi-area OSPF is preferred for scalability.



### Q22-2: What command verifies OSPF neighbor relationships?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

Use the command: **show ip ospf neighbor** It displays neighbor IDs, priorities, states, and interfaces.



### Q23-2: How can you check the OSPF routing table?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

Use the command: **show ip route ospf** This command lists all OSPF-learned routes.



### Q24-2: What is external route redistribution in OSPF?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

It allows importing routes from other routing protocols (like EIGRP, RIP, BGP) into OSPF via an ASBR using the **redistribute** command.



### Q25-2: What is the purpose of the OSPF backbone area?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

The **backbone area (Area 0)** is the core through which all other areas exchange routing information. It ensures hierarchical structure and efficient routing.

**Table: OSPF Adjacency States and Descriptions**

| State | Description |
|---|---|
| Down | No OSPF Hello packets received. |
| Init | Router has received a Hello but not yet seen its own ID in the neighbor’s Hello. |
| 2-Way | Bidirectional communication established. |
| ExStart | Master-slave relationship was established for database exchange. |
| Exchange | Routers exchange LSAs. |
| Loading | Routers request missing LSAs. |
| Full | Databases synchronized; adjacency established. |



### Q26-2: What are the different OSPF LSA (Link-State Advertisement) types and their purposes?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF uses LSAs to share topology information.

- **Type 1 (Router LSA):** Generated by all routers within an area, listing all connected links.
- **Type 2 (Network LSA):** Created by the DR to describe routers connected to a multi-access network.
- **Type 3 (Summary LSA):** Generated by ABRs to summarize routes between areas.
- **Type 4 (ASBR Summary LSA):** Informs other areas about ASBRs.
- **Type 5 (External LSA):** Advertises routes learned from external networks (e.g., via redistribution).
- **Type 7 (NSSA External LSA):** Used within NSSA areas to advertise external routes; converted to Type 5 by ABR.



### Q27-2: Explain the difference between OSPF Area Border Router (ABR) and Autonomous System Boundary Router (ASBR).

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- **ABR:** Connects one or more OSPF areas to the backbone (Area 0). It summarizes routes and optimizes SPF calculations.
- **ASBR:** Connects OSPF to external routing domains (like EIGRP, BGP, or static routes). It redistributes non-OSPF routes into OSPF.



### Q28-2: What is an OSPF virtual link, and when is it used?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

An OSPF virtual link is a logical link that connects two areas that are not directly connected to Area 0. It is typically used when:

- A new area is added but has no direct connection to the backbone.
- A temporary connection is needed for migration or testing.



### Q29-2: How does OSPF handle route summarization?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- **Inter-Area Summarization:** Done on ABRs using area range command.
- **External Summarization:** Done on ASBRs using summary-address command.

Summarization minimizes LSA flooding and reduces CPU overhead by compressing multiple routes into a single advertisement.



### Q30-2: Explain the difference between OSPF External Type 1 and Type 2 routes.

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- **E1 (Type 1):** External cost includes both the internal OSPF cost and the external cost.
- **E2 (Type 2):** External cost remains constant throughout the OSPF domain.

**Example:** Type 1 is preferred when internal path cost is significant; Type 2 when external cost dominates.



### Q31-2: What is the OSPF cost, and how is it calculated?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

The OSPF cost represents the expense of sending packets over an interface. Formula:

Cost=Reference BandwidthInterface Bandwidth\text{Cost} = \frac{\text{Reference

Bandwidth}}{\text{Interface Bandwidth}}Cost=Interface BandwidthReference Bandwidth

(Default Reference Bandwidth = 100 Mbps)

To adapt to modern networks, adjust the reference bandwidth using:

auto-cost reference-bandwidth 10000



### Q32-2: How does OSPF prevent routing loops?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF uses the Dijkstra SPF algorithm to compute loop-free shortest paths based on LSDB data. Additionally:

- Hierarchical area design prevents inter-area loops.
- Each router has a consistent view of the topology through synchronized LSDBs.



### Q33-2: What happens when two OSPF routers have mismatched hello/dead timers?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

They fail to form an adjacency because OSPF requires identical parameters (Hello Interval, Dead Interval, Area ID, Authentication, and Stub flag) on both sides of a link.



### Q34-2: What is OSPF authentication, and what types are supported?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF supports authentication to secure routing updates:

- **Null Authentication:** No password (default).
- **Simple Password Authentication:** Plain-text password in OSPF header.
- **MD5 Authentication:** Cryptographic hash-based, secure, and recommended.

Command example:

```
ip ospf authentication message-digest
ip ospf message-digest-key 1 md5 yourpassword
```



### Q35-2: Explain the OSPF adjacency states in detail.

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

| State | Description |
|---|---|
| Down | No OSPF Hello packets received. |
| Init | Router has received a Hello but not yet seen its own ID in the neighbor’s Hello. |
| 2-Way | Bidirectional communication established. |
| ExStart | Master-slave relationship was established for database exchange. |
| Exchange | Routers exchange LSAs. |
| Loading | Routers request missing LSAs. |
| Full | Databases synchronized; adjacency established. |



### Q36-2: What is the purpose of the OSPF Designated Router (DR) and Backup Designated Router (BDR)?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

On broadcast or multi-access networks, OSPF elects a DR and BDR to reduce overhead. The DR handles LSA distribution, while the BDR serves as a standby. This mechanism minimizes network traffic and ensures stability during topology changes.



### Q37-2: What are OSPF areas, and why are they important?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF divides networks into hierarchical areas to enhance scalability and performance.

- **Backbone Area (0):** Central area that connects all other areas.
- **Regular Area:** Standard area exchanging intra- and inter-area routes.
- **Stub Area:** Prevents external routes to reduce complexity.
- **NSSA (Not-So-Stubby Area):** Allows limited external routes while maintaining simplified design.



### Q38-2: How does OSPF handle equal-cost load balancing?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF supports equal-cost multipath routing, enabling traffic distribution across multiple routes with identical costs. This feature improves network redundancy, throughput, and reliability by utilizing available bandwidth efficiently.

:::update
IOS defaults to 4 equal-cost paths (`maximum-paths`, up to 32 on many platforms), and the load sharing is hash-based per flow, not per packet unless configured. In Clos fabrics ECMP width depends on the ASIC.
:::



### Q39-2: What is OSPFv3, and how is it different from OSPFv2?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPFv3 is the IPv6-enabled version of OSPF. Key differences include:

- It uses IPv6 link-local addresses.
- Authentication is handled by IPsec.
- Router IDs remain 32-bit but are independent of IPv6 addresses.
- LSAs have been updated to support IPv6 prefixes.



### Q40-2: What are the main OSPF packet types?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF uses five packet types for communication:

- **Hello Packet** – For neighbor discovery and maintenance.
- **Database Description Packet** – Summarizes LSDB contents.
- **Link-State Request Packet** – Requests missing LSAs.
- **Link-State Update Packet** – Carries LSAs to neighbors.
- **Link-State Acknowledgment Packet** – Confirms receipt of LSAs.



### Q41-2: Explain OSPF passive interfaces.

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

A passive interface prevents the sending of Hello packets on a particular interface but still advertises the connected network. It improves security and efficiency, commonly used for loopback or server interfaces.



### Q42-2: What is the difference between OSPF broadcast and point-to-point networks?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- **Broadcast Networks:** Multiple routers share the same segment, such as Ethernet; DR/BDR election occurs.
- **Point-to-Point Networks:** Direct connection between two routers; no DR/BDR election needed, reduced complexity.

:::update
On Ethernet links between two routers configure `ip ospf network point-to-point`: no DR election and no 'wait' period, faster adjacency and a smaller LSDB (no Type 2 LSA). This is standard in modern routed cores.
:::



### Q43-2: What is the OSPF router ID, and how is it determined?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

The OSPF Router ID uniquely identifies each router in the network. It is selected in the following order:

- Manually configured ID.
- Highest IP address on a loopback interface.
- Highest active IP address on a physical interface.

:::update
Order: manually configured `router-id`, then highest loopback IP, then highest active physical interface IP. Changing it needs `clear ip ospf process`. Always set it explicitly, and remember OSPFv3 also needs a 32-bit Router-ID even in a pure IPv6 network.
:::



### Q44-2: How does OSPF react to topology changes?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

When a network change occurs, OSPF floods updated LSAs to all routers within the area. Each router then recalculates its routing table using the SPF algorithm, ensuring rapid convergence and updated path selection.



### Q45-2: What is the purpose of OSPF dead intervals?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

The dead interval defines the time a router waits to receive Hello packets before declaring a neighbor down. If the timer expires, adjacency is lost, and routes are recalculated.



### Q46-2: How can OSPF performance be optimized in large networks?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

Performance can be improved by:

- Implementing proper area design and summarization.
- Minimizing unnecessary LSAs.
- Using stub or NSSA areas.
- Reducing SPF recalculation through topology stability.



### Q47-2: What are OSPF backbone area limitations?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

All OSPF areas must connect directly to Area 0; if not, routing inconsistencies may occur. Virtual links can bypass this requirement, but they should be used cautiously, as they add complexity.



### Q48-2: What is the difference between an internal and external OSPF route?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

- **Internal Route:** Learned from within the same OSPF domain.
- **External Route:** Imported from another routing protocol or static configuration. External routes are tagged as Type 5 or Type 7 LSAs.



### Q49-2: How does OSPF manage route preference and administrative distance?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF’s default administrative distance is 110, making it more preferred than RIP but less preferred than EIGRP internal routes. This ensures predictable route selection during redistribution scenarios.



### Q50-2: What is the key advantage of using OSPF over RIP or EIGRP in enterprise networks?

<!-- q: new=false; section=How OSPF Works: Core Concepts -->

OSPF is open-standard, scalable, and efficient for large enterprise environments. Its hierarchical structure, fast convergence, and link-state operation make it the preferred choice for organizations pursuing CCIE Enterprise training and real-world network deployments.



### N1: How does OSPFv3 differ from OSPFv2 at the protocol level?

<!-- q: new=true; section=OSPFv3, Opaque LSAs and Segment Routing (new) -->

- Runs **per link** rather than per subnet, uses **link-local** addresses as next hops, and can run several instances on one link (Instance ID).
- Router and Network LSAs no longer carry prefixes. Prefixes move into **Intra-Area-Prefix LSAs (Type** **9)** and link-local data into **Link-LSAs (Type 8)**.
- New flooding scope: link-local, in addition to area and AS.
- Authentication is removed from the protocol header: use IPsec or the RFC 7166 trailer.
- Hello, DBD, LSR, LSU and LSAck packets are the same five types; the Router-ID and Area-ID stay 32-bit.



### N2: What are OSPFv3 Address Families (RFC 5838)?

<!-- q: new=true; section=OSPFv3, Opaque LSAs and Segment Routing (new) -->

Address Families let a single OSPFv3 process carry **IPv4 and IPv6 unicast** (and multicast) routes by using different Instance-ID ranges, so one adjacency and one SPF engine serve a dual-stack network.

```
router ospfv3 1
 router-id 1.1.1.1
 address-family ipv6 unicast
 address-family ipv4 unicast
!
interface Ethernet0/0
 ospfv3 1 ipv6 area 0
 ospfv3 1 ipv4 area 0
```



### N3: What are Opaque LSAs (Types 9, 10, 11) and what uses them?

<!-- q: new=true; section=OSPFv3, Opaque LSAs and Segment Routing (new) -->

Opaque LSAs are a generic container for extensions without changing the base protocol.

| Type | Flooding scope | Typical use |
|---|---|---|
| 9 | Link-local | Grace LSA (graceful restart) |
| 10 | Area | Traffic Engineering (RFC 3630), Segment Routing extensions, OSPF-TE for BGP-LS |
| 11 | AS-wide | Rarely used |



### N4: How does OSPF carry Segment Routing information?

<!-- q: new=true; section=OSPFv3, Opaque LSAs and Segment Routing (new) -->

OSPFv2 SR extensions (RFC 8665) advertise **Prefix-SIDs** and **Adjacency-SIDs** with Extended Prefix and Extended Link Opaque LSAs (Type 10), plus the SR Capabilities (SRGB) in the Router Information LSA. Every router then builds label-forwarding state without LDP. **TI-LFA** adds topology-independent 50 ms protection using the same link-state database.



### N5: What are LFA, Remote LFA and TI-LFA?

<!-- q: new=true; section=OSPFv3, Opaque LSAs and Segment Routing (new) -->

- **LFA (RFC 5286):** precomputed loop-free alternate next hop that does not loop back through the failed link. Coverage is topology dependent (typically 60-90%).
- **Remote LFA (RFC 7490):** tunnels to a PQ node to reach full coverage, needs LDP.
- **TI-LFA:** with Segment Routing, a backup path is built along the post-convergence path with a short SID list, giving 100% coverage in any topology.



### N6: How do you tune OSPF for sub-second convergence?

<!-- q: new=true; section=Convergence, Scaling and Design (new) -->

1. **Failure detection:** BFD (150-300 ms x3) or `carrier-delay`; avoid very low Hello timers.

2. **LSA generation:** `timers throttle lsa all 0 50 5000` for quick first LSA.

3. **SPF:** `timers throttle spf 50 200 5000`, Incremental SPF where available.

4. **Flooding:** prune `lsa-arrival`, keep LSDB small with areas and summarization, prefix-suppression.

5. **Programming:** prefix-priority (loopbacks first), PIC / hierarchical FIB, LFA or TI-LFA to bridge the gap.

Typical result: 50 to 200 ms on a well tuned core.



### N7: When does OSPF run a full SPF versus a partial SPF (PRC)?

<!-- q: new=true; section=Convergence, Scaling and Design (new) -->

A change to **Router (Type 1) or Network (Type 2)** LSAs alters topology and triggers a **full SPF**. A change to prefix-only LSAs (Type 3, 5, 7) triggers **Partial Route Calculation (PRC)**, which only reprocesses the affected leaves. Stable loopback and summarization design keeps most events PRC-only.



### N8: What are LSA timers: MaxAge, LSRefresh, MinLSInterval and MinLSArrival?

<!-- q: new=true; section=Convergence, Scaling and Design (new) -->

- **LSRefreshTime = 1800 s:** originator re-floods its own LSAs.
- **MaxAge = 3600 s:** an LSA at this age is flushed.
- **MinLSInterval = 5 s:** minimum between two originations of the same LSA.
- **MinLSArrival = 1 s:** a received instance newer than the stored one within 1 s is ignored.

DoNotAge (RFC 4136, flood reduction) removes periodic refreshes on stable links.



### N9: How does OSPF Prefix Suppression help and what is the trade-off?

<!-- q: new=true; section=Convergence, Scaling and Design (new) -->

`prefix-suppression` stops advertising transit-link prefixes (interface subnets) while still advertising loopbacks and passive interfaces. The LSDB shrinks, SPF is faster and the link subnets are hidden from external scanning. Trade-off: you cannot ping or trace to a remote link address, and some NMS tools or iBGP next hops on those links need `ip ospf prefix-suppression disable`.



### N10: How do you protect OSPF from a flooded or corrupted LSDB?

<!-- q: new=true; section=Convergence, Scaling and Design (new) -->

- `max-lsa 12000 75 ignore-time 5 ignore-count 3 reset-time 10` limits LSAs from a neighbour or process.
- `ttl-security` / HMAC-SHA authentication on every interface.
- `passive-interface default`, explicitly un-passive only the uplinks.
- `ip ospf database-filter` on mesh groups, `lsa-filter` where appropriate.
- Control-plane policing, and monitor for LSA storms (Type 1/2 refresh rate).



### N11: What does  |  (stub router, RFC 6987) do?

<!-- q: new=true; section=Convergence, Scaling and Design (new) -->

:::accuracy
`max-metric router-lsa`
:::

The router advertises its transit links with a cost of 65535 so that neighbours route around it while it still carries its own prefixes. Used for **maintenance** and **after boot** (`max-metric router-lsa on-startup` `wait-for-bgp`) so that a router does not become the best path before BGP and forwarding are ready.



### N12: How would you design OSPF over DMVPN, and what are the limits?

<!-- q: new=true; section=Convergence, Scaling and Design (new) -->

- Use **Phase 3** with the hub as DR on a **broadcast** network type (spokes priority 0) or **point-to-multipoint** (no DR) if spokes need to be DROther-free.
- Only the hub speaks to every spoke, so all LSAs are flooded through the hub: scale is limited to a few hundred spokes in a single area.
- Summarise at the hub (ABR) and use Phase 3 NHRP redirect for spoke-spoke shortcuts.
- For thousands of spokes, BGP (iBGP with RR or dynamic neighbours) is the preferred overlay protocol.



### N13: Why do data centers prefer BGP over OSPF in leaf-spine designs?

<!-- q: new=true; section=Convergence, Scaling and Design (new) -->

RFC 7938 argues that eBGP gives policy per hop, limits blast radius (no flooding to every device), allows simple ECMP and failure containment and avoids IGP area design. OSPF still works in small fabrics with point-to-point unnumbered links and one area, or as an underlay for iBGP EVPN.



### N14: What is the forwarding address in Type 5 and Type 7 LSAs and why does it matter?

<!-- q: new=true; section=External Routes, MPLS VPN and Troubleshooting (new) -->

The forwarding address (FA) tells routers where to send traffic for an external prefix. If it is **0.0.0.0**, traffic goes to the ASBR. If non-zero, routers resolve the FA through their own routing table, which must contain an **intra-area or inter-area OSPF route** to it, otherwise the external route is not installed. In NSSA Type 7 LSAs the FA is normally the ASBR's interface address; during translation to Type 5 it is preserved, which is a common cause of 'missing' externals.



### N15: How does NSSA translate Type 7 to Type 5, and which ABR does it?

<!-- q: new=true; section=External Routes, MPLS VPN and Troubleshooting (new) -->

ABRs of the NSSA convert Type 7 to Type 5 **only if the P-bit is set**; when there are several ABRs, the one with the **highest Router-ID** is elected translator. Use `no-redistribution` on the ABR to stop it injecting Type 5 into the NSSA, and `nssa translate type7 always` where needed. Totally NSSA (`no-summary`) also replaces inter-area routes with a default.



### N16: What are the DN bit, domain-ID and sham links in OSPF PE-CE routing?

<!-- q: new=true; section=External Routes, MPLS VPN and Troubleshooting (new) -->

- The PE sets the **DN bit** on Type 3, 5 and 7 LSAs it sends to the CE, so another PE ignores them and prevents loops.
- **Domain ID / route tag:** Type 5 LSAs carry a tag (0xD0000000 + BGP AS by default) that has the same effect for externals.
- Normally a route that crosses the MPLS backbone appears as inter-area (Type 3). With a **backdoor link** between sites, the intra-area path would win. A **sham link** (virtual intra-area link between PEs over the backbone) makes the backbone path look intra-area so cost decides.



### N17: Walk me through troubleshooting an OSPF neighbour stuck in a given state.

<!-- q: new=true; section=External Routes, MPLS VPN and Troubleshooting (new) -->

| State | Common causes | Checks |
|---|---|---|
| Down / Init | Hello not received or not seeing our Router-ID: ACL, auth, area, subnet or timer mismatch, stub flag mismatch, passive interface | show ip ospf interface, debug ip ospf hello, ACL / CoPP |
| 2-Way | Normal for DROther pairs; or both priority 0 | show ip ospf neighbor, priorities |
| ExStart / Exchange | MTU mismatch, duplicate Router-ID, unicast blocked | show ip ospf interface MTU, ip ospf mtu-ignore as a workaround |
| Loading | Lost LSR/LSU, corrupt LSAs, MTU | show ip ospf neighbor detail, show ip ospf database |
| Flapping Full | Link errors, BFD, CPU, retransmit timer too low | counters, logs, show ip ospf events |



### N18: A route is in the LSDB but not in the routing table. What can cause that?

<!-- q: new=true; section=External Routes, MPLS VPN and Troubleshooting (new) -->

- A better route source (lower AD) exists, for example static or EIGRP.
- The forwarding address is not reachable through OSPF.
- The advertising router is not reachable (no path to the ASBR for Type 5, or Type 4 missing in a stub area).
- Two-way connectivity check fails (the other side does not list us).
- `distribute-list in` or `max-paths`, or a summary / filter at the ABR.
- Type 3 LSA from an ABR not in the backbone path (non-backbone ABR ignored, 'RFC 3509' behaviour on Cisco vs standard).



### N19: What effect does a duplicate Router-ID have, and how do you find it?

<!-- q: new=true; section=External Routes, MPLS VPN and Troubleshooting (new) -->

Two routers with the same Router-ID cause adjacencies to flap or stay in ExStart/Exchange, LSAs to be repeatedly overwritten and 'Detected router with duplicate router ID' log messages. Find it with `show ip` `ospf database router` (look for the same Advertising Router with unexpected links), then set a unique `router-id` and `clear ip ospf process`.



### N20: How would you migrate from OSPFv2 to a dual-stack with OSPFv3 AF or from one area design to another with minimal outage?

<!-- q: new=true; section=External Routes, MPLS VPN and Troubleshooting (new) -->

- Build the new protocol in parallel (higher AD or different process); verify the LSDB and routing table matches.
- Cut over a link or area at a time during a window; use `max-metric` to drain a router first.
- Keep Router-IDs and area IDs stable, and migrate ABRs last.
- Validate with `show ip route ospf summary` before and after, and keep a rollback via the old process.

