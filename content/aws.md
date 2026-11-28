<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: How does longest-prefix match work in AWS VPC route tables?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

AWS always selects the most specific CIDR block (longest subnet mask) that matches the destination IP, regardless of rule order in the route table.



### Q2: Why can't two peering connections overlap in CIDR blocks?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

VPC Peering relies on non-overlapping IPv4/IPv6 routes to prevent routing loops and ambiguity across the AWS backbone.



### Q3: How do you resolve overlapping on-premises and AWS CIDRs at scale?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

Use **AWS Transit Gateway** route tables with overlapping-CIDR support (via GRE/appliance/NAT/Private NAT) or **AWS PrivateLink** to expose services without routing overlapping CIDRs.



### Q4: What is the difference between a NAT Gateway and a NAT Instance for lead-scale architectures?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

NAT Gateways are AWS-managed, scale up to 100 Gbps, require no patching, and run per AZ; NAT Instances require manual HA/scaling but allow custom filtering, logging, or static egress via EIPs when needed.



### Q5: Why does a NAT Gateway require an Elastic IP (EIP) and a public subnet?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

It translates private source IPs to a stable public IP and routes outbound traffic through the VPC's **Internet** **Gateway**.

:::accuracy
That is true for a **public** NAT gateway. A **private** NAT gateway (no EIP, no IGW route) also exists for translating between overlapping CIDRs or reaching on-premises over TGW/VGW. Public NAT must sit in a public subnet and have a route to the IGW; always deploy one per AZ.
:::



### Q6: How do you prevent single-AZ outages with NAT Gateways?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

Deploy one NAT Gateway per Availability Zone and point each AZ's private route table to its local NAT Gateway.



### Q7: What is the maximum MTU inside a VPC and over the internet?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

Standard VPC MTU is **1500 bytes**; jumbo frames support up to **8500 bytes** on supported instance types within a VPC or across supported peering/TGW paths, while internet paths typically cap around 1500 bytes due to Path MTU Discovery (PMTUD).

:::accuracy
Corrected values: the ENI MTU on current-generation instances is **9001 bytes** (jumbo) inside a VPC; traffic through an Internet Gateway, and between Regions over VPC peering, is limited to **1500**. Transit Gateway supports up to **8500** bytes between VPC attachments (and TGW peering), Direct Connect supports 9001 on private/transit VIFs where enabled (1500 default on public VIFs), and VPN is about 1500 minus IPsec overhead. Always test with DF-bit pings, because ICMP 'fragmentation needed' must be allowed for PMTUD to work.
:::



### Q8: How does AWS handle IPv6 inside a VPC?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

AWS assigns a /56 VPC IPv6 CIDR and /64 subnet prefixes; instances use **Egress-Only Internet Gateways** for outbound-only IPv6 traffic from private subnets.



### Q9: What is a Prefix List, and why use it in lead-level designs?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

A Managed or Customer Prefix List groups CIDRs into a single object for reuse in Security Groups, Route Tables, and Transit Gateway route domains, reducing rule sprawl and quota limits.



### Q10: How do VPC Flow Logs work, and what fields help diagnose dropped packets?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

Flow Logs capture IP traffic metadata asynchronously via ENIs; action (REJECT), pkt-srcaddr/pkt-dstaddr, flow-direction, and tcp-flags help isolate Security Group, NACL, or routing drops.



### Q11: Why might a packet be accepted by a Security Group yet dropped by a NACL?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

Security Groups are stateful and evaluated at the ENI, whereas NACLs are stateless and evaluated at the subnet boundary—requiring explicit allow rules for both ephemeral return ports and outbound/inbound paths.



### Q12: What is the difference between 0.0.0.0/0 in a public vs. private subnet route table?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

A public subnet routes 0.0.0.0/0 to an **Internet Gateway**; a private subnet routes 0.0.0.0/0 to a **NAT** **Gateway**, firewall appliance, or omits default internet routing entirely.



### Q13: How does VPC Reachability Analyzer test connectivity?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

It performs static configuration analysis of route tables, Security Groups, NACLs, gateways, and endpoints without sending live packets.



### Q14: What happens if you delete a route table associated with a subnet?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

AWS automatically re-associates the subnet with the VPC's **main route table** so routing does not break.



### Q15: How do you design egress control across hundreds of VPCs?

<!-- q: new=false; section=VPC Architecture, Routing & IP Addressing -->

Centralize egress into a dedicated Security/Egress VPC via **Transit Gateway** paired with **AWS Network** **Firewall** or proxy appliances and **VPC Flow Logs** / DNS firewall inspection. \[1, 2, 3\]



### Q16: When should you choose AWS Transit Gateway over VPC Peering?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

Choose **Transit Gateway** for hub-and-spoke topologies across many VPCs and on-premises links; use **VPC** **Peering** for low-cost, ultra-low-latency point-to-point links between a small number of VPCs.



### Q17: Does Transit Gateway support transitive routing?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

Yes, through Transit Gateway route tables—unlike VPC Peering, which is strictly non-transitive.



### Q18: How do Transit Gateway route tables enable segmentation?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

You can isolate environments (e.g., Prod, Non-Prod, Shared Services) using separate route tables and selectively share routes between them.

:::update
Remember the two verbs: **association** (which route table a VPC attachment uses for lookup) and **propagation** (which tables learn that attachment's routes). Blackhole routes and separate route tables give segment isolation; AWS Network Manager and TGW Route Analyzer help validate.
:::

![Figure 1: Association decides the route-table lookup; propagation decides what is advertised.](assets/img/aws-fig1.webp)



### Q19: What is Appliance Mode on a Transit Gateway attachment?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

It pins bidirectional flows of a given session to the same Availability Zone attachment so asymmetric routing does not break stateful firewalls or appliances.

:::update
Enable appliance mode on the **inspection VPC** attachment so both directions of a flow use the same AZ firewall endpoint. Without it, TGW can pick different AZs per direction and a stateful firewall drops the return traffic.
:::

![Figure 2: Appliance mode keeps both directions of a flow in the same AZ firewall.](assets/img/aws-fig2.webp)



### Q20: How does Equal-Cost Multi-Path (ECMP) routing work on Transit Gateway?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

When multiple equal-cost paths (such as multiple VPN tunnels or DX VIFs) advertise the same prefix, TGW distributes flows across them using a hash of flow tuples.



### Q21: How do you connect Transit Gateways across AWS Regions?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

Create an **Inter-Region Transit Gateway Peering** attachment over the AWS backbone and add static routes in each TGW's route table.



### Q22: What is a common pitfall with Inter-Region Transit Gateway Peering?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

Inter-Region TGW peering does not support dynamic BGP route propagation across regions—you must configure static routes.



### Q23: How do you share a Transit Gateway across multiple AWS accounts?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

Use **AWS Resource Access Manager (RAM)** to share the TGW with target accounts or an AWS Organization OU.



### Q24: How does VPC IP Address Manager (IPAM) help at enterprise scale?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

IPAM automates IPv4/IPv6 CIDR allocation, tracks utilization across accounts and regions, prevents overlaps, and audits historical IP assignments.

![Figure 3: VPC IPAM: scopes, pools and allocations across an AWS Organization.](assets/img/aws-fig3.webp)



### Q25: How do you isolate blast radius in a multi-account network architecture?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

Separate network infrastructure into a dedicated Network account, segment workloads into distinct VPCs/accounts, enforce SCPs on network changes, and inspect cross-zone/egress traffic.



### Q26: Why should Transit Gateway subnets be sized carefully?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

TGW creates an ENI in each attached subnet; insufficient IPs or misconfigured subnets in an AZ can block attachments or cause cross-AZ traffic.



### Q27: How does Transit Gateway handle multicast?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

TGW supports IGMPv2 multicast within a single Region across attached VPCs when multicast is enabled on the TGW.



### Q28: How do you migrate from full-mesh VPC Peering to Transit Gateway with minimal downtime?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

Attach VPCs to the TGW, validate routing in non-prod first, update route tables incrementally toward TGW, verify flows, and decommission redundant peering links.



### Q29: What is a Transit Gateway Connect attachment?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

It uses a high-throughput GRE tunnel over an existing VPC or Direct Connect attachment to support SD-WAN appliances and BGP dynamic routing at higher bandwidth than standard IPsec VPN.

![Figure 4: TGW Connect: GRE tunnels with BGP over a transport attachment.](assets/img/aws-fig4.webp)



### Q30: How do you enforce least-privilege routing between spoke VPCs?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

Avoid a single flat route table; use dedicated route tables per trust zone and only propagate specific prefixes needed for shared services.



### Q31: What happens if a route table has both a specific VPC route and a broader TGW route?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

Longest-prefix match wins for IP traffic, while local VPC CIDR routes always take precedence over propagated or static routes for the local VPC.



### Q32: How do you monitor Transit Gateway congestion or packet drops?

<!-- q: new=false; section=Transit Gateway, Peering & Multi-Account Topology -->

Monitor BytesDropCountBlackhole, BytesDropCountNoRoute, PacketDropCountBlackhole, and PacketDropCountNoRoute metrics in CloudWatch. \[1, 2\]



### Q33: What is the difference between AWS Site-to-Site VPN and AWS Direct Connect?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

Site-to-Site VPN encrypts traffic over the public internet using IPsec; **Direct Connect** provides a dedicated physical connection to an AWS Direct Connect location for consistent throughput and lower latency. \[1\]



### Q34: Why do enterprise architectures often pair Direct Connect with Site-to-Site VPN?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

VPN provides encrypted failover or encrypted transit over Direct Connect public/transit paths when end-to-end encryption is required.



### Q35: What are Private, Public, and Transit Virtual Interfaces (VIFs) in Direct Connect?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

- **Private VIF:** Connects on-premises to one or more VPCs via a VGW.
- **Public VIF:** Connects on-premises to AWS public endpoints (e.g., S3, EC2 public APIs).
- **Transit VIF:** Connects on-premises to one or more **Transit Gateways** via a Direct Connect Gateway.



### Q36: What is a Direct Connect Gateway?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

It acts as a global routing construct that lets Direct Connect connections attach to Transit Gateways across multiple AWS Regions.



### Q37: How does BGP work over Direct Connect?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

AWS and your on-premises router exchange routes dynamically via eBGP over the VIF, allowing automatic failover and path selection via AS-PATH prepending, local preference, or communities.



### Q38: How do you influence inbound traffic from AWS to on-premises over Direct Connect?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

Use **BGP AS-PATH prepending** on your on-premises router for backup links or adjust **Direct Connect** **routing policies** (e.g., local vs. regional preference).

:::accuracy
The wording is easily confused. Traffic **from AWS to on-premises** is steered by what you advertise to AWS: AWS prefers the longest prefix, then the **local-preference BGP communities** you attach (7224:7100 low, 7224:7200 medium, 7224:7300 high within a Region), then shortest AS-path. AS-path prepending on your side also works for the same prefix. Prepending that you apply to routes sent to AWS does not influence how on-premises sends to AWS (that is controlled by your own local-pref and the AS-path of AWS advertisements).
:::



### Q39: How do you influence outbound traffic from AWS to on-premises?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

Use **BGP communities** (such as AWS local/regional/global communities) or adjust route priorities/metrics on your on-premises advertisements.



### Q40: What is Bidirectional Forwarding Detection (BFD) on Direct Connect?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

BFD detects link or forwarding path failures in sub-second intervals—much faster than standard BGP hold timers—accelerating failover.



### Q41: What is MACsec on Direct Connect?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

MACsec provides wire-speed Layer 2 encryption on dedicated 10 Gbps and 100 Gbps Direct Connect connections.

:::accuracy
MACsec is available on dedicated connections (10 / 100 Gbps, and some 400 Gbps) at selected Direct Connect locations; it protects only the Layer-2 link between your device and the AWS device, not end-to-end. Use IPsec (VPN over DX) or application TLS for end-to-end confidentiality, and note that **hosted** **connections do not support MACsec**.
:::



### Q42: How do you achieve high availability for Direct Connect?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

Use redundant connections across multiple Direct Connect locations and/or multiple routers/devices with diverse physical paths and BGP failover.



### Q43: What is a Direct Connect SiteLink?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

SiteLink enables direct data plane routing between on-premises locations connected to Direct Connect across different edge locations without transiting VPCs.

![Figure 5: Direct Connect: resilient locations, Direct Connect gateway, SiteLink and encryption options.](assets/img/aws-fig5.webp)



### Q44: Why is IPsec encryption over Direct Connect important for regulated workloads?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

Direct Connect is private and dedicated, not encrypted by default—so regulated workloads use IPsec (or MACsec on supported ports) for encryption in transit.



### Q45: How do you troubleshoot BGP flapping over Direct Connect?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

Check optical light levels, port status, BFD logs, BGP hold/keepalive timers, route-map filters, and prefix limits.

:::update
Check BFD (enable on both sides: AWS supports it on Direct Connect VIFs and 3 x 300 ms is typical), MTU mismatch on the VIF (1500 vs 9001), BGP keepalive/hold timers (AWS 30 s / 90 s default), prefix limit (the VIF session resets above the allowed prefix count) and optical levels via the DX provider.
:::



### Q46: What happens if on-premises advertises a default route (0.0.0.0/0) over BGP to a VGW or TGW?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

It can blackhole or misroute AWS internet/service traffic if propagated broadly—always filter or control default route propagation carefully.



### Q47: How does Direct Connect scale beyond a single 10 Gbps port?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

Use **Link Aggregation Groups (LAGs)** to bundle multiple 1 Gbps, 10 Gbps, or 100 Gbps connections into a single logical interface.

:::accuracy
LAGs bundle up to **4** connections of the same speed at one location (an active/active ECMP bundle for one VIF). Scaling beyond that: multiple LAGs or connections with several VIFs and BGP **ECMP** across them, or 100/400 Gbps ports. Hosted connections cannot be placed in a LAG.
:::



### Q48: What is the role of an AWS Transit Gateway vs. Virtual Private Gateway for hybrid routing?

<!-- q: new=false; section=Hybrid Connectivity: Direct Connect & Site-to-Site VPN -->

VGWs suit simple single-VPC hybrid setups; TGWs scale hybrid routing across many VPCs, regions, and SD-WAN/VPN connections.



### Q49: When should you choose ALB vs. NLB vs. GWLB?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

- **ALB:** Layer 7 HTTP/HTTPS routing, host/path rules, gRPC, WebSockets.
- **NLB:** Layer 4 TCP/UDP/TLS, ultra-low latency, static IPs per AZ, extreme throughput, PrivateLink backends.
- **GWLB:** Inline deployment and scaling of third-party virtual appliances (firewalls, IDS/IPS) using GENEVE encapsulation.



### Q50: How does Gateway Load Balancer (GWLB) preserve source/destination context for appliances?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

GWLB encapsulates packets in **GENEVE** headers carrying flow metadata to appliances and strips/returns them cleanly.

![Figure 6: Gateway Load Balancer: transparent inline inspection using GENEVE.](assets/img/aws-fig6.webp)



### Q51: How do NLB static IPs work across Availability Zones?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

You can assign one Elastic IP per enabled AZ, giving clients predictable allowlistable IP addresses with zonal isolation.

:::update
NLB now supports **security groups** (2023), so you can restrict client sources at the NLB itself; keep the target security group allowing the NLB SG. EIPs per AZ remain the method to provide fixed IPs to clients.
:::



### Q52: Why should cross-zone load balancing be evaluated carefully on NLB and ALB?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Enabling cross-zone load balancing balances requests evenly across all targets regardless of AZ, while disabling it keeps traffic local to the AZ to reduce cross-AZ data transfer costs and isolate AZ failures.



### Q53: How does AWS Global Accelerator improve performance over DNS-based routing?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

It provides two static anycast IPs that route user traffic onto the AWS global network at the nearest edge location, avoiding public internet congestion and enabling instant TCP/UDP failover without DNS TTL delays.



### Q54: When do you use CloudFront vs. Global Accelerator?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Use **CloudFront** for caching and accelerating HTTP/HTTPS web/media content at edge locations; use **Global Accelerator** for non-HTTP/TCP/UDP workloads, dynamic APIs, or instant anycast IP failover.



### Q55: How does Route 53 latency-based routing differ from geoproximity routing?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Latency-based routing directs users to the AWS Region with the lowest measured network latency; geoproximity routing directs traffic based on geographic location and optional bias values.



### Q56: How do Route 53 health checks prevent blackholing traffic?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Route 53 can probe endpoints from multiple global health-checkers and remove unhealthy records or fail over to backup targets.



### Q57: What is Route 53 Resolver, and why are inbound/outbound endpoints needed?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Route 53 Resolver enables bidirectional DNS resolution between VPCs and on-premises networks—inbound endpoints let on-premises query VPC private hosted zones, and outbound endpoints forward VPC queries to on-premises DNS.

![Figure 7: Hybrid DNS with Resolver endpoints and shared forwarding rules.](assets/img/aws-fig7.webp)



### Q58: How do you use Route 53 Resolver forwarding rules at scale?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Share Resolver rules via RAM across accounts and route specific domain suffixes (e.g., corp.internal) to on-premises DNS while keeping amazonaws.com or public domains local.



### Q59: What is DNS hijacking / cache poisoning mitigation in Route 53 and Resolver?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Use **Route 53 Resolver DNS Firewall** to block malicious domains, enforce allow/block lists, and prevent data exfiltration via DNS tunneling.



### Q60: How does TLS termination at ALB vs. pass-through at NLB affect security and observability?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

ALB terminates TLS and inspects HTTP headers/WAF rules (requiring re-encryption to backend if end-to-end TLS is needed); NLB can pass TLS straight through to backend instances.



### Q61: What is Proxy Protocol on NLB, and why is it used?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Proxy Protocol prepends client connection metadata (such as real client IP) to TCP/TLS streams when TLS is terminated on the backend instance.



### Q62: How do you handle connection draining (deregistration delay) during deployments?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Configure an appropriate deregistration delay so in-flight requests finish cleanly before targets are removed or scaled in.



### Q63: How does AWS WAF integrate with ALB and CloudFront?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

WAF inspects Layer 7 requests at CloudFront edge locations or on ALBs to block SQLi, XSS, rate spikes, and bad bots before traffic reaches application servers.



### Q64: What is the difference between AWS Shield Standard and AWS Shield Advanced?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Shield Standard protects automatically against common Layer 3/4 DDoS attacks; Shield Advanced adds 24/7 SRT access, enhanced Layer 7 visibility, cost protection against DDoS scaling charges, and custom mitigations.



### Q65: How do you design active-active multi-Region architectures with Route 53?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Use weighted or latency-based routing with active health checks across Regions, paired with active-active or resilient data replication layers.



### Q66: Why can DNS TTLs cause failover lag even when health checks trigger?

<!-- q: new=false; section=Load Balancing, Global Traffic & Edge Networking -->

Recursive resolvers and clients may cache records up to the configured TTL—so keep failover TTLs low (e.g., 30–60 seconds) while balancing query volume and cost.



### Q67: What are the three types of VPC Endpoints?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

**Gateway endpoints** (for S3 and DynamoDB), **Interface endpoints** powered by PrivateLink, and **Gateway Load Balancer endpoints**.



### Q68: How does a Gateway Endpoint differ from an Interface Endpoint?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

Gateway endpoints add a prefix-list route in the VPC route table with no ENI cost; Interface endpoints place elastic network interfaces (ENIs) in subnets with Private DNS and Security Group controls.



### Q69: How does AWS PrivateLink work?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

It exposes services hosted in a provider VPC over an NLB and VPC Endpoint Service to consumer VPCs privately over the AWS network without peering or public IPs.



### Q70: Why is PrivateLink preferred over VPC Peering for SaaS or cross-org service exposure?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

It avoids CIDR overlap issues, prevents full network reachability between consumer and provider VPCs, and exposes only the intended service port.



### Q71: How do VPC Endpoint Policies restrict access?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

They act as resource-like IAM policies on the endpoint to control which principals, actions, or resources can traverse that specific endpoint.



### Q72: What is a common mistake with S3 Gateway Endpoints and bucket policies?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

Forgetting to scope aws:SourceVpce or aws:SourceVpc properly in bucket policies, which can either over-allow access or accidentally block legitimate traffic.



### Q73: How does AWS Network Firewall inspect traffic?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

It deploys stateful and stateless inspection engines into dedicated firewall subnets using Suricata-compatible rules, domain lists, and IP/port rules.



### Q74: Why do you place Network Firewall in dedicated firewall subnets?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

It isolates inspection ENIs and allows clean routing steering between ingress/egress gateways, TGW, and workload subnets.



### Q75: How do you prevent bypassing a central firewall in a VPC?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

Lock down workload route tables so all north-south or cross-trust traffic must pass through the firewall/TGW, and restrict Security Groups and NACLs.



### Q76: What is the difference between stateful and stateless rule groups in AWS Network Firewall?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

Stateless rules evaluate individual packets independently (e.g., fast drop/forward); stateful rules track connection state, application protocols, and domain/TLS inspection.



### Q77: How does TLS inspection in AWS Network Firewall work?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

It decrypts/inspects supported TLS traffic using a managed or customer-provided CA certificate so rules can evaluate full URLs/domains rather than SNI alone.



### Q78: How do Security Group referencing rules work across VPCs?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

You can reference a Security Group ID from a peered VPC or across a Transit Gateway/PrivateLink path where supported, avoiding brittle IP allowlists.



### Q79: What is an ENI, and how does moving an ENI differ from assigning a secondary IP?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

An ENI is a virtual network interface that can be detached/reattached to another instance in the same AZ; secondary IPs are additional IP addresses bound to an existing ENI.



### Q80: How does Enhanced Networking (ENA) improve EC2 network performance?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

ENA uses single root I/O virtualization (SR-IOV) to bypass hypervisor software switching, delivering higher PPS, lower latency, and lower CPU overhead.



### Q81: What is placement group impact on network performance?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

**Cluster** placement groups pack instances close together for low-latency, high-throughput intra-AZ communication; **Spread** and **Partition** groups isolate hardware failure domains.



### Q82: How do you audit network security posture across an AWS Organization?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

Combine AWS Config rules, Security Hub, VPC Flow Logs, Network Firewall logs, Route 53 Resolver DNS query logs, and Reachability Analyzer.



### Q83: Why should you avoid overly broad 0.0.0.0/0 SSH/RDP rules even in private subnets?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

Compromised adjacent hosts or lateral movement can exploit open management ports—use **AWS** **Systems Manager Session Manager** instead of inbound SSH/RDP.



### Q84: How do you protect against lateral movement between environments?

<!-- q: new=false; section=Private Connectivity, Endpoints & Network Security -->

Segment VPCs/accounts, enforce separate TGW route tables, restrict Security Groups to explicit source SGs/CIDRs, and inspect east-west traffic where required.



### Q85: How do you troubleshoot intermittent packet loss between two EC2 instances in different AZs?

<!-- q: new=false; section=Governance -->

Check CPU/network throttling metrics (NetworkPacketsOut/In, EBS/instance limits), ENA driver status, placement group layout, VPC Flow Logs for drops, and OS-level socket/conntrack limits.



### Q86: What are the biggest hidden drivers of AWS data transfer costs?

<!-- q: new=false; section=Governance -->

Cross-AZ traffic, inter-Region traffic, NAT Gateway processing/hourly charges, and internet egress—often exceeding compute costs in data-heavy systems.



### Q87: How can you reduce NAT Gateway data processing costs?

<!-- q: new=false; section=Governance -->

Use **Gateway Endpoints** for S3/DynamoDB, **Interface Endpoints** for AWS APIs, and keep AZ-local traffic within the same AZ instead of crossing AZs.



### Q88: How do you optimize cross-AZ data transfer costs without hurting high availability?

<!-- q: new=false; section=Governance -->

Enable AZ-aware routing/affinity where safe (such as AZ-local client routing, zonal caching, or disabling NLB cross-zone when targets are balanced per AZ) while keeping multi-AZ failover active.



### Q89: What is Traffic Mirroring, and when should you use it instead of VPC Flow Logs?

<!-- q: new=false; section=Governance -->

Traffic Mirroring copies full packet payloads from ENIs to monitoring/IDS appliances for deep packet inspection, whereas Flow Logs only capture metadata summaries.



### Q90: Why must you be cautious with Traffic Mirroring in high-throughput production workloads?

<!-- q: new=false; section=Governance -->

Mirroring full packet streams consumes bandwidth, increases target appliance load, and can add cost if not filtered carefully.



### Q91: How do you enforce network governance using Infrastructure as Code (IaC)?

<!-- q: new=false; section=Governance -->

Manage VPCs, TGWs, route tables, firewalls, and endpoint policies via Terraform/CloudFormation modules in CI/CD with automated drift detection and policy checks.



### Q92: How do Service Control Policies (SCPs) support lead-level network governance?

<!-- q: new=false; section=Governance -->

SCPs can block unauthorized creation of public subnets/IGWs, disabling Flow Logs, modifying shared network infrastructure, or attaching unapproved VPCs.



### Q93: What is your approach to designing a zero-downtime IPv4 CIDR expansion or migration?

<!-- q: new=false; section=Governance -->

Add a secondary CIDR block to the VPC if space permits, provision new subnets, migrate workloads/ENIs or deploy new fleets with updated routes/DNS, and verify reachability before retiring old ranges.



### Q94: How do you plan IP address space for a new enterprise cloud landing zone?

<!-- q: new=false; section=Governance -->

Allocate a large contiguous supernet (e.g., /16 or /12 per region) in IPAM, reserve growth buffers, avoid 10.0.0.0/8 collisions with on-premises ranges, and assign sized /20–/24 blocks per VPC/AZ.



### Q95: What happens when an EC2 instance hits its network bandwidth or PPS limit?

<!-- q: new=false; section=Governance -->

Packets are queued or dropped at the host/ENA layer, causing latency spikes, retransmissions, or timeouts even if Security Groups and routes are valid.



### Q96: How do you distinguish between an application timeout, a load balancer timeout, and a network drop?

<!-- q: new=false; section=Governance -->

Inspect ALB/NLB access logs and CloudWatch metrics (HTTPCode_ELB_5XX, TargetResponseTime, ClientTLSNegotiationErrorCount) alongside VPC Flow Logs and app logs.



### Q97: What is a "blackhole route" in a route table, and how do you fix it?

<!-- q: new=false; section=Governance -->

A route pointing to a target (like a deleted peering connection, TGW attachment, or ENI) that no longer exists—fix by updating or deleting the stale route.



### Q98: How do you design resilient DNS for hybrid and multi-VPC environments?

<!-- q: new=false; section=Governance -->

Deploy Route 53 Resolver inbound/outbound endpoints across at least two AZs, share forwarding rules via RAM, and maintain redundant on-premises DNS forwarders.



### Q99: How do you balance security inspection with latency budgets in lead architectures?

<!-- q: new=false; section=Governance -->

Only route traffic that requires inspection (such as untrusted ingress, internet egress, or cross-trust east-west traffic) through firewalls/proxies, bypassing inspection for trusted internal paths when safe.



### Q100: As a Lead/Principal engineer, how do you evaluate a proposed networking architecture in a design review?

<!-- q: new=false; section=Governance -->

Verify IP scalability and non-overlap, multi-AZ/multi-Region resilience, least-privilege segmentation, observability (Flow Logs/metrics/alarms), cost predictability, and operational simplicity.



### N1: What is AWS Cloud WAN and when would you choose it over Transit Gateway peering?

<!-- q: new=true; section=Architecture, Hybrid and Global Networking (new) -->

Cloud WAN builds a **global core network** from a single **JSON core network policy**: segments (isolation domains), a **core network edge (CNE)** in each chosen Region, attachments (VPC, VPN, Connect, TGW route-table attachments) mapped to segments by tags, and routing/segment-sharing policy. Compared with manual TGW peering and static routes per Region, it gives dynamic routing between edges, centrally defined segmentation, versioned policy changes and Network Manager visibility. Choose it for multi-Region, multi-account estates (and SD-WAN integration); TGW is still fine for single-Region hubs.

![Figure 8: AWS Cloud WAN: one policy, core network edges per Region, segments across them.](assets/img/aws-fig8.webp)



### N2: Explain TGW route table association versus propagation with an example.

<!-- q: new=true; section=Architecture, Hybrid and Global Networking (new) -->

A spoke VPC attachment is associated with one TGW route table (the table used when traffic **enters** the TGW from that attachment). Its CIDR is propagated (or statically added) into one or more tables that should be able to **reach** it. Example: Prod spokes associate with `rt-prod` and propagate into `rt-shared`; the shared-services VPC associates with `rt-shared` and propagates into `rt-prod`. Prod can reach shared services but Prod cannot reach Dev because no propagation exists between them.



### N3: How do you build centralized egress and east-west inspection with TGW and Gateway Load Balancer?

<!-- q: new=true; section=Architecture, Hybrid and Global Networking (new) -->

- Spokes attach to TGW; the **inspection VPC** attachment has appliance mode on.
- Spoke route table sends `0.0.0.0/0` to the inspection attachment.
- In the inspection VPC, TGW subnet route points to a **GWLB endpoint** per AZ; GWLB distributes to firewall appliances (GENEVE, UDP 6081) which return packets to the endpoint; then NAT gateways in public subnets provide egress.
- Return routes mirror the path: public subnet -> GWLB endpoint -> TGW subnet.

Watch for: asymmetry (appliance mode), GWLB health checks, AZ-aware routes, and bandwidth/throughput limits of the appliances.



### N4: How do GENEVE, flow stickiness and fail-open work on a Gateway Load Balancer?

<!-- q: new=true; section=Architecture, Hybrid and Global Networking (new) -->

GWLB operates at layer 3 and **encapsulates original packets in GENEVE** to the appliance target, keeping the original source/destination. Flow stickiness uses a 5-tuple hash (3-tuple or 2-tuple configurable) so a flow stays with one appliance; if the appliance fails, existing flows are rehashed (stateful firewalls will reset). Health checks use TCP/HTTP on the appliance, and target failover options allow rebalancing or keeping flows; design for N+1 appliances per AZ.



### N5: What are the Direct Connect resiliency models and how would you design a maximum-resiliency setup?

<!-- q: new=true; section=Architecture, Hybrid and Global Networking (new) -->

AWS defines **Maximum**, **High** and **Development/Test** models. Maximum: two or more Direct Connect locations, each with two connections on separate devices, terminating on different customer routers; one **Direct Connect gateway** with VIFs on every connection; BGP with BFD and consistent local-pref communities; and a Site-to-Site VPN as backup. Use **SiteLink** for site-to-site traffic across the AWS backbone, and MACsec or IPsec for encryption requirements.



### N6: How do Direct Connect, Site-to-Site VPN and Transit Gateway route preference interact?

<!-- q: new=true; section=Architecture, Hybrid and Global Networking (new) -->

AWS picks routes in this order: **longest prefix match**, then for equal prefixes: local routes, **Direct** **Connect** (preferred over VPN), static VPN, then BGP VPN, with AS-path and other BGP attributes inside each class. On the TGW, VPN attachments support **ECMP** across tunnels (each tunnel 1.25 Gbps) to scale beyond one tunnel, while Direct Connect does not ECMP with VPN. Use more-specific prefixes on DX to keep VPN as pure backup.



### N7: What is the difference between PrivateLink, VPC Lattice, VPC peering and Transit Gateway?

<!-- q: new=true; section=Architecture, Hybrid and Global Networking (new) -->

| Option | Layer | Best for | Notes |
|---|---|---|---|
| VPC peering | L3 | Simple 1:1 reachability | non-transitive, no overlapping CIDRs |
| Transit Gateway | L3 hub | Many VPCs / hybrid | central routing, per-GB cost, needs routing design |
| PrivateLink | L4 service exposure | Publish one service to consumers, SaaS | overlapping CIDRs OK, one-way initiation |
| VPC Lattice | L7 service network | Service-to-service with auth policies | HTTP/HTTPS/gRPC, IAM auth, no routing between VPCs |

![Figure 9: VPC Lattice: an application-layer service network across VPCs and accounts.](assets/img/aws-fig9.webp)



### N8: What is VPC Lattice and how does it simplify service-to-service connectivity?

<!-- q: new=true; section=Architecture, Hybrid and Global Networking (new) -->

VPC Lattice provides an **application-layer service network**: you register services (targets: instances, IPs, Lambda, ALB, ECS/EKS), associate VPCs to the service network, and Lattice handles discovery (DNS), load balancing, **IAM-based auth policies** and observability across VPCs and accounts, regardless of overlapping CIDRs. It avoids hub-and-spoke routing design for east-west application traffic; you still need TGW/peering for non-HTTP and L3 traffic.



### N9: How do Route 53 Resolver endpoints, forwarding rules and Profiles work for hybrid DNS?

<!-- q: new=true; section=DNS, IPv6 and Address Management (new) -->

- **Inbound endpoint:** ENIs in your VPC that on-premises DNS servers forward to for AWS private zones.
- **Outbound endpoint + forwarding rules:** the VPC resolver forwards matching domains (for example `corp.example.com`) to on-premises DNS over DX/VPN.
- Rules are shared across accounts with **AWS RAM** and associated to VPCs; **Route 53 Profiles** bundle private hosted zones, rules, and DNS Firewall groups so they can be applied to many VPCs consistently.
- Place endpoints in at least two AZs; budget for query limits (~1024 packets/s per ENI).



### N10: How do IPv6-only subnets work, and what are DNS64 and NAT64?

<!-- q: new=true; section=DNS, IPv6 and Address Management (new) -->

An IPv6-only subnet has no IPv4 addresses. For IPv4-only destinations, enable **DNS64** on the subnet (Resolver synthesises AAAA records in `64:ff9b::/96`) and route that prefix to a **NAT gateway**, which performs NAT64. Outbound-only IPv6 internet uses an **egress-only internet gateway**. Benefits: no address exhaustion and avoiding the public IPv4 charge (AWS bills each public IPv4 address hourly since 2024).

![Figure 10: IPv6-only workloads reaching IPv4 services through DNS64 and NAT64.](assets/img/aws-fig10.webp)



### N11: How does VPC IPAM help govern IP space across an AWS Organization?

<!-- q: new=true; section=DNS, IPv6 and Address Management (new) -->

IPAM defines **scopes** (private and public), a hierarchy of **pools** per Region/environment, and **allocation** **rules** (allowed netmask range, tags, locale). New VPCs request a CIDR from a pool instead of hard-coding one; IPAM tracks utilisation, detects overlaps and non-compliant allocations, and integrates with RAM and Organizations. Plan top-level pools (for example /8 split by Region), reserve ranges for on-premises and M&A, and monitor via CloudWatch/EventBridge.



### N12: What are the guardrails for overlapping CIDRs after an acquisition?

<!-- q: new=true; section=DNS, IPv6 and Address Management (new) -->

Options: renumber (cleanest), **private NAT gateway** at the boundary, **PrivateLink** to expose only specific services, VPC Lattice, or a NAT'd partner VPC via a TGW with separate route tables and a firewall. Avoid peering or TGW routing between overlapping ranges; document the NAT mappings and manage DNS (split-horizon) carefully.



### N13: How does AWS Network Firewall work, and how do you size and deploy it?

<!-- q: new=true; section=Security, Observability and Cost (new) -->

Managed, Suricata-compatible, stateful and stateless rule engine deployed through **firewall endpoints** in dedicated subnets per AZ (traffic is routed to the endpoint and back). Features: domain/URL allow-lists, Suricata IPS rules, managed rule groups, **TLS inspection**, flow logs. Use centralized inspection with TGW appliance mode or distributed endpoints per VPC; scale is automatic, billed per endpoint-hour and per GB. Firewall Manager can deploy policies at Organization scale.



### N14: What is VPC Block Public Access (BPA)?

<!-- q: new=true; section=Security, Observability and Cost (new) -->

BPA is an account-level control (introduced in late 2024) that blocks internet traffic through internet gateways and egress-only gateways to VPCs in a Region, in **bidirectional** or **ingress-only** mode, with **exclusions** for chosen VPCs/subnets. It lets security teams enforce 'no public exposure' independent of individual route tables and security groups.



### N15: What is AWS Verified Access and how does it differ from Client VPN?

<!-- q: new=true; section=Security, Observability and Cost (new) -->

Verified Access provides **VPN-less, zero-trust access** to HTTP(S) and (now) TCP applications: each request is evaluated against identity (IAM Identity Center/OIDC) and device posture (CrowdStrike, Jamf and others) using Cedar policies, with logging. Client VPN is network-level access (OpenVPN) to the VPC; Verified Access is application-level per request.



### N16: How do you use VPC Flow Logs, Reachability Analyzer and Network Access Analyzer together?

<!-- q: new=true; section=Security, Observability and Cost (new) -->

- **Flow Logs** (custom format with `pkt-srcaddr`, `flow-direction`, `tcp-flags`, `traffic-path`) to S3/CloudWatch, queried with Athena: shows ACCEPT/REJECT but not reasons.
- **Reachability Analyzer:** static analysis of configuration between two endpoints; tells you the blocking component (route, SG, NACL, TGW).
- **Network Access Analyzer:** finds unintended paths (for example internet to database) against a scope definition.
- **Traffic Mirroring** for packet-level detail, **CloudWatch Network Monitor / Internet Monitor** for path health.



### N17: Which ENA metrics tell you that an EC2 instance hit a network limit?

<!-- q: new=true; section=Security, Observability and Cost (new) -->

On the instance run `ethtool -S eth0` and look for `bw_in_allowance_exceeded`, `bw_out_allowance_exceeded`, `pps_allowance_exceeded`, `conntrack_allowance_exceeded` and `linklocal_allowance_exceeded`; non-zero and rising counters mean packets were queued or dropped by the instance limits. CloudWatch exposes the same via the CloudWatch agent (`ethtool` plugin). Remedies: larger instance, spread flows, enhanced networking with ENA Express, or tune connection usage.



### N18: How would you reduce AWS data-transfer and NAT costs in a hub-and-spoke network?

<!-- q: new=true; section=Security, Observability and Cost (new) -->

Approximate list prices (verify for your Region): NAT gateway about 0.045 USD per GB processed plus hourly; TGW about 0.02 USD per GB plus attachment-hours; cross-AZ 0.01 USD per GB each direction; PrivateLink about 0.01 USD per GB plus endpoint-hours.

- Use **gateway endpoints** (free) for S3 and DynamoDB; interface endpoints for heavy AWS API traffic.
- Keep chatty tiers in one AZ where resilience allows, and disable cross-zone LB when safe.
- Avoid hairpinning through TGW for traffic that can stay local; use VPC peering for very high-volume pairs.
- One NAT gateway per AZ, route S3 around NAT, use IPv6 egress-only gateways.



### N19: How do you structure a multi-account network landing zone?

<!-- q: new=true; section=Security, Observability and Cost (new) -->

A dedicated **Network account** owns TGW or Cloud WAN, inspection VPCs, Direct Connect gateways, Route 53 Resolver rules and IPAM, shared through **RAM**; workload accounts get VPCs or **shared subnets (VPC** **sharing)**. Guardrails: SCPs (deny IGW creation, deny peering outside of approved), **AWS Firewall** **Manager** and Config rules, IaC modules (Terraform/CloudFormation) with CI checks, and centralised logging (Flow Logs, DNS query logs, firewall logs) to a log-archive account.



### N20: How do you troubleshoot intermittent connectivity between two instances in different VPCs?

<!-- q: new=true; section=Security, Observability and Cost (new) -->

1. Confirm the path with Reachability Analyzer (routes both ways, SGs, NACLs, TGW association and

propagation).

2. Flow Logs on both ENIs: REJECT vs missing records (asymmetry, firewall in the middle).

3. Appliance mode and AZ affinity for inspected paths.

4. MTU / PMTUD (ICMP type 3 code 4 blocked?) with DF pings.

5. Instance limits: ENA allowance counters, conntrack, ephemeral port exhaustion on NAT

(ErrorPortAllocation metric).

6. Packet capture with Traffic Mirroring, and OS-level firewall/`ss -s`.

