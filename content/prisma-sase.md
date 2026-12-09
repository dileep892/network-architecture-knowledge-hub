<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is SASE and what problems does it solve?

<!-- q: new=true; section=SASE and Prisma Fundamentals -->

**Answer:** **Secure Access Service Edge (SASE)** is an architecture model in which **networking and network security functions are delivered as a cloud service** and applied close to the user, device or branch, rather than being concentrated in a data center. The term was coined by Gartner. It combines WAN capabilities (typically **SD-WAN**) with security services such as a **secure web gateway**, **cloud firewall**, **CASB**, **ZTNA** and **DLP**, all driven by identity and context.

Problems it addresses:
- **Hairpinning**: in a hub-and-spoke design, branch and remote-user traffic to SaaS and the internet is backhauled to a data center, adding latency and consuming expensive circuits.
- **Perimeter erosion**: apps live in SaaS and IaaS, users work anywhere, so a data-center perimeter no longer sees most traffic.
- **Tool sprawl and inconsistent policy**: separate VPN, proxy, firewall and branch products mean several policy sets and several log sources.
- **Scaling and refresh cycles**: cloud capacity is added by the provider rather than by buying and racking appliances.

:::accuracy
SASE is an architecture, not a single product. Vendors assemble it differently, and some customers consume only part of it (for example the security half). It also does not remove the need for good routing, identity and policy design.
:::

**Common mistakes:** treating SASE as "just a VPN replacement", or buying it without deciding which traffic types and sites move first.

### Q2: How does SSE differ from SASE?

<!-- q: new=true; section=SASE and Prisma Fundamentals -->

**Answer:** **Security Service Edge (SSE)** is the security subset of SASE. It covers the cloud-delivered security services: **SWG** (secure web gateway), **CASB** (cloud access security broker), **ZTNA** (zero trust network access) and often a **cloud firewall (FWaaS)** and **DLP**. **SASE** is SSE plus the **WAN edge**, meaning **SD-WAN** and related networking.

| Aspect | **SSE** | **SASE** |
|---|---|---|
| Scope | Security services only | Networking plus security |
| Main buyer | Security team | Network and security teams together |
| Branch connectivity | Uses whatever WAN you already have (IPsec/GRE to the cloud) | Includes SD-WAN steering and underlay management |
| Typical entry point | Remote users, web and SaaS control | Branch transformation and WAN refresh |

Many organisations adopt SSE first because they can keep their existing router or SD-WAN estate and simply point traffic at the cloud security service. SD-WAN can be added later.

In the Palo Alto portfolio, **Prisma Access** is the SSE-type service, and **Prisma SD-WAN** provides the WAN edge; together Palo Alto describes them as Prisma SASE. Product names and packaging change, so check current Palo Alto documentation.

**Common mistakes:** assuming SSE includes branch SD-WAN, or assuming you must buy SD-WAN to use cloud security.

### Q3: What are the Zero Trust principles and how do they apply to SASE?

<!-- q: new=true; section=SASE and Prisma Fundamentals -->

**Answer:** **Zero Trust** replaces the idea that anything inside the network is trusted with the idea that **no user, device or network location is trusted by default**. NIST SP 800-207 is the common reference for the model.

Core principles:
- **Verify explicitly**: authenticate and authorise using identity, device posture, location and other context for each access decision.
- **Least privilege**: grant access only to the specific application or resource needed, for the time needed.
- **Assume breach**: design as though an attacker is already present, so segment access, inspect traffic and log everything.
- **Continuous evaluation**: trust is not set once at login; context changes and policy should be reassessed.

How SASE and SSE help: a cloud service sits between every user and every app, so it becomes a natural **policy enforcement point**. **ZTNA** gives per-application access instead of network-wide VPN access, **SWG/firewall** inspection applies to all traffic including internet, and **device posture** and **identity** feed the decision.

:::accuracy
Zero Trust is a strategy and set of principles, not a product you can buy. A vendor service can provide enforcement points, but you still need identity hygiene, asset inventory and well-defined application access policy.
:::

**Common mistakes:** equating Zero Trust with MFA alone, or granting broad "any user to any internal subnet" rules and calling it ZTNA.

### Q4: Why is a cloud-delivered model better or worse than hub-and-spoke backhaul?

<!-- q: new=true; section=SASE and Prisma Fundamentals -->

**Answer:** Neither is universally better. They trade off differently.

**Hub-and-spoke with central egress**
- Strengths: one place to apply policy and logging, familiar tools, full control of hardware, predictable data location.
- Weaknesses: SaaS and internet traffic from branches and remote users takes a detour, so latency rises, data-center internet and VPN capacity must be sized for peak, and a remote worker's Teams or Microsoft 365 traffic competes with everything else.

**Cloud-delivered security edge**
- Strengths: traffic exits near the user; capacity scales without hardware projects; the same policy follows users at home, in a branch or travelling; new sites need only a tunnel or client.
- Weaknesses: you depend on the provider's availability and locations; private-application access still needs a path back to your data centers; some legacy apps (server-initiated flows, hard-coded IPs, overlapping subnets) need special handling; and a recurring subscription replaces capital spending.

Typical result: a hybrid. Internet and SaaS go to the cloud edge, while private application traffic travels from the cloud edge to a data center through a defined connection (in Prisma Access, a **service connection**).

**Common mistakes:** assuming the cloud edge removes the need for data-center connectivity design, or sending all traffic to the cloud without checking latency to the nearest location for each office.

### Q5: What is in the Palo Alto Networks Prisma SASE portfolio and how do the pieces relate?

<!-- q: new=true; section=SASE and Prisma Fundamentals -->

**Answer:** Palo Alto groups its SASE offerings under the **Prisma SASE** name. The main components are:
- **Prisma Access**: cloud-delivered security for mobile users, branches and private-app access; the focus of this guide.
- **Prisma SD-WAN**: branch WAN edge with application-aware path selection, controlled from the cloud, which can hand traffic to Prisma Access.
- **Prisma Access Browser**: a managed secure browser for managed and unmanaged devices.
- **Strata Cloud Manager (SCM)**: the unified management and monitoring interface.
- **Strata Logging Service**: cloud log storage and the data source for dashboards and log forwarding.
- **Cloud Identity Engine (CIE)**: syncs directory users and groups for use in policy.
- **Autonomous Digital Experience Management (ADEM)**: synthetic and real-user experience monitoring.
- **SaaS Security**: inline and API-based SaaS controls and shadow IT visibility.
- **Enterprise DLP**: cloud-delivered data classification and protection.

Together they cover the networking, security, identity, data protection and observability sides of the SASE model.

:::update
Palo Alto renames and repackages products regularly (for example the move to the **Strata** branding for management and logging, and changes in how add-ons are bundled). Treat any list as a snapshot and confirm current names, bundles and entitlements in Palo Alto documentation.
:::

**Common mistakes:** assuming all of these are included in one subscription, or confusing the management plane (SCM) with the data plane (Prisma Access).

### Q6: What is Prisma Access and what traffic does it secure?

<!-- q: new=true; section=SASE and Prisma Fundamentals -->

**Answer:** **Prisma Access** is Palo Alto Networks' cloud-delivered security service. It runs next-generation firewall functions, which Palo Alto describes as a **cloud-delivered NGFW** with additional proxy and SaaS capabilities, in Palo Alto-operated infrastructure hosted in public cloud locations around the world. Customers do not deploy or patch the gateways; they provide configuration and connect their users and sites.

It secures traffic from:
- **Mobile users** running the **GlobalProtect** app (full tunnel or split tunnel), or browser-based users through **explicit proxy**.
- **Remote networks** such as branches, retail sites and small offices connecting by **IPsec** from a router, firewall or SD-WAN device.
- **Private applications** in data centers or clouds reached through **service connections**.

Traffic can be inspected for application identity (**App-ID**), URL category, threats, malware, DNS abuse and sensitive data, and then allowed, blocked or restricted by policy tied to user, group, device posture and location.

It uses the same policy concepts as a PAN-OS firewall (zones, rules, security profiles), which helps teams that already run Palo Alto firewalls, although the cloud interface differs and not every PAN-OS feature exists.

**Common mistakes:** expecting every PAN-OS feature on a Prisma Access tenant, or forgetting that internet-bound traffic from a branch only reaches Prisma Access if routing sends it there.

### Q7: How does Prisma Access compare conceptually with running on-prem firewalls with GlobalProtect?

<!-- q: new=true; section=SASE and Prisma Fundamentals -->

**Answer:** Both use **GlobalProtect** and PAN-OS style policy, but the operating model differs.

| Aspect | **On-prem or self-hosted firewalls** | **Prisma Access** |
|---|---|---|
| Who runs gateways | You (hardware or VM, patching, capacity) | Palo Alto operates the data plane |
| Capacity | Sized by you, bound by the appliance and uplink | Scales per provider design within subscription terms |
| Geography | Where you place firewalls | Provider locations near users |
| Control | Full CLI, deep PAN-OS features, custom routing | GUI/API, a defined feature set |
| Cost model | Capital spend plus support | Subscription |
| Data path | Often via your data center | Often direct to the internet from nearby location |

Policy concepts carry over: zones, App-ID, security profiles, **User-ID**, decryption. Skills transfer well.

Choose on-prem when you need unusual routing, full device-level control, strict data location control within your own facilities, or when scale is small and stable. Choose Prisma Access when users and apps are distributed, you want less appliance operations, or you need consistent policy for remote and branch users.

Many organisations run both: on-prem firewalls for the data center and Prisma Access for users and branches, and Panorama can manage both.

**Common mistakes:** assuming Prisma Access is a hosted copy of your firewall with identical CLI access, or forgetting that you can no longer tune the gateway operating system.

### Q8: How is Prisma Access architected, and what are the management plane and data plane?

<!-- q: new=true; section=Prisma Access Architecture -->

**Answer:** Prisma Access separates **management** from **traffic processing**.

- **Management plane**: where you configure policy. This is **Strata Cloud Manager** (the cloud-based interface and API) or **Panorama** with a cloud services plugin, depending on how the tenant is managed. You edit configuration, then **push** it to the cloud service.
- **Data plane**: the Palo Alto-operated compute nodes that terminate GlobalProtect tunnels and IPsec tunnels, apply security policy and send traffic onwards to the internet, SaaS or private networks.
- **Supporting services**: **Strata Logging Service** (log storage), **Cloud Identity Engine** (directory data), threat intelligence cloud services such as **WildFire** and URL/DNS lookups, and **ADEM** telemetry.

Logical building blocks inside a tenant:
- **Mobile Users** (GlobalProtect or explicit proxy)
- **Remote Networks**
- **Service Connections** (corporate access to data centers)
- shared **security policy**, profiles and decryption settings

Palo Alto operates connectivity between its locations, so a remote network and a service connection in different regions can normally be reached from each other; exactly which combinations are supported depends on the release.

**Architecture perspective:** because customers cannot log into the data plane nodes, troubleshooting relies on logs, dashboards, GlobalProtect client logs and, where offered, support-assisted diagnostics rather than CLI. Exact component names and routing behaviour differ by release, so check current Palo Alto documentation.

**Common mistakes:** thinking a configuration change takes effect before it is pushed, or looking for a gateway CLI that does not exist.

### Q9: How do compute locations and regions work in Prisma Access?

<!-- q: new=true; section=Prisma Access Architecture -->

**Answer:** Prisma Access is delivered from **locations** distributed across many countries. A customer chooses which **regions or locations** to enable, and the service allocates capacity there. Palo Alto publishes the current location list; do not rely on any number quoted from memory.

Key ideas:
- **Mobile user locations**: where GlobalProtect gateways run. A client is normally steered to a nearby gateway, so enabling a location close to your workforce reduces latency. Some locations are described as **compute locations** that host the processing, with the user-facing location mapped to the closest compute location, so a given country may be served from a neighbouring one. Check the documentation for the mapping.
- **Remote network locations**: where the IPsec tunnel terminates. You choose a location for each branch, normally the nearest.
- **Service connection locations**: where Prisma Access connects to your data center or cloud network.
- **Egress**: internet-bound traffic generally exits from the same location that processed it, so the **egress IP** is geographically tied to that location, which matters for geo-based SaaS behaviour.

Design implications: regulatory data residency may restrict where traffic is processed; log storage region is a separate setting in Strata Logging Service.

**Common mistakes:** choosing remote network locations by customer HQ rather than by branch proximity, or assuming a location exists because a region name appears in documentation without checking entitlement and availability.

### Q10: How do tenancy and the two management options (Strata Cloud Manager and Panorama) differ?

<!-- q: new=true; section=Prisma Access Architecture -->

**Answer:** A Prisma Access deployment lives in a **tenant**, identified within the Palo Alto customer support and hub framework (the tenant service group, or TSG). Licences, users, service accounts, logging and management attach to that tenant.

Two management models exist (names evolve, so verify):
- **Cloud managed** (via **Strata Cloud Manager**): configuration, monitoring, logs and insights live in one cloud interface. Configuration is organised in **folders** and **snippets**; changes are saved to a candidate configuration and pushed. It also offers AI-assisted dashboards and API access.
- **Panorama managed**: you run Panorama (physical or virtual) with a cloud services plugin. Prisma Access configuration is held in templates and device groups, and you push it to the cloud. It suits organisations already managing hundreds of firewalls from Panorama and wanting one console.

Considerations:
- You generally pick a model per tenant; moving between models is a planned migration, not a toggle. Check migration guidance.
- Feature availability can differ, and new features often arrive first in Strata Cloud Manager.
- Panorama adds an appliance to patch and size, but offers unified policy with on-prem firewalls.

Multiple tenants may be used for separate business units or regulatory boundaries, but they increase operational overhead.

**Common mistakes:** choosing Panorama only from habit without checking feature needs, or sharing one admin account instead of using role-based accounts per tenant.

### Q11: How does Prisma Access handle resilience and scale?

<!-- q: new=true; section=Prisma Access Architecture -->

**Answer:** Palo Alto states that the data plane is operated on public cloud infrastructure and capacity is scaled by the provider. Resilience still depends heavily on your design.

Provider side (verify current details in documentation):
- Multiple locations and compute nodes, with gateway capacity added as user counts grow.
- Entitlements define what you are licensed for, such as user count and bandwidth, and are not unlimited.

Customer-side resilience measures:
- **Mobile users**: enable several locations; GlobalProtect can choose another gateway if one fails, and the portal is reachable through a single hostname resolved by DNS.
- **Remote networks**: use **primary and secondary** IPsec tunnels, ideally to different Prisma Access locations or addresses, with **BGP** so failover is automatic. With static routing, failover relies on tunnel monitoring and route tracking.
- **Service connections**: deploy at least two, in different locations, to different data center edge devices, and advertise the same private prefixes with controlled preference. A **backup service connection** concept exists for this purpose.
- **Dependencies**: DNS, identity provider and logging must be as resilient as the service itself. A SAML IdP outage blocks logins just as a gateway outage would.

**Design considerations:** plan break-glass access (for example a cached connection or alternate path) for administrators and critical staff in case the service or identity provider is unreachable; monitor the provider status page.

**Common mistakes:** a single tunnel per branch, or a single service connection feeding the entire corporate network.

### Q12: How does Prisma Access licensing work at a concept level?

<!-- q: new=true; section=Prisma Access Architecture -->

**Answer:** Licensing is subscription-based and divided by what is being protected. Palo Alto has changed bundles and names several times, so confirm the current model with Palo Alto or your partner. Conceptually:
- **Mobile users** are licensed by number of users (or devices, depending on the model).
- **Remote networks** are licensed by **aggregate bandwidth** in Mbps, which you then **allocate by location** to branches.
- **Service connections** and connectivity to your data centers are usually included or counted separately; check the current terms.
- **Security subscriptions** (Threat Prevention, Advanced URL Filtering, DNS Security, WildFire) are normally part of the base bundle or an add-on tier, depending on the package.
- **Add-ons** may cover **ADEM**, **SaaS Security**, **Enterprise DLP**, **Prisma Access Browser**, additional logging storage, and ZTNA features.
- **Terms**: multi-year subscriptions are common, and prepaid units are allocated across locations.

Practical points:
- Total allocated bandwidth cannot exceed what is licensed; plan allocation per location with headroom.
- Log retention in **Strata Logging Service** is a separate sizing item.
- Features you can see in the interface may not be usable without the corresponding licence.

I would not quote tier names or limits from memory in a design; request a current entitlement summary.

**Common mistakes:** forgetting that bandwidth for remote networks is a shared pool that must be allocated, or buying users without budgeting for logging storage.

### Q13: How does Prisma Access integrate with Prisma SD-WAN?

<!-- q: new=true; section=Prisma Access Architecture -->

**Answer:** **Prisma SD-WAN** places a device (an **ION**, in Palo Alto terminology) at each branch. Controllers manage the devices from the cloud and steer applications across multiple underlay circuits (MPLS, internet, LTE) based on application-aware policy.

For internet and SaaS security, the SD-WAN fabric can send selected traffic to **Prisma Access** over **IPsec** tunnels. Conceptually:
- The SD-WAN controller can orchestrate tunnels from each branch device to the nearest Prisma Access location, rather than you configuring each tunnel manually. Prisma Access treats the site as a **remote network**. The exact onboarding workflow and terminology depend on the release, so check current documentation.
- Each branch can have **primary and secondary** tunnels over different circuits, with SD-WAN path selection choosing the circuit.
- Route exchange uses BGP or static routes, depending on the integration.
- Bandwidth is still allocated per remote network location in Prisma Access.
- Branch-to-branch and branch-to-data-center traffic can stay on the SD-WAN fabric, while only internet and SaaS traffic goes to Prisma Access, or you can send more.

Benefits: faster onboarding at scale and consistent policy. Limitations: it ties your WAN edge to one vendor, and troubleshooting spans two systems (SD-WAN controller and Prisma Access).

**Common mistakes:** sending internal data center traffic through Prisma Access unnecessarily, or forgetting to allocate bandwidth for the new sites.

### Q14: What are the four connectivity models in Prisma Access?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** Prisma Access connects four kinds of things:

| Model | What it connects | How |
|---|---|---|
| **Mobile Users (GlobalProtect)** | Laptops and phones | **GlobalProtect** agent builds an IPsec or SSL tunnel to a cloud gateway |
| **Mobile Users (Explicit Proxy)** | Browsers, including unmanaged or non-agent devices | Browser configured (PAC file or setting) to send web traffic to a proxy endpoint |
| **Remote Networks** | Branches, stores, factories | **IPsec** tunnel from a router, firewall or SD-WAN device |
| **Service Connections** | Data centers, private clouds, shared services | IPsec tunnel to Prisma Access, giving access to private apps and enabling return routes |

Internet and SaaS traffic exits through Prisma Access to the destination. **Private application** traffic from mobile users and remote networks reaches your internal networks through **service connections**; remote networks can also have their own private routing.

Choose by who needs access: roaming staff use GlobalProtect, contractors on unmanaged devices may use explicit proxy or the secure browser, sites use IPsec, and your data center connects via service connections.

:::accuracy
A **remote network** is not the same as a **service connection**. Remote networks represent user sites that send traffic into the cloud; service connections represent your resources that users need to reach.
:::

**Common mistakes:** onboarding the data center as a remote network, or assuming explicit proxy handles non-web protocols.

### Q15: How do the GlobalProtect portal and gateways work in Prisma Access?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** In standard **GlobalProtect**, the **portal** gives the agent its configuration and tells it which **gateways** are available; the **gateway** terminates the VPN tunnel and enforces policy. In Prisma Access both are hosted in the cloud.

Sequence:
1. The agent contacts the **portal** over TLS (TCP 443) using the portal hostname for the tenant. DNS must resolve it.
2. The user authenticates (typically **SAML SSO** with MFA, or a certificate).
3. The portal returns configuration: gateway list, connect method, split-tunnel settings, trusted root certificates, HIP requirements and app configuration.
4. The agent chooses a gateway, based on measured responsiveness or priority within its configuration, and authenticates to it, normally reusing credentials or a cookie.
5. A tunnel is built, usually **IPsec (ESP in UDP, commonly UDP 4501)** with **SSL/TLS over TCP 443** as fallback.
6. The gateway assigns a tunnel IP from the configured **IP pool** and applies policy.

Prisma Access can also support internal gateway and internal host detection concepts, which let an agent decide it is already on the corporate network and avoid building a tunnel. Behaviour is configured in the **agent configuration** rules, which are matched by user, group or OS.

**Common mistakes:** blocking UDP 4501 and wondering why all users fall back to slower SSL, or assuming a user will always land on the geographically nearest gateway.

### Q16: How do always-on, pre-logon and split tunnelling work in GlobalProtect?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** These are **connect method** and **routing** features set in the portal agent configuration.

**Connect methods**
- **User-logon (Always On)**: the tunnel starts when the user logs in and stays up.
- **Pre-logon (Always On)**: the tunnel builds **before** user login using a **machine certificate**, so domain logon, group policy and password changes work remotely. After login, the tunnel is re-established with the user identity.
- **On-demand**: the user connects manually; good for contractors but weak for enforcement.

**Split tunnelling** decides which traffic uses the tunnel:
- **Full tunnel**: everything goes to Prisma Access, giving the most visibility and consistent inspection.
- **Split by destination or access route**: include or exclude IP ranges.
- **Split by domain or application**: exclude specific domains or apps (for example high-volume video or backup tools) so they go direct.

Trade-offs: excluded traffic is **not inspected** or logged by Prisma Access and the endpoint is exposed on its local network for that traffic. Many designs use full tunnel for managed devices and exclude only well-understood, high-bandwidth, trusted flows.

Useful related options include enforcing the tunnel (blocking internet when disconnected) and a lockdown or captive portal detection setting for hotels and airports; check current documentation for exact behaviour.

**Common mistakes:** enabling split tunnel broadly to solve a performance complaint without measuring, or using on-demand and expecting always-on protection.

### Q17: What are HIP checks and how do they affect access?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** **Host Information Profile (HIP)** is device posture data the **GlobalProtect** agent collects and sends to the gateway: operating system and patch level, disk encryption, endpoint protection and firewall status, domain membership, certificates, running processes and similar attributes. The gateway evaluates it against **HIP objects** (individual checks) and **HIP profiles** (combinations of objects).

Usage in policy:
- A security rule can include a HIP profile as a match condition. For example, allow access to finance apps only if the device is encrypted and has a current antivirus, and otherwise allow only internet access or a remediation page.
- HIP match events are logged, so you can report on non-compliant devices.
- Messages can be shown to the user explaining what to fix.

Design points:
- HIP is a **point-in-time check** that refreshes periodically (for example at connect and on an interval), so there can be a lag between a change and enforcement.
- It is only as trustworthy as the agent; it does not replace an endpoint management or EDR system, but it can consume signals from one.
- Start in **report-only** or permissive mode to learn how many devices would fail before blocking.
- Licensing for HIP features may vary, so check the entitlement.

**Common mistakes:** blocking on a HIP check before testing across all operating systems, or relying on it as the only control for unmanaged BYOD.

### Q18: How do IP pools and egress IPs work, and how do you handle static IP allowlisting?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** Two different address sets matter.

**Mobile user IP pools** are private ranges you define in the tenant. Each GlobalProtect client receives a **tunnel IP** from a pool, and the pools are advertised so internal networks can route return traffic to Prisma Access. Choose ranges that do not overlap with branch, data center or home networks, and size them for the growth of connected users across locations.

**Egress IPs** are the public addresses Prisma Access uses when it sends internet or SaaS traffic towards the destination. Traffic is source-NATed, so SaaS applications see the Prisma Access egress address, not the user's home or branch address.

For third-party **IP allowlisting** (a SaaS portal restricts logins to known addresses):
- Retrieve the egress IP list for your tenant from the management interface or API; Palo Alto documents how.
- Allowlist addresses for **every location** your users might use, plus any that may be added later.
- Understand that the addresses belong to Palo Alto and the set can change as locations scale or move. Plan a process to detect changes rather than hard-coding forever.
- Some tenants can request static or dedicated egress addresses; availability and terms vary, so check current options.

**Common mistakes:** overlapping the mobile user pool with a branch subnet, or allowlisting only the egress IP of the user's home country and breaking travel.

### Q19: What is Prisma Access explicit proxy and when would you use it?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** **Explicit proxy** lets a browser or application send web traffic to a Prisma Access proxy endpoint, instead of installing the **GlobalProtect** agent. The device is configured with a **PAC file** or proxy setting that points to a tenant-specific proxy hostname, and the proxy applies authentication, URL filtering, threat prevention and decryption.

It is also used from sites: a branch or data center network can point its devices to the proxy through a defined connection (check current supported options).

Good fits:
- Devices where an agent cannot be installed, such as some unmanaged or virtual desktop environments.
- Contractors and partners needing only web access.
- Environments migrating gradually from an existing proxy and PAC model.

Limitations compared with GlobalProtect:
- Mainly **web (HTTP/HTTPS)** traffic. Arbitrary TCP/UDP applications, DNS control and non-proxy-aware applications do not benefit.
- **Device posture** is weaker because there is no agent collecting HIP data.
- Apps that ignore proxy settings bypass it, so you need network controls to force proxy use.
- Authentication depends on SAML or similar methods in the browser.

:::accuracy
Explicit proxy is not a complete replacement for a VPN client. It gives web security, not network-layer access to private applications in the same way.
:::

**Common mistakes:** distributing a PAC file but allowing direct internet access from the same network so users can bypass it.

### Q20: How do you onboard a remote network with IPsec, and what IKE and IPsec parameters matter?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** Onboarding a **remote network** means creating a site in the tenant, choosing a **location**, **allocating bandwidth**, and defining an **IPsec tunnel** with matching IKE and IPsec settings, then configuring the branch device as the peer.

Parameters that must match on both ends:
- **IKE version**: IKEv2 is generally preferred where supported.
- **Authentication**: **pre-shared key** or certificates, and the **IKE identity** (type and value) each side presents.
- **Phase 1 / IKE SA**: encryption, hash or PRF, **DH group**, lifetime.
- **Phase 2 / IPsec SA**: ESP encryption and integrity, **PFS** group, lifetime.
- **NAT traversal**: needed when the branch device sits behind NAT (UDP 4500).
- **DPD** (dead peer detection) and tunnel monitoring.
- **Tunnel addressing** for BGP peering, or the proxy IDs/traffic selectors if the peer is policy-based.

Use modern algorithms (AES with SHA-2, strong DH groups); confirm the supported list in Palo Alto documentation.

**Example: Cisco IOS-XE route-based peer (placeholder values, adjust to your tenant's supplied settings):**
```
crypto ikev2 proposal PA-PROP
 encryption aes-cbc-256
 integrity sha256
 group 14
crypto ikev2 policy PA-POL
 proposal PA-PROP
crypto ikev2 keyring PA-KEYS
 peer PRISMA
  address 198.51.100.10
  pre-shared-key <secret>
crypto ikev2 profile PA-PROF
 match identity remote address 198.51.100.10 255.255.255.255
 authentication remote pre-share
 authentication local pre-share
 keyring local PA-KEYS
crypto ipsec transform-set PA-TS esp-aes 256 esp-sha256-hmac
 mode tunnel
crypto ipsec profile PA-IPSEC
 set transform-set PA-TS
 set ikev2-profile PA-PROF
 set pfs group14
interface Tunnel10
 ip address 169.254.10.2 255.255.255.252
 tunnel source GigabitEthernet0/0/0
 tunnel destination 198.51.100.10
 tunnel mode ipsec ipv4
 tunnel protection ipsec profile PA-IPSEC
```

**Common mistakes:** mismatched IKE identity, one side using policy-based selectors while the other expects a route-based tunnel, and MTU problems that need a lower TCP MSS.

### Q21: Should a remote network use BGP or static routing, and how is redundancy built?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** **BGP** is preferred when the branch device supports it and the site has more than a trivial number of prefixes or needs automatic failover.

**BGP**
- The branch advertises its LAN prefixes to Prisma Access and learns routes (mobile user pools, other sites, data center prefixes) back.
- Failover is dynamic: if a tunnel dies, the BGP session drops and routes withdraw.
- You use **AS-path prepending**, **local preference** or **MED** (as supported) to prefer the primary tunnel.
- Needs an ASN on each side (private ASN is typical for the branch), peering addresses reachable inside the tunnel, and any authentication or timers aligned.

**Static routing**
- Simple at small sites with one or two subnets. You configure the branch prefixes in the tenant and static routes at the branch pointing to the tunnel.
- Failover usually relies on **tunnel monitoring** and route tracking; it is more manual and error-prone, and you must keep prefix lists current as networks change.

**Redundancy**
- **Primary and secondary tunnels** to different Prisma Access endpoints for the same site, where supported by the design.
- Two WAN circuits at the branch, each terminating one tunnel.
- Make primary/secondary preference deterministic, otherwise traffic can be asymmetric across tunnels, which firewalls dislike for stateful inspection.

**Common mistakes:** advertising a default route back into the branch unintentionally, forgetting to advertise the branch prefixes so mobile users cannot reach them, and leaving both tunnels equally preferred.

### Q22: How is bandwidth allocated to remote networks by location?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** Remote network capacity is a **licensed pool of bandwidth** that you split between **compute locations**. When you create a remote network, you assign it to a location, and the location needs bandwidth allocated from the pool. All remote networks in that location draw from that allocation.

Planning approach:
- Measure peak internet and SaaS throughput per branch, not circuit size. Only traffic sent to Prisma Access counts; if branches break out some traffic locally, it does not use the allocation.
- Group branches by their nearest location and sum peaks, adding growth and headroom, rather than adding up every circuit.
- Remember encryption overhead and that bursty traffic may be limited by the tunnel and the allocation, not by the branch link.
- Review utilisation regularly and rebalance between locations as sites change.

Behaviour details such as per-tunnel throughput ceilings, how bursts are handled and the minimum allocation units differ by release and licence, so check current Palo Alto documentation before quoting numbers to a customer.

Strata Cloud Manager dashboards and logs show utilisation, which supports capacity reviews.

**Common mistakes:** allocating everything to one location "to keep it simple", forgetting to allocate bandwidth to a newly used location so onboarding fails or stays throttled, and treating tunnel throughput as equal to circuit capacity.

### Q23: What is a service connection and how does it provide access to private applications?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** A **service connection** (sometimes called a corporate access node) is an **IPsec** connection from Prisma Access to your data center, private cloud or shared-services network. It exists to give Prisma Access users a path to **private applications** and internal services such as Active Directory, DNS, file servers and internal web apps.

Characteristics:
- Terminates on a firewall or router at the data center edge.
- Uses **BGP** (commonly) so prefixes are exchanged dynamically: the data center advertises its internal subnets to Prisma Access, and Prisma Access advertises the mobile user pools and remote network subnets back.
- Usually deployed in **pairs**, in different locations, for resilience.
- Provides a trusted path for infrastructure traffic Prisma Access needs, such as to reach internal authentication or DNS servers.

Because the traffic is still inspected by Prisma Access, you write security rules using zones such as **trust** and **untrust** for flows to the data center, and apply profiles as you would on a firewall.

:::accuracy
A service connection is not an inbound path from the internet to your applications. The tunnel carries traffic that users initiate through Prisma Access toward private networks. Server-initiated flows towards clients, such as helpdesk remote control, need explicit design.
:::

**Common mistakes:** a single service connection, overlapping address space with the mobile user pool, or advertising a default route from the data center so internet traffic loops back there.

### Q24: How do mobile users reach private apps through a service connection, and how is traffic routed between remote networks and mobile users?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** The mechanism is **route exchange**, not special tunnels per user.

**Mobile user to private app**
1. The GlobalProtect agent sends traffic for internal prefixes to the gateway (full tunnel, or via split-tunnel include routes).
2. Prisma Access has learned the data center prefixes from the **service connection** via BGP (or static configuration) and forwards the traffic through that tunnel, after applying security policy.
3. The data center must have a route for the **mobile user IP pool** back toward the service connection; BGP advertisement from Prisma Access provides that, or you add static routes. Without it, replies are lost.
4. The data center firewall should permit the pool range as a source.

**Remote networks and mobile users**
- Prisma Access shares the routes it knows (remote network prefixes, mobile user pools, service connection prefixes) so that traffic can flow between those groups through the cloud backbone, subject to security policy. For example, a user at home can reach a server in a branch, provided the branch prefixes are known to Prisma Access, the mobile user pool is routable back at the branch, and a security rule permits the flow. Mobile-user-to-mobile-user traffic is a separate case and should not be assumed.
- Whether traffic between two different remote networks, or between service connections, transits Prisma Access depends on the release and settings, and on which routes are exchanged. Do not assume Prisma Access is a general-purpose transit WAN between all your data centers; verify the supported behaviours in current documentation and test.

**Why it works this way:** the cloud service is the policy point, so routing is built to funnel traffic through it, and return routes are generally required because private flows are routed rather than hidden behind NAT. Some designs add NAT at the boundary, so verify the behaviour for your release.

**Common mistakes:** missing return routes for the mobile pool, overlapping subnets, and asymmetric paths when two service connections advertise the same prefix with equal preference.

### Q25: How do on-prem firewalls integrate with Prisma Access?

<!-- q: new=true; section=Connectivity: Mobile Users, Remote Networks and Service Connections -->

**Answer:** There are several patterns.

- **IPsec to a remote network or service connection**: a PAN-OS firewall (or any IPsec-capable device) builds a tunnel to Prisma Access. At a branch it acts as a remote network peer; at a data center it acts as the service connection peer, exchanging routes with **BGP**.
- **Hybrid GlobalProtect**: Prisma Access gateways serve roaming users, while on-prem GlobalProtect gateways serve campus or data center use. The portal configuration can list gateways of both kinds, and **internal gateway** detection lets agents avoid tunnelling when physically on the corporate network. Check which gateway and portal options your release supports.
- **Shared management**: **Panorama** (or Strata Cloud Manager) can manage both on-prem firewalls and Prisma Access, enabling shared objects, profiles and rule structure.
- **Consistent logging**: forward on-prem logs to **Strata Logging Service** so reports cover both.

Design points: keep security profiles and URL categories aligned so users get the same experience on and off the network; ensure routing prevents traffic from hair-pinning through the firewall and back to the cloud; and check version compatibility between Panorama and the Prisma Access plugin.

**Common mistakes:** inconsistent policy between the two sets, double inspection and double decryption, and forgetting internal host detection so users tunnel from inside the office.

### Q26: How should you design security policy rules and ordering in Prisma Access?

<!-- q: new=true; section=Security Services and Policy -->

**Answer:** Prisma Access evaluates **security rules top to bottom, first match wins**, with default rules at the end, in the same manner as PAN-OS (confirm the default intrazone and interzone behaviour for your tenant). A rule matches on source (zone, user, group, device, HIP), destination (zone, address, region), **application**, **service/URL category** and action. Rules sit within a configuration scope (folder), and shared rules are evaluated in a defined order relative to more specific ones; check documentation on pre/post rule ordering for your management model.

Design approach:
1. **Block known bad first**: high-risk categories, malicious domains, known-bad geographies if justified.
2. **Allow specific access next**: group-based rules to private apps with named applications and zones (least privilege).
3. **Allow general internet and SaaS**: app and URL category rules with full security profiles attached.
4. **Explicit deny and log** at the end, so you can find what is hitting the default.

Practices:
- Prefer **App-ID** rather than ports; narrow rules with user/group and HIP.
- Put frequently matched rules early for readability, but never at the cost of overly broad early allows that shadow later denies.
- Use rule names, descriptions, tags and log at session end; add log at session start only for troubleshooting.
- Review hit counts and remove unused rules.

**Common mistakes:** broad "allow any" rules left from a pilot, a broad allow above a specific block, and forgetting that URL category matching and application matching combine as AND.

### Q27: What does App-ID do in Prisma Access and why does it matter for rule design?

<!-- q: new=true; section=Security Services and Policy -->

**Answer:** **App-ID** identifies applications by analysing traffic content and behaviour, rather than trusting port numbers. It uses signatures, protocol decoding, heuristics and, for encrypted traffic, either decryption or limited TLS metadata such as server name. The result is a classification such as `ms-office365` or `ssh`, which policy can use.

Why it matters:
- **Port-independent control**: allow web browsing, not "anything on 443". Block personal file sharing while allowing corporate storage.
- **Evasion resistance**: tunnels and apps running on unusual ports are still identified.
- **Dependencies**: some applications require others (for example a web app that depends on `ssl` and `web-browsing`); rules should allow the dependency set or the app will break. The rule logs show which applications matched.
- **Application function control**: some apps allow separating functions (upload versus browse), where App-ID supports it.
- **Visibility**: dashboards of application usage reveal shadow IT.

Operational notes:
- App-ID may need **a few packets** to classify, so the first packets may match a more generic application before it updates; log review helps explain unexpected matches.
- Without **decryption**, many apps are only identified at a coarse level (SSL plus URL/SNI).
- App-ID content updates are delivered by the provider; you adopt new applications through policy review.

**Common mistakes:** writing rules for service ports only, or blocking `ssl` or `web-browsing` and breaking dependent applications without testing.

### Q28: How do Advanced URL Filtering and security profile groups work?

<!-- q: new=true; section=Security Services and Policy -->

**Answer:** **Security profiles** define inspection settings that attach to allow rules: **Anti-Spyware (which also carries the DNS Security settings), Vulnerability Protection, Antivirus, WildFire Analysis, URL Filtering, File Blocking** and others. A **profile group** bundles them, so you attach one group to many rules for consistency.

**Advanced URL Filtering** classifies URLs into **categories** (such as news, gambling, malware, newly registered domains, unknown) using a cloud-based database and analysis that can evaluate content in real time instead of only matching a static list. Typical actions: allow, alert, continue (warning page), block, or override. You can also customise: custom URL lists, and category exceptions.

Typical use:
- Block malware, phishing, command-and-control, and unknown or newly registered domains based on risk tolerance.
- Apply stricter actions to high-risk categories for privileged user groups.
- Use a response page or continue page for borderline categories.
- Use **credential phishing prevention** to stop users submitting corporate credentials to unauthorised sites, which requires user mapping and generally decryption.

Without TLS decryption, URL filtering relies on domain-level information (SNI and certificate), not full paths.

:::update
Category names, available features and the exact set of profile types change with releases and licence packaging. Always check the current documentation and your licence entitlements.
:::

**Common mistakes:** creating many one-off profiles instead of a few well-named groups, or setting every category to block on day one and creating help-desk overload.

### Q29: What do Threat Prevention, WildFire and file blocking do?

<!-- q: new=true; section=Security Services and Policy -->

**Answer:** These are complementary inline protections.

- **Threat Prevention** combines **intrusion prevention** (vulnerability signatures), **anti-spyware** (command-and-control and spyware signatures) and **antivirus** (known malware signatures). Each signature has a severity and action (alert, drop, reset, sinkhole), set in the profile.
- **WildFire** is a cloud malware analysis service. Unknown files traversing the firewall are submitted for **sandbox** analysis, a verdict (benign, grayware, malware, phishing) is returned, and signatures are then distributed. Policy can hold or block on verdict, and some modes allow the file while analysis occurs; the choice trades protection against user delay.
- **File Blocking** controls file types by direction and application, for example blocking executables or scripts from web downloads, or forcing a continue prompt. It reduces attack surface before deep analysis.

How they work together: file blocking first removes types you never need; antivirus and WildFire handle the rest; IPS and spyware catch exploitation and callbacks.

Practicalities:
- Encrypted traffic is only deeply scanned if **decrypted**.
- Large or password-protected files may not be fully analysed; check limits in documentation.
- Tune with **exceptions** for false positives rather than disabling the whole profile.
- Use best-practice profile templates from Palo Alto as a starting point.

**Common mistakes:** attaching profiles to some rules but not others, leaving profile action as alert only after the pilot, and assuming WildFire inspects traffic that was never decrypted.

### Q30: How does DNS Security work in Prisma Access?

<!-- q: new=true; section=Security Services and Policy -->

**Answer:** **DNS Security** inspects DNS queries and responses made by users and devices and uses cloud-delivered analysis to identify malicious domains. It is attached through an **Anti-Spyware profile** with DNS policy settings.

Capabilities, conceptually:
- Block or sinkhole domains categorised as malware, phishing, command-and-control, newly registered or dynamic DNS abuse.
- Detect **domain generation algorithm (DGA)** domains and **DNS tunnelling**, where data is hidden in query strings.
- Use a **sinkhole** address: the client receives a safe IP instead of the real one, and logs reveal infected hosts because they attempt to connect to it.
- Update protections from the cloud faster than periodic signature downloads.

Operational points:
- Prisma Access must see the DNS traffic. If devices use a hard-coded public resolver over **DoH (DNS over HTTPS)** or DoT, either decrypt, block those channels or steer devices to approved resolvers.
- For **internal domains**, configure DNS settings so the service forwards those domain names to internal DNS servers reachable through the service connection; otherwise private names fail to resolve.
- Review sinkhole logs: a user querying a sinkholed domain may be compromised.

**Common mistakes:** leaving browsers free to use DoH to public resolvers, which bypasses inspection, and forgetting internal DNS configuration for private zones.

### Q31: How does SSL/TLS decryption work in Prisma Access and what should not be decrypted?

<!-- q: new=true; section=Security Services and Policy -->

**Answer:** Prisma Access performs **forward proxy decryption**: for outbound sessions it terminates the user's TLS session, connects to the real site, inspects the cleartext, then re-encrypts to the client using a certificate it generates on the fly, signed by an **enterprise CA** that endpoints must trust.

Requirements:
- A **forward trust certificate** (CA) in the tenant and an **untrust certificate** for sites whose server certificates fail validation, so users see a warning rather than silent acceptance.
- Distribution of the CA certificate to endpoints through MDM or group policy, including to application trust stores such as Java or Firefox where they use their own.
- Decryption policy rules by URL category, user group and destination, plus a **decryption profile** controlling protocol versions, cipher strength and certificate checks.

What to exclude with **no-decrypt** rules:
- Categories with legal or privacy constraints, for example health or financial services, per your counsel's guidance.
- Applications using **certificate pinning**, mutual TLS or non-browser clients that break when the certificate changes.
- Sites with known compatibility issues; maintain a managed exception list.

Without decryption, the service sees only metadata, so threat prevention, file controls and DLP are limited on that traffic.

**Common mistakes:** decrypting before distributing the CA (mass certificate errors), no exception process, and treating decryption as all-or-nothing instead of phasing in by category.

### Q32: What are the best practices for building and maintaining Prisma Access security policy?

<!-- q: new=true; section=Security Services and Policy -->

**Answer:** **Design principles**
- Start from **least privilege** with user/group-based rules and named applications. Use broad rules only for well-understood traffic, with full profiles.
- Standardise on a small set of **profile groups** (for example strict, standard, and relaxed for specific exceptions) and attach them to every allow rule so nothing is unprotected.
- Enable **decryption** in phases by category, with an exception list and communication to users.
- Use **tags**, naming conventions and descriptions so rules are self-documenting.

**Operational practices**
- Run a **log-only or alert** phase for new rules, then tighten.
- Review **unused rules** and hit counts periodically; remove or disable dead rules.
- Use **configuration scopes and snippets** so common policy is defined once; document who owns each.
- Use Palo Alto's **best practice assessment** and recommendations in the management interface (available features vary).
- Test changes with a **pilot group** before pushing to all users.
- Keep **change control** for pushes; export configuration or use version history to roll back.

**Common mistakes:** overly broad rules left permanently after a migration, inconsistent profiles between folders, and no process for reviewing newly categorised applications that appear in dashboards.

**Follow-up questions:** how would you prove to an auditor that all allow rules carry security profiles? How would you manage exceptions for a team that needs to download executables?

### Q33: How do SAML SSO and MFA work with Prisma Access?

<!-- q: new=true; section=Identity, ZTNA and SaaS Security -->

**Answer:** Prisma Access acts as a **SAML service provider (SP)** and your **identity provider (IdP)**, such as Microsoft Entra ID or Okta, authenticates the user and enforces **MFA**.

Flow with GlobalProtect:
1. The agent contacts the portal; the portal redirects the user to the IdP (via an embedded or system browser).
2. The user signs in and completes MFA at the IdP.
3. The IdP returns a signed **SAML assertion** to the SP's assertion consumer URL, carrying the username and optional group attributes.
4. Prisma Access validates the signature and conditions and issues an authentication token or cookie so the agent can connect to the gateway without another prompt for a time.

Setup concepts: exchange metadata (entity IDs, ACS URL, IdP signing certificate), define the username attribute, and optionally send group claims.

Operational notes:
- Because MFA lives at the IdP, you can use conditional access, number matching, and FIDO2 without changes in Prisma Access.
- **Authentication override cookies** reduce prompts, but their lifetime affects both security and user experience.
- Expired **SAML signing certificates**, clock skew, and wrong audience values are common causes of failure.
- Plan an alternate authentication path if the IdP is unavailable, for example a certificate-based option for emergency groups.

**Common mistakes:** letting the IdP signing certificate expire unnoticed, and using SAML for the agent but not testing with the corporate proxy or captive portals.

### Q34: How do User-ID, Cloud Identity Engine, SCIM and group-based policy fit together?

<!-- q: new=true; section=Identity, ZTNA and SaaS Security -->

**Answer:** **User-ID** maps traffic to a **username and group membership** so policy and logs refer to people, not IP addresses. In Prisma Access, mobile user sessions know the user from the GlobalProtect login; remote network traffic has no agent, so it may need other methods to learn users.

**Cloud Identity Engine (CIE)** is a cloud service that connects to your directories (Active Directory, Entra ID, Okta and others, through connectors or integrations) and provides user, group and attribute information to Palo Alto products. Prisma Access reads groups from CIE so you can reference **groups in security rules** and see them in logs. Authentication through CIE can also be used in some configurations.

**SCIM** (System for Cross-domain Identity Management) is a standard provisioning protocol: an IdP can push user and group changes to a target system. Where used, it keeps identity data current without waiting for a periodic directory sync. Whether a given integration uses SCIM, a connector or an API depends on your directory and the current CIE features, so check documentation.

Policy approach:
- Write rules per group (for example finance-apps users), keeping groups clean and maintained.
- Understand sync delay: a user added to a group may not match the rule until the next sync and re-login.
- Avoid very large nested group structures that are hard to audit.

**Common mistakes:** referencing groups that are not synced to CIE, so rules never match, and assuming branch devices appear with usernames without a mapping source.

### Q35: What is "ZTNA 2.0" as Palo Alto describes it, and how should an engineer evaluate it?

<!-- q: new=true; section=Identity, ZTNA and SaaS Security -->

**Answer:** **ZTNA 1.0** is the term the vendor uses for earlier approaches that grant access to an application after an initial check and then largely trust the session. Palo Alto uses **ZTNA 2.0** as a name for its description of a stricter model. These are vendor-described concepts, not standards.

Ideas the vendor emphasises:
- **Least-privilege access** at the **application** level, and finer, **sub-application** level (for example specific functions) using App-ID rather than port-based allow rules.
- **Continuous trust verification**: user, device posture and behaviour are re-evaluated during the session, and access can be reduced or revoked if conditions change.
- **Continuous security inspection**: allowed traffic is still inspected for threats, exploits and malware, not just authorised and forwarded.
- **Data protection** through DLP applied to the same flows, covering private apps and SaaS.
- **Consistent policy** across all apps, including those with dynamic ports or server-initiated flows, rather than only web apps.

How to evaluate neutrally:
- Which of these are available in your licence and release, and which are roadmap?
- Is policy granularity actually achievable for your applications?
- How does the device posture signal get collected, and how quickly can access change?
- Compare with other vendors' ZTNA on connector model, protocol support and operational effort, ideally via a proof of concept.

**Common mistakes:** treating the terminology as a technical guarantee, or ignoring the need for accurate application inventories and group hygiene to realise least privilege.

### Q36: How do inline CASB and API-based SaaS security differ, and what are shadow IT discovery and tenant restrictions?

<!-- q: new=true; section=Identity, ZTNA and SaaS Security -->

**Answer:** **CASB** controls how users use cloud applications. Two models exist.

**Inline (in-path) CASB**
- Sits in the traffic path, which in Prisma Access means traffic flowing through the service is inspected.
- Real-time actions: block upload to unsanctioned apps, restrict functions, apply DLP, enforce **tenant restrictions**.
- Limitation: sees only traffic that passes through it (managed devices and networks in scope, decrypted where needed).

**API-based CASB**
- Connects to SaaS applications through their APIs, scanning content already stored, user activity, sharing and configuration.
- Good for **data at rest**: public links, risky sharing, malware in storage, misconfiguration. Works regardless of device or network.
- Limitation: acts after the fact or through API-allowed remediation, not as an inline blocker.

Most programmes need both.

**Shadow IT discovery** analyses logs to list SaaS apps in use, including ones nobody approved, with risk attributes, so you can sanction, restrict or block.

**Tenant restrictions** are controls that allow access to a SaaS service only for your corporate tenant. For example, users may sign in to the corporate Microsoft 365 or Google tenant but not to a personal one from managed devices. They are typically enforced by inserting headers or applying policy on the inline path, and the exact options depend on the SaaS provider and the product.

**Common mistakes:** buying inline controls without decryption, or relying on discovery reports without deciding who owns the sanction process.

### Q37: What is Enterprise DLP and how does it apply in a SASE design?

<!-- q: new=true; section=Identity, ZTNA and SaaS Security -->

**Answer:** **Data Loss Prevention (DLP)** detects sensitive data, such as payment card numbers, national identifiers, source code or classified documents, and applies actions when it moves through a monitored channel. **Enterprise DLP** from Palo Alto is described as a cloud-delivered service shared across channels (network traffic through Prisma Access, SaaS applications, and in some cases email or endpoints) so that one classification definition applies in many places.

Conceptual components:
- **Data patterns**: regular expressions, keywords, checksums, predefined detectors, and **document fingerprinting or classification** labels.
- **Data profiles**: combinations of patterns and thresholds, such as "more than five card numbers".
- **Policy actions**: alert, block, or show a notification, applied per rule, user group, app and direction.

Considerations:
- Inline network DLP needs **decryption** to read content; encrypted or pinned traffic is not inspected.
- File types, size limits and archive handling vary; check documentation.
- Start in **alert mode** to measure false positives; tune thresholds before blocking.
- Legal and privacy review is needed, because DLP reads user content and the logs can contain sensitive snippets.
- DLP complements, but does not replace, data classification and access control.

**Common mistakes:** turning on blocking with default patterns, and expecting DLP to catch data moved through channels that bypass the service (personal devices, split-tunnel excluded apps).

### Q38: What is Prisma Access Browser and when is it useful?

<!-- q: new=true; section=Identity, ZTNA and SaaS Security -->

**Answer:** **Prisma Access Browser** is a managed, enterprise-focused browser, described by Palo Alto as a secure browser based on the Chromium engine. Policy lives in the browser, so controls follow the session rather than depending on the network path or on what is installed on the device.

Typical controls (confirm in current documentation):
- Restricting **copy/paste, downloads, printing, screenshots** and uploads by application or data type.
- Showing **watermarks** on sensitive pages.
- Identity and device-aware access to web and SaaS apps, with posture checks.
- Isolating corporate and personal use on the same device.
- Integration with Prisma Access policy, **DLP**, and web threat protection.

Where it helps:
- **Contractors, partners and BYOD**: access to corporate apps without installing a full agent or giving a managed laptop.
- **Third-party and M&A** access during integration.
- Reducing risk on **unmanaged devices**, where network-level inspection is not possible.

Limits:
- It governs activity in the browser; native desktop applications and other browsers on the same device are outside its control unless you block them.
- Users must adopt it, and some web apps may behave differently.
- Licensing is typically separate from core Prisma Access.

**Common mistakes:** thinking it replaces endpoint security on the device, or allowing the same app through other browsers so users bypass it.

### Q39: How do configuration scopes, folders, snippets and the push workflow work in Strata Cloud Manager?

<!-- q: new=true; section=Management, Logging and Visibility -->

**Answer:** **Strata Cloud Manager (SCM)** organises configuration into a hierarchy so you can define something once and apply it broadly.

- **Folders**: a tree of scopes. Settings in a parent folder (for example a global scope) are inherited by children, such as folders for Mobile Users, Remote Networks or on-prem firewall groups. Lower scopes can add or override according to the inheritance rules shown in the interface.
- **Snippets**: reusable bundles of configuration (rules, objects, profiles) that you attach to one or more folders. They suit shared policy such as a standard URL filtering set or a regional exception.
- **Candidate configuration and push**: edits are staged first, then you **push** to the target (Prisma Access, firewalls). Pushes are recorded as jobs with success or failure details. Configuration versions allow review and, where available, **rollback** to an earlier version.

Good practice:
- Keep global policy small and stable; use folders per business function.
- Use snippets for shared content to avoid copy-paste drift.
- Use role-based admin access, including read-only roles, and add a descriptive comment to every push.
- Stage changes with a pilot group where feasible.

In **Panorama-managed** tenants the equivalent concepts are **templates, device groups** and a push to the cloud.

The exact UI terms vary, so check the current documentation.

**Common mistakes:** editing in a child folder what should be global, and pushing during business hours without a rollback plan.

### Q40: How would you automate Prisma Access with APIs and Terraform at a concept level?

<!-- q: new=true; section=Management, Logging and Visibility -->

**Answer:** Palo Alto provides a **REST API** for Strata Cloud Manager configuration, and an **official Terraform provider** for managing SCM resources. Exact endpoints and resource names change, so use the current API reference and provider documentation.

Concepts:
- **Authentication**: create a **service account** in the tenant with a least-privilege role and use its credentials to obtain a short-lived token (an OAuth client-credentials pattern). Scope credentials to the tenant, store the secret in a vault, and never in source control.
- **Declarative management**: Terraform describes objects (folders, addresses, rules, remote networks, and similar) and applies changes; the state file shows drift.
- **Imperative tasks**: the API can trigger pushes, read job status, and retrieve data such as egress IP lists.
- **Pipelines**: store configuration in Git, review changes through pull requests, validate in a non-production tenant, then apply to production with an approval gate and a push step.

Good uses: onboarding many remote networks consistently, keeping object lists such as allowlists synced from a CMDB, and creating audit evidence of who changed what.

Cautions:
- A configuration change still needs a **push** before it affects traffic; automation should wait for the job result.
- Do not mix manual UI edits and Terraform management for the same objects.
- Respect API rate limits and handle failures with retries.

**Common mistakes:** shared long-lived credentials, large unreviewed bulk changes, and no test tenant.

### Q41: What is Strata Logging Service and how do you forward logs and run reports?

<!-- q: new=true; section=Management, Logging and Visibility -->

**Answer:** **Strata Logging Service** (earlier called Cortex Data Lake) is Palo Alto's cloud log store. Prisma Access, and optionally on-prem firewalls, send logs there: traffic, threat, URL, DNS, decryption, authentication, GlobalProtect, system and configuration events. Dashboards, reporting and **ADEM** read from it.

Key points:
- **Region and storage**: you select a region when activating, and retention depends on the purchased storage quota. Confirm sizing and whether data can be moved later.
- **Forwarding to a SIEM or syslog server**: a log forwarding configuration sends selected log types to external destinations, over syslog or HTTPS, in common formats. A forwarding component may be needed to reach on-prem collectors. Choose between forwarding everything and filtering by severity or log type to control SIEM costs.
- **Reports**: scheduled and on-demand reports (application usage, threats, user activity, bandwidth) from the management interface, and exportable for audit.
- **Log profiles**: define what is logged and where, which rules log at start or end.

Operational considerations:
- Retention versus compliance: regulated industries may need longer retention than the default, either by purchasing storage or archiving to a SIEM or object storage.
- Access control: logs include usernames and URLs, so limit who can read them.
- Monitor for log forwarding failures and quota exhaustion.

**Common mistakes:** assuming logs are kept indefinitely, and forwarding every log type to a SIEM without sizing it.

### Q42: What is ADEM and what does it measure?

<!-- q: new=true; section=Management, Logging and Visibility -->

**Answer:** **Autonomous Digital Experience Management (ADEM)** measures how users actually experience applications and the network path to them, so teams can tell whether a slow application is caused by the user's device, local Wi-Fi, the internet, Prisma Access or the application itself.

Data sources:
- **Synthetic tests** run from the endpoint (via the GlobalProtect agent) and, in some designs, from Prisma Access locations or remote networks toward configured applications. Tests typically probe **DNS resolution time, TCP connect, TLS, HTTP response, availability** and path characteristics such as latency, loss and hop-by-hop segments.
- **Device and network telemetry**: CPU, memory, Wi-Fi signal strength, local gateway latency.
- Optionally, real user data through additional components.

Outputs:
- An **experience score** per user, application and location, aggregated from test results into bands, so you can see who is having a poor experience at a glance.
- A **segmented view** of the path: device, local network, internet service provider, Prisma Access, destination.
- History, enabling comparison against a baseline.

How to use it: investigate a complaint by user and application, see which segment degrades and whether it correlates with a time or location, then act: an ISP issue, a poor gateway location, a saturated remote network allocation, or an application problem.

Details of scoring and available tests depend on the release and licence, so check current documentation.

**Common mistakes:** treating the score as proof of an application fault, and measuring only a few applications so coverage is poor.

### Q43: A GlobalProtect user cannot connect or lands on the wrong gateway. How do you troubleshoot?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Work through the connection sequence.

**Troubleshooting**
1. **Portal reachability**: can the endpoint resolve the portal hostname and reach TCP 443? Test from the same network with a browser or curl. Captive portals, DNS filters and corporate proxies can block it.
2. **Client logs**: collect logs from the GlobalProtect agent (the **PanGPS** and **PanGPA** log files on the endpoint, or the built-in collect-logs function). They show portal and gateway attempts, authentication results, gateway selection and tunnel establishment errors.
3. **Authentication stage**: did SAML succeed and return the expected user and groups? An authentication failure here is not a gateway problem.
4. **Gateway selection**: the agent picks gateways from the list the portal provides. Check which gateway it chose and whether the user's location is covered by an enabled location. Manual selection or priority settings in the agent configuration may override the nearest choice.
5. **Tunnel type**: IPsec needs UDP 4501 (ESP in UDP). If blocked, the client falls back to SSL on TCP 443 after a delay; slow connection time is a clue.
6. **Agent configuration match**: confirm the user matched the intended agent config (by user, group or OS) and received the expected settings.
7. **Cloud side**: look at GlobalProtect and system logs in Strata Logging Service for the user, and at the tenant's service health.

Also check endpoint time sync, expired machine or client certificates (for pre-logon), and whether the agent version is supported.

**Common mistakes:** troubleshooting the tunnel before verifying the user can reach the portal, and ignoring DNS resolution of the portal on hotel or home networks.

### Q44: Users fail authentication or the SAML login loops. What do you check?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Separate the **IdP side** from the **Prisma Access side**.

**Troubleshooting**
- **Reproduce in a browser**: does the IdP login page appear, complete MFA, and then redirect back successfully? A loop or error page after the IdP step points to SP-side validation.
- **Common SAML causes**:
  - Expired or rotated **IdP signing certificate** that has not been updated in the tenant.
  - **Clock skew** between systems, making the assertion appear expired or not yet valid.
  - Wrong **entity ID or ACS URL**, or an audience restriction mismatch.
  - Username attribute missing or formatted differently (UPN versus email), so no match to policy.
  - Group claim missing or truncated, so group rules do not match.
- **MFA and conditional access**: IdP policy may block the device, location or legacy browser used by the embedded GlobalProtect login window; try the system browser option if available.
- **Cookie behaviour**: stale authentication override cookies after config changes cause confusing results; test with a fresh login.
- **Logs**: the GlobalProtect and authentication logs show the failure reason and username seen; the IdP sign-in logs show the other side.
- **Certificate-based authentication**: check the client certificate validity, chain trust, and that the root and intermediates are known to the tenant.

Confirm whether failures affect everyone (certificate or config) or a subset (group, device, region).

**Common mistakes:** changing portal settings before reading the IdP sign-in log, and forgetting that SAML needs the user to reach the IdP before the tunnel exists, so the IdP URLs must be reachable by the agent.

### Q45: A remote network tunnel is down. How do you diagnose it?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Determine the failing layer: reachability, IKE, IPsec, then routing.

**Troubleshooting**
1. **Underlay**: can the branch device reach the Prisma Access tunnel endpoint over the internet? IKE uses **UDP 500** and **UDP 4500** (NAT-T), and ESP if no NAT is present. Upstream firewalls or ISPs may block these.
2. **Peer address and NAT**: confirm the branch device is using the correct tunnel destination, and that its public address matches what is configured in the tenant (IKE identity may depend on it). If the branch is behind NAT, identities and NAT-T need attention.
3. **IKE phase 1 failure**: look at the branch device's IKE debug and the tenant's tunnel status or system logs. Typical causes: **mismatched proposals** (encryption, hash, DH group), **wrong pre-shared key**, **identity mismatch**, or IKEv1 versus IKEv2 mismatch.
4. **IPsec phase 2 failure**: mismatched ESP algorithms, PFS group, or **proxy ID/traffic selector** mismatch if one side is policy-based.
5. **Tunnel up but no traffic**: check routes, tunnel monitoring or DPD, MTU and MSS settings (fragmentation of large packets is common), and any ACLs on the branch device.
6. **Rekey drops**: lifetime mismatches can cause periodic outages.
7. **Allocation**: confirm bandwidth is allocated at the location.

Use the tenant's monitoring view of remote network status, and compare timestamps with branch logs. Open a support case with tunnel details if the cloud side shows no incoming IKE.

**Common mistakes:** changing multiple parameters at once, and testing with the wrong source interface or address.

### Q46: BGP is not established, or routes to the service connection are missing. What do you check?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** BGP runs **inside** the tunnel, so first confirm the tunnel is up.

**Troubleshooting BGP not established**
- **Tunnel and peer reachability**: the BGP peer address must be reachable through the tunnel; check tunnel interface addressing and a route to the peer.
- **TCP 179** must not be blocked by an access list or interface policy at the branch or data center.
- **ASN mismatch** and peer address mismatch are the most common configuration faults.
- **Authentication or timers**: if MD5 authentication or specific hold timers are configured, they must match.
- **Multihop or TTL** settings if the peer is not directly connected.
- Check the **state** (Idle, Active, OpenSent) to see how far it got, and read the BGP notification message.

**Session up but routes missing**
- Check **advertised and received prefixes** on both sides: the data center must advertise its subnets to Prisma Access, and Prisma Access must advertise the mobile user pool and remote network prefixes back.
- Look for **prefix filters, route maps** or **communities** blocking advertisement, and for the maximum-prefix limit being exceeded.
- **Overlapping or more specific prefixes** can pull traffic along an unexpected path; check route preference between multiple service connections.
- The data center needs a **return route** to the mobile user pool.
- Use a ping or traceroute from the data center to a mobile user tunnel IP, and a flow test from a user to the app, then read the traffic logs: a session that never appears indicates a routing or policy issue before the logging point.

**Common mistakes:** checking only the Prisma Access side, and forgetting that default routes or asymmetric paths can cause stateful drops.

### Q47: DNS resolution fails or traffic does not match the expected rule. How do you investigate?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** These are common complaints with different causes.

**DNS problems**
- Which resolver does the endpoint use, and is it the one assigned by Prisma Access or a local one? Split-tunnel configuration may route DNS differently from application traffic.
- **Internal names** require that the DNS configuration in the tenant forwards those domains to internal DNS servers reachable through a service connection; check that the servers are reachable and respond from the mobile user pool address.
- **DNS Security** may be sinkholing or blocking a domain; check the DNS or threat logs for the query.
- If the browser uses **DoH**, it bypasses the configured resolver.
- Look for stale DNS cache or search-suffix issues on the endpoint.

**Traffic not matching the expected rule**
- Open the **traffic log** entry for the session and read which rule matched, the application, user, zone and URL category. This tells you what the engine saw.
- Common reasons: user or group not resolved (CIE sync delay or user mapping), **App-ID** initially classified as something generic, the rule's zone or source scope not including that traffic, or a broader rule placed above it.
- A rule using a **HIP profile** will not match if the device report is missing or stale.
- Check the active configuration was **pushed**; candidate-only changes do nothing.
- Review rule order and any **shadowed rules** reports.

**Common mistakes:** troubleshooting application behaviour before looking at the log, and testing with an admin account that matches different groups from the affected user.

### Q48: Sites break after decryption is enabled, or users complain about slow performance. What do you do?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Handle the two separately, then check for interaction.

**Decryption failures**
- Symptoms: certificate warnings, apps that fail silently, API clients and updaters that stop working.
- Verify the **forward trust CA** is installed and trusted in the OS and in application-specific stores (Java, Python, Git, Firefox).
- Identify **pinned applications** or mutual-TLS clients: the decryption log shows failures with reasons such as unsupported cipher, version, client authentication or certificate errors. Add them to a **no-decrypt** exception.
- Check the decryption profile strictness (blocked TLS versions or ciphers can break older servers).
- For sites with bad certificates, the **untrust** certificate is used by design.

**Performance and latency**
- Use **ADEM** to find which segment is degrading: device or Wi-Fi, ISP, gateway or destination.
- Check the user's **gateway location**; a distant gateway or egress point adds latency, and some SaaS services geolocate on egress.
- Compare tunnel type: SSL fallback is slower than IPsec.
- For branches, check **bandwidth allocation** and tunnel utilisation, MTU/MSS and queuing at the branch.
- Inspect whether a particular rule, profile or decryption is increasing latency for large transfers, and consider exclusions for trusted bulk traffic.
- Review the path from Prisma Access to private apps: an overloaded service connection or distant data center is a common bottleneck.

**Common mistakes:** disabling decryption globally rather than adding targeted exceptions, and blaming Prisma Access without measuring the other segments.

### Q49: How do you use Strata logs and ADEM together in a troubleshooting workflow?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Use ADEM to locate **where** the problem is and logs to show **why**.

**Workflow**
1. **Scope**: identify the affected user, application, location and time. Is it one user, a site, a region or everyone?
2. **ADEM first**: view the user's experience score and the segment breakdown. If the local network or device is degraded, direct the user to fix it. If the Prisma Access segment is high latency, examine gateway location and egress. If the application segment is slow, involve the application owner.
3. **Traffic logs**: filter by user, source IP or destination to see whether sessions were allowed, which rule matched, bytes, session end reason and the application identified. Session end reasons such as resets, aged-out or threat reveal blocking.
4. **Threat, URL, DNS and decryption logs**: look for blocks, sinkholes and decryption errors tied to the same session.
5. **GlobalProtect and system logs**: check connection events, gateway choices, HIP results and tunnel changes.
6. **Authentication logs**: confirm identity mapping and SAML outcomes.
7. **Correlate** with change history: a push, a certificate expiry or a provider maintenance event often explains a sudden onset.
8. **Document** the finding, and add monitoring or an alert so it is detected earlier next time.

Combine with endpoint logs from GlobalProtect for the client view.

**Common mistakes:** starting with random log searches without defining user, time and destination, and ignoring session end reasons.

### Q50: How does Prisma Access compare with Zscaler ZIA/ZPA and on-prem firewalls with GlobalProtect?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** The products overlap in purpose but differ in architecture. The comparison below is general and should be validated with a proof of concept, because features and packaging change.

| Aspect | **Prisma Access** | **Zscaler ZIA / ZPA** | **On-prem firewalls with GlobalProtect** |
|---|---|---|---|
| Heritage | Next-generation firewall, extended to the cloud | Cloud proxy and brokered access | Hardware or VM firewalls |
| Web security | Firewall-based inspection with App-ID plus proxy options | Proxy-based secure web gateway (ZIA) | Firewall inspection |
| Private app access | Tunnel to service connection, network-layer routing, plus ZTNA connector options | **ZPA**: app segments, outbound connectors broker user-to-app sessions | VPN to gateway, network-layer |
| Agent | GlobalProtect | Zscaler Client Connector | GlobalProtect |
| Management | Strata Cloud Manager or Panorama | Zscaler admin portal | Panorama or local |
| Operation | Provider runs data plane | Provider runs data plane | You run everything |

Fair observations:
- Palo Alto shops benefit from shared policy concepts and App-ID; others may prefer a proxy-first model with brokered app access.
- Brokered private-app access (ZPA) connects users to named applications rather than networks, whereas tunnel-based access (GlobalProtect with service connections) gives routable paths governed by policy. Palo Alto also offers connector-based app-level access (ZTNA Connector), so the gap depends on which Prisma Access option you use.
- Zscaler also offers digital experience monitoring (ZDX), comparable in purpose to ADEM.
- Both cloud models require good identity, DLP and logging integration.
- On-prem remains attractive for small, static environments or where control is paramount.

Evaluate on traffic mix, protocol needs, location coverage, operations skills, integration with existing tools, and cost over the full term.

**Common mistakes:** comparing marketing feature lists instead of testing your applications, and ignoring migration effort and agent coexistence.

### Q51: Scenario: replace a VPN concentrator with Prisma Access. How would you plan the migration?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** **Scenario:** a company runs an on-prem VPN concentrator (legacy VPN or on-prem GlobalProtect) for remote staff, and wants to move to Prisma Access with minimal disruption.

**Design considerations**
- Inventory: users, groups, applications reached over VPN, client platforms, authentication methods, and what internal DNS, AD and certificate services are used.
- Connectivity: build **two service connections** to the data center, plan **mobile user IP pools** that do not overlap, and ensure return routes and firewall rules exist.
- Policy: translate VPN access rules into group-based, application-aware rules, rather than copying "any" access.

**Phases**
1. **Foundation**: tenant, identity (SAML, CIE), service connections, logging, baseline policy.
2. **Pilot**: IT and a friendly user group, running **in parallel** with the old VPN; validate private apps, DNS, split tunnel and performance.
3. **Waves**: migrate by department or region; track tickets, adjust exceptions, and enable decryption gradually.
4. **Cutover**: change the portal address the clients use, or push a new agent configuration; keep the old service until all users are moved.
5. **Decommission**: remove old rules and firewall holes once logs show no traffic.

**Rollback**: keep the legacy concentrator fully functional during pilots and early waves, keep the legacy configuration, and ensure users can switch portals easily. Define success measures and a go/no-go checklist before each wave.

**Common mistakes:** skipping the return-route check, enabling decryption and full policy on day one, and retiring the old VPN before the long tail (contractors, kiosks, scripts) is migrated.

### Q52: Scenario: secure 200 branch offices with Prisma Access. What is your design?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** **Scenario:** a retailer has 200 branches with mixed circuits and wants local internet breakout with centralised security, and access to a few data center applications.

**Architecture perspective**
- Connect each branch with **IPsec to a nearby Prisma Access location** as a **remote network**, with a primary and a secondary tunnel across two circuits where available.
- Use **Prisma SD-WAN** if you want orchestrated tunnels and path selection; otherwise standard branch routers or firewalls with templates.
- Use **BGP** for larger or dual-circuit sites; static routing for the simplest ones.
- Provide **two service connections** for data center and shared services.
- Allocate bandwidth by location from measured peak usage, with growth headroom.

**Operational design**
- Standardise device templates and use automation (API or Terraform) to onboard sites in batches, rather than manual entry.
- Use common IP planning so mobile user pools and branch subnets do not overlap, with consistent summarisation.
- Apply a standard profile group and decryption policy at the folder level; use snippets for site-type exceptions (for example point-of-sale networks with strict allowlists).
- Segment branch networks (POS, guest, corporate) with separate prefixes so policy can differ.
- Monitor tunnel state and utilisation with alerts, and use ADEM where supported.

**Rollout**: pilot in a few representative sites, tune, then deploy in waves with a freeze and rollback plan.

**Common mistakes:** per-site manual tunnel builds, one tunnel with no backup, and under-allocating bandwidth in busy locations.

### Q53: Scenario: onboarding an acquired company (M&A) quickly and securely. What approach do you take?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** **Scenario:** you acquire a company and need to give its staff access to selected systems within weeks, while its network and identity are different and may be untrusted.

**Design considerations**
- Do not merge networks immediately. Treat the acquired environment as a **separate trust domain**.
- **Identity**: federate its IdP to your tenant or give users accounts in your IdP, using **Cloud Identity Engine** groups for scoped access. Decide whether devices are managed by you.
- **Access for people**: roll out **GlobalProtect** on their laptops, or use **Prisma Access Browser** or explicit proxy for those who cannot be managed yet, with **least-privilege rules** limited to the applications needed.
- **Connectivity for sites**: connect their offices as additional **remote networks**, or connect their data center through another service connection. Watch for **overlapping IP ranges**; avoid renumbering at first by using NAT at the boundary or by restricting access to specific services.
- **Inspection**: apply full security profiles and logging to all cross-company traffic, since the new environment's hygiene is unknown.
- **Tenancy**: separate folders for the acquired company's policy make it easy to adjust and later merge.

**Phases**: assess, isolate and connect minimal access, rationalise identity, converge networks, then decommission duplicates.

**Common mistakes:** a flat route exchange with overlapping subnets, trusting their devices without posture checks, and granting access by network instead of application.

### Q54: Scenario: contractor and third-party access. How do you provide it safely?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** **Scenario:** hundreds of contractors on personal or vendor devices need access to a handful of internal web apps and an RDP jump host, for limited time.

**Design considerations**
- **Identity**: use a separate IdP group or B2B identity, enforce **MFA**, and set access end dates with lifecycle control.
- **Device trust**: for unmanaged devices, avoid deploying a full network tunnel if possible. Options are **Prisma Access Browser** (controlled browser sessions with copy/paste, download and watermark controls), **explicit proxy** for web, or an agentless ZTNA-style option for specific apps where available.
- **If you use GlobalProtect** with a separate agent configuration, apply **HIP checks** and restrict the contractor group to only the required applications and ports through group-based rules.
- **Least privilege**: name the exact apps and servers; do not allow general subnet access. Use a jump host with session recording for administrative access.
- **Inspection and data control**: full threat inspection, **DLP** for downloads, and logging of every session.
- **Segmentation**: put contractor traffic in its own rule set and review its logs on a schedule.

**Operations**
- Review access regularly and remove stale accounts.
- Provide a documented onboarding process and support path.
- Time-bound rules, with automation if possible.

**Common mistakes:** giving contractors the same agent profile as employees, leaving accounts active after the contract, and permitting broad RDP to the server network.

### Q55: Scenario: regulated-industry deployment with strict logging requirements. How do you design it?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** **Scenario:** a financial or healthcare organisation needs Prisma Access with auditability, data residency controls and long log retention.

**Design considerations**
- **Data residency**: choose Prisma Access locations and the **Strata Logging Service region** to meet jurisdiction rules; confirm with Palo Alto what is processed and stored where, as traffic may be processed in a neighbouring compute location.
- **Retention**: determine required retention (often measured in years). Size the logging storage accordingly, and also **forward logs to a SIEM** or archive (immutable object storage) for long-term retention and correlation; do not rely on a single copy.
- **Log content**: log at session end on all rules including deny, enable threat, URL, DNS, decryption, GlobalProtect, authentication and configuration logs, and ensure the user identity is mapped so audit trails refer to people.
- **Privacy**: decryption and DLP expose user content. Use no-decrypt exceptions for categories that law or policy restricts, restrict log access by role, and align with privacy and works-council requirements.
- **Change control**: use role-based admin accounts, an approval workflow, push comments and configuration version history, and export configuration records as evidence.
- **Monitoring**: alerts for log forwarding failures, quota thresholds and admin changes.
- **Resilience and evidence**: document failover design and test it; keep reports that show profile coverage across rules.

**Common mistakes:** assuming default retention satisfies regulation, forwarding only some log types, and forgetting that decryption exceptions and admin access also need audit evidence.

**Follow-up questions:** how would you prove log completeness to an auditor? What happens to logs if the SIEM is unreachable?
