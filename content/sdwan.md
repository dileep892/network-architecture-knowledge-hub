<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is SD-WAN, and why is it Important?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN separates the control plane and data plane of WAN networks, allowing centralized management and intelligent path selection. It replaces static, hardware-driven routing with software-defined automation that adapts dynamically to changing conditions.

Businesses rely on SD-WAN to cut WAN costs, improve application performance, and ensure secure cloud access without depending solely on MPLS. In 2020, SD-WAN's importance extends to AI-driven analytics, edge computing, and seamless integration with SASE.



### Q2: How Does SD-WAN Differ from Traditional WAN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Traditional WANs rely heavily on MPLS links and manual configuration, resulting in rigidity and high costs. SD-WAN, by contrast, leverages broadband, LTE, or even 5G connections with dynamic policy enforcement. It uses real-time link monitoring to choose optimal routes automatically. Traditional WANs focus on site-to-site connectivity; SD-WAN focuses on user-to-application experience, particularly for SaaS and cloud workloads.



### Q3: What Are the Main Components of SD-WAN Architecture?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The components of SD-WAN architecture include four major components:

- **vManage (Orchestrator):** Provides centralized configuration, templates, and analytics.
- **vSmart (Controller):** Manages the control plane, policy distribution, and route advertisements.
- **vBond (Orchestration Node):** Handles authentication, NAT traversal, and control-plane connectivity.
- **vEdge or cEdge Routers (Data Plane):** Forward packets, maintain IPsec tunnels, and enforce policies.

This distributed yet centrally managed model offers scalability and simplified operations.

:::accuracy
Cisco renamed Viptela-era products: vManage is now **SD-WAN Manager**, vSmart is **SD-WAN** **Controller**, vBond is **SD-WAN Validator**, and vEdge / cEdge are **WAN Edge** routers (Catalyst 8000, ISR/ASR running IOS XE SD-WAN; vEdge hardware is end-of-life). The product is called **Cisco Catalyst SD-WAN**. The old names are still common in interviews, so know both.
:::

![Figure 1: Management, control and data planes of a Catalyst SD-WAN fabric.](assets/img/sdwan-fig1.webp)



### Q4: What is the Difference Between Control Plane and Data Plane?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The Difference Between Control Plane and the Data Plane are as follows:

| Aspect | Control Plane | Data Plane |
|---|---|---|
| Function | Decides where to send traffic | Actually forwards the traffic |
| Role | Routing, signaling, and network management | Packet forwarding, switching |
| Processing | CPU-intensive, slower | Hardware-accelerated, faster |
| Examples | Routing protocols (OSPF, BGP), ARP | Packet switching, NAT, ACL enforcement |
| Location | Runs on router CPU | Runs in ASICs / hardware forwarding chips |



### Q5: What is OMP (Overlay Management Protocol)?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

OMP is the proprietary protocol that synchronizes routes, policies, and TLOC information between SD-WAN controllers and edges. It operates over secure control connections and ensures consistent visibility of network paths. Without OMP, the SD-WAN overlay would lack centralized intelligence and route convergence.



### Q6: What is a TLOC and why is it Important?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

A Transport Locator (TLOC) uniquely identifies a WAN transport connection. It includes a color (e.g., MPLS, public-internet), encapsulation type, and system IP. TLOCs allow SD-WAN devices to recognize different link types and establish IPsec tunnels, enabling load balancing and resilience across transports.

![Figure 2: A TLOC identifies one WAN attachment point: system-IP, colour and encapsulation.](assets/img/sdwan-fig2.webp)



### Q7: What Are SD-WAN Colors?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN Colors classify WAN links to define routing behavior. For example, an MPLS circuit might use the color “mpls”, while an Internet link uses “biz-internet”. Policies can then direct critical applications like VoIP over MPLS and web traffic over broadband. This color-coded logic simplifies link selection.



### Q8: What is an Overlay in SD-WAN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

An overlay in SD-WAN is a secure, logical network that abstracts the underlying transport. It creates encrypted tunnels between sites using IPsec or DTLS, allowing policy-driven traffic steering independent of the physical underlay. Overlays enable secure communication even across untrusted public networks.



### Q9: What Are the Key Benefits of SD-WAN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The Key Benefits of SD-WAN are:

- **Reduced Costs:** Uses cost-effective internet links.
- **Simplified Management:** Centralized orchestration replaces manual router configuration.
- **Enhanced Security:** End-to-end encryption and segmentation.
- **Improved Cloud Performance:** Direct connectivity to SaaS and IaaS.
- **Application Awareness:** Intelligent routing based on performance SLAs.



### Q10: Which Vendors Lead the SD-WAN Market in 2026?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The vendors leading the SD-WAN market in 2026 are those delivering strong security integration, cloud optimization, and advanced analytics capabilities. Cisco, Fortinet, VMware, Versa Networks, and Palo Alto Networks remain dominant. They offer integrated SASE, automation APIs, and AI-driven telemetry. Cisco’s vManage platform, Fortinet’s Security Fabric, and VMware’s VeloCloud continue setting enterprise benchmarks.

| Vendor | Key Features | Integration Strength |
|---|---|---|
| Cisco (Viptela & Meraki) | Scalable orchestration, strong security | Deep SASE & cloud integration |
| Fortinet | Built-in NGFW, WAN optimization | Excellent security fabric |
| VMware VeloCloud | Cloud gateway acceleration | Best SaaS optimization |
| Versa Networks | Unified SD-WAN + SASE platform | Flexible multi-tenant support |
| Palo Alto Networks (Prisma SD-WAN) | AI-based path selection, ZTNA | Advanced threat prevention |

:::accuracy
Vendor landscape: Cisco (Catalyst SD-WAN, Meraki), Fortinet (Secure SD-WAN), Palo Alto Networks (Prisma SD-WAN, formerly CloudGenix), Versa, HPE Aruba (EdgeConnect, formerly Silver Peak) and VMware VeloCloud, which moved out of Broadcom to Arista (announced in 2025). Check current analyst reports before quoting rankings.
:::



### Q11: How Does SD-WAN Support Hybrid WANs?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN Supports Hybrid WANs that combine MPLS and Internet connections. SD-WAN intelligently distributes traffic using real-time path performance data. It selects the best route per application, ensuring redundancy, cost control, and optimal experience.



### Q12: What Are the Common Deployment Models?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The Common Deployment Models are as follows:

- **On-Premises:** Managed entirely within enterprise data centers.
- **Cloud-Hosted:** Managed via vendor cloud portals.
- **Hybrid:** Combines on-prem orchestration with cloud analytics for global scalability.



### Q13: What is Zero-Touch Provisioning (ZTP)?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

ZTP automates edge device onboarding. When powered on, a new router contacts the orchestrator using pre-installed certificates, downloads configurations, and forms tunnels; no manual setup required. This drastically reduces deployment time for large branch networks.

:::update
Modern ZTP/PnP flow: the edge boots with DHCP, resolves a cloud redirector (Cisco PnP Connect, formerly ZTP server) through DNS, receives the address of your SD-WAN Validator, authenticates with its device certificate and downloads its configuration from the Manager (Day-0 bootstrap).
:::



### Q14: What Factors Should Be Considered During SD-WAN Design?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The key factors that should be considered during SD-WAN design include:

- Application criticality and bandwidth requirements
- Redundancy and link diversity
- Security segmentation
- Cloud and SaaS access strategies
- Future scalability and automation capability



### Q15: What is Direct Internet Access (DIA)?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

DIA enables branch offices to access SaaS or cloud applications directly instead of routing traffic through a central data center. This minimizes latency, reduces bandwidth bottlenecks, and improves user productivity.

:::update
DIA is usually enforced with a data policy or NAT on the VPN 0 interface (`nat` on the tunnel / transport interface and a `0.0.0.0/0` route or policy-based local exit), combined with ZBFW/UTD or a Secure Internet Gateway for inspection. Cloud OnRamp for SaaS can choose between DIA and a gateway per application based on measured quality.
:::



### Q16: What is a Service VPN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Service VPNs logically segment traffic within SD-WAN. For instance, VPN 0 handles transport interfaces, VPN 512 manages system traffic, and VPN 1+ carries user data. Each VPN can have distinct policies and route tables for security and control.



### Q17: What is a Centralized Policy?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

A centralized policy, defined in vManage, applies globally. It influences traffic routing, QoS, and security posture across all sites. This ensures consistent enforcement and simplifies large-scale management.



### Q18: What’s the Difference Between Data and Control Policies?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The Difference Between Data and Control Policies are:

- **Data Policies:** Define how packets are forwarded, path selection, QoS, and ACLs.
- **Control Policies:** Regulate route exchange and topology formation. Together, they give granular control over network behavior.

![Figure 3: Where each policy type is defined and where it is enforced.](assets/img/sdwan-fig3.webp)



### Q19: What is a Performance SLA in SD-WAN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

A Performance SLA in SD-WAN defines acceptable latency, loss, and jitter levels for each path. SD-WAN continuously monitors these metrics, rerouting traffic when thresholds are breached. For instance, video conferencing can automatically switch to a higher-quality link during congestion.

![Figure 4: Application-aware routing: BFD measurements decide which tunnel meets the SLA class.](assets/img/sdwan-fig4.webp)



### Q20: How Does SD-WAN Improve Security?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN improves security encrypts all traffic via IPsec, enforces segmentation, and integrates with threat-intelligence systems. It also supports micro-segmentation, preventing lateral attacks. Many vendors enhance SD-WAN with SASE for unified security enforcement.



### Q21: What Encryption Protocols Are Used?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The encryption protocols commonly used in SD-WAN include IPsec, DTLS, and TLS. These protocols ensure secure tunnel creation and maintain data integrity, even over public networks.

:::accuracy
Data plane: IPsec ESP (AES-256-GCM on IOS XE SD-WAN, AES-256-CBC with HMAC-SHA1 on legacy) or GRE; the keys are generated by each edge and exchanged through **OMP**, not through IKE. Control plane: **DTLS** (UDP, default base port 12346) or **TLS** (TCP, 23456). TLS is not used for tunnels between edges.
:::



### Q22: What is Segmentation in SD-WAN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The Segmentation in SD-WAN isolates departments, users, or applications at a logical level. For example, IoT devices can be separated from corporate traffic, minimizing risk exposure and meeting compliance requirements.



### Q23: How is Zero-Trust Implemented in SD-WAN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Zero-Trust continuously authenticates users and devices before granting access. It combines identity-based policies, certificates, and least-privilege principles, ensuring no implicit trust within the network.



### Q24: What Role Does NGFW Play in SD-WAN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

A Next-Generation Firewall (NGFW) integrated into the SD-WAN edge inspects traffic deeply, blocks threats, and provides URL filtering and intrusion prevention. This reduces the need for separate branch-level security appliances.



### Q25: How Does SD-WAN Integrate with SASE?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SASE merges SD-WAN’s routing intelligence with cloud-native security tools such as CASB, SWG, ZTNA, and FWaaS. The combination ensures secure, identity-driven access from any location or device.

![Figure 5: Branch traffic split between direct internet access, SIG/SSE and the data centre.](assets/img/sdwan-fig5.webp)



### Q26: What Are Common SD-WAN Security Challenges?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

There are many Common SD-WAN Security Challenges, but some of the key ones are as follows:

- Expired or misconfigured certificates
- Weak segmentation policies
- Lack of centralized visibility
- Insufficient key management Automated compliance checks and telemetry reduce these risks.



### Q27: What is a Secure Overlay Tunnel?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Secure Overlay Tunnel is an encrypted logical connection between SD-WAN edges. Each tunnel uses IPsec or DTLS for confidentiality and integrity, securing data across public infrastructure.



### Q28: How Does SD-WAN Handle DDoS Attacks?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN handles DDoS attacks by leveraging behavior analytics and traffic engineering. SD-WAN can isolate malicious flows, rate-limit suspicious traffic, and reroute legitimate packets through unaffected links.



### Q29: How is SD-WAN Performance Monitored?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN Performance monitoring is conducted through vManage dashboards, CLI commands, SNMP, or REST APIs. These tools provide SLA reports, latency graphs, and link health statistics for proactive issue detection and resolution.



### Q30: What is Telemetry in SD-WAN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Telemetry in SD-WAN continuously streams operational data, bandwidth usage, jitter, and route changes to the orchestrator. AI-driven analytics then predict failures and recommend optimizations.



### Q31: What Are Common Troubleshooting Commands?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Common troubleshooting involves various commands, with key examples including the following:

- **show control connections** – verifies control plane health.
- **show omp peers** – checks overlay neighbor status.
- **show app-route sla-class** – monitors application SLA performance.

| Parameter | Purpose | Tool / Command |
|---|---|---|
| Latency (ms) | Measures the delay between endpoints | show app-route sla-class |
| Packet Loss (%) | Detects link quality | vManage performance dashboard |
| Jitter (ms) | Identifies voice/video instability | show bfd sessions |
| Tunnel Status | Verifies connectivity health | show control connections |
| OMP Peers | Checks control-plane relationships | show omp peers |
| Device Reachability | Confirms template push success | ping system-ip |
| Template Logs | Identifies configuration errors | vManage task logs |

:::update
On IOS XE SD-WAN the commands carry the `sdwan` keyword: `show sdwan control` `connections`, `show sdwan control connection-history`, `show sdwan omp peers`, `show sdwan omp routes`, `show` `sdwan bfd sessions`, `show sdwan app-route stats`, `show sdwan policy from-vsmart`, `show sdwan running-config`. On vEdge the same commands omit `sdwan`. Also use `show sdwan certificate installed` and `show clock` (certificates fail with a time skew).
:::



### Q32: What Causes Tunnel Flaps?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Tunnel flaps occur when tunnels frequently drop, often due to MTU mismatches, link instability, expired keys, or high packet loss. Regular SLA monitoring and redundancy help mitigate these flaps.



### Q33: How Can Template Deployment Failures Be Resolved?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Template deployment failures can be resolved by verifying device reachability, unlocking pending templates, ensuring compatible software versions, and reviewing deployment logs for syntax errors or mismatched variables.



### Q34: What Happens if vBond is Unreachable?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

If vBond is unreachable, new devices cannot be onboarded since vBond handles authentication. However, existing devices continue forwarding data until certificate renewal or control connection re-establishment is needed.

:::accuracy
Slightly incomplete: existing control connections and data tunnels keep working. The OMP graceful restart timer (default 12 hours) lets edges keep forwarding with the last-known OMP routes and policies if controllers become unreachable. New or rebooting edges cannot join, because the Validator is the first contact and also performs NAT-type discovery for them.
:::



### Q35: How Can Automation Support SD-WAN Operations?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Automation supports SD-WAN operations with Python, Ansible, or REST APIs, streamlining repetitive tasks like configuration updates, backups, and auditing. This reduces human error and speeds up deployments.



### Q36: What is the Importance of Real-Time Visibility?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The Importance of Real-time visibility ensures that administrators can detect congestion, monitor SLA violations, and adjust policies instantly. It forms the backbone of proactive network assurance.



### Q37: How Does SD-WAN Enhance Cloud Connectivity?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The SD-WAN enhances cloud connectivity by integrating with cloud gateways and SaaS acceleration nodes. SD-WAN establishes direct, optimized routes to cloud services, significantly improving application response times.



### Q38: What is a Cloud Onramp?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Cloud Onramp automates the discovery of cloud regions and creates optimized paths between SD-WAN edges and cloud providers like AWS, Azure, or GCP. This eliminates manual configuration and latency issues.



### Q39: How Does SD-WAN Integrate with AWS?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN connects to AWS using Transit Gateway or Cloud WAN. These services simplify route management between VPCs and on-prem branches, supporting global scalability and policy control.



### Q40: How Does SD-WAN Improve SaaS Performance?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN improves SaaS performance by continuously monitoring traffic metrics and automatically selecting the lowest-latency gateway, ensuring users have seamless connectivity to applications like Microsoft 365 or Salesforce.



### Q41: What Are the Best Practices for Multi-Cloud Routing?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The best practices for multi-cloud routing are as follows:

- Establish local egress points for each cloud.
- Use consistent security and routing policies.
- Enable automated synchronization via APIs.
- Leverage segmentation for isolation between cloud tenants.



### Q42: How Does SD-WAN Help Remote Workers?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN helps remote workers by providing secure connectivity for home and branch users via encrypted tunnels and identity-based access. It ensures consistent performance and security whether users connect from offices or remote locations.



### Q43: What KPIs Are Critical to Monitor?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Several key KPIs should be monitored in SD-WAN to ensure optimal performance, including the following:

- Latency and jitter
- Packet loss
- Link utilization
- Application performance (QoE)
- Tunnel uptime and SLA compliance These metrics ensure consistent service delivery.



### Q44: How Do AI and ML Enhance SD-WAN in 2026?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

AI and ML enhance SD-WAN by analyzing network telemetry to predict link degradation, automate policy adjustments, and self-heal network faults. By 2026, many SD-WAN solutions will offer AI-driven orchestration for autonomous performance optimization.



### Q45: What Certifications Are Valuable for SD-WAN Professionals?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The Valuable certifications for SD-WAN professionals include:

- Cisco SD-WAN Specialist
- Fortinet NSE SD-WAN
- VMware VeloCloud Certified
- Versa Certified SD-WAN Engineer

These validate skills in deployment, security, and automation, boosting career credibility.

:::update
Relevant today: Cisco **ENSDWI 300-415** (CCNP Enterprise concentration) and CCIE Enterprise Infrastructure, Fortinet NSE 7 SD-WAN, Palo Alto PCNSA/PCNSE (Prisma SD-WAN content), Versa and HPE vendor certifications.
:::



### Q46: What is the Future of SD-WAN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

The Future of SD-WAN is evolving into autonomous WANs powered by AI, integrated seamlessly with SASE and 5G. It will form the backbone of secure edge computing and IoT ecosystems.



### Q47: How Does SD-WAN Support Edge Computing?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN Support Edge Computing provides low-latency, reliable connectivity between edge nodes and central data centers. This is essential for IoT analytics, real-time data processing, and AI workloads.



### Q48: How Does SD-WAN Handle Policy Conflicts?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN handles policy conflicts by having vManage prioritize policies hierarchically, starting with local policies followed by centralized ones. It also validates configurations before deployment, ensuring deterministic conflict resolution and preventing network outages.



### Q49: How Does SD-WAN Ensure Compliance?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

SD-WAN ensures compliance through encrypted tunnels, access control lists, and audit logs. SD-WAN helps organizations meet GDPR, HIPAA, PCI-DSS, and ISO standards while simplifying audits.



### Q50: How Can Organizations Maximize ROI with SD-WAN?

<!-- q: new=false; section=SD-WAN Fundamentals and Operations -->

Organizations can maximize ROI with SD-WAN by adopting hybrid transports, automating management, and leveraging analytics for cost optimization. Reduced downtime, lower MPLS dependency, and improved productivity drive measurable financial gains.

SD-WAN is a software-defined networking technology for optimizing and securing Wide Area Networks. It is based on the SDN Technology. SD-WAN simplifies network management and improves application performance. It is also used to decrease cost of WANs by optimizing the best route for data traffic.



### Q1-2: What is the SD-WAN solution?

<!-- q: new=false; section=Basic SD-WAN Interview Questions and Answers -->

The traditional Wide Area Networks (WAN) were created using MPLS to connect the large proportions of office traffic that is carried within an intranet’s boundary of the enterprise. However, New Cloud Applications such as Microsoft Office 365, Salesforce and Public Cloud Services such as Amazon Web Services and Azure are transforming traffic patterns.

Today, the majority of Enterprise Traffic flows to Public Clouds and the Internet. This has created new requirements for all-in-all security, application performance, Cloud connectivity, WAN Management and operations. SD-WAN provides a brand-new method to manage and operate WAN Infrastructure. It offers a cloud-based solution that offers an efficient, secure and rich service architecture. Salesforce integration services can also make this approach better by facilitating smooth and safe data movement between your on-premise network and Salesforce instances, thereby improving performance and user experience.

:::accuracy
SD-WAN is an overlay: it decouples the transport (MPLS, broadband, LTE/5G) from the application policy, builds IPsec tunnels automatically between sites and steers traffic by measured path quality instead of static routing.
:::



### Q2-2: What are the key benefits offered by SD-WAN?

<!-- q: new=false; section=Basic SD-WAN Interview Questions and Answers -->

The key benefits offered by SD-WAN are:

- **More User-Friendly Experience** – Develop applications in just a few minutes across all platforms and enjoy an unmatched user experience.
- **Greater Agility** – SD-WAN simplifies the deployment and operation of your WAN and improves performance by using lesser bandwidth. Also, it offers the freedom to set up your WAN using any kind of connection like MPLS, Internet, or 4G LTE.
- **Secure Connectivity** – SD-WAN securely connects users to apps in a matter of minutes and safeguards your WAN Edge data to the cloud.



### Q3-2: Which problem can a SD-WAN overcome?

<!-- q: new=false; section=Basic SD-WAN Interview Questions and Answers -->

Here are a few issues that SD-WAN Solutions overcome:

- Create a transport-independent WAN for high diversity and low cost
- Be in compliance with Service Level Agreements (SLAs) for critical business and real-time applications
- Create End-to-End Segmentation in order to safeguard the most critical computing resources of an enterprise
- Optimal User Experience for SaaS and IaaS applications.



### Q4-2: What are vSmart controllers?

<!-- q: new=false; section=Basic SD-WAN Interview Questions and Answers -->

vSmart Controllers form the central part of the solution which establishes policies and connections between branches of the SD-WAN. The central policy engine of Cisco vSmart Controllers offers policies that can be used to alter routing information, access control, segmentation as well as extranets and chaining services.



### Q5-2: What are vBond orchetrators?

<!-- q: new=false; section=Basic SD-WAN Interview Questions and Answers -->

The vBond orchestrator helps with the initial set-up process by ensuring authentication and authorization for all elements in the network. Cisco vBond Orchestrator additionally gives information about how each component communicates with other elements. Cisco vBond orchestrator plays an essential role in the facilitation of Cisco SD-WAN devices which sit behind the Network Address Translation (NAT) to connect to the network.



### Q6-2: What is Cisco vManage?

<!-- q: new=false; section=Basic SD-WAN Interview Questions and Answers -->

Cisco vManage manages the entire solution. Cisco’s GUI is centralized management and provisioning platform that is available for days 0, 1 and day plus for the whole Cisco SD-WAN system. You can log in on the Cisco vManage dashboard to manage and centrally control the WAN. Cisco vManage gives you the capability to manage every aspect of the WAN from setting up, monitoring, and updating routers, to monitoring and troubleshooting applications on the WAN.

:::accuracy
vManage (now SD-WAN Manager) is the management plane: templates (feature and device templates, or CLI/configuration groups in newer releases), monitoring, software upgrades, certificate and device inventory, REST API. In 20.x releases **Configuration Groups and Policy Groups** replace much of the template workflow.
:::



### Q7-2: Is the Cisco SD-WAN solution secure?

<!-- q: new=false; section=Basic SD-WAN Interview Questions and Answers -->

SD-WAN connects security and networking together unlike any other technology. SDWAN offer extremely efficient and scalable security that’s simple to deploy, manage, and maintain, helping companies to take advantage of the latest cloud technology with confidence.

SD-WAN is built on a zero-trust concept and the multilayer security secures every data stream to ensure security starting from the WAN Edge to Cloud. The entire set of SD-WAN components are able to mutually authenticate one another and all edge devices have to be authorized prior to be allowed access to the network. Each and every packet across the control plane, data plane and management plane that flows through the network is secured with Secure Socket Layer (SSL) and IP Security (IPsec) technologies. The SD-WAN Solution offers distinct capabilities that are integrated to create an extensive IPsec network that spans many branches.



### Q8-2: Does SD-WAN solution support network segmentation and what are the benefits?

<!-- q: new=false; section=Basic SD-WAN Interview Questions and Answers -->

Yes, it is true that the SD-WAN solution supports the segmentation of the network. Segmentation allows for secure logical isolation in the SD-WAN network in which each segment is identified as a distinct VPN, and is controlled centrally by access control policies.

Some of the Benefits of Segmentation:

1. **Increased security** – Protect your network from external threats and establish a secure segregation

across multiple application segments.

2. Acquisitions can be integrated onto the parent network, but remain separated. Policies determine what

applications an acquired company is able to access.

3. Guest Wi-Fi is maintained on a separate low-priority section and then transferred to the Internet at the

nearest exit points.

4. Business partners may be defined as a distinct segment or as a group networking segment for business

partners.

5. Polices manage access of business partners to data center applications.



### Q9-2: How did viptela SD-WAN help in architectural transformation?

<!-- q: new=false; section=Basic SD-WAN Interview Questions and Answers -->

- **Transport Independence:** Viptela SD-WAN separates the service away from the physical networks and creates an overlay over any connectivity options an organization has. This allows for transport independence and is not tied to any particular type of service.
- **Security At Routing Scale:** Viptela SD-WAN offers security by means of encryption and devices authentication. The founders tapped their experience in routing protocols to create an encryption solution that offers security from any angle. The Viptela router is able to connect any entity and then automatically redirect the traffic among them like they were an identical VPN connection.
- **Network-Wide Segmentation:** Since Viptela technology allows overlay, businesses can segment the network in a way that is end-to-end. It is possible to segment the network on an end-to-end basis. Viptela SD-WAN lets an organization create multiple logical topologies in any way they like and also, each of these distinct segments of the network may have different encryption strategies.
- **Enforce Policy and Business Logic Centrally:** Each network location is responsible for the policies of that specific area; however, each location is affected by the centralized controller. If required an organization can have multiple controllers in order to meet the needs for resilience.
- **Insert Layer 4-7 Services on Demand**: Viptela SD-WAN lets layer 4-7 services on networks be promoted by allowing companies to create any service from a third party on that network to connect with the Viptela overlay. After that, anyone who wishes to make use of these services creates the policy centrally to direct traffic to a specific location.



### Q10-2: What benefits do SD-WAN and routing subscription offer?

<!-- q: new=false; section=Basic SD-WAN Interview Questions and Answers -->

The latest licensing deals bring customers these advantages:

1. **Newest Innovations with Simple Subscription Tiers:** It is easy to purchase and simple to use via

Cisco DNA Essentials, Advantage, or Premier Software Suite.

2. **Management Flexibility:** Choice of Cloud or On-premises Management.

3. **Availability Across the Routing Stack:**

- Across the Cisco ASR 1000 Aggregation Series Service Routers,
- Cisco 1000 Integration Series Routers (ISR 1000) and
- Cisco 4000 Integration Series Routers (ISR 4000),
- Cisco Cloud Services Routers 1000 Series (CSR 1000V),
- Cisco 5000 Series Enterprise Compute System (ENCS 5000), and
- Cisco vEdge Routers

4. **Software License Portability:** Between different generations of hardware as well as among product

family (for example, vEdge and ISR and across ISR platforms) Ability to renew and expand what you need whenever you need to.



### Q11-2: Why should one opt for SDN?

<!-- q: new=false; section=Advanced SD-WAN Interview Questions and Answers -->

There are multiple advantages of choosing SDN over traditional WAN such as:

- **Better Application Experience**
  - Predictable SLA on all vital enterprise applications
  - App-aware policies that have real-time enforcement of network issues
  - Multiple hybrid active-active links for every scenario
- **Best in Class Integrated Security**
  - Zero-trust foundation that includes encryption and authentication
  - Segmentation is used to protect and isolate important assets using the cloud, guest wireless, partner networks, and more
  - Enterprise firewall, AMP, IPS, DNS-layer enforcement, URL filtering, A/V and SSL decryption proxy are all integrated into SD-WAN
- **Cloud Optimization**
  - It is easy to connect your WAN to multiple cloud providers
  - Real-time optimization in Office365, Salesforce as well as other important SaaS applications.
  - Improved workflows designed for AWS and Azure



### Q12-2: What are the elements of SD-WAN?

<!-- q: new=false; section=Advanced SD-WAN Interview Questions and Answers -->

Here are the Components of SD-WAN:

- **vSmart Controller** – Central control of routing, policies security, segmentation and device authentication.
- **vManage Controller** – A central dashboard for management and configuration.
- **vEdge Routers** – Fully-featured IP routers that perform standard functions like BGP, OSPF, ACLs, QoS, and a variety of routing policies, in addition to overlay communication.
- **vBond Orchestrator** – They are responsible for the Initial authentication and authorization of all elements into the network; It also provides information on how each of the components connects to other components.



### Q13-2: What is site-id?

<!-- q: new=false; section=Advanced SD-WAN Interview Questions and Answers -->

A site is a specific physical area in the Viptela Overlay Network, for example, a branch office or data center or even a campus. The site is identified with a Unicode number, known as the Site-ID. Every Viptela device that is located at a specific site is identified using the same site ID.

In a data center each of the vSmart controllers and vEdge routers are set up using the same site ID. Local sites or branch offices generally have one vEdge router. If another one is in place to ensure redundancy, both routers are set up using the same site ID.



### Q14-2: What is a Virtual Private Network (VPN)?

<!-- q: new=false; section=Advanced SD-WAN Interview Questions and Answers -->

In the SD-WAN overlay, Virtual Private Networks (VPNs) provide segmentation, just like Virtual Routing and Forwarding instances (VRFs) which many people are familiar with.

Each VPN is distinct from the others and has its own forwarding table. A sub-interface or interface is configured specifically under one VPN and can’t be an element of multiple VPNs. Labels are employed to identify the VPN in OMP route attributes as well as in the packet encapsulation process, which determines which VPN a particular packet is part of.

The VPN numbers are a 4-byte integer that has values ranging from 0 to 65530. The two VPNs that are by default in the vEdge controllers and devices are VPN 0 and VPN 512.

- VPN 0:

This is the transport VPN. It has interfaces to connect to WAN transports. Secure DTLS/TLS connections to vSmart between vSmart or vBond controllers are established through this VPN.

Moreover, the static or default or a dynamic routing protocol needs to be set up within this VPN for it to obtain proper next-hop information, so that it is possible to establish the control plane and IPSec tunnels could connect to distant sites.

- VPN 512:

It is the management VPN. It is responsible for carrying the out-of-band management traffic to and from the Cisco SD-WAN devices. This VPN is not carried across the overlay network.



### Q15-2: What are the specifications to be met for ZTP?

<!-- q: new=false; section=Advanced SD-WAN Interview Questions and Answers -->

In the case of the hardware-based vEdge appliance, only certain ports are configured by default to be a DHCP client interface and then can be used for ZTP. The following table lists the ports that need to be connected to the network in order for ZTP to function.

1. The Gateway Router for the vEdge router within the network should be reachable to public DNS servers

and should be capable of reaching ztp.viptela.com.

2. In vManage, it is necessary to have an appropriate device configuration template for the vEdge router

connected with the vEdge device.

3. The system IP address as well as the site ID must be part of this device template in order for ZTP to

function. The ZTP process is not successful without this.



### Q16-2: What are the common SD-WAN challenges?

<!-- q: new=false; section=Advanced SD-WAN Interview Questions and Answers -->

Some of the common challenges associated with SD-WAN:

- Integration with existing network infrastructure
- Managing Security
- Ensuring consistent performance across different WANs
- Complexity of network environments



### Q17-2: What are the key metrics to monitor in an SD-WAN environment?

<!-- q: new=false; section=Advanced SD-WAN Interview Questions and Answers -->

Some metrics that need to be monitored in an SD-WAN are:

- Network Latency
- Application performance
- Device health
- Bandwidth utilization
- Packet Loss
- Jitter



### Q18-2: What is TLOC in SD-WAN?

<!-- q: new=false; section=Advanced SD-WAN Interview Questions and Answers -->

TLOC in SD-WAN stands for Transport Locator. It is a crucial concept in Cisco SD-WAN as it represents an attachment point where a Cisco WAN Edge device connects to a WAN transport. It is used for:

- **Tunnel Establishment** – It is used to exchange information between SD-WAN edge devices to create overlay tunnels.
- **Path Selection** – TLOC evaluate various factors such as network condition, application requirement, and business policies to determine the best path for traffic.
- **Load Balancing** – TLOC are also used to distribute traffic across various WANs to improve performance.

TLOC consists of 3 components, which are – System IP Address, color, and Encapsulation.



### Q19-2: How does SD-WAN handle network traffic prioritization?

<!-- q: new=false; section=Advanced SD-WAN Interview Questions and Answers -->

SD-WAN uses a combination of features and configurations to prioritize network traffic. It ensures that critical applications get preferred treatment. The key mechanisms used to ensure network traffic prioritization are:

- **Application-Aware Routing (AAR)** – It identifies applications and assign them to specific network traffic classes. Then, it directs traffic based on application requirement and network condition.
- **Quality of Service (QoS)** – It priorities network traffic following various policies.
- **Policy Based Routing (PBR)** – It can be used to prioritize specific traffic flows.
- **Load Balancing** – Load Balancing is used to distribute traffic across various WANs.

This ensures critical applications receive higher priority and optimal performance by assigning traffic classes, marking packets, and intelligently distributing traffic across available WAN links.



### Q20-2: Explain the concept of application SLA in SD-WAN.

<!-- q: new=false; section=Advanced SD-WAN Interview Questions and Answers -->

Application SLA (Service Level Agreement) in SD-WAN defines the performance expectations for specific applications. It outlines the acceptable levels of latency, jitter, and packet loss for these applications.

Key elements of an Application SLA are –

- Application Identification
- Performance Metrics
- Monitoring and Enforcement

Some of the benefits of using Application SLA are:

- Improved User experience
- Enhanced network visibility
- Fast issue resolution

By establishing and managing application SLAs, organizations can optimize their SD-WAN network for delivering consistent and reliable application performance.



### Q21-2: How would you troubleshoot a situation where a branch office is experiencing poor SD-WAN application performance?

<!-- q: new=false; section=Scenario-Based SD-WAN Interview Questions and -->

The first step to troubleshooting this situation is checking the application performance metrics on the SD-WAN dashboard. Here, we must look for latency, jitter, or packet loss issues with the specific link used by the branch.

Next, verify the SLA (Service Level Agreement) policies applied to that application and ensure the traffic is routed through the right path. If we find a high-latency or congested link is being used, then we have to adjust the policy to prioritize a better link.

Finally, we can check for bandwidth utilization and QoS settings to make sure that they align with business-critical requirements. We can easily troubleshoot situations where a branch office is experiencing poor SD-WAN application performance using these steps.



### Q22-2: A new branch is added to the SD-WAN network. How would you onboard it quickly?

<!-- q: new=false; section=Scenario-Based SD-WAN Interview Questions and -->

To onboard a new branch in the SD-WAN network, we first deploy the SD-WAN edge device at the new branch and make sure that it is pre-configured or the zero-touch provisioning (ZTP) is enabled.

Next, we have to connect the new edge device to the internet to establish its connectivity with the SD-WAN Central controller. Once it is connected, we need to assign policies and templates specific to the branch’s requirements through the controller.

Finally, we check end-to-end connectivity and make sure that the applications are prioritized according to business needs.



### Q23-2: How would you handle a scenario where SD-WAN fails over to a backup link but doesn’t revert to the primary link when restored?

<!-- q: new=false; section=Scenario-Based SD-WAN Interview Questions and -->

For such a situation, we first check the failover and failback settings in the SD-WAN policy and make sure that the failback option is enabled.

Next, we must validate the SLA monitoring configuration for the primary link to make sure that it can detect when the link is restored. After these steps, the issue must be resolved.

However, if the issue persists, inspect whether the link health check thresholds are too strict or incorrectly configured, which might prevent automatic failback.



### Q24-2: How would you design an SD-WAN solution for a business that uses hybrid cloud environments?

<!-- q: new=false; section=Scenario-Based SD-WAN Interview Questions and -->

To design such a solution, we must first identify the key applications hosted in the hybrid cloud environment and map out their connectivity requirements. Use SD-WAN to establish direct connectivity between branch offices and public cloud providers through secure and optimized links.

Now, we will configure MPLS or private links for on-premises resources as required. Now, we will implement application-aware routing policies to prioritize critical workloads and ensure redundancy using failover links. At last, we will use SD-WAN security features like end-to-end encryption and firewalls for data protection.



### Q25-2: What steps would you take if an SD-WAN edge device at a branch loses connection to the central controller?

<!-- q: new=false; section=Scenario-Based SD-WAN Interview Questions and -->

We will start by making sure that the branch’s internet connection is active. After that, we will verify the connectivity between the edge device and the central controller using troubleshooting tools like ping or traceroute. We will check if the device’s configuration matches the controller’s requirements. If everything goes smoothly, the issues will be resolved.

However, if the issue persists, restart the edge device and re-establish communication. If zero-touch provisioning is enabled, it should automatically reconnect to the controller once the issue is resolved.



### N1: How does a WAN edge join the Catalyst SD-WAN fabric (control connection bring-up)?

<!-- q: new=true; section=Architecture, Control Plane and Policy (new) -->

1. Edge gets an IP address (DHCP or static) on the VPN 0 transport interface and a route to the Validator

(DNS name or IP).

2. It opens a **DTLS/TLS** connection to the **Validator**, which authenticates it (device certificate,

chassis/serial on the WAN-edge list, organisation name), tells it the addresses of the Controller and Manager, and learns its NAT type (STUN).

3. The edge closes the Validator session and builds DTLS/TLS connections to the **Controller(s)** and the

**Manager**.

4. **OMP** peering with the Controller starts: the edge advertises prefixes, TLOCs and service routes,

receives policy.

5. BFD tunnels come up between edges over each TLOC pair.

Typical failure points: no route or DNS to the Validator, time skew, expired certificates, organisation-name mismatch, device not in the valid list, ACL or NAT blocking UDP 12346 and TCP 23456 ranges.

![Figure 6: Control-connection bring-up: Validator, then Controller and Manager.](assets/img/sdwan-fig6.webp)



### N2: Explain OMP routes: prefix routes, TLOC routes and service routes.

<!-- q: new=true; section=Architecture, Control Plane and Policy (new) -->

- **OMP routes** (prefixes learned from the LAN, with attributes such as origin, metric, preference, tag and VPN ID).
- **TLOC routes** advertise each transport locator (system-IP, colour, encapsulation) with its private/public IP, ports, preference and weight.
- **Service routes** advertise services such as firewall or IPS that reside behind a given site, used for service chaining.

The Controller applies centralized control policy to these before re-advertising. Best-path: valid and resolved TLOC, lowest administrative distance, highest OMP route preference, highest TLOC preference, then origin type and metric; equal paths are installed as ECMP (up to 16).



### N3: What is VPN 0, VPN 512 and a service VPN?

<!-- q: new=true; section=Architecture, Control Plane and Policy (new) -->

- **VPN 0:** the transport VPN, holds WAN interfaces and control connections (it is not user traffic).
- **VPN 512:** out-of-band management VPN.
- **Service VPNs (1-511, 513+):** the LAN-side segments (VRFs), carried end to end by OMP. Each service VPN is a separate routing and policy domain; segmentation is enforced by the VPN label in the IPsec packet.



### N4: Compare centralized, localized, control and data policies.

<!-- q: new=true; section=Architecture, Control Plane and Policy (new) -->

| Policy | Defined on | Applied to / enforced on | Examples |
|---|---|---|---|
| Centralized control | Controller | Modifies OMP routes sent to edges | Hub-and-spoke topology, route filtering, TLOC preference, service chaining |
| Centralized data | Controller (pushed to edges) | Traffic crossing the edge, by site list and direction | App-aware routing, DIA, traffic engineering, FW insertion |
| Localized control | Edge (template) | Routing on that device | BGP/OSPF route-policy |
| Localized data | Edge (template) | Interface level | QoS, ACLs, mirroring |



### N5: How does application-aware routing work and what are the default timers?

<!-- q: new=true; section=Architecture, Control Plane and Policy (new) -->

Every tunnel runs **BFD** probes (default hello 1 s, multiplier 7). Edges compute loss, latency and jitter per tunnel from these probes and poll them over the **app-route poll interval (default 10 min, with a** **multiplier of 6 buckets)**. A centralized data policy matches the application (DPI or ACL) and a **SLA class** (thresholds on loss/latency/jitter); the edge forwards over a tunnel that meets the SLA, or the best one when none does (with fallback-to-best-path), and can load-share across all that meet it.

Tune poll intervals (for example 10 s) for faster reaction on critical apps, at the price of more probe traffic.



### N6: What are TLOC extension and when do you need it?

<!-- q: new=true; section=Architecture, Control Plane and Policy (new) -->

TLOC extension lets a router without a direct link to a transport reach it **through a neighbour router**, usually at a dual-router site where each router connects to only one WAN. The extension runs over an L2 link (or L3 sub-interface) between the two routers, and the TLOC is advertised via the router that owns the link. It preserves transport independence at the cost of an extra hop; use it only when ports are scarce.

![Figure 7: TLOC extension lets a neighbour router use another router's WAN link.](assets/img/sdwan-fig7.webp)



### N7: What are SD-WAN colors and how do they affect tunnels?

<!-- q: new=true; section=Architecture, Control Plane and Policy (new) -->

Colours label transport types (mpls, biz-internet, lte...). **Public colours** (internet types) assume NAT and connect to any other public colour; **private colours** (mpls, private1-6) assume no NAT and connect to the same colour unless `restrict` or tunnel groups are configured. Two sites will only form a tunnel when the colours are allowed to talk (with `color restrict` they must match). Choosing the wrong colour type is a classic reason tunnels fail to build.



### N8: What is Multi-Region Fabric (MRF) and what problem does it solve?

<!-- q: new=true; section=Scale, Resilience, Cloud and Security (new) -->

MRF divides a large fabric into **access regions** connected through a **core region** using **border routers**. Benefits: smaller full-mesh scale (edges peer only within their region), hierarchical policy, and the ability to use a private core (MPLS or a cloud backbone) between regions while keeping internet underlay in access regions. Edges use region-aware control policy and **transport gateways** can bridge regions. Requires Catalyst SD-WAN release 20.8+ and planning of region IDs and border roles.

![Figure 8: Multi-Region Fabric: regions linked by border routers across the core.](assets/img/sdwan-fig8.webp)



### N9: How do you design high availability for an SD-WAN branch and for the controllers?

<!-- q: new=true; section=Scale, Resilience, Cloud and Security (new) -->

**Branch:** two WAN edges at critical sites, each with two transports, LAN side with VRRP/HSRP or routing (OSPF/BGP) and OMP ECMP; TLOC extension where ports are scarce; BFD-driven failover.

**Controllers:** at least two Controllers and two Validators (DNS round-robin or multiple IPs), a **3-node** **Manager cluster** for scale and resilience, controllers distributed across availability zones or regions, and backups of configuration (`request nms configuration-db backup`).



### N10: How does SD-WAN integrate with SASE and a Secure Internet Gateway (SIG)?

<!-- q: new=true; section=Scale, Resilience, Cloud and Security (new) -->

Branches create automatic IPsec/GRE tunnels from the edge to a cloud security provider (Cisco Umbrella SIG, Zscaler, Palo Alto Prisma Access) based on a data policy or default route in the service VPN. Policies decide which traffic goes direct (trusted SaaS), through SIG (general internet), or to the data centre. Cloud security supplies SWG, CASB, DNS security, ZTNA and firewall-as-a-service; SD-WAN supplies the optimised transport and steering.



### N11: What is Cloud OnRamp and its variants?

<!-- q: new=true; section=Scale, Resilience, Cloud and Security (new) -->

- **Cloud OnRamp for SaaS:** measures SaaS performance (Microsoft 365, Webex, Salesforce) through each path and chooses DIA vs gateway dynamically.
- **Cloud OnRamp for IaaS / Multicloud:** automates virtual WAN edges or Cloud Gateways in AWS, Azure and GCP with attachments to cloud networks (Transit Gateway, vWAN, NCC).
- **Interconnect Gateway** (Equinix, Megaport) provides a middle-mile fabric between sites and clouds.
- **Cloud OnRamp for Colocation** builds a regional colocation service stack.



### N12: Describe zone-based firewall and Unified Threat Defense (UTD) on WAN edges.

<!-- q: new=true; section=Scale, Resilience, Cloud and Security (new) -->

The edge supports **ZBFW**: interfaces in zones (for example LAN, DIA, DMZ), zone-pairs and a security policy with inspect/pass/drop actions. **UTD** adds IPS/IDS (Snort), URL filtering, Advanced Malware Protection and DNS-layer security by running a service container on the router (needs memory and often a specific license). Use a SIG when scale or throughput would exceed the edge.

![Figure 9: Zones, zone-pairs and Unified Threat Defense on the WAN edge.](assets/img/sdwan-fig9.webp)



### N13: Why do IPsec overhead and MTU matter in SD-WAN, and what do you set?

<!-- q: new=true; section=Scale, Resilience, Cloud and Security (new) -->

ESP, UDP and the SD-WAN headers add tens of bytes, so the effective tunnel MTU is lower than the 1500-byte interface MTU. If Path MTU Discovery is blocked, large TCP flows stall. Set `tcp-mss-adjust` (commonly 1350 in templates) on the service-side interface, check the real tunnel MTU in `show sdwan` `tunnel` output, and verify with `ping df-bit size X`. Avoid fragmentation: it collapses throughput and breaks SLA measurement.

![Figure 10: IPsec/UDP overhead reduces effective tunnel MTU; adjust TCP MSS.](assets/img/sdwan-fig10.webp)



### N14: How is segmentation and extranet access done in SD-WAN?

<!-- q: new=true; section=Scale, Resilience, Cloud and Security (new) -->

Each segment is a service VPN, carried with a VPN label in the data plane and OMP. Isolation is the default. **Extranet / shared services** are created by route leaking between VPNs through centralized control policy (for example advertise the shared-services prefixes into several VPNs) or by a firewall hub performing service chaining.



### N15: Controllers go down: what continues to work and for how long?

<!-- q: new=true; section=Scale, Resilience, Cloud and Security (new) -->

Data-plane tunnels (BFD) and forwarding stay up using the last known OMP routes and policies for the **OMP** **graceful restart** period (default 12 h, configurable). No new policy, no new edges, no template push; monitoring is lost. Plan the controller redundancy so this is a degraded, not a down, state.



### N16: How do you troubleshoot control connections that stay in connect/challenge states?

<!-- q: new=true; section=Operations, Migration and Comparison (new) -->

| Symptom | Likely cause | Check |
|---|---|---|
| connect / no state | No route/DNS to Validator, firewall blocks UDP 12346+ / TCP 23456+ | ping, show sdwan control local-properties, ACLs |
| challenge / tear_down | Certificate invalid, expired or not in valid-list, organisation name mismatch | show sdwan certificate installed, Manager device list |
| Flapping after up | Clock skew, MTU, NAT timeout, DTLS rekey | show clock, show sdwan control connection-history |
| Up but no OMP | Policy / system-ip / site-id conflict | show sdwan omp summary |



### N17: Tunnels are up but traffic uses the wrong path. How do you debug?

<!-- q: new=true; section=Operations, Migration and Comparison (new) -->

1. `show sdwan bfd sessions` for tunnel state and SLA stats.

2. `show sdwan omp routes <prefix>` for the best TLOC and attributes.

3. `show sdwan policy from-vsmart` to confirm the centralized policy is applied and `show sdwan app-route`

`stats` for SLA match.

4. Verify the data-policy site-list and direction (from-service vs from-tunnel) are attached.

5. `show ip cef` / `show sdwan policy service-path vpn X interface Y source-ip ... dest-ip ...` to simulate

the path.



### N18: How do you migrate an MPLS WAN to SD-WAN with minimal risk?

<!-- q: new=true; section=Operations, Migration and Comparison (new) -->

- Build the controllers, validate templates and certificates in a lab/pilot.
- Bring up a **hub** site that connects to both MPLS and the new overlay; use BGP/OSPF at the service side to advertise prefixes into both worlds.
- Move branches in waves, keeping MPLS as a private colour for coexistence; use **backdoor routes** carefully to avoid loops with OSPF/BGP redistribution (tags and route policies).
- Cut applications over by policy, monitor SLA, then retire MPLS circuits.
- Document rollback per site.



### N19: Compare Cisco Catalyst SD-WAN with Fortinet Secure SD-WAN and Palo Alto Prisma SD-WAN.

<!-- q: new=true; section=Operations, Migration and Comparison (new) -->

|  | Cisco Catalyst SD-WAN | Fortinet Secure SD-WAN | Prisma SD-WAN |
|---|---|---|---|
| Architect ure | Separate Manager, Controller, Validator; OMP overlay | Built into FortiGate, orchestrated by FortiManager, ADVPN dynamic shortcuts | Cloud-managed controller, ION devices, app-defined fabric |
| Strength | Large-scale policy, segmentation, MRF, broad cloud on-ramp | NGFW and SD-WAN in one OS, price/performance | App-centric steering, SASE integration |
| Typical trade-off | Complexity, licensing | Fewer analytics than larger suites | Platform tie-in to Prisma ecosystem |



### N20: How do you monitor an SD-WAN fabric and which KPIs matter?

<!-- q: new=true; section=Operations, Migration and Comparison (new) -->

Per-tunnel loss, latency, jitter and BFD flaps; transport utilisation and drops; application experience (app-route SLA violations, Cloud OnRamp scores); control connection and OMP health; certificate expiry; software compliance; and ticket-relevant events. Export through Manager APIs, syslog, NetFlow/IPFIX, and tools such as ThousandEyes for underlay visibility.



### N21: How does SD-WAN handle QoS across the underlay?

<!-- q: new=true; section=Operations, Migration and Comparison (new) -->

QoS is applied at the edge: classification (DSCP, app), per-tunnel shaping to the circuit rate, LLQ for voice and policing per class. DSCP is copied from the inner packet to the ESP header so MPLS can honour it; **internet** underlays do not, so shaping on egress and application-aware steering are the real tools. Always shape to the real circuit bandwidth to avoid underlay drops.



### N22: What automation interfaces exist (REST API, Terraform, Ansible, sdwan-cli)?

<!-- q: new=true; section=Operations, Migration and Comparison (new) -->

The Manager exposes a REST API (`/dataservice/...`), used by Python SDKs (for example `catalystwan`), Terraform providers, and Ansible collections to push templates/configuration groups, onboard devices and extract monitoring data. In CI/CD, store feature profiles and policies as code, validate in a lab, then promote through the Manager.

