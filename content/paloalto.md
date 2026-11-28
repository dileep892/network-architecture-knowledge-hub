<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: Is Palo Alto a stateful firewall?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Yes, Palo Alto firewalls are indeed stateful. They effectively manage and monitor the entire traffic flow, ensuring each connection traverses through the system. Each of these connections, or sessions, is scrutinized against a set of robust cybersecurity policies, underlining Palo Alto's commitment to maintaining a secure and controlled network environment.

:::accuracy
Stateful is correct, but be precise: the session is keyed on source / destination IP, ports, protocol and ingress zone, and only the **first packet** is evaluated against policy. Also remember the default rules: `intrazone-default` allows traffic inside a zone and `interzone-default` denies traffic between zones (neither logs by default). Enable logging on a visible explicit deny rule at the bottom.
:::



### Q2: What is the purpose of Palo Alto Focus?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans**. Palo Alto Focus serves as a crucial cloud-based threat intelligence service. It's designed to proactively identify critical attacks, enabling prompt and decisive action without the need for additional resources. This service plays a pivotal role in fortifying network security by offering advanced threat detection capabilities.



### Q3: Name the types of deployment modes in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans**. Palo Alto firewalls offer four versatile deployment modes:

- Tap Mode: Allows traffic monitoring across networks using a tap or switch SPAN/mirror port.
- Virtual Wire: Involves passive installation of the firewall across network segments, linking two interfaces.
- Layer 2 Mode: Involves configuring multiple interfaces in a VLAN or "virtual-switch" setup.
- Layer 3 Deployment: Involves routing traffic across multiple interfaces, with each interface assigned a specific IP address.



### Q4: What are the scenarios for failover triggering?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Failover in Palo Alto systems can be triggered under various scenarios, including:

- Interface failures, where one or more monitored interfaces fail.
- Inability to ping specified destinations from the active firewall.
- Loss of heartbeat signals or failure of the active device to respond to these signals over a set period.



### Q5: Which command is used to check the firewall policy matching in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** To check firewall policy matching in Palo Alto, navigate through the web browser interface: Go to 'Test Security', then 'Policy Match' from trust to untrust destination.

:::accuracy
The answer is only partly right. The GUI path is Device > Troubleshooting > Security Policy Match. The CLI equivalent is `test security-policy-match from trust to untrust source 10.1.1.10` `destination 8.8.8.8 protocol 6 destination-port 443 application ssl`. Use `test nat-policy-match` for NAT.
:::



### Q6: What is the application command center (ACC)?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** The Application Command Center (ACC) in Palo Alto Networks is a comprehensive analytical tool offering deep insights into network traffic patterns, threat activities, and actionable intelligence on threats detected in network logs.



### Q7: What is meant by AutoFocus in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** AutoFocus in Palo Alto refers to a cloud-based threat intelligence service. It simplifies the process of identifying potential threats and orchestrates effective actions without additional resource allocation.



### Q8: What is the zone protection profile?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** The Zone Protection Profile in Palo Alto offers robust defense mechanisms against various attacks like floods, reconnaissance, and packet-based attacks, including SYN, ICMP, and UDP floods. It also provides protection against port and host sweeps, as well as large ICMP and fragment attacks.



### Q9: Name the types of protections used in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Key protections in Palo Alto include:

- Zone Protection Profile: Defends against floods, reconnaissance, and packet-based attacks.
- Network Tab Protection: Encompasses network profiles and zone protections.



### Q10: What is U-turn in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** U-turn ANAT in Palo Alto refers to a specific network path used for accessing internal DMZ servers through their external IP addresses.



### Q11: Mention the advantages of the Palo Alto firewall?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Palo Alto firewalls boast several advantages:

- High throughput with minimal latency.
- Advanced active security functionalities.
- Integration of a unified and comprehensive security policy.
- User-friendly management interface.



### Q12: Define WAF and its purpose?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** A Web Application Firewall (WAF) is dedicated to monitoring and securing web applications. It protects these applications by filtering traffic between them and the internet, thereby enhancing overall web application security.



### Q13: What do you mean by HA, HA1, and HA 2 in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** In Palo Alto:

- HA (High Availability) is a deployment strategy to avoid single points of failure, involving two synchronized firewalls.
- HA1 and HA2 are dedicated ports within the HA setup, with HA1 serving as a control link and HA2 as a data link. These ports are instrumental in maintaining state information and data synchronization.

![Figure 1: HA pair with control (HA1), data (HA2), backup and HA3 links.](assets/img/paloalto-fig1.webp)



### Q14: What is the type of Palo Alto architecture?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Palo Alto networks utilize the "Single Pass Parallel Processing" architecture, which streamlines operations and enhances efficiency.



### Q15: What are Active/passive and Active/Active modes in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** In Palo Alto:

- Active/passive mode involves one active and one standby firewall, sharing configuration settings and ensuring continuous security coverage.
- Active/Active mode features two synchronously operating firewalls, both processing traffic and maintaining network security.



### Q16: What is APP-ID?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** APP-ID in Palo Alto refers to the application identification component, crucial for identifying applications traversing the firewalls, regardless of the port or protocol used.



### Q17: Mention the benefits of Panorama in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Panorama in Palo Alto offers:

- Distributed administration for controlled access to firewall configurations.
- Centralized configuration and deployment capabilities.
- Comprehensive management for logging, reporting, and analysis.

:::update
Panorama is organised by **Device Groups** (policies and objects) and **Templates / Template** **Stacks** (network and device settings), with pre-rules and post-rules around local rules. Log Collectors (dedicated or in Panorama mode) store logs, firewalls connect on TCP 3978, and Strata Cloud Manager is the cloud-managed alternative.
:::

![Figure 2: Panorama device groups, template stacks and rule evaluation order.](assets/img/paloalto-fig2.webp)



### Q18: What is the virtual system and virtual router in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** In Palo Alto:

- A Virtual Router is part of the Layer 3 routing framework.
- A Virtual System represents an independent, logically isolated firewall within the physical system, maintaining separate traffic streams.



### Q19: Which are the media types that the firewall supports?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Palo Alto firewalls support two primary media types: copper and fiber optic.



### Q20: What is an HSCI port?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** An HSCI port in Palo Alto is a high-speed interface used in HA configurations, primarily for HA2 and HA3 network connections, facilitating efficient data transmission.

:::accuracy
HSCI (High Speed Chassis Interconnect) exists on the high-end PA-5000 / 5200 / 7000 series and acts as the **HA2 data link** (and HA3 in Active/Active). It is a dedicated hardware port for session sync, not a general HA ports list.
:::



### Q21: What is global VPN support?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Global Protect VPN in Palo Alto provides a clientless SSL VPN solution, enabling secure access to applications in the data center.

:::accuracy
GlobalProtect is mainly an **agent (app) based** VPN, using IPsec or SSL tunnels with HIP checks. A separate Clientless VPN feature exists for browser-based access, but describing GlobalProtect itself as clientless is wrong.
:::



### Q22: What are HA1 and HA2 in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** HA1 and HA2 in Palo Alto are dedicated HA ports, with HA1 serving as a control link and HA2 as a data link. These ports are essential for data synchronization and maintaining state information in a High Availability setup.



### Q23: What is incomplete and application override in palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.**

- Application Incomplete refers to scenarios where either the TCP handshake is incomplete or, if completed, lacks sufficient information for process classification.
- Application Override allows bypassing the standard App-ID process for specific traffic types, ensuring tailored handling of unique traffic patterns.

:::accuracy
Note the exact meanings: **incomplete** means the TCP handshake did not complete or no data followed; **insufficient-data** means data arrived but was too little to identify; **unknown-tcp / unknown-udp** is data that no signature matched. Application override creates a custom app and **bypasses Layer 7 inspection** (no threat or content scanning for that traffic), so use it sparingly.
:::



### Q24: Mention the types of Palo Alto Architecture processing?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Palo Alto architecture encompasses two processing types:

Single-pass processing: Efficiently handles packet inspection and processing in one go.

Parallel processing: Utilizes discrete hardware elements to perform various complex functions simultaneously.



### Q25: What are the options available on Palo Alto Firewall for forwarding the log messages?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Palo Alto Firewall offers two options for log message forwarding:

Forwarding logs from firewalls to Panorama, and then from Panorama to external services.

Parallel forwarding of logs from firewalls to both Panorama and external services.

:::update
Use **Log Forwarding profiles** and server profiles to send syslog, email, HTTP and SNMP. With Strata Logging Service (formerly Cortex Data Lake) firewalls can send logs to the cloud instead of Panorama.
:::



### Q26: What is Single-pass parallel processing?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Single-pass parallel processing in Palo Alto involves processing a packet just once, encompassing functions like policy lookup, application identification, network functions, decoding, and signature matching. This method ensures that content is scanned only once, enhancing efficiency.



### Q27: What protocol is used to exchange heart beats between HA?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** ICMP protocol is utilized for exchanging heartbeat signals between High Availability (HA) systems in Palo Alto networks.



### Q28: What is parallel processing?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Parallel processing in Palo Alto's architecture involves using distinct data and control planes to enable simultaneous processing of multiple functions, enhancing overall system performance.



### Q29: Define the term: U-Turn NAT?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** U-Turn NAT in Palo Alto refers to a network configuration allowing clients to access a public web server on the internal network using the server's external IP address.

![Figure 3: U-turn NAT needs both a destination NAT and a source NAT rule.](assets/img/paloalto-fig3.webp)



### Q30: What do you mean by endpoint security in Palo Alto?

<!-- q: new=false; section=Palo Alto Fundamentals -->

**Ans.** Endpoint security in Palo Alto involves protecting user devices like laptops, mobiles, and PCs against various threats. It employs a suite of tools and products to secure user data and applications, crucial for defending networks against an array of modern threats.



### Q31: Mention the differences between Palo Alto -200, Palo Alto -500, and any higher models?

<!-- q: new=false; section=Intermediate: HA, Models, Operations -->

**Ans.** The Palo Alto-200 and -500 models are designed for efficient network and signature processing. In contrast, higher models include dedicated hardware processors, enhancing their capability to manage more complex network environments and providing greater scalability and performance.

:::update
PA-200 / PA-500 / PA-2000 / PA-3000 are end-of-life. Current hardware: PA-400 series (PA-410, 415, 440, 445, 450, 460), PA-1400, PA-3400, PA-5400, PA-5450 and PA-7500, plus VM-Series and CN-Series.
:::



### Q32: Mention the types of links used to establish HA or HA introduction?

<!-- q: new=false; section=Intermediate: HA, Models, Operations -->

**Ans.** To establish High Availability (HA) in Palo Alto, several link types are utilized:

- Control link or HA1 for synchronization and control.
- Data link or HA2 for traffic replication.
- Backup Links provide redundancy.
- Packet forwarding links ensure continuous data flow.



### Q33: Mention the various port numbers used in HA?

<!-- q: new=false; section=Intermediate: HA, Models, Operations -->

**Ans**. In HA configurations:

- HA1 uses TCP ports 28769 and 28260 for clear text, and TCP/28 for encrypted communications.
- HA2 operates on protocol number 99 or UDP port 29281.

:::accuracy
Add the heartbeat backup (which runs over the management port), and note that HA1 encrypted uses TCP 28 only when HA1 encryption is enabled. HA2 uses IP protocol 99 or UDP 29281 (the latter selected when you set the HA2 transport to UDP). Open these on any intermediate device.
:::



### Q34: Which are the features Palo Alto supports when it is in virtual wire mode?

<!-- q: new=false; section=Intermediate: HA, Models, Operations -->

**Ans.** In virtual wire mode, Palo Alto supports numerous features such as App-ID, Decryption, Content-ID, User-ID, and NAT, offering versatile and robust network security capabilities.



### Q35: Do you know which virtualization platform provides its extensive support during the deployment of Palo Alto networks?

<!-- q: new=false; section=Intermediate: HA, Models, Operations -->

**Ans.** The VM-Series is the preferred virtualization platform for deploying Palo Alto Networks. It offers extensive support across various cloud computing environments, including OpenStack, VMware, Cisco ACI, Amazon Web Services, Google Cloud Platform, and more, showcasing its adaptability to diverse cloud infrastructures.

:::update
**Can you determine which command is used to show the maximum log file size?**
:::



### Q36: Give a brief idea on how Panorama addresses new logs when the storage limit is reached?

<!-- q: new=false; section=Intermediate: HA, Models, Operations -->

**Ans.** The command to display the maximum log file size in Palo Alto is show system logdb-quota. When the storage limit is reached, Panorama automatically deletes older logs to accommodate new ones, ensuring effective log management and space optimization.



### Q37: Can you determine the default IP address of the management port in Palo Alto Firewall along with the default username and password?

<!-- q: new=false; section=Intermediate: HA, Models, Operations -->

**Ans.** The default IP address for the management port in a Palo Alto Firewall is 192.168.1.1. The standard login credentials are username: 'admin' and password: 'admin'.

:::accuracy
192.168.1.1 with admin / admin is the hardware default, but recent PAN-OS releases force a password change on first login. VM-Series and cloud images use DHCP or bootstrap for the management address, and the default `admin` credentials should be changed or removed straight away.
:::



### Q38: Can you explain about the different states in the HA Firewall?

<!-- q: new=false; section=Intermediate: HA, Models, Operations -->

**Ans.** The HA firewall in Palo Alto can exhibit several states:

- Initial: The starting phase of HA.
- Passive: The firewall is in standby mode.
- Active: The firewall is actively processing traffic.
- Active-primary and Active-secondary: Specific roles in an active/active setup.
- Tentative: A temporary state during transitions.
- Non-functional: Indicates a problem or non-operational state.
- Suspended: Manually suspended state for maintenance or troubleshooting.

-

![Figure 4: HA states and typical transitions.](assets/img/paloalto-fig4.webp)



### Q39: What is wildfire? Give a brief explanation about the functionality of wildfire?

<!-- q: new=false; section=Intermediate: HA, Models, Operations -->

**Ans.** Wildfire is a cloud-based malware detection service provided by Palo Alto. It specializes in identifying and analyzing unknown files or threats, rapidly delivering protective measures and sharing intelligence across organizations to bolster network security against emerging threats.

:::update
WildFire is now part of the subscription bundle with **Advanced WildFire** (adds more analysis environments and evasion handling and a faster verdict cadence). Verdicts are shared in near real time with all subscribers.
:::



### Q40: Differences between Palo Alto NGFW and Checkpoint UTM?

<!-- q: new=false; section=Intermediate: HA, Models, Operations -->

**Ans.** Palo Alto's Next-Generation Firewalls (NGFW) utilize a Single-pass parallel processing architecture, offering efficient and integrated security features. In contrast, Checkpoint's Unified Threat Management (UTM) relies on a multi-pass architecture process, catering to a variety of network security functions within a unified system.



### Q41: Can you explain why Palo Alto is being called as a next-generation firewall?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Palo Alto is referred to as a next-generation firewall due to its comprehensive range of features, such as an intrusion prevention system and advanced control functionalities. It differentiates itself from traditional cybersecurity solutions by offering a unified platform that delivers cutting-edge capabilities, thus addressing the evolving security needs of modern networks.



### Q42: Give a brief idea about the single pass and processing architecture? Which architecture does Palo Alto use?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Single-pass architecture processes each data packet only once, performing all necessary operations like application identification, networking functions, and threat detection in one go. Parallel processing, on the other hand, leverages multiple discrete processing groups for various functions like networking and application analysis. Palo Alto utilizes Single Pass Parallel Processing (SP3) architecture, combining the benefits of both single-pass efficiency and parallel processing power.



### Q43: Define the term HALite in Palo Alto? Give a brief explanation of the capabilities of Palo Alto?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** HALite in Palo Alto refers to a feature specific to the PA-200 model, providing a limited version of high availability (HA) due to the fewer number of ports available for synchronization. This feature enables the PA-200 firewall to synchronize certain runtime items, offering a degree of redundancy and reliability in a network setup.

:::accuracy
HA Lite is a PA-200 only feature (an end-of-life model) giving **configuration sync and IPsec /** **DHCP-lease state sync** without session synchronization. Active sessions are lost on failover. Do not describe it as a full stateful HA.
:::



### Q44: Define what is meant by the service route? Can you determine the interface that is used to access external services by default?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** The service route in Palo Alto defines the path taken by traffic from an interface to a service on a server. By default, the management (MGT) interface is used to access external services, serving as the primary route for traffic to reach external servers and resources.



### Q45: Can you brief the basic approaches used to deploy certificates for the Palo Alto Network Firewalls?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

Ans. There are three primary approaches to deploying certificates in Palo Alto Network Firewalls:

- Obtaining certificates from a trusted third-party Certificate Authority (CA) like VeriSign or GoDaddy.
- Acquiring certificates from an enterprise CA within the organization.
- Generating self-signed certificates, which provide a quick and internal method of certificate deployment.



### Q46: How to perform troubleshoot HA Using CLI?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans**. To troubleshoot High Availability (HA) in Palo Alto using the Command Line Interface (CLI), various commands are employed:

- show high-availability state: Displays the HA state of the firewall.
- show high-availability state synchronization: Checks the synchronization status of HA.
- show high-availability path-monitoring: Reveals the status of path monitoring.
- request high-availability state suspend: Suspends the active firewall, allowing the passive one to become active.

:::accuracy
Two commands are slightly wrong: the correct form is `show high-availability` `state-synchronization` (hyphenated). Useful additions: `show high-availability all` (full view incl. peer, link and path monitor), `request high-availability sync-to-remote running-config` (force config sync), `request` `high-availability state functional` (bring a suspended unit back).
:::



### Q47: Elucidate the differences between PA-200, PA-600, and higher models?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** The PA-200 and PA-500 models in the Palo Alto lineup handle network processing and signature detection primarily through software. Higher models, however, are equipped with dedicated hardware processors, enhancing their ability to handle more demanding network security tasks with greater efficiency and effectiveness.

:::update
**In An Enterprise Deployment, A Network Security Engineer Wants To Assign To**
:::



### Q48: A Group Of Administrators Without Creating Local Administrator Accounts On The Firewall. Which Authentication Method Must Be Used?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans**. In an enterprise setting, a network security engineer can delegate roles to administrators without creating individual local accounts on the firewall by employing RADIUS with Vendor-Specific Attributes. This approach allows for centralized management of user roles and permissions, streamlining the administrative process.



### Q49: What is the difference between a Next-Generation Firewall vs. Traditional Firewall?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** A Next-Generation Firewall (NGFW), like those from Palo Alto, surpasses traditional firewalls by providing advanced features such as application awareness and control, integrated intrusion prevention, and cloud-delivered threat intelligence. Traditional firewalls primarily focus on inspecting incoming and outgoing network traffic, whereas NGFWs offer a more holistic and dynamic approach to network security.



### Q50: Packet flow architecture of Palo alto firewall

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** In Palo Alto's Layer 3 mode, the firewall handles routing and Network Address Translation (NAT). The routing table determines the source and destination zones, while the NAT policies use the original (pre-NAT) IP addresses. The destination zone is the only aspect that might change during packet processing, with NAT occurring as the packet exits the firewall.

![Figure 5: Packet flow: existing sessions take the fast path; the first packet of a session goes through route, NAT and](assets/img/paloalto-fig5.webp)

security policy lookups.



### Q51: How to configure HA on Palo alto firewall?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Configuring HA (High Availability) on a Palo Alto firewall involves several steps. Firstly, HA must be enabled on both firewalls. Set the same Group ID on both devices, and configure HA1 and HA2 links. The HA Mode should be set to Active/Passive on both firewalls, and if necessary, enable preemption. Encryption on the HA1 link can be enabled for secure communication. Additionally, depending on the HA1 and HA1 Backup ports used, decide whether to enable Heartbeat Backup. These settings ensure that both firewalls are synchronized and ready for a seamless failover process.



### Q52: What are different modes in which interfaces on Palo Alto can be configured?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Interfaces on Palo Alto firewalls can be configured in four distinct modes:

- Tap Mode: Enables traffic monitoring via a tap or switch SPAN/mirror port.
- Virtual Wire: Involves a passive installation of the firewall system by connecting two interfaces.
- Layer 2 Mode: Multiple interfaces are configured as a virtual switch or VLAN.
- Layer 3 Deployment: Facilitates routing between multiple interfaces, with IP addresses assigned to each.



### Q53: What is the role of the Virtual Wire interface in the Palo Alto firewall?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** The Virtual Wire interface in Palo Alto firewalls plays a crucial role by allowing traffic to traverse transparently between two interconnected interfaces. This functionality is particularly useful in scenarios where the firewall needs to be implemented without altering the existing IP addressing scheme of the network.



### Q54: What is the function of the Zone Protection Profile?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** The Zone Protection Profile in Palo Alto firewalls provides robust defense against various network attacks such as floods (SYN, ICMP, UDP), reconnaissance (port and host sweeps), and packet-based attacks (large ICMP and ICMP fragment attacks). This profile is instrumental in safeguarding network zones from a wide array of security threats.



### Q55: What is the difference between Palo Alto NGFW and WAF?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Palo Alto Networks' Next-Generation Firewalls (NGFWs) focus on policy-based access and control through technologies like App-ID, User-ID, and Content-ID. They identify and control applications, users, and content, providing features like SSL decryption, threat prevention, and URL filtering. Conversely, a Web Application Firewall (WAF) primarily safeguards web applications against security vulnerabilities arising from coding errors. While both include 'firewall' in their names, they serve different purposes: NGFWs offer comprehensive network security, whereas WAFs are specialized for web application security.



### Q56: Explain the difference between Virtual Routers and Virtual Systems in Palo Alto?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans**. Virtual systems in Palo Alto Networks firewalls represent distinct, isolated firewall instances within a single physical device, ideal for managed service providers or large organizations seeking to consolidate multiple firewalls. Each virtual system operates independently. Virtual routers, however, are involved in Layer 3 routing within the firewall, managing static or dynamic routes and facilitating network segmentation and routing without the need for multiple physical routers.



### Q57: Difference between Pre NAT and Post NAT

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Pre NAT refers to the original IP address before Network Address Translation (NAT) rules are applied. The associated pre-NAT zone is crucial for configuring NAT rules. Post NAT, however, involves the IP address after NAT transformation, with security protocols examining post-NAT zones to determine packet permissions. This distinction is critical for ensuring accurate and secure network traffic management.

:::accuracy
A detail that is often wrong in interviews: the security policy uses the **pre-NAT IP addresses** but the **post-NAT destination zone**. The NAT policy uses the pre-NAT addresses and the zone found by a route lookup of the original destination. See the diagram.
:::

![Figure 6: Destination NAT: NAT policy and security policy use the same IPs but a different destination zone.](assets/img/paloalto-fig6.webp)



### Q58: Which Palo Alto Networks solution targets endpoint security from Cyber-attacks?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Palo Alto Networks' next-generation firewall solutions target endpoint security, offering comprehensive protection against cyber threats. These solutions provide detailed visibility into network traffic, including application usage, user identification, and content analysis, thereby enabling robust defense mechanisms against various cyber threats.

:::accuracy
NGFWs do not do endpoint protection. The Palo Alto endpoint solution is **Cortex XDR** (formerly Traps); GlobalProtect only gets the firewall HIP information from the endpoint. The same correction applies to the earlier question on endpoint security.
:::



### Q59: Which all types of logs can be viewed on Palo Alto NGFWs?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Palo Alto NGFWs offer a wide range of logs for in-depth network monitoring and analysis, including Traffic Logs, Threat Logs, URL Filtering Logs, WildFire Submissions Logs, Data Filtering Logs, and others. There are many other logs such as Correlation, Configuration, Tunnel Inspection, Unified, HIP Match, GTP, and SCTP logs, System, and Alarm logs.



### Q60: What are the prerequisites while configuring an HA pair?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Configuring a high-availability (HA) pair in Palo Alto Networks firewalls requires matching hardware models, the same PAN-OS version, up-to-date databases, identical virtual system capabilities, appropriate interfaces for HA links, and consistent licensing across both firewalls. These prerequisites ensure effective failover and uninterrupted network security.

:::accuracy
Licences must be the same set on both units, but each is tied to the unit serial number and is not synced, so activate each firewall separately. Also required: same hardware model, same PAN-OS and content versions, and same interface types for HA ports and data ports (same slots).
:::



### Q61: What are the HA modes in which Palo Alto Firewall can be configured?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans**. Palo Alto Firewalls support two HA modes: Active/Passive and Active/Active. In Active/Passive, one firewall actively handles traffic while the other stands by for failover. In Active/Active, both firewalls manage traffic simultaneously, each maintaining its session and routing tables, ensuring continuous and balanced traffic handling.



### Q62: Explain Active/Active HA in Palo Alto NGFW?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Active/Active High Availability in Palo Alto NGFW involves both firewalls in the HA pair actively processing traffic in synchronization. Supported in virtual wire and Layer 3 deployments, this mode ensures continuous, efficient traffic management, with each firewall maintaining and synchronizing its session configuration and state.



### Q63: Explain Active/Passive HA in Palo Alto NGFW

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Active/Passive High Availability in Palo Alto NGFWs means one firewall actively manages network traffic while the other remains in standby mode, ready to take over in case of a failure. This mode is supported across various deployment types, including virtual wire, Layer 2, and Layer 3. In the event of an active firewall failure, the passive unit seamlessly transitions to active status, maintaining network security without interruption.



### Q64: How many zones can an interface be part of?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** In Palo Alto firewalls, an interface must be assigned to a security zone to process traffic, but it can belong to only one zone at a time. However, a single zone can include multiple interfaces of the same type, such as tap, layer 2, or layer 3 interfaces.



### Q65: Steps to configure zone protection profiles

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** To configure zone protection profiles in Palo Alto, follow these steps: 1) Configure Reconnaissance Protection, 2) Configure Packet-Based Attack Protection, 3) Configure Protocol Protection, and 4) Configure Packet Buffer Protection. These steps collectively enhance network security by mitigating various types of cyber threats and vulnerabilities.



### Q66: What actions are available while filtering URLs?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** In Palo Alto URL filtering, available actions include: Alert (log entry created, website allowed), Allow (no log, website allowed), Block (website blocked, response page shown), Continue (user can choose to proceed to the website despite a block warning), and Override (temporary access granted with a password for certain categories).

:::update
Current licence is **Advanced URL Filtering**: category-based filtering plus a cloud inline ML engine that classifies unseen URLs in real time (10.2 and later). Also: credential phishing prevention per category and, in newer releases, inline categorization of web pages.
:::



### Q67: Steps to configure App ID and Content IDs how they can be added to the existing/new security policies

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Configuring App ID involves matching traffic against policies, applying signatures for application identification, using decoders for protocol compliance, and employing heuristics for evasive applications. Content-ID is enabled to inspect and control content, integrating threat prevention, web surfing control, data transfer limitations, and malware identification into a single pass architecture, thereby ensuring robust security without compromising performance.

![Figure 7: App-ID classification stages and typical outcomes.](assets/img/paloalto-fig7.webp)



### Q68: By default, what is the IP address of the management port on the Palo Alto Firewall and default username/password?(optional)

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans:** The default IP address for the management port on Palo Alto Firewalls is 192.168.1.1, with the default username being "admin" and the password also set as "admin."



### Q69: Steps to take configuration Backup of the Palo alto firewall

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** To backup a Palo Alto firewall configuration, navigate to Device -> Setup -> Operations, then use "Save named configuration snapshot" to save locally, and "Export Named Configuration Snapshot" to back up the configuration file to a local PC.

:::update
Also: `scp export configuration` to a remote server, scheduled config export on Device > Scheduled Config Export, and Panorama automatic backups. Keep the saved config version history; use `load` `config version <n>` plus commit to roll back.
:::



### Q70: What parameter decides a primary and secondary HA pair?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

Ans: It is decided by the parameter “Device ID”. In active/active configuration, set the Device ID to determine which peer will be active-primary (set Device ID to 0) and which will be active-secondary (set the Device ID to 1).



### Q71: Status of high availability to check on GUI and CLI(command needed)

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** To check high availability status on the Palo Alto GUI, navigate to Device Tab -> High Availability -> General. For CLI, use commands like show high-availability cluster state, show high-availability cluster statistics, and others to view HA status, session synchronization, and statistics.

:::accuracy
`show high-availability cluster state` belongs to the separate HA **clustering** feature (high-end platforms, up to 16 nodes). For a normal pair use `show high-availability state` and `show` `high-availability all`; the GUI view is the HA widget on the Dashboard or Device > High Availability.
:::



### Q72: How to do Stateful failover on the Palo alto firewall on the HA cluster?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** In a Palo Alto HA cluster, a stateful failover is triggered by failures monitored through metrics like heartbeat polling, hello messages, and link monitoring. Upon detecting a failure in one firewall, the peer takes over, ensuring continuous network protection without data loss.



### Q73: Steps to do a Packet capture on GUI and CLI

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** For packet capturing in Palo Alto's GUI, navigate to the Packet Capture menu, manage filters and capture stages, and download captures. In the CLI, use commands like show counter global filter delta yes packet-filter yes and debug dataplane packet-diag set capture on/off to configure and manage packet captures, ensuring thorough network diagnostics and troubleshooting.

:::accuracy
The CLI command quoted (`show counter global ...`) displays dataplane counters, it is not a capture. Real CLI capture: `debug dataplane packet-diag set filter match source 10.1.1.10 destination` `8.8.8.8`, `set filter on`, `set capture stage receive file rx.pcap`, `set capture on`, then `set capture off` and `clear all`. The GUI is Monitor > Packet Capture with stages receive / firewall / transmit / drop.
:::



### Q74: How to add a License to the Palo Alto Firewall?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** To add a license to a Palo Alto Firewall, locate the activation codes, activate your Support license and each purchased license, verify successful activation, and commit to complete activation, ensuring full access to firewall features and updates.



### Q75: How to do Dynamic updates and how to schedule them?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Dynamic updates in Palo Alto involve regularly published security and threat intelligence enhancements. Schedule these updates by defining the frequency and time for checks, downloads, and installations, ensuring your firewall remains up-to-date with the latest security features.

:::update
Best practice: schedule Applications and Threats weekly with a **threshold** (e.g. 24 h wait) so a bad content release is caught elsewhere first, and Antivirus daily. WildFire can be updated every minute. Content updates must be installed on both HA peers.
:::



### Q76: What is a Palo Alto sinkhole?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** A Palo Alto sinkhole is a DNS manipulation feature that redirects traffic from known malicious URLs/domains to a specified IP address, aiding in identifying and mitigating threats by diverting malicious traffic away from its intended destination.

:::accuracy
DNS sinkholing works only for DNS queries the firewall actually sees. If clients use an internal resolver, the firewall logs the resolver IP as the source, so enable a DNS proxy or place the firewall in front of the clients to find the infected host. It is configured in the Anti-Spyware profile (DNS Security signatures).
:::



### Q77: What kind of firewall is Palo Alto?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Palo Alto Networks offers the VM-Series, a virtualized next-generation firewall operating on PAN-OS. This firewall includes advanced security features for identifying, controlling, and securely allowing intra-host connections, setting a high standard in network security.

:::accuracy
Incomplete: Palo Alto Networks sells **hardware PA-Series**, **VM-Series**, **CN-Series** (Kubernetes containers), **Cloud NGFW** (AWS / Azure managed service) and Prisma Access (SASE), all running PAN-OS or related cloud services.
:::



### Q78: What is a Tap deployment mode?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Tap deployment mode in Palo Alto allows for passive monitoring of network traffic. By connecting to a network tap or mirror port, the firewall can analyze traffic flows without actively interfacing with data transmissions, providing valuable insights for security monitoring.



### Q79: What is App-ID?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** App-ID, standing for Application Identification, is a crucial feature in Palo Alto Networks' offerings. It functions by identifying and analyzing applications traversing firewalls, thus providing insights into their behavior, functionalities, and associated risks. This technology is adept at detecting various applications, irrespective of the network ports or protocols they use, enhancing network visibility and security.



### Q80: What is Palo Alto Content ID?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans**. Palo Alto Networks' Content-ID technology integrates a comprehensive threat prevention system. It encompasses an extensive URL database and sophisticated application identification capabilities. This tool is designed to restrict file and data transfers, effectively identify and block malware, exploits, and malicious communications, and enforce internet usage policies, thereby bolstering network security.



### Q81: Are Palo Alto updates cumulative?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** In Palo Alto Networks' ecosystem, content updates are dynamic and cumulative. This means that each update includes the most recent threat intelligence and security enhancements, building upon and integrating previous updates. This cumulative approach ensures that the network remains secure without necessitating extensive systemic changes.

:::accuracy
Content updates (Applications and Threats, Antivirus) are cumulative. **PAN-OS software** is not: you must download the base image of a feature release (e.g. 10.2.0) before installing a maintenance release, and you cannot skip an intermediate feature release in the upgrade path without checking the upgrade guide.
:::



### Q82: Describe the Zero Trust feedback loop architecture in Palo Alto?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** Palo Alto Networks adopts a zero-trust approach, a cybersecurity model that eliminates inherent trust and mandates continuous verification at every interaction stage within a digital environment. This philosophy, often summarized as "never trust, always verify," is integral to Palo Alto Networks' architecture. It enhances overall security by mitigating risks like phishing, malware, and data exfiltration attacks.

:::accuracy
The answer only defines Zero Trust. Palo Alto's implementation loop: (1) define the protect surface, (2) map transaction flows, (3) build the architecture, (4) create policy using the Kipling method (who, what, when, where, why, how), (5) monitor and maintain, with telemetry feeding step 1 again.
:::



### Q83: What Must Be Used In Security Policy Rule That Contains Addresses Where Nat Policy Applies?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

Ans. In the context of Palo Alto Networks, when a security policy rule involves NAT (Network Address Translation) policy addresses, the system conducts a route lookup to ascertain the exit interface and zone. This process involves assessing Pre-NAT and Post-NAT zones, ensuring accurate and secure data routing.



### Q84: What is unique about Palo Alto?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

Ans. Palo Alto Networks distinguishes itself by offering advanced, next-generation firewall features on a unified platform. This approach contrasts with competitors who often rely on multiple management systems or various modules. The integration of unique management systems and the capability to process diverse security functions simultaneously are key differentiators.



### Q85: Is Palo Alto IDS or IPS?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

Ans. Palo Alto Networks primarily functions as an Intrusion Prevention System (IPS). What sets it apart from traditional IPS solutions is its comprehensive approach, integrating network anti-malware, vulnerability protection, and anti-spyware into a single service. This unified service scrutinizes all network traffic for potential threats, providing robust security.



### Q86: What is a zero-trust approach?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

Ans. The zero-trust approach in cybersecurity is a strategy that emphasizes continuous validation and the elimination of implicit trust at every stage of digital interaction. This approach aims to prevent data breaches by adopting a stance where no system or user is inherently trusted, a significant shift from traditional security models.



### Q87: What is IT OT Convergence?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

Ans. IT/OT Convergence refers to the integration of Operational Technology (OT) systems with Information Technology (IT) infrastructure. This convergence allows for seamless data-centric computing in IT, while OT systems monitor and control devices, processes, and events. The integration plays a crucial role in optimizing industrial operations and organizational processes.



### Q88: Define Backup links.

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

Ans. In Palo Alto Networks' context, Backup Links provide redundancy for HA1 and HA2 links. These links ensure continuous operation and connectivity, even in the absence of dedicated backup links, by utilizing in-band ports as a fail-safe for both HA1 and HA2 connections.



### Q89: Explain the basic types of NAT in Palo Alto.

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans**. Palo Alto Networks offers various types of NAT (Network Address Translation), including:

- Dynamic IP and Port (DIPP): This type converts source IP addresses to a public IP address using different port numbers.
- Static IP: Allows for a fixed, one-to-one mapping of a source IP address without altering the source port.
- Dynamic IP: Dynamically maps a source IP address to an available address within a predefined NAT pool.

:::accuracy
Incomplete: those are **source NAT** types (dynamic IP and port, dynamic IP, static IP). PAN-OS also supports **destination NAT** (static, or dynamic with session distribution), plus no-NAT rules. DIPP supports roughly 64k ports per address and also oversubscription.
:::



### Q90: What is meant by Content Update in Palo Alto?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans**. Content Updates in Palo Alto Networks refer to the continuous release of updates that enhance firewall capabilities. These updates provide the latest security features and threat intelligence, allowing firewalls to enforce security policies effectively without requiring configuration changes.



### Q91: Name the various ports recommended to use in a HA pair.

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** For High Availability (HA) pairs in Palo Alto Networks, several ports are recommended, including HA1, HA1-A, HA1-B, HA2, HSCI (High-Speed Chassis Interconnect), AUX-1, and AUX-2. These ports facilitate reliable and efficient communication and synchronization between HA pairs.



### Q92: Define Single Pass Processing Architecture.

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** The Single Pass Processing Architecture in Palo Alto Networks' firewalls, often abbreviated as SP3, is designed for low latency and high throughput in network security. This architecture processes each packet only once and scans content a single time, regardless of the addition of new technology features, thus ensuring efficient and effective security processing.

![Figure 8: SP3: separate management plane and a data plane with function-specific parallel processors.](assets/img/paloalto-fig8.webp)



### Q93: Why do we use Security profiles in Palo Alto?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans**. Security profiles in Palo Alto Networks are essential for protecting user data from viruses and malware without impacting firewall performance. These profiles proactively scan for threats in various file types, including executables, PDFs, and HTML. Available security profiles include Antivirus, URL Filtering, Data Filtering, Anti-Spyware, DoS Protection, and File Blocking profiles.

:::update
DoS Protection profiles are attached through DoS Protection policy rules, not Security rules. Modern designs use **Advanced Threat Prevention** (inline deep-learning analysis for C2 and exploit traffic) instead of classic Anti-Spyware/Vulnerability profiles, plus Advanced WildFire, Advanced URL Filtering and DNS Security. Use Security Profile Groups to apply them consistently.
:::



### Q94: Define Bootstrapping in Firewall.

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans**. Bootstrapping in the context of Palo Alto Networks refers to the process of expediting the licensing and configuration of a firewall for network deployment. This can be accomplished with or without internet access, streamlining the setup and integration of the firewall into the network.

:::accuracy
A bootstrap package (USB, cloud storage or Panorama) uses the folders /config (init-cfg.txt, bootstrap.xml), /license, /software, /content and /plugins. Newer models and Strata Cloud Manager also support Zero Touch Provisioning (ZTP).
:::



### Q95: Explain the use of Captive Portal in Palo Alto.

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** The Captive Portal in Palo Alto Networks is employed for establishing user-to-IP mappings on the network firewall. It is activated based on Captive Portal policies and is specifically triggered for HTTP and HTTPS traffic or for IP addresses lacking user-to-IP mapping.

:::update
Now called **Authentication Portal**. Modes: Redirect and Transparent; works with SAML, Kerberos, RADIUS, LDAP and certificates. The Cloud Identity Engine (CIE) can provide user mapping from cloud directories (Entra ID, Okta) without on-prem agents.
:::



### Q96: What is meant by Bidirectional NATing?

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans**. Bidirectional NATing in Palo Alto Networks applies both automatic NAT rules, allowing for the conversion of objects in both directions. This enables internal servers to transmit and receive traffic through the firewall, with bidirectional conversion remaining an optional feature for static NAT.



### Q97: Define IT and OT integration in Palo Alto.

<!-- q: new=false; section=Advanced: Architecture, NAT, HA and Operations -->

**Ans.** IT/OT Integration in Palo Alto Networks represents the ultimate goal for organizations, combining IT and OT technology areas. This integration transcends traditional division into separate areas of responsibility and control, leading to a more cohesive and effective operational strategy.

Conclusion

In summary, this article presents a carefully selected array of Palo Alto interview questions that are likely to be encountered when interviewing for various roles. These questions were meticulously prepared by our experienced team member, an expert in Palo Alto technologies. For more information on various courses, training opportunities, and career guidance, keep visiting our page regularly.



### N1: Which PAN-OS releases matter today and what did each add (10.2, 11.0, 11.1, 11.2, 12.1)?

<!-- q: new=true; section=PAN-OS Releases, Cloud and Management (new) -->

| Release | Codename | Highlights |
|---|---|---|
| 10.2 | Nebula | Advanced Threat Prevention, Advanced URL Filtering, inline cloud analysis, IoT and DNS Security improvements |
| 11.0 | Cygnus | Cloud-delivered features, improved decryption and policy tooling |
| 11.1 | Cosmic | Strong focus on resilience, quantum-safe options and more hardware (PA-1400, 3400) |
| 11.2 | Quasar | Continued ATP, SD-WAN, operational and management improvements |
| 12.1 | Orion | Newest feature release with quantum-safe and AI-driven management features |

Use the preferred-release guidance and the PAN-OS Software Release Guide to choose the version. Always read the **upgrade path**: download the base image, then the maintenance release, and check content version requirements. Verify exact feature lists against the release notes for your platform.



### N2: What are the Strata, Prisma and Cortex families, and where does PAN-OS fit?

<!-- q: new=true; section=PAN-OS Releases, Cloud and Management (new) -->

- **Strata** is the network security family: PA-Series, VM-Series, CN-Series, Cloud NGFW, Panorama and Strata Cloud Manager. PAN-OS runs on these.
- **Prisma** covers SASE and cloud security: Prisma Access (cloud-delivered security for remote users and branches) and Prisma Cloud.
- **Cortex** is the SOC and endpoint family: Cortex XDR, XSOAR and XSIAM.

The subscriptions that extend a firewall are Advanced Threat Prevention, Advanced WildFire, Advanced URL Filtering, DNS Security, IoT Security and GlobalProtect, typically licensed per device or as credits.



### N3: What is Advanced Threat Prevention and how does it differ from classic Threat Prevention?

<!-- q: new=true; section=PAN-OS Releases, Cloud and Management (new) -->

Advanced Threat Prevention (ATP, PAN-OS 10.2 and later) extends signature-based IPS with **inline cloud** **analysis using deep learning**.

- Detects unknown **command-and-control** traffic and zero-day injection attacks (SQL and command injection) in real time, without waiting for a signature release.
- Applied through the same Vulnerability Protection and Anti-Spyware profiles (inline cloud analysis settings).
- Needs the ATP subscription, the firewall must reach the cloud service, and Decryption is needed to see inside TLS.

In an interview: it removes the wait for the next content update for novel patterns, but it still sits inside the single-pass flow, adding a cloud verdict for suspected traffic.



### N4: What is Cloud NGFW and how is it deployed?

<!-- q: new=true; section=PAN-OS Releases, Cloud and Management (new) -->

Cloud NGFW is Palo Alto's **managed firewall service** for the public cloud (AWS and Azure). The provider runs the data plane and scaling; you define policy.

- **AWS:** endpoints (via Gateway Load Balancer) steer VPC traffic to the service; rules are managed with a local rulestack, or through Panorama or Strata Cloud Manager.
- **Azure:** deployed as a native Azure ISV service in a virtual network or Virtual WAN hub.
- Benefits: autoscaling, no VM patching, per-use billing, same App-ID, URL and threat policy.
- Compared to VM-Series: less control over the OS and routing, but far less operational work.



### N5: Describe Panorama architecture: templates, device groups, pre-rules and post-rules.

<!-- q: new=true; section=PAN-OS Releases, Cloud and Management (new) -->

- **Device Groups** hold policies and objects in a hierarchy (Shared at the top). Child groups inherit.
- **Templates and Template Stacks** hold network and device settings (interfaces, zones, routing, server profiles). In a stack, the higher template overrides lower ones.
- **Rule order** on a firewall: Shared pre-rules, DG pre-rules, local rules, DG post-rules, Shared post-rules, then default rules.
- **Commit workflow:** `Commit to Panorama`, then `Push to Devices`; use partial pushes and previews.
- **Roles:** Panorama mode, Management Only mode and Log Collector mode; HA pair for management.

```
show panorama-status
show logging-status
show system info
```

Managed firewalls connect to Panorama on TCP 3978.



### N6: How do you manage candidate versus running config, commits and rollback safely?

<!-- q: new=true; section=PAN-OS Releases, Cloud and Management (new) -->

PAN-OS keeps a **candidate** config (edits) and a **running** config (active).

- `commit` applies the candidate. Use a **partial commit** by admin or by scope to avoid pushing a colleague's work.
- Use **commit lock** and **config lock** to stop concurrent changes.
- **Config audit** shows the diff between versions; saved versions are restorable.

```
configure
load config version 25
commit
revert config
```

Prefer commit comments and use Panorama or scheduled export for off-box backups.



### N7: How does SSL Forward Proxy decryption work, and what certificates are needed?

<!-- q: new=true; section=Policy, Decryption and Identity (new) -->

For **outbound** traffic the firewall acts as a man-in-the-middle with consent of policy.

- Firewall terminates the client TLS session and opens its own session to the server.
- It generates a certificate on the fly for the requested site, signed by the **Forward Trust** certificate. Clients must trust that CA (push it with GPO or MDM).
- If the server certificate is not trusted by the firewall, it signs with the **Forward Untrust** certificate, so users get a browser warning.
- **Inbound inspection** is different: the firewall holds the server private key and the certificate.

| Mode | Use |
|---|---|
| SSL Forward Proxy | users to Internet |
| SSL Inbound Inspection | Internet to your servers |
| SSH Proxy | SSH tunnels and port forwarding |

![Figure 9: Forward proxy: two TLS sessions with a forged certificate toward the client.](assets/img/paloalto-fig9.webp)



### N8: Which traffic should you not decrypt, and how does TLS 1.3 affect decryption?

<!-- q: new=true; section=Policy, Decryption and Identity (new) -->

Do not decrypt: financial, health and government categories for privacy and legal reasons, applications with **certificate pinning**, and traffic that breaks (mutual TLS, some update services). Build a No Decrypt rule above the Decrypt rule, using URL categories and custom exceptions.

TLS 1.3 is supported by PAN-OS decryption (since 10.0), but there is no way to decrypt traffic you can no longer see in the handshake, so use a decryption profile to block unsupported versions, weak ciphers and expired certificates, and use the Decryption log and ACC to check results. Sizing matters: decryption lowers throughput, so check the platform figures.



### N9: How should you migrate a port-based rulebase to App-ID using Policy Optimizer?

<!-- q: new=true; section=Policy, Decryption and Identity (new) -->

Policy Optimizer finds rules that allow applications by port or any application, then shows which apps actually matched.

1. Enable it under Policies > Policy Optimizer (New App Viewer, Rules Without App Controls, Unused

Rules).

2. Add the seen applications to the rule (and application dependencies, e.g. ssl for web-browsing apps).

3. Change service to `application-default` so apps cannot run on unusual ports.

4. Remove unused apps and rules; set Rule Usage to find rules with a zero hit count.

5. Attach a Security Profile Group.

This turns a legacy L4 firewall rulebase into a real NGFW policy.



### N10: What are External Dynamic Lists (EDL) and Dynamic Address Groups, and how are they used?

<!-- q: new=true; section=Policy, Decryption and Identity (new) -->

- **EDL** is a text file (IP, URL or domain list) fetched from a web server at an interval; the rule uses it as source or destination. Typical: threat feeds, SaaS IP ranges, own block lists.
- **Dynamic Address Group (DAG)** is a group whose members are derived from **tags** on IPs (via API, User-ID, XML, or cloud plugins), so a VM-Series can follow cloud workloads automatically.
- **Dynamic User Groups** do the same for user tags.
- Tagging allows automated quarantine: a SIEM or SOAR tags an IP and the rule matching the tag blocks it with no commit.



### N11: How does User-ID work, and what is the Cloud Identity Engine?

<!-- q: new=true; section=Policy, Decryption and Identity (new) -->

User-ID maps IP addresses to users so policy and logs refer to people. Sources: Active Directory security logs, the User-ID agent, GlobalProtect, Authentication Portal, syslog parsing, XML API, Terminal Server agent and the **Cloud Identity Engine (CIE)**.

- CIE syncs users, groups and attributes from cloud directories (Entra ID, Okta, on-prem AD) so firewalls do not need to query domain controllers.
- Use **User-ID group mapping** for rules by group, and keep the IP-user timeout in step with DHCP lease times.
- Hardening: only enable User-ID on trusted zones and use a service account with least privilege.



### N12: What is the difference between Zone Protection and DoS Protection, and how is each applied?

<!-- q: new=true; section=Policy, Decryption and Identity (new) -->

|  | Zone Protection profile | DoS Protection profile and policy |
|---|---|---|
| Applied to | ingress zone (all traffic) | specific source, destination or service via DoS rules |
| Protects against | floods, reconnaissance, packet-based attacks, protocol checks | targeted floods against a host or a service, with classified or aggregate counters |
| Actions | alert, drop, random early drop, SYN cookies | allow, deny, protect with thresholds, block IP temporary |

Zone Protection runs early (before security policy) and protects the whole zone, while DoS Protection is a policy that gives fine-grained limits. Also enable **Packet Buffer Protection** to stop single sessions from exhausting the buffers.



### N13: Explain GlobalProtect architecture: portal, gateway, HIP and connection methods.

<!-- q: new=true; section=GlobalProtect, HA, Operations and Security (new) -->

- **Portal:** first contact (TCP 443). Authenticates the user and sends the configuration: gateway list, root CA, agent settings and HIP collection rules.
- **Gateway:** terminates the tunnel. IPsec over UDP 4501 is preferred, with SSL / TLS on TCP 443 as fallback. Internal gateways can provide user-ID and HIP enforcement without a tunnel.
- **HIP (Host Information Profile):** the app reports OS patch level, disk encryption, anti-malware and so on, so rules can use HIP profiles.
- Connect methods: user-logon, pre-logon, always-on, on-demand; **Internal Host Detection** decides if the client is inside.
- Authentication: SAML (with MFA), certificates, LDAP or RADIUS.

Prefer split tunnel by app or domain only where policy allows, and put the portal behind a dedicated zone.

![Figure 10: GlobalProtect: portal for configuration, gateway for the tunnel and HIP enforcement.](assets/img/paloalto-fig10.webp)



### N14: What are the key HA timers and monitoring options, and how do you avoid unnecessary failovers?

<!-- q: new=true; section=GlobalProtect, HA, Operations and Security (new) -->

Failover triggers: link monitoring (a group of interfaces), path monitoring (ICMP to chosen IPs, any or all), heartbeat and hello loss on HA1, and internal health failures.

- Timers (defaults): heartbeat interval 2000 ms, hello interval 8000 ms, promotion hold 2000 ms, preemption hold 1 min, max flaps 3.
- **Preemption** returns traffic to the higher-priority unit, but may cause an extra outage, so many designs leave it off.
- Use **Monitor Fail Hold Up Time** and sensible thresholds so a transient link flap does not cause a failover, and keep HA1 and HA2 on separate paths.

```
show high-availability state
show high-availability path-monitoring
show high-availability link-monitoring
request high-availability state suspend
```

Hold the same PAN-OS and content versions on both peers.



### N15: Walk through PAN-OS packet processing for a new session, including where NAT and zones are decided.

<!-- q: new=true; section=GlobalProtect, HA, Operations and Security (new) -->

1. Packet arrives, is parsed and checked (Zone Protection, fragments, TCP state).

2. **Session lookup.** A hit goes to the fast path.

3. A miss is the slow path: **route lookup** (or PBF) gives the egress interface and zone.

4. **NAT policy** is matched with pre-NAT addresses.

5. **Security policy** is matched: pre-NAT IPs, post-NAT destination zone, application from App-ID, user and

URL category.

6. Session is created with both flow directions (c2s and s2c), and Content-ID profiles attach.

7. The NAT translation is applied on egress.

```
show session id 12345
show session all filter application ssl source 10.1.1.10
test nat-policy-match from trust to untrust source 10.1.1.10 destination 8.8.8.8 protocol 6 destination-port 443
```



### N16: How do you troubleshoot a connection that is dropped or blocked on a PAN-OS firewall?

<!-- q: new=true; section=GlobalProtect, HA, Operations and Security (new) -->

1. **Monitor > Logs > Traffic** (and Threat, URL, Decryption) filtered by source and destination. Check the

**session end reason** (policy-deny, aged-out, tcp-rst-from-server, threat).

2. `test security-policy-match` shows which rule a flow matches.

3. Check routing and zones: `show routing fib`, `test routing fib-lookup virtual-router default ip`

`10.1.1.1`.

4. Check the live session and flow counters:

```
show session all filter source 10.1.1.10
show counter global filter delta yes severity drop
show running resource-monitor
```

5. Use a packet capture at the drop stage (`debug dataplane packet-diag`).

6. Consider App-ID shifts, decryption failures, NAT or asymmetric routing (tcp-reject-non-syn).



### N17: How do you configure a site-to-site IPsec VPN on PAN-OS?

<!-- q: new=true; section=GlobalProtect, HA, Operations and Security (new) -->

PAN-OS uses route-based VPN with a tunnel interface.

1. Create an **IKE Crypto profile** and an **IPsec Crypto profile**. Prefer IKEv2 with AES-GCM and DH

groups 19 / 20 or higher.

2. Create the **IKE Gateway** (interface, peer address, authentication, IKE version).

3. Create the **IPsec Tunnel** and bind a **tunnel interface** (zone, virtual router).

4. Route traffic with static or dynamic routes to the tunnel interface.

5. Security policy for the VPN zone, and proxy IDs only if the peer is policy-based.

```
show vpn ike-sa
show vpn ipsec-sa
test vpn ike-sa gateway GW1
test vpn ipsec-sa tunnel TUN1
```

PAN-OS 11.x also adds post-quantum-ready options for IKE; check the release notes.



### N18: How should the management plane be hardened, and what did CVE-2024-3400 and CVE-2024-0012 teach?

<!-- q: new=true; section=GlobalProtect, HA, Operations and Security (new) -->

- **CVE-2024-3400** (April 2024, CVSS 10.0): command injection in the GlobalProtect feature, exploited in the wild on PAN-OS 10.2, 11.0 and 11.1.
- **CVE-2024-0012 / CVE-2024-9474** (Nov 2024): authentication bypass and privilege escalation in the **management web interface**, exploited when the interface was reachable from the Internet.

Hardening:

- Never expose the management interface to untrusted networks; allow only a dedicated management network (Interface Management profile and **Permitted IP Addresses**).
- Use SSH keys or SAML with MFA, role-based admins and disable unused services (telnet, HTTP).
- Use service routes so the management plane does not use the dataplane unnecessarily.
- Subscribe to security advisories, patch quickly and use Threat Prevention signatures as an interim mitigation.



### N19: How do you upgrade a PAN-OS HA pair with minimal downtime?

<!-- q: new=true; section=GlobalProtect, HA, Operations and Security (new) -->

1. Read the release notes and the upgrade path. Take a config export and a tech-support file.

2. Install the latest content on both units, and check HA is in sync (`show high-availability state`).

3. Download and install the base and target version on the **passive** unit, and reboot it.

4. Suspend the active unit (`request high-availability state suspend`) so the upgraded unit takes over.

Validate sessions.

5. Upgrade the other unit, reboot, and make it functional again. Re-enable preemption if used.

```
request system software check
request system software download version 10.2.9
request system software install version 10.2.9
request restart system
```

Peers may run different **maintenance** releases of the same feature release temporarily, but not different feature releases for long.



### N20: What is HA clustering and when is Active/Active HA used?

<!-- q: new=true; section=GlobalProtect, HA, Operations and Security (new) -->

- **Active/Active** is for asymmetric routing or when both units must pass traffic; it needs HA3 for packet forwarding to the session owner and Device IDs 0 and 1. It adds complexity (session owner, session setup), so it is rarely the first choice.
- **HA clustering** (supported on high-end platforms and VM-Series) extends sync to more than two nodes, for scale-out and data-centre designs.
- For most networks: Active/Passive with link and path monitoring and ECMP or two upstream paths.

