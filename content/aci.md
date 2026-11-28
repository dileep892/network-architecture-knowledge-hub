<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is the hardware series used in Cisco ACI?

<!-- q: new=false; section=General -->

The Cisco ACI solution utilizes the **Cisco Nexus 9000** series switches, including spine and leaf switches, which serve as the foundational hardware for ACI deployments.



### Q2: What operational modes are available in Nexus 9000 series switches?

<!-- q: new=false; section=General -->

Nexus 9000 series switches operate in two distinct modes: NX-OS mode, which functions as a traditional switch, and ACI mode, which integrates with the Application Policy Infrastructure Controller (APIC) for a policy-driven networking environment.



### Q3: What is CLOS architecture or ACI Spine-Leaf Architecture?

<!-- q: new=false; section=General -->

CLOS architecture, also known as the Spine-Leaf topology in ACI, is a network design that features spine switches as the core and leaf switches that connect to all devices, ensuring low latency, high bandwidth, and scalability.

![Figure 1: Spine-leaf fabric with APIC cluster, endpoints and the control planes that run on it.](assets/img/aci-fig1.webp)



### Q4: What role does the APIC controller play in ACI?

<!-- q: new=false; section=General -->

The Application Policy Infrastructure Controller (APIC) is the central management component of ACI, responsible for fabric configuration, policy enforcement, network automation, and providing a single point of control.



### Q5: How many Spine, Leaf switches, and FEX units can be deployed in an ACI fabric?

<!-- q: new=false; section=General -->

ACI fabric supports multiple spine and leaf switches, along with Fabric Extenders (FEX), with specific deployment limits governed by the hardware capabilities and software version in use.



### Q6: What advantages does Cisco ACI offer compared to traditional network solutions?

<!-- q: new=false; section=General -->

Cisco ACI provides numerous benefits over traditional networking, including simplified management through centralized control, automated policy enforcement, enhanced security, faster application deployments, and better network visibility.



### Q7: What specific role does the APIC controller have in the ACI fabric?

<!-- q: new=false; section=General -->

The APIC controller orchestrates the entire ACI fabric by configuring switches, managing policies, and monitoring the overall network health, ensuring consistent network behavior.



### Q8: What happens if all APIC controllers in the fabric are down?

<!-- q: new=false; section=General -->

If all APIC controllers fail, the ACI fabric continues to operate based on the last-known configurations, but policy updates and management functions will be unavailable until an APIC controller is restored.

:::accuracy
More precisely: the data plane keeps forwarding and existing endpoints keep being learned, but no policy can be changed, new switches cannot be registered, and faults/stats stop updating. A **partial** failure matters too: with a 3-node cluster, losing two nodes leaves the survivor without quorum and the configuration is read-only.
:::



### Q9: Where do servers connect within the ACI Spine-Leaf architecture?

<!-- q: new=false; section=General -->

In ACI’s architecture, servers and other endpoint devices are connected to the leaf switches, which handle traffic forwarding to and from the spine switches.



### Q10: What is a Bridge Domain in Cisco ACI?

<!-- q: new=false; section=General -->

A Bridge Domain (BD) is a Layer 2 networking construct in ACI that defines a broadcast domain and specifies forwarding rules between endpoints within the domain.



### Q11: What is an Endpoint and an Endpoint Group (EPG) in ACI?

<!-- q: new=false; section=General -->

An Endpoint refers to any device that communicates within the ACI network, such as a server or virtual machine. An **Endpoint Group (EPG)** is a logical grouping of endpoints that share similar network and security policies.



### Q12: What is a Tenant in ACI? Explain the Common Tenant, Infrastructure Tenant, and MGMT Tenant.

<!-- q: new=false; section=General -->

A Tenant in ACI is an administrative and logical isolation unit that manages resources. The Common Tenant hosts shared resources, the Infrastructure Tenant manages fabric-wide policies, and the MGMT Tenant is used for management functions.

![Figure 2: Policy object model: a tenant holds VRFs, bridge domains, application profiles, EPGs and contracts.](assets/img/aci-fig2.webp)



### Q13: What is an Interface Policy in ACI, and what are the effects of not having one?

<!-- q: new=false; section=General -->

Interface Policies in ACI set configurations like speed, duplex, and other settings for switch ports. Without these policies, the interfaces may not work as intended or might perform sub-optimally.

![Figure 3: Fabric access policy chain that must exist before an EPG can use a physical port and VLAN.](assets/img/aci-fig3.webp)



### Q14: Can trunk ports and access ports be included in the same EPG?

<!-- q: new=false; section=General -->

Yes, both trunk and access **ports** can coexist within the same Endpoint Group, allowing a combination of different types of connections under the same policy group.



### Q15: What is the concept of SHARDS in ACI?

<!-- q: new=false; section=General -->

SHARDS are partitions within the APIC database that help distribute data load and improve the performance of policy and configuration management across the ACI fabric.

:::accuracy
Incomplete. Each shard has **three replicas**, one acting as leader for writes, spread over the APICs. This is why a 3-node cluster tolerates one failure with full write access, and why adding more than 3 APICs adds scale but not more replicas per shard. A shard that loses its majority (two of three replicas) becomes read-only.
:::



### Q16: What routing protocol is utilized between ACI Spine and Leaf switches?

<!-- q: new=false; section=General -->

The ACI fabric uses the IS-IS (Intermediate System to Intermediate System) protocol to facilitate routing and communication between spine and leaf switches.



### Q17: How does multiport differ from multisite in ACI?

<!-- q: new=false; section=General -->

Multiport refers to utilizing multiple physical connections for redundancy or performance, while multisite connects and manages multiple ACI fabrics across different locations as a unified network.

:::accuracy
"Multiport" is not an ACI architecture and the answer is incorrect. The usual comparison is **Multi-Pod versus Multi-Site**: Multi-Pod is one fabric and one APIC cluster stretched over several pods connected by an inter-pod network (IPN); Multi-Site is several independent fabrics, each with its own APIC cluster, managed together by Nexus Dashboard Orchestrator and connected through an inter-site network (ISN).
:::



### Q18: What types of tables exist on Leaf Nodes in Cisco ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Leaf Nodes in ACI have two main types of tables: the Local Station Table, which contains local endpoint information, and the Global Station Table, which handles routing information between different EPGs.

:::accuracy
The Global Station Table does not hold "routing information between EPGs". The **Local Station** **Table (LST)** holds endpoints learned locally on that leaf; the **Global Station Table (GST)** is a cache of **remote** endpoints learned from traffic. The authoritative database of all endpoints is the COOP database on the spines, queried implicitly through the spine proxy. Policy is stored separately in the leaf's policy CAM as zoning rules.
:::

![Figure 4: Endpoint learning and hardware-proxy forwarding: local learning, COOP, spine proxy, then direct leaf-to-leaf.](assets/img/aci-fig4.webp)



### Q19: Is connecting Access Layer switches to Leaf Nodes in ACI allowed?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Yes, Access Layer switches can be connected to Leaf Nodes in ACI, extending the reach of the ACI fabric and integrating traditional network devices.



### Q20: What is L3Out in ACI, and why is it needed?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

L3Out is a configuration in ACI that provides external Layer 3 connectivity to outside networks, essential for routing traffic between the ACI fabric and external environments.

![Figure 5: L3Out data plane and control plane through the border leaf.](assets/img/aci-fig5.webp)



### Q21: What does Cisco ACI offer, and what are its primary benefits?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Cisco ACI is a software-defined networking solution that offers centralized policy management, simplified network operations, enhanced security, and improved scalability, making it ideal for modern data centers.



### Q22: What key features differentiate Cisco ACI from other networking solutions?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Key features of Cisco ACI include policy-driven automation, centralized management, application-centric design, and seamless integration with other Cisco technologies, which set it apart from traditional networking approaches.



### Q23: How does Cisco ACI simplify network architecture and management?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

ACI reduces network complexity by centralizing policy and configuration management through APIC, automating many manual tasks, and enabling rapid network adjustments based on application requirements.



### Q24: Can you describe your experience with Cisco ACI’s policy-driven automation?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Cisco ACI’s policy-driven automation allows administrators to define how the network should behave based on application needs, significantly reducing manual configurations and errors while improving operational efficiency.



### Q25: How does the application-centric approach of Cisco ACI enhance network operations?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

ACI’s application-centric model aligns network policies directly with application needs, ensuring that network resources are optimized for performance, security, and compliance, streamlining overall operations.



### Q26: What are the advantages of integrating Cisco ACI with other Cisco technologies like UCS or Nexus?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Integrating ACI with other Cisco technologies, such as UCS or Nexus switches, provides a cohesive infrastructure that improves performance, enhances security, and simplifies management across the entire data center ecosystem.



### Q27: What is your experience with deploying and configuring ACI fabrics?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Deploying and configuring ACI fabrics involves setting up the APIC controllers, configuring policies, integrating leaf and spine switches, and ensuring smooth communication between all fabric components.



### Q28: How does ACI’s multi-tenant architecture cater to the needs of various organizational units?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

ACI’s multi-tenant architecture allows different departments or business units to operate within isolated environments, each with its policies and resources, while still leveraging shared infrastructure.



### Q29: How does the troubleshooting and problem-solving process work in an ACI environment?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

ACI provides robust troubleshooting tools through APIC, including logs, health scores, and analytics, helping identify and resolve network issues quickly, and minimizing downtime.



### Q30: What security features does Cisco ACI offer, and how have you utilized them?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Cisco ACI includes security features such as micro-segmentation, firewalls, and policy enforcement, which protect network resources. These tools help enforce strict access controls and safeguard data.



### Q31: Describe your experience with developing software for Cisco platforms.

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Developing software for Cisco platforms often involves working with APIs, programming automation scripts, and integrating third-party applications to enhance the functionality of Cisco devices.



### Q32: What programming languages and development frameworks are you skilled in, and how have you applied them?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Proficiency in languages like Python, Java, or Go, and frameworks such as REST APIs or Ansible can be leveraged for automating network tasks, developing custom integrations, and enhancing ACI’s capabilities.



### Q33: How have you leveraged network automation and programmability to solve business challenges?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Network automation and programmability allow for faster, error-free network changes, improved scalability, and reduced operational costs by automating repetitive tasks and simplifying complex configurations.



### Q34: Can you describe a recent project you worked on, and how you approached its development and implementation?

<!-- q: new=false; section=Cisco ACI Interview Questions - Intermediate-level -->

Successful project development typically involves thorough planning, defining clear objectives, iterative testing, and deploying solutions in a controlled manner to ensure performance and stability.



### Q35: How do you keep up-to-date with advancements in software development and network automation?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

Staying current involves continuous learning through industry certifications, attending webinars, reading technical blogs, and participating in community forums focused on network automation and software development.



### Q36: How do you work with cross-functional teams to develop new solutions?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

Effective collaboration with cross-functional teams involves clear communication, aligning goals, sharing knowledge, and working together through agile processes to ensure that solutions meet all requirements.



### Q37: What is your experience with Agile methodologies, and how have you applied them?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

Agile methodologies focus on iterative development, regular feedback, and adaptive planning. Applying these practices ensures that projects are delivered on time and can quickly adapt to changes.



### Q38: What are Contracts in ACI, and why are they important?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

**Contracts in ACI** define the rules and policies that govern communication between Endpoint Groups (EPGs). They specify what kind of traffic is allowed or denied, enhancing security and ensuring proper communication within the ACI fabric.



### Q39: What is a Service Graph in ACI, and how is it used?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

A Service Graph in ACI is a logical representation of service nodes, such as firewalls or **load balancers**, used within a network to apply specific traffic policies between EPGs. It helps integrate external services directly into the ACI policy model.

![Figure 6: Service graph with policy-based redirect to a firewall.](assets/img/aci-fig6.webp)



### Q40: How does micro-segmentation work in ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

Micro-segmentation in ACI allows for granular control of traffic within a network, isolating endpoints even within the same EPG based on policies. This enhances security by limiting communication between endpoints to only what is explicitly allowed.

:::accuracy
A microsegmented (uSeg) EPG is a **separate EPG** that classifies endpoints by attributes (VM name, VM tag, IP, MAC, OS and so on) ahead of the base EPG; it is not isolation inside one EPG. Isolation inside one EPG is a different feature, **intra-EPG isolation**. For new designs Cisco recommends Endpoint Security Groups (ESG) instead of uSeg EPGs.
:::



### Q41: What is GOLF (Global Orchestrator for L3Out Fabrics) in ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

GOLF is a feature that allows for simplified and scalable Layer 3 connectivity across multiple ACI fabrics. It provides a streamlined way to manage external routing connections for multiple ACI sites, enhancing operational efficiency.

:::accuracy
GOLF does **not** stand for "Global Orchestrator for L3Out Fabrics" and is not a multi-fabric feature. GOLF is **Giant Overlay Forwarding**: the spines run OpFlex and MP-BGP EVPN to a WAN/DC gateway (Nexus 7000/9000, ASR 9000, ASR 1000) so external L3 connectivity for a VRF is provided over a VXLAN tunnel from the spine instead of per-VRF L3Outs on border leaves.
:::



### Q42: How does Cisco ACI handle VLAN pooling, and what are its benefits?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

VLAN pooling in ACI allows multiple VLANs to be grouped together and dynamically assigned to EPGs. This helps efficiently manage VLAN resources, reduce configuration overhead, and avoid VLAN exhaustion.

:::update
A VLAN pool is **static** (manual path bindings) or **dynamic** (VMM allocation) and is linked to an EPG through a domain and an AAEP. The VLAN is port-local by default: two EPGs can use the same VLAN ID on different leaves, but on the **same leaf** it needs the Layer 2 interface policy with **VLAN scope = port local**.
:::



### Q43: What is VXLAN, and why is it used in ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

VXLAN (Virtual Extensible LAN) is a tunneling protocol used in ACI to encapsulate Layer 2 traffic over Layer 3 networks, enabling greater scalability and segmentation capabilities within the data center.

![Figure 7: iVXLAN header: the source-group (sclass) and VNID fields carry policy and segment identity.](assets/img/aci-fig7.webp)



### Q44: What methods does ACI provide for integrating with external security appliances?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

ACI integrates with external security appliances through service insertion, contracts, and service graphs, enabling seamless deployment of third-party firewalls, intrusion prevention systems, and other security solutions.



### Q45: Explain the concept of Fabric Membership in ACI.

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

Fabric Membership in ACI refers to the process of registering and managing leaf and spine switches within the fabric. Each switch is authenticated and assigned a role, ensuring it functions correctly within the overall topology.



### Q46: How can Cisco ACI be integrated with public cloud environments?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

Cisco ACI can extend to public clouds using solutions like ACI Multi-Site or Cloud APIC, which manage consistent policy enforcement and connectivity between on-premises ACI fabrics and cloud environments like **AWS**, **Azure**, or **Google Cloud**.



### Q47: What are Faults and Events in ACI, and how do they impact the fabric?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

Faults are error conditions detected by ACI, while Events are significant occurrences within the network, such as configuration changes. Both are crucial for monitoring the health of the fabric and ensuring prompt troubleshooting.

![Figure 8: Fault lifecycle on the APIC.](assets/img/aci-fig8.webp)



### Q48: Describe your experience with ACI Fabric Upgrade processes.

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

ACI fabric upgrades involve updating the APIC controllers and fabric switches in a staged manner to minimize disruption. Experience in this area includes planning, executing pre-checks, running upgrades, and validating post-upgrade stability.



### Q49: What role does the Inband Management network play in ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

The Inband Management network in ACI provides a path for managing APIC controllers and switches within the fabric. It allows operational traffic to flow through the same paths as data traffic, reducing the need for dedicated out-of-band networks.

:::accuracy
Inband is **not** a replacement for out-of-band management. Cisco recommends configuring OOB as well because OOB keeps working if fabric forwarding is broken. Inband lives in the mgmt tenant (inb BD and EPG) and is needed for features such as in-fabric telemetry and for reaching APIC through the fabric.
:::



### Q50: What is the significance of Multicast in ACI, and how is it managed?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

Multicast in ACI is used for efficient traffic distribution, such as streaming or data replication scenarios. It is managed using IGMP (Internet Group Management Protocol) snooping and PIM (Protocol Independent Multicast) to control multicast traffic within the fabric.

:::accuracy
The fabric does not form PIM adjacencies between leaves and spines. Multicast inside the fabric is carried over per-BD multicast group addresses (GIPo) and IS-IS FTAG trees, and IGMP snooping is enabled per BD. **PIM** is used only on L3Outs toward external routers (and PIM-bidir in the IPN for Multi-Pod). Layer 3 multicast in the fabric is enabled per VRF.
:::



### Q51: How does Cisco ACI handle Quality of Service (QoS)?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

ACI implements QoS policies that prioritize network traffic based on application needs, ensuring critical traffic gets precedence. QoS can be configured on EPGs and enforced across the fabric to manage bandwidth, latency, and packet loss.



### Q52: What tools do you use for monitoring and analyzing Cisco ACI environments?

<!-- q: new=false; section=Cisco ACI Interview Questions - Experienced Level -->

Tools like Cisco Network Insights, ACI App Center, or third-party solutions like SolarWinds and Splunk are used to monitor, analyze, and visualize ACI fabric performance, troubleshoot issues, and optimize network operations.

:::update
Cisco Network Insights (NIA/NIR) became **Nexus Dashboard Insights**, running on Nexus Dashboard (flow telemetry, endpoint analytics, anomaly detection). Built into APIC: Endpoint Tracker, ELAM Assistant, Visibility and Troubleshooting, atomic counters and the Capacity Dashboard. ACI App Center apps are largely superseded.
:::



### Q1-2: What is Cisco ACI and why is it important?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Cisco ACI (Application Centric Infrastructure) is Cisco’s software-defined networking (SDN) solution designed to automate, secure, and simplify data center management. It uses centralized policies instead of manual configurations to deliver scalable and flexible networking. Its importance lies in reducing operational complexity and accelerating application deployment.



### Q2-2: What are the key benefits of Cisco ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Cisco ACI provides several key benefits, including automation, consistent policy enforcement, and centralized visibility. It enhances scalability and enables rapid provisioning of network resources. By integrating software and hardware under a unified policy model, ACI optimizes both operational efficiency and security.



### Q3-2: What are the main components of the Cisco ACI Fabric?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Main components of the Cisco ACI fabric comprise spine switches, leaf switches, and the APIC controller. Spine switches form the backbone of the network, leaf switches connect to endpoints, and the APIC (Application Policy Infrastructure Controller) provides centralized management and policy control.



### Q4-2: What is the function of the APIC in Cisco ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The function of APIC in Cisco ACI is to act as the central brain of the ACI fabric. It automates configurations, enforces policies, and monitors the health of all fabric devices. APIC ensures consistent operations and simplifies network provisioning through its GUI and REST APIs.



### Q5-2: What is a Tenant in Cisco ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

A Tenant is a logical container within Cisco ACI that separates network configurations and policies. It can represent an organization, department, or customer, providing complete isolation between environments. Tenants enable secure multi-tenancy within the same ACI fabric.



### Q6-2: What is the Cisco ACI fabric architecture?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Cisco ACI fabric architecture follows a spine-leaf topology designed for high scalability and efficient east-west traffic flow. Each leaf switch connects to all spine switches, ensuring redundancy and consistent connectivity. This non-blocking architecture delivers predictable performance, enabling organizations to scale their data centers smoothly.



### Q7-2: What are Leaf and Spine switches in ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Leaf and spine switches in Cisco ACI are designed for high-performance and scalable networking, as follows:

- **Leaf Switches:** These switches connect directly to servers, firewalls, and other network devices, handling endpoint communications.
- **Spine Switches:** They form the fabric backbone, interconnecting all leaf switches and managing data forwarding between them.

Together, Leaf and Spine switches create a two-tier, low-latency architecture that simplifies scalability and performance management.



### Q8-2: What is an Endpoint Group (EPG)?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

In Cisco ACI, an Endpoint Group (EPG) is used to logically organize endpoints for efficient policy management, as follows:

**Definition:** An EPG logically groups endpoints such as virtual machines or physical servers, that share the same network policy.

**Purpose:** Instead of configuring individual endpoints, administrators assign policies at the EPG level for efficiency.

**Example:** A set of web servers running the same application tier can belong to a single EPG to maintain uniform access policies.



### Q9-2: What is a Bridge Domain in ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The Main Bridge Domain in ACI is:

**Concept:** A Bridge Domain (BD) serves as a Layer 2 forwarding construct that defines the broadcast and flooding scope for associated EPGs.

**Function:** It manages ARP learning, unknown unicast flooding, and Layer 3 gateway association.

**Usage:** Typically, each BD is tied to one or more subnets and linked to an EPG, providing isolation and control within a tenant.

:::accuracy
The relationship is inverted in the answer: each **EPG belongs to exactly one BD**, a BD can serve many EPGs, and each BD belongs to one VRF. A BD that is only an L2 domain (no unicast routing) is common during migrations. Unknown-unicast mode (hardware proxy by default, or flood) and ARP flooding are BD settings, not just "ARP learning".
:::



### Q10-2: How does ACI handle routing between EPGs?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Routing between EPGs in ACI is handled as follows:

**Method:** Cisco ACI manages inter-EPG routing through Contracts, which explicitly define allowed communication.

**Control:** If no contract exists, traffic between EPGs is denied by default, ensuring strict segmentation.

**Benefit:** This model enhances network security and allows precise control over traffic flow between application tiers.

:::accuracy
Contracts do not route anything. Routing between EPGs is done by the VRF using the bridge-domain subnets (anycast gateway on every leaf). A contract only **permits** the traffic that has already been routed or bridged. Also, "no contract = denied" holds only when the VRF policy control enforcement is **enforced** (the default) and the EPGs are not in a preferred group or covered by a vzAny contract. Endpoints inside the same EPG talk freely unless intra-EPG isolation is enabled.
:::



### Q11-2: What is a Contract in Cisco ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

A Contract in Cisco ACI is defined as follows:

**Definition:** A contract defines communication rules between EPGs using filters and subjects that specify allowed protocols or ports.

**Purpose:** It ensures only authorized traffic flows between application components.

**Advantage:** Contracts provide micro-segmentation and fine-grained access control, which are vital for secure data center operations.

:::update
Contracts have a provider and a consumer side, a **scope** (VRF, application profile, tenant, global) and are not stateful by default: return traffic needs the reverse-port setting (on by default with apply both directions). Contracts are rendered on each leaf as **zoning rules** (`show zoning-rule`). Use vzAny, preferred groups or policy compression to save policy-CAM entries.
:::



### Q12-2: What are Application Network Profiles (ANPs)?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

An Application Network Profile (ANP) in Cisco ACI is defined as follows:

**Role:** An Application Network Profile represents an entire application environment in the ACI fabric.

**Structure:** It groups EPGs, bridge domains, and contracts into one logical model that reflects real-world application relationships.

**Advantage:** ANPs simplify provisioning and management of multi-tier or distributed applications.

:::accuracy
An Application Profile (ANP) contains **EPGs only**. Bridge domains, VRFs, contracts and filters are tenant-level objects that EPGs reference (EPG to BD, EPG to contract as provider or consumer); they are not grouped inside the profile.
:::



### Q13-2: What is the significance of VRF in Cisco ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The significance of VRF in Cisco ACI are:

**Explanation:** Virtual Routing and Forwarding (VRF) instances create multiple independent routing tables within the same ACI fabric.

**Benefit:** This allows tenants to operate overlapping IP address spaces securely.

**Application:** VRFs are essential in multi-tenant and service provider networks that require strict traffic isolation.



### Q14-2: What is the difference between Traditional VLANs and ACI EPGs?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The difference between Traditional VLANs and ACI EPGs is summarized in the table below:

| Aspect | Traditional VLANs | ACI EPGs |
|---|---|---|
| Definition | Groups of devices based on Layer 2 broadcast domains | Logical groups of endpoints sharing the same policy |
| Policy Assignment | Applied per VLAN, often manually | Applied at the EPG level, centrally via policies |
| Segmentation | L2/L3 boundaries | Contract-based, more granular segmentation |
| Scalability | Limited by VLAN IDs | Highly scalable, not limited by VLAN numbers |
| Purpose | Basic network segmentation | Segmentation plus policy enforcement and automation |



### Q15-2: What is the role of Policies in ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The role of Policies in Cisco ACI is as follows:

**Definition:** Policies in Cisco ACI define the intended behavior of network components.

**Types:** Common types include Quality of Service (QoS), security, and forwarding policies.

**Purpose:** Policies enable intent-based automation, ensuring consistent and predictable network behavior without manual configurations.



### Q16-2: What is a Filter in Cisco ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

In Cisco ACI, a Filter is described as follows:

**Definition:** A Filter in Cisco ACI specifies the conditions that determine which type of traffic can pass between Endpoint Groups (EPGs).

**Function:** It defines Layer 4–Layer 7 attributes such as protocol types, source and destination ports, and traffic direction. Filters act as reusable building blocks that contract reference to control communication between applications.

**Purpose:** By separating traffic filtering from application logic, administrators can maintain consistency, reuse existing policies, and enhance overall efficiency within the fabric.

:::accuracy
Filters match **Layer 2 to Layer 4** fields only: EtherType, IP protocol, source/destination TCP/UDP port ranges, TCP flags (for example established), ICMP type/code and the fragment bit. ACI does not inspect Layer 7. Direction is not part of the filter; it comes from the contract subject (apply both directions, reverse filter ports).
:::



### Q17-2: How does ACI ensure network security?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

ACI enforces network security in the following ways:

**Security Model:** Cisco ACI is designed around a zero-trust security model, meaning no communication occurs between EPGs without explicit permission.

**Components:** It leverages contracts, filters, and policy enforcement to determine how and when communication happens.

**Benefit:** This architecture ensures strong segmentation, limits unauthorized access, and significantly reduces potential attack surfaces, especially in multi-tenant or hybrid environments.



### Q18-2: What is Multi-Tenancy in Cisco ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The Multi-tenancy in Cisco ACI is as follows:

**Concept:** Multi-tenancy in Cisco ACI allows multiple organizations or departments to share the same physical infrastructure while maintaining logical isolation.

**Structure:** Each tenant has its own VRFs, bridge domains, and contracts, ensuring secure separation between environments.

**Advantage:** This model is ideal for service providers and enterprises that manage several customers or business units under one data center fabric without compromising data security.



### Q19-2: What is the role of the Fabric Access Policy?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The Fabric Access Policy in Cisco ACI functions as follows:

**Definition:** The Fabric Access Policy determines how endpoints connect to the ACI fabric through leaf switches.

**Components:** It includes interface settings like speed, CDP, LLDP, and VLAN assignments configured via policy groups.

**Purpose:** By using profiles and templates, administrators can automate interface provisioning and maintain consistent connectivity for all devices across the fabric.



### Q20-2: How does ACI manage endpoint security dynamically?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

ACI manages endpoint security dynamically by:

**Method:** Cisco ACI uses dynamic endpoint learning to automatically detect and track endpoints by their IP and MAC addresses.

**Security Impact:** When an endpoint moves within the network, ACI automatically updates its location and applies the appropriate policies.

**Result:** This dynamic approach enhances mobility, security, and operational efficiency by removing the need for manual reconfiguration.



### Q21-2: How does Cisco ACI integrate with VMware vCenter?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Cisco ACI integrates with VMware vCenter to deliver unified visibility and policy control across physical and virtual infrastructures. Through this integration, the ACI fabric dynamically learns information about virtual machines from vCenter and automatically applies the right network policies. This coordination allows virtualization and network teams to operate together seamlessly, ensuring security and consistency as workloads move between servers or clusters.



### Q22-2: What is the ACI Toolkit?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The ACI Toolkit is a Python-based library that simplifies automation and scripting for Cisco ACI environments. It provides access to ACI objects such as tenants, bridge domains, and contracts without requiring deep API knowledge. Network engineers use this toolkit to automate repetitive administrative tasks, perform audits, and make configuration changes efficiently, reducing manual work and improving accuracy.

:::update
The Python ACI Toolkit (acitoolkit) is no longer the recommended path. Current tooling: the **Cobra SDK** for Python, the **cisco.aci Ansible collection**, the **CiscoDevNet/aci Terraform provider**, and the REST API directly (moquery on the APIC CLI).
:::



### Q23-2: What is the REST API in Cisco ACI?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Cisco ACI provides a robust RESTful API that allows external tools and applications to interact directly with the APIC controller. Administrators can automate almost every operation, from configuration to monitoring and troubleshooting. By integrating the REST API with automation platforms, enterprises can implement network-as-code solutions and ensure faster, error-free deployments.



### Q24-2: How does Cisco ACI support automation?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Cisco ACI supports multiple automation options, including its REST API, Python SDKs, and third-party tools like Ansible and Terraform. This automation framework enables complete provisioning of tenants, EPGs, and policies without manual intervention. As a result, organizations can achieve operational agility, faster deployments, and consistent network configurations across hybrid or multi-cloud infrastructures.



### Q25-2: What is the difference between ACI and SDN?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The difference between ACI and SDN includes the following points:

- **Architecture:** SDN separates the control and data planes, while ACI uses an application-centric, policy-driven model.
- **Focus:** SDN is primarily network-centric, whereas ACI aligns network behavior directly with application requirements.
- **Policy Enforcement:** SDN centralizes control, but ACI embeds policies into the fabric to ensure consistent enforcement across all endpoints.
- **Integration:** ACI tightly integrates hardware and software, while SDN solutions are often more software-only.
- **Outcome:** ACI provides optimized performance, automation, and scalability, whereas SDN mainly improves flexibility and centralized management.



### Q26-2: What tools can be used with ACI for automation and orchestration?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Cisco ACI integrates with automation and orchestration tools such as Ansible, Terraform, Python SDKs, and REST APIs. These platforms enable automated policy creation, configuration management, and fabric monitoring, significantly reducing manual effort. By connecting ACI with orchestration frameworks, organizations can build self-service, automated network environments that dynamically adjust to application and workload requirements.



### Q27-2: How does Cisco ACI integrate with Kubernetes?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

Cisco ACI integrates with Kubernetes through the ACI CNI (Container Network Interface) plugin, which extends policy-based networking to containerized workloads. This integration ensures that the same security and connectivity policies applied to physical and virtual machines also govern containers. It enhances visibility and ensures consistent communication across all parts of a hybrid or cloud-native application.



### Q28-2: What is the function of the APIC REST API Browser?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The function of the APIC REST API Browser is a built-in feature that allows administrators to explore and test REST API endpoints directly within the APIC interface. It provides real-time access to available API calls, making it easier to understand data models and test scripts before implementation. This tool is especially valuable for engineers learning ACI automation or debugging integrations.



### Q29-2: What is ACI’s role in DevOps environments?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The ACI’s role in modern DevOps environments, Cisco ACI provides a programmable network fabric that integrates directly into continuous integration and deployment pipelines. It allows network resources to be provisioned automatically based on application requirements. This tight alignment with DevOps tools helps teams achieve faster releases, better scalability, and more reliable deployments without manual reconfiguration.



### Q30-2: What are the advantages of ACI’s programmability?

<!-- q: new=false; section=Cisco ACI Interview Questions - Additional Set -->

The programmability of Cisco ACI enables complete automation of configuration, monitoring, and policy management. By using APIs, SDKs, and automation frameworks, engineers can easily scale networks and maintain consistency across multiple data centers. This reduces errors, speeds up deployments, and transforms the data center into a responsive, self-optimizing infrastructure.



### Q31-2: What is ACI Multi-Pod architecture?

<!-- q: new=false; section=Comparison of ACI Automation Tools and Their Use -->

Cisco ACI Multi-Pod architecture allows multiple ACI fabrics (pods) to connect through an IP network while maintaining a single management domain. Each pod has its own spine-leaf topology, but all pods share the same APIC cluster. This design improves scalability and fault isolation, ensuring business continuity across geographically distributed data centers.

:::accuracy
"Fault isolation" is partial. Each pod runs its own IS-IS and COOP instances, so a control-plane issue does not spread, but the APIC cluster is one management domain: a bad configuration is applied to every pod. The IPN needs OSPF, PIM-bidir (BUM traffic), DHCP relay, a jumbo MTU (at least 50 bytes above the largest data frame) and RTT up to 50 ms.
:::

![Figure 9: Multi-Pod versus Multi-Site: where the APIC clusters sit and what the inter-pod / inter-site network must provide.](assets/img/aci-fig9.webp)



### Q32-2: What is Cisco ACI Multi-Site?

<!-- q: new=false; section=Comparison of ACI Automation Tools and Their Use -->

Cisco ACI Multi-Site extends the Multi-Pod concept by allowing entirely independent ACI fabrics to operate under one Multi-Site Orchestrator (MSO). Unlike Multi-Pod, each site maintains its own APIC cluster. This architecture enables centralized policy management, disaster recovery, and global service chaining between different locations while maintaining data-plane independence.

:::update
Multi-Site Orchestrator (MSO) was renamed **Nexus Dashboard Orchestrator (NDO)** and runs as a service on Cisco Nexus Dashboard; recent Nexus Dashboard releases integrate it as the orchestration function of the platform. Policy is built in schemas/templates, with objects either site-local or stretched. Inter-site control plane is MP-BGP EVPN between spines, and BUM traffic is replicated head-end over the ISN, so the ISN needs no multicast.
:::



### Q33-2: What is the ACI Service Graph?

<!-- q: new=false; section=Comparison of ACI Automation Tools and Their Use -->

An ACI Service Graph defines how traffic flows through Layer 4–Layer 7 devices like firewalls, load balancers, or IPS systems. It visualizes traffic paths between EPGs and allows administrators to insert network services dynamically. This capability enables flexible service chaining without reconfiguring underlying hardware.



### Q34-2: How does ACI handle Layer 4–Layer 7 integration?

<!-- q: new=false; section=Comparison of ACI Automation Tools and Their Use -->

ACI handles Layer 4–Layer 7 integration with service devices such as firewalls or load balancers using device packages uploaded to the APIC. These packages provide templates for automation and policy enforcement. The result is a consistent, automated service deployment that aligns with application requirements with minimal manual effort.



### Q35-2: What is the role of ACI Anywhere?

<!-- q: new=false; section=Comparison of ACI Automation Tools and Their Use -->

The role of ACI Anywhere extends Cisco ACI to cloud environments such as AWS, Azure, and Google Cloud. It enables unified policy and security enforcement across on-premises and cloud infrastructures. This approach provides consistent operations, simplified hybrid-cloud management, and faster application delivery.

:::update
Cloud APIC was renamed **Cisco Cloud Network Controller** (AWS and Azure), orchestrated with NDO for hybrid-cloud policy. "ACI Anywhere" is a marketing term for this extended-fabric vision.
:::



### Q36-2: How does Cisco ACI provide high availability?

<!-- q: new=false; section=Comparison of ACI Automation Tools and Their Use -->

Cisco ACI ensures high availability through redundant APIC controllers, dual-spine architectures, and multipath forwarding. Control and data planes are designed with failover capabilities so that any single component failure does not disrupt traffic. This reliability is critical for enterprise networks running mission-critical workloads.



### Q37-2: What monitoring and troubleshooting tools are available in ACI?

<!-- q: new=false; section=Comparison of ACI Automation Tools and Their Use -->

Cisco ACI offers several monitoring and troubleshooting tools, including Health Scores, Faults, and Event Recorders. Administrators can use these to identify network issues proactively. Integration with Cisco Network Insights and third-party analytics tools offers deep visibility into traffic behavior, performance, and policy compliance.



### Q38-2: What is the ACI fabric discovery process?

<!-- q: new=false; section=Comparison of ACI Automation Tools and Their Use -->

The ACI fabric discovery process begins when new switches connect to the fabric and use LLDP (Link Layer Discovery Protocol) to identify neighboring devices. The APIC automatically detects these switches and assigns roles (spine or leaf) based on configuration. This plug-and-play discovery simplifies installation and shortens deployment time.

:::accuracy
Switch roles are not assigned automatically by APIC from LLDP. The admin **registers** the switch (serial number, node ID, name, role) in Fabric Membership; the switch gets its TEP address by DHCP on the infra VLAN from the APIC, then downloads firmware and bootstrap configuration. An unregistered switch is visible but stays out of the fabric.
:::

![Figure 10: Discovery and registration of a new switch.](assets/img/aci-fig10.webp)



### Q39-2: What are Faults and Events in ACI?

<!-- q: new=false; section=Comparison of ACI Automation Tools and Their Use -->

In Cisco ACI, Faults represent issues that require attention, while events record specific changes or operations in the fabric. Both are logged by APIC and categorized by severity, type, and timestamp. This structure ensures rapid troubleshooting, proactive alerting, and continuous monitoring of network health.



### Q40-2: What trends will shape Cisco ACI in 2026?

<!-- q: new=false; section=Comparison of ACI Automation Tools and Their Use -->

In 2026, Cisco ACI will be shaped by advancements such as enhanced AI-driven automation, tighter multi-cloud integrations, and more granular security analytics. The shift toward intent-based networking will allow ACI to predict, prevent, and remediate issues with minimal manual intervention. As these capabilities mature, ACI will continue to serve as a foundational technology for self-healing, and highly adaptive data center environments.



### N1: How does ACI learn endpoints, and what exactly is stored on the leaf versus the spine (COOP)?

<!-- q: new=true; section=Advanced additions (new) -->

Learning is **data-plane driven on the leaf, then synchronised to the spines by COOP**.

- **Local learning:** the leaf learns the MAC from the source MAC of frames and the IP from ARP/GARP or from routed packets (when the BD has unicast routing). The entry is stored in the local station table with its EPG (sclass), VRF/BD VNID and port or vPC.
- **COOP:** the leaf reports each local endpoint (MAC and IP, with the leaf TEP) to the spines over ZMQ. Every spine holds the full **COOP oracle database**; it is the source of truth for the spine proxy.
- **Remote learning:** a leaf learns a remote endpoint only from traffic it receives from the fabric (source TEP and sclass in the iVXLAN header) and caches it; remote entries are not pushed to leaves in advance.
- **Unknown destination:** with the BD in hardware-proxy mode, the packet is sent to the spine proxy TEP (separate anycast TEPs for IPv4, IPv6 and MAC); the spine looks the destination up in COOP and forwards it, or drops it (or triggers ARP glean for an unknown IP).

| Item | Default timer |
|---|---|
| Local endpoint retention | 900 s |
| Remote endpoint retention | 300 s |
| Bounce entry (after a move) | 630 s |

```
leaf101# show endpoint ip 10.1.1.10
leaf101# show system internal epm endpoint ip 10.1.1.10
spine201# show coop internal info repo ep key 2850817 00:50:56:aa:bb:cc
apic1# moquery -c fvCEp -f 'fv.CEp.ip=="10.1.1.10"'
```

The first command shows where the endpoint is and in which EPG; the spine command proves the COOP database knows it. If leaf and COOP disagree, suspect stale or duplicate endpoints.



### N2: How does ACI deal with endpoint moves, duplicate IPs and flapping endpoints (Rogue Endpoint Control, GARP-based detection)?

<!-- q: new=true; section=Advanced additions (new) -->

**Moves.** When an endpoint appears on a new leaf, that leaf updates COOP with a higher sequence number; the old leaf installs a **bounce entry** that redirects stragglers to the new location, then ages it out. Hosts that move without sending GARP are the classic cause of "stale" traffic.

**GARP-based move detection** is a BD setting. It is required when ARP flooding is disabled and endpoints (clusters, VRRP/HSRP, load balancers) move an IP between MACs, because ACI would otherwise keep the old mapping until the timer expires.

**Rogue Endpoint Control** is a fabric-wide feature (off by default). It detects an endpoint that moves too often between ports (default detection around 60 s with a multiplication factor, tune to your environment); the endpoint is then **frozen** on one port for a hold interval and a fault is raised, which protects the leaf CPU and COOP from loops and misbehaving clusters.

**Duplicate IP** (same IP, two MACs) shows up as IP flapping between MACs. Check:

```
apic1# moquery -c fvCEp -f 'fv.CEp.ip=="10.1.1.10"'
leaf101# show system internal epm endpoint ip 10.1.1.10
```

Use the Endpoint Tracker app or Nexus Dashboard Insights endpoint analytics to see the move history. Mitigations: fix the source (cluster or NIC teaming), enable rogue endpoint control, use IP aging, and use "limit IP learning to subnet" on the BD.



### N3: What are the Inter-Pod Network (IPN) requirements and the control-plane design of a Multi-Pod fabric?

<!-- q: new=true; section=Advanced additions (new) -->

Multi-Pod spines connect to the IPN, which is just an IP network but must provide:

- **OSPF** (spine sub-interfaces, VLAN 4) for TEP reachability between pods; each pod has its own TEP pool.
- **PIM Bidir** for BUM traffic: each BD gets a multicast group (GIPo) from a bidir range (default 225.0.0.0/15) so the IPN must support bidir RP and phantom RP design.
- **DHCP relay** toward the APICs so a new pod's switches can be discovered over the IPN.
- **MTU** at least 50 bytes above the largest endpoint frame (VXLAN overhead); QoS that protects the control-plane traffic; **RTT** up to 50 ms between pods.

Control plane: each pod keeps its own IS-IS and COOP, the spines of different pods exchange endpoint information and external routes through **MP-BGP EVPN**, and a route reflector design (spines in pod 1 and 2) avoids a full mesh. Data plane: leaf to remote-pod leaf VXLAN, via the local spine and the IPN.

APIC placement: spread the cluster (for example 2+1 for three nodes). If the pod holding the minority is cut off, that pod's APIC is read-only but its fabric keeps forwarding.

```
spine201# show ip ospf neighbors vrf overlay-1
spine201# show bgp l2vpn evpn summary vrf overlay-1
```



### N4: Compare Multi-Pod and Multi-Site in detail: failure domains, policy scope, ISN/IPN requirements and when to choose each.

<!-- q: new=true; section=Advanced additions (new) -->

|  | Multi-Pod | Multi-Site |
|---|---|---|
| APIC cluster | One, stretched across pods | One per site |
| Management domain | Single | Per site, tied together by NDO |
| Control plane | Separate IS-IS/COOP per pod, EVPN between spines | Fully separate fabrics, EVPN between site spines |
| Network between | IPN: OSPF, PIM-bidir, DHCP relay, 50 ms RTT | ISN: IP routed, jumbo MTU, no multicast, higher latency tolerated |
| BUM across | Multicast (bidir) | Head-end (ingress) replication, optional per BD |
| Failure domain | Config error hits all pods | Config error stays in the site |
| Typical use | Metro DR, one big logical DC | Different regions, DR, scale, ACI + cloud |

**Multi-Site mechanics.** Policy is defined in an NDO **schema/template** and pushed to the sites. Objects are **stretched** (same VRF, BD, EPG on several sites) or **site-local**. Identifiers (VNID, sclass) are site-local, so the spines translate them at the site boundary. Inter-site contracts need the EPGs imported on each site; endpoints are advertised between sites over EVPN.

Choose Multi-Pod when you want one operational fabric within roughly metro distance; choose Multi-Site for separate failure domains, geographic scale or hybrid cloud. They combine: each site of a Multi-Site can itself be Multi-Pod.



### N5: What is Nexus Dashboard and how does Nexus Dashboard Orchestrator manage ACI sites?

<!-- q: new=true; section=Advanced additions (new) -->

**Nexus Dashboard (ND)** is a Kubernetes-based platform (physical cluster, or virtual) that hosts Cisco data-center management services: **Orchestrator (NDO)**, **Insights (NDI)** and, for NX-OS fabrics, **Fabric** **Controller (NDFC)**. NDO is what used to be MSO.

NDO operation:

- Each ACI site (and Cloud Network Controller site) is **onboarded** with APIC credentials; NDO talks to each APIC through its REST API.
- Intent is modeled in **templates** grouped in schemas and associated with sites; NDO pushes the objects and also configures the inter-site underlay (ISN peering on spines, EVPN) through its infra configuration.
- **Site-local** configuration can still be done on the APIC, but changes made directly to NDO-managed objects cause **drift**; use NDO's drift detection and reconcile views and keep a single source of truth.
- Plan the ND cluster size and its reachability (data and management networks) to every APIC.

Interview point: NDO is only the policy and orchestration layer. It is not in the data path; if ND is down, sites keep forwarding and APICs keep working independently, you just cannot push cross-site changes.



### N6: What is an ACI Remote Leaf and how does it differ from Multi-Pod?

<!-- q: new=true; section=Advanced additions (new) -->

A **Remote Leaf (RL)** is a leaf switch at a remote location (small DC, colo, edge) that has **no spine** next to it. It connects over a routed WAN/IP network to the spines of a main pod and is fully managed by the APIC cluster there, as if it were a normal leaf of that pod.

- It uses VXLAN tunnels to the main pod's spines; RL needs its own TEP pool and DHCP relay in the remote IP network.
- Policy, endpoint learning (through COOP) and the object model are the same, but management traffic and unknown-destination (proxy) lookups cross the WAN.
- Newer releases allow **direct traffic forwarding** between remote leaves and between an RL and other pods, so traffic does not hairpin via the main DC.
- RL pairs can use vPC and local **L3Outs**.

Compared with Multi-Pod, an RL gives you a policy-consistent edge for a few racks without deploying spines and APICs, but a WAN failure to the main pod removes the RL's ability to learn new things and receive policy changes, so it is not a replacement for a full pod when you need survivability.



### N7: Which bridge domain settings matter when extending a VLAN into ACI (migration), and what are the pitfalls?

<!-- q: new=true; section=Advanced additions (new) -->

A "network-centric" migration usually maps **one VLAN to one BD to one EPG**. Typical L2 BD settings (gateway still on the old router):

| Setting | Typical value | Why |
|---|---|---|
| Unicast routing | Off | The gateway is outside the fabric |
| L2 unknown unicast | Flood | Silent hosts and non-ACI devices must be reachable |
| ARP flooding | On | No gateway in ACI to answer or glean |
| L3 unknown multicast | Flood | Avoid breaking multicast during the move |
| Multi-destination flooding | Flood in BD (or in encapsulation for STP-aware designs) | BPDU handling |
| Endpoint learning | Default, GARP-based detection when needed | Clusters and moves |

When the gateway moves into the fabric: enable unicast routing, add the subnet (**anycast gateway**), return L2 unknown unicast to **hardware proxy**, turn ARP flooding off and make sure the old gateway is shut down. Pitfalls: leaving flood on forever (BUM and scale), two gateways with the same IP, forgetting that BD subnet must have **Advertised Externally** to leave through an L3Out, and mapping the same VLAN on the same leaf without VLAN scope = port local.



### N8: How does ACI prevent Layer 2 loops (MCP, BPDU handling, flood in encapsulation)?

<!-- q: new=true; section=Advanced additions (new) -->

ACI does **not run spanning tree** inside the fabric. External STP BPDUs are **flooded within the EPG** (VLAN) so that loops through external switches are seen by those switches. Protection mechanisms:

- **MCP (Mis-Cabling Protocol):** the leaf sends MCP frames on all VLANs of a port; if it receives its own frame back, a loop exists and the port is **err-disabled** (loop protect action). MCP must be enabled globally in the MCP instance policy (it is off by default) and is on in the default interface MCP policy.
- **BPDU guard / BPDU filter** on interface policies for ports that must never connect to a switch.
- **Flood in encapsulation** (BD multi-destination flooding): BUM and BPDUs are flooded only in the same VLAN encapsulation instead of the whole BD, which isolates VLANs mapped into one BD.
- **Rogue Endpoint Control** and COPP policies protect against the effects of loops.
- Use **vPC or port channels** towards legacy switches, and avoid dual-homing with two separate uplinks to the same legacy VLAN.

```
leaf101# show mcp internal info interface all
```



### N9: Walk through the contract object model and how a contract becomes zoning rules and policy TCAM entries on a leaf.

<!-- q: new=true; section=Contracts, ESG, L3Out and service insertion (new) -->

**Model (vz* classes):** `vzBrCP` (contract) contains `vzSubj` (subject); a subject references one or more `vzFilter` objects, each with `vzEntry` lines (EtherType, protocol, L4 ports). EPGs relate to the contract as **provider** or **consumer** (`fvRsProv`, `fvRsCons`); a taboo contract (`vzTaboo`) denies; `vzAny` is the per-VRF EPG collection.

**Subject options:** apply both directions (default), reverse filter ports, permit or deny, QoS class, service graph (PBR), priority.

**Contract scope:** VRF (default), application profile, tenant, or global. Between VRFs use tenant or global scope and mark subnets **Shared Between VRFs** (shared services), with non-overlapping addresses.

**Rendering:** the APIC computes for every consumer-provider pair a set of **zoning rules** programmed in the policy CAM of leaves that host those EPGs. A rule matches the source sclass, destination sclass, VRF scope (VNID) and filter, with an action (permit, deny, redirect, log) and a priority. Defaults: implicit deny at the bottom, plus permit rules for infra and control traffic.

```
leaf101# show zoning-rule scope 2850817
leaf101# show zoning-filter
leaf101# show system internal policy-mgr stats
```

Counters in `stats` show which rule is hit, which is the quickest way to prove a contract drop. Rule count grows with EPG pairs times filter entries (times two directions), which is the origin of policy-CAM scale problems.



### N10: When do you use vzAny, preferred groups, intra-EPG isolation or an unenforced VRF, and what does each do to security and TCAM?

<!-- q: new=true; section=Contracts, ESG, L3Out and service insertion (new) -->

| Option | Behaviour | Use | Cost |
|---|---|---|---|
| vzAny | A contract attached to all EPGs of a VRF (as consumer and/or provider) | Common services (DNS, NTP, monitoring), "any EPG may reach shared provider EPG", flat permit to outside | One rule set instead of one per EPG pair |
| Preferred group | EPGs that are members talk to each other without contracts; non-members still need contracts | Migration of a flat network into EPGs | Weak segmentation inside the group |
| Intra-EPG isolation | Endpoints in one EPG cannot talk to each other (like private VLAN); an intra-EPG contract can re-open specific flows | VDI, hosting, DMZ servers | Needs enforcement on the EPG |
| Unenforc ed VRF | All EPGs in the VRF can talk; contracts ignored | Day-one migration, lab | No security, avoid in production |

Design rules: start with vzAny for shared services, keep explicit contracts for application tiers, use preferred groups only temporarily, and use **policy compression** on the contract subject (supported on newer leaf hardware) to reduce entries when filters contain many ports.

An EPG in a preferred group that also has explicit contracts still obeys those contracts for traffic with non-members; check `show zoning-rule` after changing the group.



### N11: What are Endpoint Security Groups (ESG), how do they differ from EPGs and when would you migrate to them?

<!-- q: new=true; section=Contracts, ESG, L3Out and service insertion (new) -->

EPGs combine two jobs: they map endpoints to a **bridge domain** (Layer 2, VLAN/VXLAN encapsulation) and they carry the **security policy**. **ESGs (introduced in APIC 5.0)** separate these jobs: the EPG (or a network-centric EPG per VLAN) keeps doing connectivity, and the ESG, which is tied to a **VRF** and not to a BD, carries the policy.

|  | EPG | ESG |
|---|---|---|
| Belongs to | One BD | One VRF (can span many BDs) |
| Classification | Port, VLAN, VMM, uSeg attribute | Selectors: tag, IP subnet, EPG selector, service EPG |
| Contracts | Between EPGs | Between ESGs (VRF scope) |
| Main use | Connectivity, legacy segmentation | Simple, VRF-wide segmentation independent from subnets and VLANs |

Selectors are evaluated per endpoint. For example, a tag selector (IP or MAC tag, or VM tag from a VMM domain) puts any VM tagged "pci" into the PCI ESG regardless of its subnet; an EPG selector adopts an existing EPG's endpoints.

Why migrate: no more one-EPG-per-subnet design, easier microsegmentation, and replacement of uSeg EPGs. Constraints: an endpoint belongs to one ESG, contracts on EPGs no longer apply to endpoints that are classified in an ESG, and the feature set (inter-VRF, Multi-Site support, service graph) depends on the release, so check the release notes.



### N12: Explain shared services (inter-VRF) and route leaking in ACI.

<!-- q: new=true; section=Contracts, ESG, L3Out and service insertion (new) -->

To let EPGs in different VRFs (same or different tenants) communicate:

1. Create a **contract with scope tenant or global** (global if tenants differ; put it in tenant `common` or the

provider tenant) and attach it to the provider EPG and the consumer EPG.

2. Mark the BD or EPG **subnets** on both sides as **Shared Between VRFs** (and optionally Advertised

Externally). The subnets must not overlap.

3. The APIC leaks the routes between VRFs in the leaf routing tables and programs the cross-VRF zoning

rules. The leaked prefix is only present where the contract is deployed.

Typical use: shared services (DNS, AD, backup) in one VRF consumed by many tenant VRFs, or a shared L3Out. Pitfalls: overlapping IPs, forgetting the subnet flag on one side, and trying to leak a default route (use a shared L3Out with the external EPG subnet marked shared).



### N13: Describe the L3Out object model and the subnet scopes of an external EPG. How do routes get in and out?

<!-- q: new=true; section=Contracts, ESG, L3Out and service insertion (new) -->

**Objects:** `l3extOut` (the L3Out, tied to one VRF and an L3 domain) > node profile (`l3extLNodeP`: border leaves, router ID, static routes) > interface profile (`l3extLIfP`: routed interface, sub-interface, SVI, or floating SVI; protocol policies) > **external EPG** `l3extInstP` (the classification and policy object).

**Importing (into the fabric).** Routes learned from OSPF, EIGRP, BGP or static routes are installed in the border leaf VRF and redistributed into **MP-BGP** (the spines are route reflectors) so all leaves in the VRF learn them. By default everything is imported; Route Control Enforcement: Import enables filtering.

**Exporting (to the outside).** BD subnets are advertised only if the subnet scope is **Advertised** **Externally** and the BD is associated to the L3Out. For transit routing, learned prefixes are advertised out only if listed in the external EPG with **Export Route Control Subnet**.

| External EPG subnet scope | Meaning |
|---|---|
| External Subnets for the External EPG | Classification of traffic to this ext. EPG (longest prefix match), used for contracts |
| Export Route Control Subnet | Allow this transit prefix to be advertised out |
| Import Route Control Subnet | Allow this prefix to be imported (needs import enforcement) |
| Shared Route Control / Shared Security Import | Leak routes / classification to other VRFs |

Remember: traffic is **classified by prefix** (for example 0.0.0.0/0 matches everything) and needs a contract between the internal EPG and the external EPG.

```
leaf103# show ip route vrf Prod:Prod-VRF
leaf103# show ip ospf neighbors vrf Prod:Prod-VRF
leaf103# show bgp ipv4 unicast summary vrf Prod:Prod-VRF
```



### N14: What is SR-MPLS handoff on ACI and why is it replacing GOLF?

<!-- q: new=true; section=Contracts, ESG, L3Out and service insertion (new) -->

**GOLF** used the spines with OpFlex and EVPN towards a DC gateway; it needed gateway routers that support the ACI-specific OpFlex and had limited scale and feature support. **SR-MPLS handoff** (introduced around ACI 5.0) hands off the VRFs on the **border leaf** to an MPLS or segment-routing WAN:

- A single **infra L3Out** with an SR-MPLS underlay: **BGP labeled unicast (BGP-LU)** to the provider-edge (DC-PE) router carries loopback reachability and labels.
- An **EVPN** session (multi-hop, between the border leaf and the DC-PE loopbacks) carries the VRF routes; per-VRF **SR-MPLS L3Out** objects choose what to import and export, and give a policy classification for incoming traffic.
- Data plane: MPLS labels towards the WAN, VXLAN inside the fabric.

Benefits: one handoff for many VRFs, no per-VRF VLAN sub-interfaces and routing sessions, consistent with SP/WAN designs, and supports Multi-Site (through an SR-MPLS infra L3Out per site). Check the hardware requirements (cloud-scale border leaf models) and release before designing.



### N15: Describe PBR in detail: one-arm versus two-arm, L3 versus L1/L2 service nodes, health tracking and symmetric hashing.

<!-- q: new=true; section=Contracts, ESG, L3Out and service insertion (new) -->

**How it works:** a contract subject with a **service graph** and a PBR policy makes the leaf **redirect** matching traffic to the service node (instead of using the route or bridge lookup) and receive it back after inspection. No need to make the firewall the gateway or to build VRF sandwiches.

- **L3 PBR:** redirect to the node's IP and MAC (one-arm or two-arm; the node in its own **service BD** with data-plane learning of the node IP off).
- **L1/L2 PBR:** redirect to a virtual wire or bridged firewall (L1/L2 devices, "bump in the wire").
- **Redirect policy:** list of destination IP+MAC (several nodes for scale-out).
- **Symmetric PBR:** the hash on source/destination IP makes both directions use the same node; needs suitable leaf generations.
- **Health groups:** ICMP/TCP probes remove a dead node from the hash; **threshold** settings decide fail-open (bypass) or fail-closed (deny).
- **Resilient hashing** keeps existing flows on their node when a node is added or removed.

|  | One-arm | Two-arm |
|---|---|---|
| Interfaces | One | Inside and outside |
| Routing | Policy redirect only | Policy redirect |
| Typical use | Load balancer, simple firewall | Firewall pair, IPS |

Verification:

```
leaf101# show service redir info
leaf101# show zoning-rule scope 2850817 | include redir
```

Unmanaged mode: configure the firewall yourself; ACI configures only the redirect.



### N16: How do you manage policy-CAM and other leaf scale limits in ACI?

<!-- q: new=true; section=Contracts, ESG, L3Out and service insertion (new) -->

Each leaf has finite hardware tables: **policy CAM** (zoning rules), endpoint tables, LPM/host routes, multicast, VLAN/BD, and a **TCAM carving profile** chosen in the forwarding scale profile policy (dual-stack, IPv4-scale, high LPM and similar). Symptoms of exhaustion are faults on the leaf about TCAM or CAM usage and rules that do not get programmed.

Tools: the **Capacity Dashboard** in the APIC (per-leaf usage against the verified scale), the Verified Scalability Guide for your release, and `show system internal policy-mgr stats` on the leaf.

How to reduce usage:

- vzAny for shared services instead of many one-to-one contracts; fewer, broader filters.
- Policy **compression** on contract subjects where the leaf supports it.
- Use ESGs and VRF-wide policy instead of one EPG pair per application.
- Place EPGs only on the leaves that need them (rules are installed only where the EPG is deployed; use immediacy **on-demand** for VMM resolution so rules do not install everywhere).
- Remove unused contracts and stale EPGs.



### N17: How is the ACI object model exposed through the REST API, and how do you query it (DN, class, moquery, filters, subscriptions)?

<!-- q: new=true; section=Automation, APIs and operations (new) -->

Everything is a **managed object (MO)** in a tree (the MIT). An MO has a **class** (for example `fvTenant`), a **relative name** (`tn-Prod`) and a **distinguished name (DN)** built from the path: `uni/tn-Prod/ap-Shop/epg-Web`.

```
# login, token returned as the APIC-cookie
POST https://apic/api/aaaLogin.json
{"aaaUser":{"attributes":{"name":"admin","pwd":"<password>"}}}
# create or update a tenant (idempotent)
POST https://apic/api/mo/uni/tn-Prod.json
{"fvTenant":{"attributes":{"name":"Prod"}}}
# query by DN, by class, by class with a filter, a subtree
GET /api/mo/uni/tn-Prod/ap-Shop/epg-Web.json
GET /api/class/fvCEp.json?query-target-filter=eq(fvCEp.ip,"10.1.1.10")
GET /api/mo/uni/tn-Prod.json?query-target=subtree&target-subtree-class=fvAEPg
# the same query on the APIC CLI
apic1# moquery -c fvCEp -f 'fv.CEp.ip=="10.1.1.10"'
apic1# moquery -d uni/tn-Prod
```

Useful facts: a POST creates or modifies (children under the DN are merged), `status="deleted"` removes an object, **subscriptions** (`?subscription=yes`) push changes over a websocket, and the APIC GUI "Save as" and the API Inspector show the exact payload behind a GUI action. **Visore** (`/visore.html`) lets you browse the MIT. Use `icurl` on the leaf or APIC to test locally.



### N18: How do you automate ACI with Ansible (cisco.aci collection)? Show a playbook.

<!-- q: new=true; section=Automation, APIs and operations (new) -->

The **cisco.aci** collection has idempotent modules (`aci_tenant`, `aci_vrf`, `aci_bd`, `aci_bd_subnet`, `aci_ap`, `aci_epg`, `aci_epg_to_domain`, `aci_contract`, `aci_contract_subject`, `aci_filter` and many more) and `aci_rest` for anything not yet covered. Connection plugin: **httpapi** (preferred) or module-level `host/username/password`.

```
# inventory vars
ansible_connection: ansible.netcommon.httpapi
ansible_network_os: cisco.aci.aci
ansible_httpapi_validate_certs: true
ansible_user: admin
ansible_password: "{{ vault_apic_password }}"
- hosts: apic
  gather_facts: false
  tasks:
    - cisco.aci.aci_tenant:
        tenant: Prod
        state: present
    - cisco.aci.aci_vrf:
        tenant: Prod
        vrf: Prod-VRF
        state: present
    - cisco.aci.aci_bd:
        tenant: Prod
        bd: BD-Web
        vrf: Prod-VRF
        state: present
    - cisco.aci.aci_bd_subnet:
        tenant: Prod
        bd: BD-Web
        gateway: 10.1.1.1
        mask: 24
        scope: public
        state: present
```

Best practices: store secrets with **ansible-vault**, drive tenants from YAML variables and loops, run with `--check` for a dry run, use `aci_rest` with a JSON payload exported from the GUI for unsupported objects, and keep the playbooks in Git.



### N19: How do you manage ACI with Terraform, and how do you handle state and drift?

<!-- q: new=true; section=Automation, APIs and operations (new) -->

The provider **CiscoDevNet/aci** exposes MOs as resources (`aci_tenant`, `aci_vrf`, `aci_bridge_domain`, `aci_application_profile`, `aci_application_epg`, `aci_contract`, `aci_filter` and others), plus `aci_rest_managed` for any class not yet modelled. The separate **CiscoDevNet/mso** provider drives NDO. Attribute names differ between provider major versions, so pin the version.

```
terraform {
  required_providers {
    aci = { source = "CiscoDevNet/aci" }
  }
}
provider "aci" {
  url      = "https://apic.example.net"
  username = var.apic_user
  password = var.apic_password
}
resource "aci_tenant" "prod" { name = "Prod" }
resource "aci_vrf" "prod" {
  tenant_dn = aci_tenant.prod.id
  name      = "Prod-VRF"
}
resource "aci_bridge_domain" "web" {
  tenant_dn          = aci_tenant.prod.id
  name               = "BD-Web"
  relation_fv_rs_ctx = aci_vrf.prod.id
}
```

- **State:** keep it in a remote backend with locking. `terraform plan` shows what differs from the APIC (drift), including manual GUI edits.
- **Terraform vs Ansible:** Terraform gives a declared end state with dependency graph and destroy; Ansible is better for procedural and mixed tasks. Many teams use Terraform for tenant policy and

Ansible for operations.

- **Network as Code** (YAML data model with a ready Terraform module) is Cisco's higher-level approach for ACI, with the data separated from the code.
- Do not mix GUI and Terraform ownership of the same object.



### N20: How would you build a safe CI/CD and change-control workflow for an ACI fabric?

<!-- q: new=true; section=Automation, APIs and operations (new) -->

1. **Source of truth in Git:** YAML or Terraform for tenants, EPGs, contracts; changes through pull

requests.

2. **Validation in the pipeline:** lint and schema checks, `terraform plan` or `ansible --check`, policy checks

(naming, no unenforced VRFs, no `permit any`), and a test or staging APIC (a lab fabric, or a simulator) before production.

3. **Before applying:** take a **configuration snapshot** (Admin > Config Rollback, or a one-time export

policy) and check fabric health and active faults; for software upgrades run Cisco's pre-upgrade validation script.

4. **Apply** in small batches, tenant by tenant. A bad access-policy change can disconnect many leaves, so

treat fabric access policies and infra as higher risk.

5. **Post-checks:** faults, health score, endpoint counts, contract hit counters, and application synthetic

tests.

6. **Roll back** by snapshot (config rollback) or by reverting the commit and re-applying.

7. **Role-based access:** pipeline user has a tenant-scoped RBAC role, not admin; use API tokens or

certificates stored in a secret manager.

For upgrades: APIC cluster first, then switch groups (never both vPC peers, nor all spines, at once), each with maintenance windows and pre/post validation.



### N21: Give a systematic troubleshooting method for "endpoint A cannot reach endpoint B" in ACI.

<!-- q: new=true; section=Automation, APIs and operations (new) -->

Work from policy to hardware, one layer at a time:

1. **Faults and health:** check the tenant, EPG and the leaf for faults (missing domain, VLAN not in pool,

invalid path). Most "port up, no traffic" cases are access-policy faults.

2. **Endpoints:** are both endpoints learned, in the right EPG and BD? `show endpoint ip <ip>` on the leaf, or

the Endpoint Tracker. No endpoint means no traffic arrives (VLAN/encap, port, STP, host problem).

3. **Forwarding path:** gateway in the BD correct, is routing enabled, is the destination reachable, and is

the L3Out/route present? Use `iping` from the leaf in the right VRF.

4. **Policy:** is there a contract (and which scope, which filter), is the VRF enforced? Look at the zoning rules

and hit counters, and the contract drop logs in the leaf security log.

5. **Underlay and hardware:** ELAM Assistant to see exactly what the ASIC does with a packet, SPAN or

ERSPAN, atomic counters between leaves, and Nexus Dashboard Insights flow telemetry.

```
leaf101# show endpoint ip 10.1.1.10
leaf101# iping -V Prod:Prod-VRF 10.1.2.10
leaf101# show zoning-rule scope 2850817
leaf101# show system internal policy-mgr stats
apic1# fabric 101 show ip route vrf Prod:Prod-VRF
apic1# acidiag avread
```

`fabric <node> <cmd>` runs a command on a switch from the APIC CLI; `acidiag avread` shows cluster health. Document the source and destination EPG, VRF VNID and sclass so that you can follow the packet end to end.

