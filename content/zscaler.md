<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is Zero Trust and what are its core principles?

<!-- q: new=false; section=Zero Trust Fundamentals -->

Zero Trust is a security model that removes implicit trust based on network location. Every access request is authenticated, authorized and continuously evaluated, whether it comes from inside or outside the corporate network.

**Core principles**

- **Never trust, always verify:** identity, device and context are checked for every request.
- **Least privilege:** access only to the specific application or data needed, for the time needed.
- **Assume breach:** design so that a compromised user, device or workload cannot move freely (segmentation, inspection, logging).
- **Verify explicitly and continuously:** use all available signals (identity, device health, location, behaviour, data sensitivity) and re-evaluate during the session.

Zero Trust is an architecture and a strategy, not a single product.



### Q2: What is NIST SP 800-207 and what are its logical components?

<!-- q: new=false; section=Zero Trust Fundamentals -->

NIST SP 800-207 is the reference Zero Trust Architecture (ZTA) standard. It separates the **control plane** (decides) from the **data plane** (carries traffic).

| Component | Role |
|---|---|
| Policy Engine (PE) | Grants or denies access using policy plus signals. |
| Policy Administrator (PA) | Establishes or tears down the session, issues tokens or credentials to the PEP. |
| Policy Enforcement Point (PEP) | Sits in front of the resource, allows or blocks the connection. |
| PE + PA | Together form the Policy Decision Point (PDP). |
| Data sources | CDM/device posture, ID management, threat intelligence, SIEM, PKI, activity logs, data access policy. |

Seven tenets include: all data sources and services are resources; all communication is secured regardless of location; access is per-session; access is determined by dynamic policy; asset posture is monitored; authentication and authorization are strictly enforced before access; and telemetry is collected to improve posture.

![Figure 1: NIST 800-207: the PDP (engine + administrator) decides, the PEP enforces, data sources inform.](assets/img/zscaler-fig1.webp)



### Q3: Explain the difference between a traditional VPN and ZTNA.

<!-- q: new=false; section=Zero Trust Fundamentals -->

A VPN places the user on the network (a routable subnet), usually through an inbound-exposed concentrator. ZTNA connects a verified user to one specific application through a broker, and the application side dials out so no inbound port is exposed.

| Aspect | VPN | ZTNA |
|---|---|---|
| Access granularity | Network or subnet | Per application |
| Inbound exposure | Concentrator listens on the internet | None: both sides connect outbound |
| Lateral movement | Possible after login | Blocked: user never gets a network route |
| Trust decision | At login, mostly | Per session, continuously |
| Scaling | Appliance capacity, hairpin traffic | Cloud broker, nearest edge |
| App visibility | App is discoverable by scanning | App is invisible (dark) to unauthorized users |

![Figure 2: VPN joins the user to a network; ZTNA brokers one application and exposes no inbound port.](assets/img/zscaler-fig2.webp)



### Q4: What is the difference between ZTNA agent-based and service-initiated (agentless/connector-based) models?

<!-- q: new=false; section=Zero Trust Fundamentals -->

**Endpoint-initiated (agent-based):** an agent on the device authenticates, checks posture and tunnels to the broker. Strong device signals, but needs a managed device. Zscaler Client Connector is this model.

**Service-initiated (agentless):** the user reaches a published app through the broker with a browser (clickless, e.g. ZPA Browser Access) and the connector at the app side opens the path. Easier for contractors and unmanaged devices, but device posture is weaker and protocols are mostly web, RDP or SSH.

In practice most platforms support both. Pair agentless access with browser isolation to control data on unmanaged devices.



### Q5: What is microsegmentation and how does it differ from VLAN or firewall zone segmentation?

<!-- q: new=false; section=Zero Trust Fundamentals -->

Microsegmentation applies policy at workload or application granularity (a single VM, container or process) instead of per subnet.

- **VLAN/zone segmentation:** coarse, based on IP and subnet, enforced at choke points; east-west traffic inside a zone is unrestricted.
- **Microsegmentation:** policy follows the workload by identity or label (not IP), enforced by host agents, hypervisor or cloud-native controls, so east-west traffic inside a subnet is also filtered.

Typical rollout: discover flows in monitor mode, group by application labels, build allow-list policies, move to enforce, and keep policy as code. The goal is to limit blast radius if one workload is compromised.

![Figure 3: Microsegmentation stops east-west spread that a flat network permits.](assets/img/zscaler-fig3.webp)



### Q6: What are the five CISA Zero Trust pillars and the maturity stages?

<!-- q: new=false; section=Zero Trust Fundamentals -->

CISA's Zero Trust Maturity Model (v2) defines five pillars: **Identity, Devices, Networks, Applications** **and Workloads, Data**. Three cross-cutting capabilities run through all of them: **Visibility and Analytics,** **Automation and Orchestration, Governance**.

Maturity stages: **Traditional, Initial, Advanced, Optimal**. Organizations score each pillar separately and progress by automating enforcement and consolidating signals. The DoD model uses seven pillars (user, device, application and workload, data, network and environment, automation and orchestration, visibility and analytics).

![Figure 4: CISA maturity model pillars and cross-cutting capabilities.](assets/img/zscaler-fig4.webp)



### Q7: What is Google BeyondCorp and why is it significant?

<!-- q: new=false; section=Zero Trust Fundamentals -->

BeyondCorp is Google's internal implementation of Zero Trust. It removed the privileged corporate network: access to applications depends on user identity and device state, not network location, and every request flows through an access proxy. It inspired commercial ZTNA products and the NIST 800-207 model.



### Q8: What are the common Zero Trust implementation challenges?

<!-- q: new=false; section=Zero Trust Fundamentals -->

- **Legacy apps and protocols** that rely on IP trust, hard-coded addresses or server-initiated connections (e.g. VoIP callbacks, some file transfer).
- **Visibility gaps:** you cannot write least-privilege policy without knowing real application flows.
- **Identity hygiene:** stale accounts, over-privileged groups, weak MFA.
- **Unmanaged and IoT/OT devices** that cannot run agents.
- **Cultural and operational change:** break/fix processes, helpdesk workflows, exception handling.
- **Tool sprawl:** multiple point products with inconsistent policy.

Approach: start with identity and the most critical apps, run in monitor mode, expand in phases, measure.



### Q9: What is the role of the Identity Provider (IdP) in Zero Trust?

<!-- q: new=false; section=Zero Trust Fundamentals -->

The IdP is the source of user identity and authentication. It provides SSO, MFA and conditional access, and passes attributes (groups, department, risk) to the enforcement platform through SAML or OIDC. Provisioning of users and groups is automated with SCIM so policy always matches the directory.

Best practice: phishing-resistant MFA (FIDO2/passkeys), short sessions for sensitive apps, step-up authentication, and risk signals (impossible travel, leaked credentials) fed from the IdP into access decisions. Examples: Microsoft Entra ID, Okta, Ping.



### Q10: How do device posture and trust fit into Zero Trust access decisions?

<!-- q: new=false; section=Zero Trust Fundamentals -->

Identity alone is not enough, because valid credentials can be used from a compromised device. Posture checks evaluate disk encryption, OS patch level, EDR running, firewall state, certificate presence, domain join and jailbreak/root status.

The platform consumes posture from its own agent or from EDR/MDM integrations (CrowdStrike, Microsoft Defender, Intune, Jamf) and uses it as a policy condition, for example: allow access to the finance app only when the device is compliant, otherwise allow only browser-isolated access.



### Q11: What are SASE and SSE? How do they differ?

<!-- q: new=false; section=Zero Trust Fundamentals -->

**SASE (Secure Access Service Edge)** is the Gartner term for converging network services (SD-WAN) and security services (SWG, CASB, ZTNA, FWaaS) delivered mostly as a cloud service.

**SSE (Security Service Edge)** is the security half of SASE: SWG, CASB and ZTNA (plus often DLP, FWaaS, DEM). Organizations can buy SSE alone and keep their existing SD-WAN, then integrate them.

Zscaler is an SSE leader (ZIA, ZPA, ZDX, data protection) and integrates with SD-WAN vendors (Cisco, Fortinet, Silver Peak/HPE Aruba, Versa, VMware and others) with automated tunnels or API-driven provisioning.

![Figure 5: SASE combines SD-WAN with the cloud security service edge.](assets/img/zscaler-fig5.webp)



### Q12: Why is Zero Trust not the same as 'no trust'? What is a trust score?

<!-- q: new=false; section=Zero Trust Fundamentals -->

Zero Trust does not mean nothing is trusted; it means trust is **earned, narrow, temporary and** **re-evaluated**. A trust or risk score combines signals (identity assurance, device posture, behaviour, location, threat intel) into a decision input. Access is not binary: policy can allow, allow with isolation, require step-up MFA, or deny, and the decision changes if the score changes mid-session.

![Figure 6: Continuous verification: authenticate, assess, authorize, monitor, adapt.](assets/img/zscaler-fig6.webp)



### Q13: How would you roll out Zero Trust in a phased approach?

<!-- q: new=false; section=Zero Trust Fundamentals -->

1. **Define the protect surface:** critical data, apps, assets and services (not the whole attack surface).

2. **Map flows:** who accesses what, from where, over which protocols.

3. **Strengthen identity:** SSO + MFA everywhere, clean up groups, enable SCIM.

4. **Replace VPN for private apps** with ZTNA, starting with a pilot group and monitor mode.

5. **Secure internet and SaaS access** with an inline proxy, TLS inspection and DLP.

6. **Segment workloads and east-west traffic.**

7. **Monitor and automate:** SIEM/SOAR, continuous posture, adaptive policy.

8. **Measure:** reduced VPN usage, reduced exposed ports, mean time to contain, policy coverage.



### Q14: Explain the Zscaler Zero Trust Exchange architecture.

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

The Zero Trust Exchange (ZTE) is Zscaler's cloud platform that sits between users/devices/workloads and the applications they access. It terminates connections, verifies identity and context, applies policy and then connects the user to the app, so the network is never trusted.

Main building blocks:

- **ZIA (Zscaler Internet Access):** secure web gateway, cloud firewall, DNS security, IPS, sandbox, CASB, DLP, browser isolation.
- **ZPA (Zscaler Private Access):** ZTNA for private applications in data centres and clouds.
- **ZDX (Zscaler Digital Experience):** end-to-end performance monitoring.
- **Data protection, workload and branch connectivity** (Cloud Connector, Branch Connector) and risk/analytics modules.

Traffic is steered to the nearest Service Edge in Zscaler's global data centres; policy follows the user wherever they connect.

![Figure 7: Zero Trust Exchange: policy applied between every user/workload and every app.](assets/img/zscaler-fig7.webp)



### Q15: What are the main Zscaler components and what does each do?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

| Component | Function |
|---|---|
| Central Authority (CA) | Control plane: holds configuration, policy, distributes it to all nodes, manages security updates. |
| ZIA Public Service Edge | Data plane proxy/firewall that inspects user traffic (formerly ZEN). |
| ZIA Private Service Edge | Optional on-prem or private-cloud Service Edge for local inspection. |
| ZPA Public Service Edge | Cloud broker that stitches client and connector tunnels. |
| ZPA Private Service Edge | On-prem broker for local, low-latency access to private apps. |
| App Connector | Lightweight VM/container near the app that makes outbound connections to ZPA. |
| Zscaler Client Connector | Endpoint agent (Windows, macOS, Linux, iOS, Android) that tunnels traffic. |
| Branch Connector / Cloud Connector | Appliances/VMs that forward branch or workload traffic. |
| NSS / Cloud NSS | Log streaming to SIEM. |
| Nanolog | Zscaler's transaction logging cluster. |



### Q16: What is the difference between ZIA and ZPA?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

**ZIA** secures user access to the **internet and SaaS** (outbound web traffic): it is an inline proxy and firewall with TLS inspection, threat prevention, URL/cloud app control and DLP.

**ZPA** gives users access to **private applications** (in a data centre, IaaS or colo) through zero trust network access, replacing VPN; the app is never exposed.

Both use the Zscaler Client Connector and share identity. A single Client Connector can carry Z-Tunnel traffic to ZIA and microtunnels to ZPA at the same time.



### Q17: What is Z-Tunnel 1.0 versus Z-Tunnel 2.0?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

- **Z-Tunnel 1.0:** HTTP CONNECT-style proxy tunnel; forwards web (ports 80/443) traffic only and relies on a PAC/proxy mechanism. Non-web traffic is not tunnelled.
- **Z-Tunnel 2.0:** a full tunnel that carries all ports and protocols (TCP, UDP, ICMP) over DTLS (with TLS fallback) to the nearest Service Edge, so the Zscaler firewall and IPS can inspect non-web traffic too and the client does not depend on PAC.

Z-Tunnel 2.0 is the modern default. Trade-off: it needs the right ports (UDP 443 for DTLS) and a firewall that allows it; the client falls back to TLS when DTLS is blocked.



### Q18: What are the traffic forwarding methods for ZIA?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

- **Zscaler Client Connector (Z-Tunnel 1.0/2.0):** user/device level, best for roaming users.
- **PAC file or explicit proxy:** browser-level forwarding to a Zscaler gateway; simple but only covers proxy-aware apps.
- **GRE tunnels:** from branch routers/firewalls to a Public Service Edge; lower overhead, supports high throughput (about 1 Gbps per tunnel in typical guidance), needs a static public IP and tunnel keepalives.
- **IPsec tunnels:** when encryption or dynamic IPs/FQDN identities are needed; lower throughput per tunnel than GRE.
- **Branch Connector:** appliance that automates tunnel creation and local policy.
- **Cloud Connector:** for workload-to-internet traffic in AWS/Azure/GCP.
- **Source IP anchoring/ZPA** for IP-restricted SaaS.

Choose by device type (managed endpoint, router, workload), required throughput and how traffic identity (user vs location) should be applied.

![Figure 8: How different traffic sources reach the nearest ZIA Service Edge.](assets/img/zscaler-fig8.webp)



### Q19: What is a Location in Zscaler and why does it matter?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

A **Location** represents a traffic source (an office, a data centre, or a group of roaming users) defined by its public gateway IP, VPN credentials (FQDN/PSK) or both. Policies, bandwidth control, authentication settings and reporting can all be applied per location.

**Sub-locations** carve a location into segments (e.g. guest Wi-Fi vs corporate) by internal IP range, so different policy and auth requirements apply. There are default groups such as Road Warrior (roaming Client Connector users) and Corporate user traffic. Without a location, Zscaler cannot identify the source of IP-based tunnels and will drop or tag the traffic as unknown.



### Q20: How do users authenticate to ZIA?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

ZIA supports multiple methods, often combined:

- **SAML 2.0 SSO** with an IdP (Entra ID, Okta, Ping): most common; the user is redirected to the IdP and gets a Zscaler cookie.
- **SCIM/LDAP/ADFS provisioning** for users and groups.
- **Kerberos** for transparent authentication in domain environments.
- **Surrogate IP:** after one authentication the IP is mapped to the user for a configured time, used for non-browser traffic and devices that cannot authenticate.
- **Client Connector** presents the user identity automatically, so no browser redirect is needed.
- **Hosted DB / guest** and **form-based auth** for unmanaged guests.

Unauthenticated traffic can be allowed by location (e.g. IoT) or blocked.



### Q21: How does SSL/TLS inspection work in ZIA and what are the operational considerations?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

ZIA acts as a TLS proxy: the client sees a certificate minted on the fly and signed by a CA it trusts (Zscaler default or your own intermediate), while Zscaler opens a second TLS session to the real server and validates its certificate. Plaintext is inspected for malware, DLP, URL and cloud app policy, then re-encrypted.

Operational considerations:

- Deploy the root/intermediate CA to all endpoints (GPO, MDM) and to non-browser trust stores (Java, Python, Git, curl).
- Build **bypass rules** for apps that use certificate pinning, mutual TLS, or categories with privacy/legal requirements (health, banking).
- Block or warn on untrusted server certificates and old TLS versions.
- Plan for TLS 1.3 and QUIC (block QUIC UDP/443 to force fallback to inspectable TCP).
- Monitor performance and bypass logs; exempt rather than disable when troubleshooting.

![Figure 9: TLS proxying: two sessions with inspection in the middle.](assets/img/zscaler-fig9.webp)



### Q22: What threat protection capabilities does ZIA provide?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

- **Advanced Threat Protection (ATP):** blocks known malicious URLs, botnet command-and-control, phishing, cross-site scripting and risky content.
- **Antivirus/anti-spyware** inline scanning.
- **Cloud Sandbox:** unknown files are detonated; patient-zero protection can hold the file until a verdict arrives.
- **Cloud IPS and Cloud Firewall:** signature-based IPS with full port/protocol visibility.
- **DNS security:** DNS filtering, DNS tunnelling detection, DoH controls.
- **Browser isolation (Cloud Browser Isolation):** renders risky or uncategorized sites in a remote container and streams pixels.
- **AI/ML classifiers** and threat intelligence from ThreatLabz.

![Figure 10: Conceptual single-pass inspection pipeline in ZIA.](assets/img/zscaler-fig10.webp)



### Q23: What is Zscaler Cloud Browser Isolation and when would you use it?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

Cloud Browser Isolation renders web content in a disposable container in the cloud and sends only safe pixel streams to the user. Malicious code never reaches the endpoint.

Use cases: uncategorized/risky sites, high-risk users (executives, finance), unmanaged or BYOD access to SaaS and private apps (with copy/paste, upload/download and print restrictions), and preventing data exfiltration through web apps. In ZIA it is applied through isolation policy; in ZPA through an isolation policy for browser access.



### Q24: Explain Zscaler DLP and CASB capabilities.

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

**DLP:** inline inspection of web uploads, SaaS traffic and email content against dictionaries (PCI, PII, custom), engines (regex, EDM exact data match, IDM indexed document match, OCR for images). Actions are allow, block, quarantine, notify or require justification. Data can be inspected in-transit; Zscaler also offers endpoint DLP.

**CASB:** inline (via ZIA) controls tenant restrictions and activity-level control (e.g. allow view, block upload to personal OneDrive) plus **out-of-band (API)** scanning of SaaS data at rest (Microsoft 365, Google Workspace, Box, Salesforce) for oversharing, malware and compliance, with shadow IT discovery.



### Q25: How does Zscaler enforce tenant restrictions for SaaS?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

ZIA inserts tenant-restriction headers (for Microsoft 365, Google Workspace, Slack, Dropbox and others) into requests going to the SaaS provider. The provider then only permits sign-in to the corporate tenant and rejects personal or other tenants. This prevents data from being copied to personal accounts from managed devices. It needs TLS inspection for the SaaS domains so the header can be injected.



### Q26: What is ZDX and how does it work?

<!-- q: new=false; section=Zscaler Architecture and Core Services -->

Zscaler Digital Experience (ZDX) measures the user's real application experience by probing the entire path. The Client Connector runs **web probes** (HTTP timings: DNS, TCP connect, TLS, time to first byte, fetch) and **Cloud Path probes** (hop-by-hop latency/loss from device through ISP, Zscaler edge and to the app), plus device metrics (CPU, memory, Wi-Fi signal).

A **ZDX score (0-100)** aggregates this per user, application and location; scores below roughly 34 are Poor, up to about 65 Okay, above that Good. Correlated drill-down separates device, local network, ISP, Zscaler or application issues, which speeds helpdesk triage and reduces blame-shifting. ZDX also supports synthetic probes, alerts and call quality for Teams/Zoom.

![Figure 11: ZDX probes each hop between device and application.](assets/img/zscaler-fig11.webp)



### Q27: Walk through how a ZPA connection is established.

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

1. The **App Connector** (near the app) makes an outbound TLS connection to the ZPA cloud and stays

connected; no inbound firewall rule is required.

2. The user's **Client Connector** authenticates through the IdP (SAML) and reports device posture.

3. When the user requests an app, the client sends the request to the ZPA **Central Authority**/Service

Edge, which evaluates access policy and selects the best Service Edge and App Connector (by location, health, latency).

4. The client opens a mutual-TLS connection to the chosen **Service Edge (broker)**.

5. The broker tells the Connector, which connects to the app.

6. The broker **stitches** the client and connector tunnels into an end-to-end **microtunnel** per application.

The user never gets an IP route to the network, and the app is never exposed on the internet.

![Figure 12: ZPA connection sequence: both sides dial out and the broker stitches them.](assets/img/zscaler-fig12.webp)



### Q28: What are the main ZPA configuration objects?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

- **Application Segment:** the app definition: FQDNs/IPs/wildcards, ports and protocol (TCP/UDP).
- **Segment Group:** logical collection of application segments used in policy.
- **Server Group:** links application segments to App Connector Groups (and optionally to dynamic discovery).
- **App Connector Group:** connectors placed together (a site/VPC); can have location, version and upgrade settings.
- **Access Policy:** who (IdP users/groups, SAML attributes, SCIM), what (segments), conditions (posture, trusted network, country, client type) and action (allow, deny).
- **Timeout, Client Forwarding, Isolation and Inspection policies** (see below).
- **Provisioning key:** used to enroll connectors.

![Figure 13: ZPA configuration chain from application segment to connector group.](assets/img/zscaler-fig13.webp)



### Q29: How does ZPA handle DNS and what are synthetic IPs?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

For an application segment defined by FQDN, the Client Connector intercepts the DNS query and returns a **synthetic IP** from a reserved range (by default 100.64.0.0/10) so the OS sends the traffic into the tunnel. The real name resolution is done by the **App Connector** inside the private network using the corporate DNS, so internal-only names resolve correctly and the DNS answer is never exposed externally.

Implications: wildcard segments need care, split DNS conflicts with local resolvers must be avoided, and apps that hard-code IPs need IP-based segments (or IP-to-FQDN mapping). Check that the synthetic range does not overlap with local networks.



### Q30: What is the ZPA Client Forwarding Policy?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

It decides how the Client Connector treats traffic from the user device:

- **Bypass ZPA:** send directly (used when the user is on the corporate network and has a direct path).
- **Only forward allowed applications:** tunnel only traffic for app segments the user has access to.
- **Forward all:** capture all matching traffic for ZPA evaluation.

It is commonly combined with **Trusted Networks** so on-prem users go directly to local apps while remote users go through ZPA, and with the **Private Service Edge** for local brokering.



### Q31: What is the ZPA Timeout Policy?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

Timeout policy controls **session reauthentication** (how often the user must re-authenticate to reach an app) and **idle timeout** (how long an idle microtunnel stays open). Examples: re-authenticate every 10 hours for general apps but every 30 minutes for admin tools; drop idle connections after 20 minutes. It is a key control for continuous verification and for limiting a stolen session.



### Q32: What is the difference between ZPA Public Service Edge and Private Service Edge?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

The **Public Service Edge** is Zscaler's cloud broker; traffic from remote users goes to the nearest one. The **Private Service Edge** is deployed on-prem or in a private cloud and brokers connections locally for users in the same site (and optionally remote users), so the traffic between the client and connector does not leave the site. Use it for latency-sensitive apps, data-residency needs and branch users who would otherwise hairpin through the cloud. If it is unavailable, the client can fail over to the public edge.



### Q33: What is ZPA Browser Access and Privileged Remote Access (PRA)?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

**Browser Access** lets users reach web applications through a browser without installing the Client Connector, using a vanity domain and a Zscaler-hosted login; useful for contractors, partners and BYOD. It can be combined with isolation.

**Privileged Remote Access** provides clientless, brokered RDP, SSH and VNC to servers for admins and third parties, with session recording, credential vaulting/injection, just-in-time approval and shared sessions, replacing jump hosts and PAM VPN access.



### Q34: What is ZPA AppProtection (Inspection policy)?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

AppProtection inspects ZPA application traffic inline for web attacks (OWASP Top 10 style: SQL injection, XSS, command injection, protocol violations) using predefined and custom controls, with actions Pass, Block or Redirect. It protects internal web apps from compromised or malicious authenticated users and from unpatched vulnerabilities. Requires TLS inspection for the app traffic (a certificate for the app domain).



### Q35: How do you troubleshoot a user who cannot reach a ZPA application?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

Work from the user outward:

1. **Client Connector:** is it signed in, ZPA service 'Connected', correct app profile, posture compliant?

Review the client logs and ZPA tray status.

2. **Policy:** use ZPA user-activity/diagnostics to see which access policy matched (or 'no policy matched')

and whether a posture/SAML condition failed.

3. **App segment:** correct FQDN/IP and port? Overlap or precedence with another segment?

4. **DNS:** does the synthetic IP resolve and can the connector resolve the real name?

5. **App Connector:** healthy, enrolled, latest version, outbound 443 to ZPA allowed, can reach app IP/port

(test with telnet/curl from the connector).

6. **Network:** firewall/proxy in front of the connector, MTU, UDP blocked.

7. **Logs:** ZPA User Status, User Activity and App Connector logs (via LSS) show the failure reason (e.g. no

connector available, connection refused, policy deny).



### Q36: How do you design App Connector high availability and sizing?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

Deploy **at least two App Connectors per group** in each site/VPC, spread across availability zones. ZPA load-balances and fails over automatically since all connectors in a group are active. Size by concurrent connections and throughput (vendor sizing guidance depends on VM size and traffic mix; scale out rather than up). Place connectors with low latency to the app and DNS servers, keep them on the latest version with auto-upgrade windows, and use separate connector groups for different environments (prod, dev, DMZ) to limit blast radius.



### Q37: How does ZPA differ from legacy VPN in terms of security and performance?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

**Security:** no inbound ports or public IP for apps, per-app authorization, mutual TLS, device posture, no lateral movement, and traffic is inspectable. **Performance:** users connect to the nearest of Zscaler's global edges and the cloud picks an efficient path to the connector instead of hairpinning through a central VPN concentrator; capacity scales elastically. **Operations:** policy is centralized, no VPN client profile and concentrator licensing per site.



### Q38: What is Zscaler Source IP Anchoring?

<!-- q: new=false; section=Zscaler Private Access (ZPA) Deep Dive -->

Some SaaS and partner services only accept traffic from a fixed corporate IP. **Source IP Anchoring** routes selected ZIA traffic through ZPA to an App Connector at a site with a known egress IP, so the destination sees the corporate address. It lets you keep IP allow-listing for those apps while users are remote, without sending all traffic through the data centre.



### Q39: What are the typical Zscaler deployment steps for a new organization?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

1. Provision the tenant and configure **authentication** (SAML IdP, SCIM provisioning for users/groups).

2. Create **locations** and traffic forwarding (GRE/IPsec/Branch Connector for sites; Client Connector for

users).

3. Build baseline **policies**: SSL inspection (with bypass list), URL/cloud app control, firewall, ATP, sandbox,

DNS, DLP in monitor mode first.

4. Roll out **Client Connector** via MDM/GPO with app profiles, trusted networks and fail-open/fail-closed

settings.

5. Define **ZPA** segments, connector groups and access policy in phases; run pilot, then retire VPN.

6. Enable **logging** to SIEM (Cloud NSS), set up ZDX probes, alerts and dashboards.

7. Tune, move from monitor to block, and document break-glass procedures.



### Q40: What is the difference between Zscaler fail-open and fail-closed for Client Connector?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

When the client cannot reach Zscaler (captive portal, tunnel failure, service outage):

- **Fail-open:** the client allows traffic to go direct to the internet, favouring availability, but traffic is unprotected.
- **Fail-closed:** the client blocks traffic until the tunnel is restored (with options such as captive portal grace time or allowing specific hosts), favouring security.

Choose per user group: fail-closed for high-risk or regulated users, fail-open for general productivity with short timeouts; combine with an exception for captive portal and a policy to restore protection quickly.



### Q41: What are Trusted Networks in Client Connector?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

Trusted Network criteria (DNS server, DNS search domain, network adapter subnet, default gateway, public SSID, or a hostname-to-IP resolution) let the client detect that it is on the corporate network. Based on this, app profiles can behave differently: for example use a direct path, switch the tunnel mode, or bypass ZPA for local apps. Combine multiple criteria to reduce spoofing risk.



### Q42: How would you secure IoT and OT devices with Zscaler?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

Agents cannot run on IoT/OT. Use **Branch Connector or tunnels from the site** for traffic inspection, **device discovery and classification** (Zscaler IoT) to identify and profile devices, then **segment by** **device type** with policy (only allowed cloud destinations and protocols), block risky internet categories, and use **ZPA with a connector or Privileged Remote Access** for vendor/admin access to OT instead of VPN. Zero Trust Segmentation (from Airgap Networks) addresses east-west control inside the plant/campus network.



### Q43: What is Zscaler Workload Communications and how is it different from user traffic?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

Workload traffic (VM/container to internet or between clouds) cannot authenticate like a user, so identity is based on the **workload** (cloud metadata, tags, VPC). A **Cloud Connector** in the VPC/VNet sends outbound internet traffic to ZIA for inspection and enables secure workload-to-workload, cloud-to-cloud and on-prem-to-cloud connectivity through ZPA-style microtunnels, avoiding VPN meshes and open inbound security groups. Policy is attached to workload groups rather than IP addresses.



### Q44: What is Zscaler Risk360 and Posture Control?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

**Risk360** quantifies cyber risk by combining Zscaler telemetry and external data into a score across the attack kill chain (external attack surface, compromise, lateral propagation, data loss), with financial exposure modelling and board-ready reporting and recommended mitigations.

**Posture Control (CNAPP)** covers cloud security posture management, workload and container vulnerability scanning, IaC scanning, entitlement/CIEM analysis and data security posture in AWS, Azure and GCP, with risk correlation. Product names and packaging evolve, so always verify against current Zscaler documentation.



### Q45: How does Zscaler integrate with SD-WAN?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

Typical integration patterns:

- **Automated IPsec/GRE tunnels** created by the SD-WAN controller (Cisco Catalyst SD-WAN, Fortinet, Versa, HPE Aruba, VMware/Broadcom, Palo Alto Prisma SD-WAN and others) using Zscaler APIs, with primary/secondary tunnels to nearby Service Edges.
- **Zscaler Branch Connector** deployed in place of or alongside the SD-WAN edge for local breakout.
- Traffic steering rules: send internet/SaaS to ZIA, keep private traffic on SD-WAN underlay, and use ZPA for user-to-app.

Design points: tunnel health checks and failover, MTU/MSS (IPsec/GRE overhead), source IP identification via location, and bandwidth control per location.



### Q46: How do you handle MTU and MSS issues with Zscaler tunnels?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

GRE and IPsec add overhead (GRE about 24 bytes; IPsec ESP more, varying with algorithm and NAT-T). Without adjustment, large packets are fragmented or dropped (often seen as hanging web pages or stalled uploads). Solutions: set tunnel interface MTU around 1400 on the branch device, clamp TCP MSS (e.g. 1360), allow ICMP 'fragmentation needed' messages, and prefer Z-Tunnel 2.0 for endpoints, where the client adjusts MTU itself.



### Q47: What logging and SIEM integration options does Zscaler provide?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

- **Nanolog Streaming Service (NSS):** on-prem VM streaming web, firewall, DNS and other logs to SIEM over TCP in configurable formats.
- **Cloud NSS:** cloud-to-cloud streaming over HTTPS to Splunk, Microsoft Sentinel, Datadog, Google SecOps, Sumo Logic and others without VMs.
- **Log Streaming Service (LSS)** for ZPA user, app and connector logs.
- **APIs** for configuration automation and event retrieval, and the Terraform provider for infrastructure as code.

Retention of full logs is limited in the console, so stream to SIEM for investigation and compliance.



### Q48: How can Zscaler configuration be automated?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

Use the **OneAPI / ZIA and ZPA REST APIs** (OAuth 2.0 client credentials) and the **Terraform provider** (zscaler/zia, zscaler/zpa) to manage locations, rule sets, application segments and policies as code, with change review in Git and drift detection. Keep an activation step in mind: ZIA changes are staged and must be activated. Use separate tenants or tagging for dev/test and require approval workflows for policy changes.



### Q49: What are the common reasons a website breaks with Zscaler and how do you troubleshoot it?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

- **SSL inspection:** pinned certificates, mutual TLS, unsupported ciphers; fix with an inspection bypass or by trusting the CA.
- **URL/cloud app rule blocking** a dependency domain; check the Web Insights log for the blocked URL and rule name.
- **Authentication loop** for non-browser or IP-based sessions; use surrogate IP or bypass authentication for that app.
- **Sandbox hold** on downloaded files; check sandbox policy and file types.
- **Firewall/IPS** blocking a port or signature; **QUIC** not falling back.
- **IP reputation / geo restrictions** where the site rejects Zscaler egress IPs; use Source IP Anchoring or a dedicated egress IP.

Method: reproduce, review insights logs by user, use the browser's developer tools, then test with a temporary bypass to confirm the cause.



### Q50: How would you migrate from an on-prem proxy and VPN to Zscaler with minimal disruption?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

Run both in parallel and migrate in waves: pilot IT group first; mirror policies from the legacy proxy (URL categories, exceptions); deploy Client Connector in monitor-only or log-only mode; validate SSL inspection with a broad bypass list then shrink it; migrate private apps to ZPA application by application using a discovery tool (ZPA app discovery) and keep VPN as fallback; communicate to users, train the helpdesk with a runbook; define rollback per wave; decommission VPN only when usage reaches zero and logs confirm no remaining flows.



### Q51: What are the latest trends in the Zero Trust and SSE market that a candidate should know?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

- **AI-powered security operations:** AI/ML for detection and policy recommendations; AI assistants in consoles.
- **Securing generative AI usage:** shadow-AI discovery, prompt/response DLP, controls for sanctioned vs unsanctioned AI apps, and protection for AI models and agents (the vendor space has seen acquisitions here).
- **Convergence of SSE with managed detection and response (MDR)** and data security (DSPM).
- **Identity-first security** and ITDR (identity threat detection and response), passkeys.
- **Zero Trust for branch, OT and workloads** (segmentation without agents).
- **Digital experience as a security/operations tool**, tying ZDX with SOC.
- **Post-quantum readiness** and TLS 1.3/ECH impacts on inspection.
- **Single-vendor SASE** vs best-of-breed integration.

Be ready to give an opinion with evidence from your own experience rather than listing buzzwords.



### Q52: How does encrypted ClientHello (ECH) and TLS 1.3 affect inspection in a Zero Trust proxy?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

TLS 1.3 encrypts more of the handshake (certificates), so passive devices lose visibility; an inline TLS proxy that terminates the session still works because it is a legitimate endpoint. **ECH** hides the SNI, which many filters rely on; proxies handle it by controlling DNS (blocking HTTPS/SVCB ECH records or resolving DNS themselves), by terminating TLS, or by blocking ECH-using destinations. For endpoints, forcing DNS through the Zero Trust platform and blocking DoH to unmanaged resolvers keeps policy enforceable.



### Q53: How do you measure the success of a Zero Trust programme?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

Use measurable outcomes: percentage of apps behind ZTNA, VPN users and open inbound ports eliminated, MFA coverage, device compliance rate, mean time to detect and contain, number of lateral-movement paths, policy coverage with least privilege, user experience scores (ZDX), helpdesk tickets, and audit findings. Track maturity by CISA pillar and review quarterly.



### Q54: What is the shared responsibility between Zscaler and the customer?

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

Zscaler operates the cloud platform (availability, patching of the service, data-centre security, global edge, certifications). The customer owns identity and group hygiene, policy design, endpoint deployment and configuration, certificate trust, log monitoring, connector patching/infrastructure (App Connector VMs), incident response and compliance mapping. A misconfigured bypass or a stale policy is a customer risk, not a platform failure.



### Q55: Compare Zscaler with other SSE vendors at a conceptual level.

<!-- q: new=false; section=Advanced, Operations and Current Topics -->

Zscaler is a **cloud-native, proxy-architecture** SSE: all traffic terminates at its global edge (single-pass inspection). Palo Alto Prisma Access, Netskope, Cloudflare One, Cisco Secure Access, Microsoft Entra Internet/Private Access and Fortinet FortiSASE take different approaches (firewall-heritage stack, data-centric CASB heritage, network-edge heritage, ecosystem integration). Evaluate on: inspection capacity and latency, number and proximity of edges, ZTNA depth, DLP/CASB quality, SD-WAN integration, management simplicity, price and the existing ecosystem. Avoid claiming absolute superiority; use your own testing criteria.




### Q56: How do you construct and order ZIA policy so it is predictable, and in what order does the engine evaluate it?

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Answer:** ZIA does not have a single rulebase. Each control (URL & Cloud App Control, SSL Inspection, Malware/Advanced Threat, Sandbox, DLP, Cloud Firewall, DNS Control, Bandwidth Control and so on) has its own ordered rule list. Within a list, rules are evaluated **top-down, first match wins**; across controls, a transaction passes through several engines and the strictest verdict generally applies (a block from any engine ends the transaction).

**Architecture perspective:** think of the path as a pipeline: identify the user and location, decide whether to decrypt, apply access controls (URL, cloud app, firewall/DNS for non-web), inspect content (malware, sandbox, DLP), then log. Decryption decisions are made first, because every content engine depends on plaintext.

:::accuracy
The exact inter-engine order and the way allow/block verdicts combine differ between control types and have changed across releases. Verify the current processing order in Zscaler's help portal before you justify a design on it, and confirm behaviour with the **Policy Test**/URL lookup tools and log fields (rule name, action, reason) rather than assumption.
:::

**Best practices**

- Use criteria in order of specificity: narrow user/group/location exceptions at the top, broad defaults at the bottom.
- Name rules by intent and ticket (`BLOCK-Gambling-All`, `ALLOW-Dev-GitHub-CHG1234`), and keep an explicit default rule at the bottom of each list.
- Prefer groups, locations and URL categories over per-user rules; keep custom categories small and documented.
- Use **Rule Labels** and **Rule Order** reviews as part of change control (see Q82).

**Common mistakes**

- Adding an allow rule above a block and forgetting it also matches unintended users.
- Exempting a URL category from SSL inspection and then wondering why DLP or sandbox never fires.
- Overlapping time/quotas rules that make the "matched rule" in the log surprising.

**Follow-up questions:** How do you prove which rule matched? (Web Insights log: rule name and action fields.) How do you stage a new rule? (Create it in monitor/allow-with-caution mode for a pilot group first.)



### Q57: What does ZIA DNS Control provide and how would you design its policy?

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Answer:** DNS Control (part of the Cloud Firewall feature set) inspects and filters DNS requests that traverse Zscaler, independent of the HTTP proxy. Rules match on user/group/location, **requested domain or domain category**, **DNS record type**, and the **resolved IP/category**, and can **allow, block (with a chosen response such as NXDOMAIN or a sinkhole address), or redirect** the request to a specific **DNS gateway** (a customer-defined primary/secondary resolver pair, for example your internal resolvers for corporate domains).

**Capabilities to name in an interview**

- **Category filtering** of newly registered domains, parked/malicious domains, DGA-looking names.
- **DNS tunnelling and exfiltration detection** (high-entropy labels, TXT-heavy traffic, known tunnelling tools).
- **DoH/DoT control**: DNS over HTTPS appears as web traffic to well-known resolvers; control it with the "DNS over HTTPS" application/category in URL or cloud-app policy, and block DoT (TCP 853) in the firewall so clients cannot bypass inspected DNS.
- **Redirect to internal resolvers** for split DNS (corporate zones to your DNS, everything else to Zscaler's resolver).

**Design considerations**

- DNS Control only sees DNS that reaches Zscaler: clients using a local resolver via a bypass, or a tunnel that excludes UDP/TCP 53, are not covered.
- Block outbound 53/853 from endpoints to anything except sanctioned resolvers so rules cannot be sidestepped.
- Log DNS to your SIEM; DNS logs are the best early indicator of C2 and tunnelling.

:::accuracy
Rule field names, response actions and licensing tiers (Standard vs Advanced Cloud Firewall) vary by release. Validate the exact options in the admin portal.
:::

**Follow-up:** How does this differ from an RPZ on your own resolvers? (Zscaler policy follows the user off-network; RPZ only protects clients that use your resolver.)



### Q58: In ZIA, who performs the DNS resolution for proxied versus tunnelled traffic, and why does it matter for CDN and geo-based content?

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Answer:** It depends on the forwarding method.

| Method | Who resolves the destination name | Consequence |
|---|---|---|
| Explicit proxy (PAC/browser proxy, Z-Tunnel 1.0) | The **Zscaler Enforcement Node (ZEN)**: the client sends the hostname in the HTTP `CONNECT`/`Host` and does no DNS for the destination. | CDN and geo-DNS answers are based on the ZEN's location (good). Internal-only names are not resolvable. |
| GRE/IPsec tunnel, Z-Tunnel 2.0 (transparent) | The **client** resolves the name with its local resolver, then sends packets to the IP; the ZEN may re-resolve for SNI/Host consistency. | The CDN picks an edge for the **resolver's** location. A distant or public resolver (8.8.8.8, ISP resolver in another region) can send users to a poor edge. |

**Architecture perspective:** with transparent forwarding, the quality of CDN steering is decided by where the **client's recursive resolver** sits and whether it supports **EDNS Client Subnet**. Hybrid users on a home ISP resolver are normally fine; users forced through a distant corporate resolver over VPN are not.

**Troubleshooting**

- Compare `nslookup cdn.example.com` (client) with the IP shown in the Zscaler log and ask whether the edge is geographically sensible.
- Use `https://ip.zscaler.com` to confirm which ZEN is serving the user.
- If an app breaks only through the tunnel, check whether the ZEN resolved a different IP from the client (geo-restricted or split-horizon names).

**Best practice:** give branch and remote users nearby resolvers (or ZIA's own DNS service where policy permits), avoid hair-pinning DNS through a central data centre, and keep DNS Control in the path (Q57).



### Q59: How do you design an enterprise PAC file for Zscaler?

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Answer:** A PAC file tells browsers (and proxy-aware apps) when to use the Zscaler gateway and when to go **DIRECT**. Zscaler can host PAC files and substitutes macros for the best gateway for the user's location, which gives geo-aware primary/secondary ZENs without hard-coding addresses.

```javascript
function FindProxyForURL(url, host) {
  // 1. Cheap string checks first (no DNS lookups)
  if (isPlainHostName(host) ||
      dnsDomainIs(host, ".corp.example.com") ||
      shExpMatch(host, "*.intranet.example.com"))
    return "DIRECT";

  // 2. Private ranges only if the host is already an IP literal
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) &&
      (isInNet(host, "10.0.0.0", "255.0.0.0") ||
       isInNet(host, "172.16.0.0", "255.240.0.0") ||
       isInNet(host, "192.168.0.0", "255.255.0.0")))
    return "DIRECT";

  // 3. Everything else to Zscaler: primary, secondary, then (optionally) DIRECT
  return "PROXY ${GATEWAY}:80; PROXY ${SECONDARY_GATEWAY}:80; DIRECT";
}
```

:::accuracy
`${GATEWAY}` and `${SECONDARY_GATEWAY}` are macros used in Zscaler-hosted PAC files; other macros (for example for fixed-IP gateways) exist. Confirm the current macro names and the recommended template in Zscaler's PAC documentation before deploying.
:::

**Design considerations**

- **Avoid `dnsResolve()` and `isInNet(hostname, ...)`** on every request: each call forces a synchronous DNS lookup and slows page loads.
- The trailing `DIRECT` is **fail-open**: if both ZENs are unreachable the browser goes straight to the internet. Remove it for fail-closed (and accept an outage during Zscaler incidents).
- Keep the bypass list short and justified; every bypass is an uninspected path.
- PAC only covers proxy-aware HTTP/S; non-web traffic needs tunnels or Client Connector (Q18).

**Common mistakes:** pointing PAC at a hard-coded ZEN, letting the file grow to hundreds of lines of exceptions, and testing only in one browser (browsers cache PAC results and differ in `isInNet` behaviour).



### Q60: Compare GRE and IPsec tunnels from a branch to ZIA. When would you choose each?

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

| Aspect | GRE | IPsec |
|---|---|---|
| Encryption | None (traffic is HTTPS/inspected at the ZEN anyway) | Yes (ESP); a NULL-encryption option exists for lower overhead |
| Typical per-tunnel throughput guidance | About **1 Gbps** | About **400 Mbps** |
| Overhead / CPU | Low | Higher (crypto, IKE state) |
| Source IP requirement | **Static public IP** at the branch | Static IP, or FQDN/UFQDN identity for dynamic IPs |
| Device support | Most routers/SD-WAN edges | Wider (firewalls, ISP-provided CPE, cloud gateways) |
| Failure detection | Needs probes/tracking at the branch | IKE DPD plus tracking |

:::accuracy
The 1 Gbps and 400 Mbps figures are widely quoted guidance, not guarantees. They depend on packet size, platform and Zscaler release. Verify current per-tunnel limits and supported IKE/cipher options in Zscaler's documentation.
:::

**Decision guide**

- Choose **GRE** for sites with static IPs and capable routers: simplest, cheapest, highest throughput per tunnel.
- Choose **IPsec** when the source IP is dynamic, the edge device only supports IPsec, or policy requires encryption on the wire between branch and ZEN.
- For more than one tunnel's worth of bandwidth, use **multiple tunnels and sub-locations** with traffic split deterministically (by source subnet). Per-flow ECMP across tunnels is not a supported way to aggregate bandwidth because a single TCP flow must stay on one tunnel and asymmetric return paths break inspection.

**Follow-up:** How would you send a branch's guest and corporate traffic through different policies? (Sub-locations by internal subnet; see Q66.)



### Q61: Walk through a resilient branch-to-ZIA tunnel design, including MTU/MSS, failover and verification.

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Architecture perspective:** each branch builds a **primary tunnel to the nearest ZEN** and a **secondary tunnel to a different ZEN or data centre**. Routing/PBR sends internet-bound traffic into the primary tunnel and fails over when tracking declares it down. Everything for the ZEN's own addresses must be routed via the underlay, not into the tunnel (otherwise recursion).

**Configuration (skeleton only)**

This is a **generic Cisco IOS-XE-style skeleton**, not a validated Zscaler config. Use Zscaler's published guide for your exact platform and release for tunnel addressing, health-check method and the required internal IP ranges.

```
! SKELETON - follow Zscaler's platform guide
interface Tunnel100
 description ZIA-PRIMARY
 ip address <tunnel-ip> <mask>
 tunnel source <wan-interface>
 tunnel destination <primary-ZEN-VIP>
 ip mtu 1400
 ip tcp adjust-mss 1360
!
interface Tunnel101
 description ZIA-SECONDARY
 ip address <tunnel-ip-2> <mask>
 tunnel source <wan-interface>
 tunnel destination <secondary-ZEN-VIP>
 ip mtu 1400
 ip tcp adjust-mss 1360
```

**Design considerations**

- **MTU/MSS:** GRE adds 24 bytes (20 IP + 4 GRE) and IPsec more; ~1400/1360 gives headroom. See Q46.
- **Health:** track reachability (IP SLA/probe through the tunnel to a Zscaler health target or via the router's tunnel keepalive if the platform supports it) and withdraw the primary on failure.
- **Return path symmetry:** return traffic arrives through the same tunnel; do not NAT the branch twice in ways that change the source.
- **Only web and firewall-inspectable traffic** should enter the tunnel; exclude DC-bound and cloud-direct flows.

**Verification:** from a branch host open `https://ip.zscaler.com` (shows the ZEN and cloud), run a continuous ping/HTTP test through each tunnel, and failover-test in a maintenance window.

**Common mistakes:** pointing the secondary at the same ZEN, routing the ZEN VIP into the tunnel, and forgetting MSS clamping (symptom: some sites hang after TLS handshake).



### Q62: How do you handle QUIC/HTTP-3, certificate pinning and mutual-TLS applications in a ZIA deployment?

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Answer:** ZIA's inspection is built on TCP-based TLS proxying. These three cases defeat or bypass it unless you plan for them.

**QUIC / HTTP-3 (UDP 443)**

- Browsers prefer QUIC to Google, YouTube, Meta and many CDNs. Because it is not inspected, it either bypasses controls or is dropped inconsistently.
- Standard approach: **block UDP 443 (and 80)** with a Cloud Firewall rule so clients fall back to TCP/TLS, and in managed browsers also set policy such as Chrome's `QuicAllowed=false`.
- Check the log: "blocked QUIC" hits are expected during rollout, not an incident.

**Certificate pinning**

- Apps that pin the server certificate reject Zscaler's re-signed certificate (mobile banking, some update clients, security tools).
- Fix: add the app's domains to an **SSL inspection bypass** rule, scoped narrowly, and still apply URL/category/firewall policy to the connection.

**Mutual TLS (client certificates)**

- ZIA cannot present the client's private key to the origin; the second TLS leg fails. Bypass inspection for those hosts and, where policy demands, restrict by destination IP/FQDN and user.

**Best practices**

- Maintain a living **SSL bypass register** with owner, reason and review date.
- Prefer category-based bypass for privacy classes (health, financial) rather than domain lists.
- Monitor "SSL inspection bypass" and "SSL handshake failure" logs weekly.

**Follow-up:** How does ECH (Encrypted ClientHello) change this? See Q52.



### Q63: What is a sound strategy for Microsoft 365 and Teams traffic with ZIA?

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Answer:** Microsoft publishes endpoint categories (**Optimize**, **Allow**, **Default**) and recommends sending the small **Optimize** set (core Exchange Online, SharePoint/OneDrive and Teams media) directly or through a minimal-latency path, not through a traditional proxy, while Default and most Allow traffic can be proxied and inspected normally.

**Architecture perspective**

- Teams **media** (UDP 3478-3481 plus 443 fallback) is latency- and jitter-sensitive and rides UDP; classic explicit-proxy forwarding handles only HTTP/S.
- With **Client Connector in Z-Tunnel 2.0**, UDP can traverse Zscaler (DTLS), so media does not have to be bypassed, but many organisations still bypass the Optimize category for the best experience.
- Zscaler provides a **recommended Microsoft 365 policy set** (bypass lists maintained from Microsoft's endpoint feed). Use it instead of hand-built lists.

**Design considerations**

- Decide per category: inspect (DLP, tenant restrictions per Q25) versus bypass (performance). Document the risk of bypassed paths.
- Keep tenant restriction headers for Default/Allow traffic so personal Microsoft accounts are blocked.
- Use **ZDX** Microsoft 365 and Teams probes to prove the experience before and after.

**Common mistakes**

- Hard-coding Microsoft IP ranges (they change; automate from Microsoft's published feed).
- Bypassing all `*.microsoft.com`, which also bypasses a lot of non-Optimize traffic.
- Ignoring that SD-WAN local-breakout and Zscaler policies can fight each other for the same flow (Q45).



### Q64: How do you design Cloud Sandbox and Advanced Threat Protection policy without hurting productivity?

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Answer:** **Advanced Threat Protection (ATP)** blocks known-bad content in line (malicious and phishing URLs, botnet/C2 callbacks, cryptomining, risky protocols, suspicious active content). **Cloud Sandbox** detonates **unknown** files in a virtual environment and returns a verdict. They are complementary: ATP handles what is already known; the sandbox handles what is not.

**Sandbox policy design**

| Decision | Typical choice |
|---|---|
| File types | Executables, scripts, Office, PDF, archives, installers (start broad, narrow on false positives) |
| First-time-seen unknown files | **Quarantine until verdict** for high-risk groups (finance, admins, help desk); **allow and scan** (detect after the fact) for latency-sensitive groups |
| Exceptions | Software-deployment servers and known-good vendor domains via a narrow URL-category or hash allow list |
| Password-protected archives | Block or quarantine, or prompt for the password where supported |

**Prerequisites and constraints**

- **SSL inspection must cover the download source**, otherwise the sandbox only sees HTTP and clear-text.
- Detonation adds delay (seconds to minutes); communicate it to users and tune file size limits.
- Retroactive detection: a file allowed earlier and later convicted generates an incident, so tie sandbox alerts to your SOC and EDR for host cleanup.

**Best practices:** pilot in "allow and scan", review verdicts for two weeks, then move high-risk groups to quarantine. Use hash allow/block lists for known benign and malicious files, and review the sandbox report (behaviour, dropped files, network IOCs) for every convicted file.

**Follow-up:** How do you handle a false positive on an internal tool? (Hash allow-list after verification; fix the build pipeline to sign and host it on an exempt internal URL.)



### Q65: Describe a methodology for rolling out ZIA DLP (dictionaries, EDM, IDM, OCR) without business disruption.

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Answer:** DLP fails in practice because of noisy rules, not because of weak technology. Roll it out in phases.

**Building blocks**

- **Dictionaries:** predefined (card numbers, national IDs, source code, credentials) and custom (patterns, keywords, with thresholds and proximity).
- **Engines:** logical combinations of dictionaries (for example "card number AND 5+ occurrences").
- **EDM (Exact Data Match):** match against a hashed index of real structured records (customer table, employee IDs); the cleartext never leaves your site, and false positives drop sharply.
- **IDM (Indexed Document Match):** fingerprints of sensitive documents/templates, so excerpts and variants are detected.
- **OCR:** extracts text from images and screenshots before scanning.

**Rollout phases**

1. **Discover:** monitor-only rules on all users, key SaaS (upload paths) and web posts; review incident volume and top matching dictionaries.
2. **Tune:** raise thresholds, add exclusions (approved destinations, tenant-restricted corporate SaaS), move critical data types to EDM/IDM.
3. **Pilot enforce:** block on a pilot group with a clear end-user notification and a self-service justification/exception route.
4. **Expand and integrate:** extend to all users, add the incident workflow to the SOC (SIEM/ticket), and review monthly.

**Prerequisites:** SSL inspection must be enabled for the traffic (otherwise DLP sees ciphertext), and corporate SaaS tenant must be identified so legitimate uploads are not blocked.

**Common mistakes:** enabling block mode on day one, relying on regex-only dictionaries for names/addresses, and not assigning an owner to triage incidents.

**Follow-up:** How does endpoint or email DLP differ from web DLP? (Different channels; the Zscaler web policy covers HTTP/S transfers and API-connected SaaS, not USB or local copies.)



### Q66: How do you use locations, sub-locations, XFF and policy for guest Wi-Fi, BYOD and corporate users on the same site?

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Answer:** A **location** identifies an egress (public IP or tunnel). **Sub-locations** carve it by **internal IP range** (or, with **X-Forwarded-For**, by the client's inner IP behind an upstream proxy) so you can apply different policy, authentication and bandwidth to each population while sharing one egress.

**Typical design**

| Population | Sub-location | Policy intent |
|---|---|---|
| Corporate managed (Client Connector) | Parent location | Full policy, SSO, SSL inspection, DLP |
| Guest Wi-Fi | Guest sub-location (own subnet) | No authentication or captive-portal/AUP, strict URL categories, no internal access, bandwidth cap, SSL inspect where legal |
| BYOD / unmanaged | BYOD sub-location | Browser isolation for risky categories, restricted cloud apps, tenant restrictions, no corporate SSL certificate required |
| Servers/IoT | Dedicated sub-location | Allow-list only, no user auth (identify by IP) |

**Key settings to know**

- **Authentication:** enforce on corporate sub-locations; exempt on guest/IoT (policy by location instead of user).
- **XFF:** when another proxy or load balancer sits in front, enable "use XFF" so Zscaler sees the real client IP; secure against spoofing by trusting only known upstream proxies.
- **Bandwidth Control:** classify guest and recreational traffic into a low-priority class with a guaranteed minimum for business apps (Q63).
- **Caution/AUP** interstitial for guests, and **Unauthenticated Traffic** handling set per location.

**Common mistakes:** overlapping sub-location ranges, forgetting that sub-locations only work when the inner IP is visible to the ZEN (NAT before the tunnel hides it), and exempting a whole subnet from SSL inspection "to fix one app".



### Q67: How does ZIA Cloud Firewall handle non-web traffic and what are NAT Control and the main firewall policy patterns?

<!-- q: new=true; section=Advanced ZIA Design and Policy -->

**Answer:** The explicit-proxy path only carries HTTP/S. **Cloud Firewall** extends ZIA to **all ports and protocols** that reach Zscaler through GRE, IPsec or Z-Tunnel 2.0. It is a cloud, stateful, user- and location-aware firewall with an optional **advanced** tier adding application-aware rules, DPI, **IPS**, **DNS Control** (Q57), **FTP control** and **NAT Control**.

**Policy components**

- **Firewall Filtering rules:** 5-tuple plus user/group/location, network application, network service and FQDN/destination groups; actions allow, block, block ICMP error, or evaluate further.
- **NAT Control:** rewrite the destination (IP/port) for matching traffic, for example to steer a legacy application to a different endpoint.
- **IPS:** signature-based protection for non-web traffic (needs the advanced tier).
- **Default rule:** the last rule decides what happens to non-web traffic that matched nothing. Treat it deliberately.

**Typical policy pattern**

1. Allow DNS to sanctioned resolvers; block 53/853 elsewhere.
2. Block QUIC (UDP 80/443) so browsers fall back to TCP (Q62).
3. Allow business protocols (SSH, SMTP via authenticated relay, NTP) to explicit destinations.
4. Block risky services (remote-access tools, P2P, anonymisers) by network application.
5. Default: block or log-and-allow during rollout, then tighten.

:::accuracy
Feature names, rule options and which functions need the advanced licence differ by subscription and release. Verify in the portal. Also confirm unsupported protocols (for example some peer-to-peer or active-mode FTP behaviours) before migrating.
:::

**Common mistakes:** assuming PAC users are covered for non-web traffic, and forgetting that return traffic for server-initiated sessions is not supported.



### Q68: How do you design Client Connector app profiles and forwarding profiles for different user groups?

<!-- q: new=true; section=Client Connector and Forwarding -->

**Answer:** Two objects work together. The **App Profile** decides *who* gets which Client Connector behaviour; the **Forwarding Profile** decides *how traffic is steered* for each network the device is on.

| Object | Controls |
|---|---|
| App Profile | Assigned by user group/OS/policy. Enables ZIA/ZPA/ZDX, authentication, passcodes for logout/disable/uninstall, fail-open behaviour, device posture, "Restart Services" rights, logging level |
| Forwarding Profile | Per network type (**Trusted**, **Off-trusted**, **VPN-trusted**, **Split-VPN trusted**): tunnel mode (**Z-Tunnel 1.0/2.0, Tunnel with local proxy, Enforce proxy, Direct**), PAC URL, bypass lists, DNS handling |

**Design pattern**

- **Standard employee:** Z-Tunnel 2.0 off-network; "direct" or tunnel on trusted network according to policy (Q41).
- **Developers/IT:** wider bypass lists and logging, with passcode-protected disable.
- **Privileged/executives:** strictest profile with isolation and tight SSL exemptions.
- **Kiosks/shared devices:** user-less/machine tunnel with a restricted profile.
- **Pilot ring:** a canary profile that receives new versions first.

**Deployment**

- Deliver by MDM (Intune, Jamf, Workspace ONE, GPO) with silent install parameters for cloud name, user domain and policy token. Parameter names differ by installer and version.
- Pin the client version per ring and stage upgrades.
- For support: the client UI **Export Logs** function (or the equivalent CLI/log folder) gives the troubleshooting bundle.

:::accuracy
Silent-install property names and log locations vary by client version and OS. Confirm them for the version you are rolling out.
:::

**Common mistakes:** one global profile for everyone, no canary ring, letting users disable the client without passcode control, and mismatching trusted-network criteria so users are "on trusted" from a hotel network.



### Q69: How do you design bypass rules in Client Connector, and how do packet-filter and route-based Z-Tunnel 2.0 modes differ?

<!-- q: new=true; section=Client Connector and Forwarding -->

**Answer:** Z-Tunnel 2.0 captures all ports and protocols, so a **bypass** is the only way traffic reaches the internet or a local device without Zscaler. Bypass is a security decision, not a convenience switch.

**Bypass types**

- **IP/CIDR bypass:** printers, local subnets, VPN concentrators, and any address range that must not be tunnelled.
- **Domain/hostname bypass:** names resolved on the client (used where the destination IP moves).
- **Application/process bypass:** excludes a specific process (for example a legacy VPN client or a media app). Availability depends on OS and mode.
- **VPN gateway bypass:** allows a third-party VPN client to reach its gateway while Zscaler stays active (needed for coexistence).

**Packet-filter based versus route-based**

- **Packet-filter based:** the client intercepts traffic at the packet layer (OS filtering platform) and decides per packet; bypass lists are respected by destination or process without altering the routing table. It is more flexible with VPN coexistence and local-network exclusions.
- **Route-based:** the client installs routes to a virtual adapter and sends matching traffic to Zscaler; bypass is expressed as routes that exclude destinations. It is simpler to reason about and sometimes preferred where packet filtering conflicts with security software, but it depends on routing precedence versus other adapters.

**Best practices**

- Start with a minimal list and add entries only with a ticket and an owner.
- For coexistence with another VPN, document precedence, DNS behaviour and which side owns internet traffic.
- Review bypass hits in the client logs and in ZDX.

:::accuracy
Which modes exist per OS, and the names of options, change across Client Connector releases. Check release notes before relying on specific behaviour.
:::

**Common mistakes:** bypassing entire SaaS suites "for performance", leaving old test entries in the profile, and forgetting local-network bypass so printers and AirPlay fail.



### Q70: How do you design ZPA access policy for least privilege (SAML/SCIM attributes, posture, rule order, re-authentication, isolation)?

<!-- q: new=true; section=Advanced ZPA Design and Policy -->

**Answer:** ZPA is **default deny**: a user reaches an application only if an **Access Policy** rule allows it. Rules are evaluated **top-down, first match wins**, so order is part of the design.

**Criteria you can combine in a rule**

- **Application segments / segment groups** (what).
- **User identity:** SAML attributes and **SCIM groups** from the IdP (who). Prefer groups synced by SCIM, which are available even for users who have not logged in recently.
- **Client type** (Client Connector, Browser Access, Privileged Remote Access).
- **Device posture profiles** (disk encryption, EDR running, OS patch level, certificate present, domain joined).
- **Trusted network** and **country/location** criteria.

**Design pattern**

1. Top: explicit **deny** for known-bad conditions (non-compliant posture to crown-jewel apps).
2. Middle: **allow** by application-segment group and user group, one rule per business function.
3. Condition high-risk apps on **posture + MFA** (step-up) and a shorter **re-authentication timeout** (see the Timeout Policy, Q31).
4. Use the **Isolation policy** to render risky or unmanaged-device access inside Browser Isolation instead of allowing a native connection (Q23).
5. Bottom: explicit default deny so the intent is visible in the rule list.

**Best practices**

- Segment applications finely (by function and sensitivity), not one giant "Corporate Apps" segment.
- Test with a pilot group and review **User Activity** and **Policy Evaluation** logs before widening.
- Keep a quarterly rule review: delete rules with zero hits.

**Common mistakes:** broad `*` application segments plus a broad allow, putting an allow above the posture-based deny, relying on IdP groups that are not synced, and mixing business and temporary-access rules without expiry.

**Follow-up:** How would you give a contractor time-boxed access? (Dedicated group, access rule with expiry or time-based criteria, isolation or PRA with session recording.)



### Q71: How do you design ZPA application segments (wildcards, inclusive vs exclusive matching, overlapping segments) and publish Browser Access apps?

<!-- q: new=true; section=Advanced ZPA Design and Policy -->

**Answer:** An **application segment** is a set of domains/IPs and ports plus the **segment group** and **server group** that deliver it. Client Connector intercepts only traffic that matches a segment, so segment design controls both security and DNS behaviour (Q29).

**Matching considerations**

| Topic | Guidance |
|---|---|
| Wildcards | `*.corp.example.com` captures many apps and is easy to over-grant; use it for discovery or a tightly scoped zone and then carve out specific segments |
| Overlap | Identical or overlapping domains/ports in two segments historically caused conflicts. Newer **match-style (inclusive vs exclusive / multi-match)** settings let overlapping segments coexist and be selected by policy; check the current behaviour before relying on it |
| Port ranges | List only the ports the application needs; large ranges widen the attack surface |
| UDP/ICMP | Declare UDP and ICMP explicitly where needed |
| Bypass option | Per-segment "use client forwarding policy", "always bypass" or "never bypass" (Q30) |

:::accuracy
Overlap and multi-match behaviour has changed between releases. Verify with the product documentation, and test on a pilot tenant if you are migrating existing segments.
:::

**Browser Access (clientless)**

- Users open `https://app.example.com` from a browser with no client. The public hostname is a **CNAME to ZPA's Browser Access service**.
- You assign a **TLS certificate** for that FQDN to the segment (public CA recommended) so browsers trust it.
- The ZPA broker authenticates the user (SAML), applies Access Policy, then tunnels to the App Connector.

**Best practices:** group segments by owner and sensitivity, name them consistently (`APP-Finance-ERP-443`), and keep documentation of which segments overlap and why.

**Common mistakes:** a single catch-all wildcard that breaks internal DNS resolution of unrelated names, forgetting the certificate expiry on Browser Access apps, and defining the same host in two segments with different policies.



### Q72: A user can resolve an internal app name but ZPA does not tunnel the connection. Walk through the DNS interplay with Client Connector.

<!-- q: new=true; section=Advanced ZPA Design and Policy -->

**Scenario:** `erp.corp.example.com` works from the office but not from home with Client Connector connected. Another user on the same app segment works.

**How the flow should work (recap of Q29):** the client's resolver query for a name that matches an application segment is intercepted, Client Connector returns a **synthetic IP** from the ZPA range, and traffic to that IP is sent to the broker, which asks the **App Connector** to resolve and connect to the real server.

**Likely causes and how to check each**

| Cause | Symptom | Check / fix |
|---|---|---|
| **Hosts-file entry** or stale DNS cache | Real IP resolved locally, so no interception | `ipconfig /displaydns`, `getent hosts`, flush cache, remove the entry |
| **Third-party VPN** or local resolver wins | Name resolves through the VPN, not Client Connector | Align DNS order, exclude the corporate domain from the VPN, or set the VPN gateway bypass (Q69) |
| **Browser DoH** (Chrome/Edge/Firefox "secure DNS") | Browser resolves the internal name against a public resolver and fails or gets a public IP | Disable DoH by policy or point it at the corporate/Zscaler resolver |
| **AAAA record** returned | IPv6 address bypasses the IPv4 intercept path | Remove AAAA for the internal name or confirm IPv6 handling in the segment |
| **Search suffix** | Short name `erp` is expanded differently | Test the FQDN, review DNS suffix configuration |
| **Segment mismatch** | Name not in a segment, wrong port, or policy denies | Compare the requested FQDN and port to the segment; check the policy evaluation log |
| **Connector cannot resolve** | Synthetic IP returned but connection fails | From the Connector run `dig erp.corp.example.com` and `nc -vz <ip> <port>` |

**Troubleshooting commands (client)**

```
nslookup erp.corp.example.com
```

Expect an address from the ZPA synthetic range when the client is connected and the name matches an application segment. A real corporate address means interception did not happen.

**Best practices:** publish a one-page "DNS rules for ZPA" (who owns internal DNS, how split DNS works, which domains belong to which segment), disable browser DoH on managed endpoints, and test AAAA behaviour.



### Q73: How do you troubleshoot an App Connector that shows unhealthy or cannot reach its applications?

<!-- q: new=true; section=Advanced ZPA Design and Policy -->

**Answer:** An App Connector is a lightweight VM or container that makes **outbound-only TLS connections** to ZPA brokers and then dials your internal servers on behalf of authorised users. Troubleshoot in three layers: **service**, **control path to ZPA**, **data path to the application**.

**1. Service health (on the Connector host)**

```
systemctl status zpa-connector
systemctl status zpa-connector-child
journalctl -u zpa-connector --since "30 min ago"
```

The connector runs a parent service and a child service that handles tunnels. Logs are normally under `/opt/zscaler/var/log/`. Confirm the exact unit names and log paths for your Connector version, as packaging has changed over time.

**2. Control path to ZPA**

- Outbound **TCP 443** to the ZPA cloud endpoints must be allowed (Zscaler publishes the current FQDN/IP list for your cloud; do not hard-code it from memory).
- No TLS inspection of the Connector's outbound traffic: the connection uses mutual TLS and will fail through a decrypting proxy.
- Check time sync (NTP), DNS resolution from the Connector, and egress firewall/NAT.
- Provision key and certificate state: a connector that was cloned from an image shares identity and can flap; deploy from a clean image with its own provisioning key.

**3. Data path**

```
dig app.corp.example.com
nc -vz 10.20.30.40 443
curl -v --connect-timeout 5 https://app.corp.example.com
```

If these fail, the problem is the network between Connector and server (firewall, route, DNS, server down), not ZPA.

**Operational points**

- Connectors need **resources and OS support** per Zscaler's current requirements; review the sizing guidance (Q36).
- Use **Connector Groups** in at least two failure domains and monitor "Connector status" and the ZPA diagnostics log stream.
- Automatic upgrade windows can restart connectors; stagger them across groups.

**Common mistakes:** placing the Connector behind SSL inspection, using one Connector per site, and restoring a VM snapshot (stale registration).



### Q74: How do you tune ZPA performance (broker selection, Connector placement, microtunnels)?

<!-- q: new=true; section=Advanced ZPA Design and Policy -->

**Answer:** User-to-app latency has four parts: **user to Service Edge**, **Service Edge to App Connector**, **Connector to server**, and server time. You control placement and selection of the first three.

**Architecture perspective**

- The client connects to the **nearest/lowest-latency Service Edge** (Public or Private). A **microtunnel** per application session is stitched between the client-side and Connector-side tunnels at the Service Edge, so there is no inbound connection to the data centre.
- The control plane (broker) chooses a Connector from the **server group** by criteria such as **location/proximity and health**. Place Connectors in the **same data centre or cloud region as the application** and ideally the same L2/L3 segment path.
- A **Private Service Edge** in your own data centre lets users on the campus network reach apps without leaving the building, reducing latency and cloud dependency.

**Tuning levers**

- **Connector Groups by location,** with enough capacity at each site and a different group for a DR site.
- **Segment-to-server-group mapping** so users in Europe hit the EU Connectors.
- **Avoid hair-pinning** through a distant Connector for apps replicated in many regions.
- **MTU/MSS and TCP window** on the Connector-to-server segment for large transfers; consider moving bulk file movement to a native path.
- Use **ZDX** (Q26, Q75) to measure real user experience, not just tunnel health.

**Troubleshooting a slow app**

1. Compare ZDX web-probe times for the app with a nearby baseline.
2. Check which Service Edge and Connector served the session (client and ZPA logs).
3. Test from the Connector host: latency and throughput to the server.
4. Check CPU/memory on the Connector and for TCP retransmits.

**Common mistakes:** a single Connector group in one region for a global user base, and blaming ZPA for server-side slowness.



### Q75: Describe a ZDX workflow to isolate whether a slow application is the device, Wi-Fi, ISP, Zscaler or the application.

<!-- q: new=true; section=Troubleshooting and Scenarios -->

**Answer:** **ZDX** measures the user's experience from the endpoint using the Client Connector, so each score is explained by a **fault domain**. It combines **web probes** (page fetch, DNS, TCP connect, TLS, time to first byte), **Cloud Path probes** (hop-by-hop path, latency and loss through the ISP, the ZEN and to the destination), and **device metrics** (CPU, memory, Wi-Fi signal, bandwidth).

**Workflow**

1. **Start from the user/application score** (ZDX scores run 0-100 and are banded Poor/Okay/Good; confirm the thresholds in the portal) and the time window of the complaint.
2. **Look at the device:** high CPU/memory or poor Wi-Fi (low RSSI, high retransmits) explains slowness before the network does.
3. **Break down the web probe:** high DNS time points to resolvers; high TCP connect/TLS points to the path; high time to first byte points to the server or an inspection delay.
4. **Open Cloud Path:** find the hop where latency or loss starts (home/branch router, ISP, ZEN, Zscaler to origin). A jump at the first hop is local; a jump after the ZEN suggests the origin or its peering.
5. **Compare cohorts:** other users on the same ISP, same site, same application. Widespread degradation points away from the individual device.
6. **Use deep tracing** for a time-boxed packet-level and process-level capture when the cause is not obvious.
7. **Act and verify:** fix, then use an alert rule to confirm the score returns to normal.

**Design considerations**

- Define probes for **business-critical SaaS and internal apps** (ZPA), including your own web probes.
- Integrate alerts with ticketing so a bad score creates a ticket with the evidence attached.

**Common mistakes:** treating ZDX as a network monitor only, probing too many low-value apps, and reading a score without looking at its sample count and affected users.

**Follow-up:** How do you prove it is not Zscaler? (Cloud Path shows the ZEN hop healthy while the delay appears before or after it.)



### Q76: Using Zscaler logs, how would you investigate a potentially compromised user?

<!-- q: new=true; section=Troubleshooting and Scenarios -->

**Scenario:** the SOC reports that a user's laptop contacted a known C2 domain. You have ZIA, ZPA and NSS feeds in the SIEM.

**Answer (approach)**

1. **Scope:** identify the user, device, department, location, client IP/public IP and time window.
2. **Reconstruct web activity** from Web Insights/NSS **web logs** around the first detection: URL, category, referrer, user agent, action, rule matched, threat name/class, bytes in/out, file type and hash, SSL inspection status.
3. **Check DNS and firewall logs** for the same host: unusual domains, high TXT/NXDOMAIN volume (possible DGA or tunnelling), non-web protocols and unusual ports.
4. **Look at sandbox/ATP results:** which download delivered the payload, the behavioural report and IOCs.
5. **Check ZPA user activity** for lateral reach: which internal apps the user accessed, from which device, after the suspected time; any access to sensitive segments.
6. **Pivot:** search the SIEM for other users with the same domain, URL, hash, user agent or destination IP; add the IOC to blocks.

**Containment**

- Disable the account/sessions at the IdP and force re-authentication; apply a ZPA deny rule or device posture block for the device.
- Add the IOCs to custom URL/IP block lists in Zscaler and your EDR.
- Isolate the endpoint through EDR; preserve evidence and logs.

**Logging considerations**

- NSS keeps near-real-time streams; the portal has limited retention, so ensure the feeds and retention meet your forensic needs (Q47, Q80).
- Include hostname, user, department and policy name in feed formats to avoid joining later.

**Common mistakes:** looking only at the blocked event (the first successful connection matters), missing ZPA lateral movement, and not collecting evidence before the user's session is cut.



### Q77: A user says "the internet is slow since we moved to Zscaler". How do you troubleshoot it?

<!-- q: new=true; section=Troubleshooting and Scenarios -->

**Approach:** decompose latency and throughput into stages and test each in turn.

**1. Confirm the path.** Browse to `https://ip.zscaler.com`. It shows the cloud, the **ZEN** (data centre) and the egress IP. A user in Hyderabad landing on a ZEN in another region indicates a geo-IP, proxy or routing problem (for example forced egress through a remote corporate gateway).

**2. Compare direct versus Zscaler.** Use a bypassed test destination and a proxied one, same device, same time. Measure DNS, TCP connect, TLS, TTFB.

**3. Check each segment**

| Segment | Test | Typical finding |
|---|---|---|
| Local | Wi-Fi signal, CPU, other VPN | Bad Wi-Fi, a second VPN, security agents |
| Last mile / ISP | ping/MTR to the ZEN, ZDX Cloud Path | Poor peering to the chosen ZEN, packet loss |
| ZEN | Log latency, SSL inspection, policy | Heavy inspection of large downloads, sandbox holds |
| ZEN to origin | Compare with a direct test from another site | Origin or CDN edge far from the ZEN (Q58) |

**4. Rule out common causes**

- **MTU/MSS** on tunnels or VPN overlay (symptom: some sites hang, small pages work). See Q46.
- **DNS resolver location**: distant resolver gives the user a far CDN edge.
- **Bandwidth Control** classes or location bandwidth caps throttling streaming or downloads.
- **Sandbox quarantine** on first-seen files (download "stalls" then completes).
- **SSL inspection on very large flows** or non-HTTP protocols tunnelled over 443.
- **Branch tunnel saturation** (GRE/IPsec per-tunnel limits, Q60).

**5. Evidence for the ticket:** ZDX timeline, Web Insights transaction (latency fields, rule matched), `ip.zscaler.com` output and packet capture if needed.

**Common mistakes:** assuming Zscaler is guilty or innocent without comparison, testing from the data centre rather than the user's network, and ignoring that one slow site may simply be far from the ZEN.



### Q78: After enabling SSL inspection, users report certificate warnings and broken applications. How do you diagnose and remediate?

<!-- q: new=true; section=Troubleshooting and Scenarios -->

**Symptoms and causes**

| Symptom | Cause | Fix |
|---|---|---|
| Browser warning "not trusted" on every HTTPS site | Zscaler root/intermediate CA is not in the device trust store | Deploy CA via GPO/MDM to the OS store; Firefox uses its own store (enable enterprise roots or push via policy) |
| Browsers fine, but `curl`, Python, Git, Java, Docker, npm fail | Tool uses its own CA bundle | Add the CA to that bundle (`REQUESTS_CA_BUNDLE`, `SSL_CERT_FILE`, `git config http.sslCAInfo`, the JDK `cacerts`) |
| One mobile app fails | **Certificate pinning** | Bypass the app's domains (Q62) |
| Client-cert or mTLS site fails | Client certificate cannot be forwarded | Bypass for the host |
| "Untrusted server certificate" block page | Origin has an expired or privately issued certificate | Fix the origin, or add the private CA to ZIA's trusted CAs |
| Sandbox/DLP never fires on a site | Site is in an SSL bypass category | Review exemptions and policy intent |
| Intermittent failures from some regions | TLS version/cipher minimums, OCSP/CRL reachability | Review inspection policy for TLS versions and revocation settings |

**Rollout method**

1. Prepare: deploy the CA to all device types, including server and CI images and containers, **before** enabling inspection.
2. Pilot with IT, then a representative business unit, then everyone, using **inspect-with-logging** and a documented bypass register.
3. Maintain categories to exempt for privacy (health, finance) and legal requirements.
4. Provide a support runbook: how to check the issuer in the browser, `openssl s_client -connect host:443 -servername host` from a bypassed network, and where the Zscaler block-page reason is shown.

**Common mistakes:** enabling inspection globally on a Friday, forgetting Linux/CI/container trust stores, and "fixing" by disabling inspection for the whole department.



### Q79: How do you design Zscaler for resilience, and what happens when a ZEN, a data centre or the service is unavailable?

<!-- q: new=true; section=Compliance, Resilience and Architecture -->

**Answer:** Resilience is layered: the platform has its own redundancy, but your **forwarding design** decides whether a failure is invisible to users.

**By forwarding method**

| Method | Failure behaviour | Design |
|---|---|---|
| PAC / explicit proxy | Browser tries the next `PROXY` entry, then `DIRECT` if present | Use primary and secondary gateway macros; decide deliberately whether to include `DIRECT` (fail-open) |
| GRE / IPsec | Tunnel tracking removes the primary route | Tunnels to **two different ZENs/data centres**, tracked, with tested failover (Q61) |
| Client Connector | Auto-selects another ZEN; local fail-open/closed behaviour per profile | Configure fail-open timers and captive-portal handling (Q40) |
| ZPA | Broker or Service Edge chosen by availability; multiple Connectors per group | Connector groups in separate failure domains, plus a **Private Service Edge** for on-prem continuity |

**Fail-open versus fail-closed:** fail-closed protects against uninspected traffic but turns a Zscaler incident into a business outage; fail-open preserves productivity with reduced inspection. Choose per user group and document the risk acceptance.

**Business continuity options:** Zscaler offers options to keep access working during a cloud disruption (for example Private Service Edge for ZPA, and continuity offerings for ZIA). Names, scope and licensing change, so verify current options with Zscaler.

**Operational readiness**

- Subscribe to the **Zscaler Trust** status feed and map it to your incident runbook.
- Test failover regularly: block the primary ZEN VIP in a lab and verify user experience.
- Keep an **emergency break-glass** path (documented PAC change, admin accounts independent of the IdP).
- Monitor with ZDX and NSS so you detect degradation before users call.

**Follow-up:** What do you do if the IdP is down? (Cached sessions, break-glass local admin, ZPA cached policy behaviour, and an IdP resilience plan.)



### Q80: What data-residency, privacy and compliance questions arise with a Zscaler deployment?

<!-- q: new=true; section=Compliance, Resilience and Architecture -->

**Answer:** Zscaler is a multi-tenant cloud. Traffic is proxied through **Zscaler data centres**, so legal and compliance teams ask where inspection happens, what is logged and who can see it.

**Areas to address**

- **Cloud selection:** your tenant lives on a specific **Zscaler cloud** (for example `zscaler.net`, `zscalerone.net`, `zscalertwo.net`, `zscalerthree.net`, `zscloud.net`, `zscalerbeta.net`, `zscalergov.net`). Each has its own data-centre footprint. Regional restrictions (EU, China, government) may require specific clouds or **dedicated/private deployments**.
- **Data residency and logs:** web logs can be stored in region and streamed out via **NSS** to your own SIEM/storage; the portal has limited retention, so define retention in your own systems.
- **Privacy law (GDPR and similar):** minimise personal data in logs, use **log obfuscation/anonymisation** options for user names or URLs where works-council or privacy rules require, and document the lawful basis and Data Protection Impact Assessment.
- **Decryption policy:** exempt categories such as health and financial services, and document the legal basis for inspecting the rest.
- **Certifications and frameworks:** ISO 27001, SOC 2, and government programs such as **FedRAMP** (government cloud) and regional schemes. Check the current attestations on the Zscaler Trust site and map them to your control framework.
- **Subprocessors and support access:** review customer-support access approval and data-processing terms.

:::accuracy
Cloud names, data-centre locations, government-cloud scope and certification status change. Treat this answer as a checklist and validate each item against the current Zscaler trust/compliance documentation and your contract.
:::

**Design considerations:** match user populations to the correct cloud and region, keep a record of exempt categories and legal basis, and align log retention with your audit requirement (for example 12 months online and 7 years archive, if mandated).

**Common mistakes:** assuming logs stay in-country by default, and enabling full inspection and user-level logging without a privacy review.



### Q81: Design a Zscaler architecture for 10,000 users, 50 branches and 3 data centres.

<!-- q: new=true; section=Compliance, Resilience and Architecture -->

**Requirements (assumed):** 7,000 hybrid employees on managed laptops, 3,000 office users across 50 branches, 3 data centres hosting private apps and legacy servers, SaaS-heavy (Microsoft 365, Salesforce), compliance requires inspection and DLP, no third-party VPN at the end state.

**Architecture**

| Layer | Design |
|---|---|
| Identity | Single IdP with SAML SSO and **SCIM** groups; MFA; device posture signals from MDM/EDR |
| Remote and campus users | **Client Connector** (Z-Tunnel 2.0) for ZIA and ZPA, ring-based rollout through MDM; forwarding profiles per population (Q68) |
| Branches | **Local internet breakout** with **GRE** (static IP) or **IPsec** tunnels to two ZENs per site; sub-locations for corporate/guest/IoT (Q66); SD-WAN steers flows and keeps tunnels alive (Q45) |
| Private applications | **ZPA** with **App Connector groups** (2+ per data centre/cloud VPC, separate failure domains) and **Private Service Edge** in each data centre for on-campus continuity |
| Servers/workloads | Server egress via **Cloud Connector** or explicit allow-list through the firewall |
| Security policy | SSL inspection with a documented bypass register, ATP, sandbox for high-risk groups, DLP in monitor then enforce, tenant restrictions, Cloud Firewall (QUIC block, DNS Control) |
| SaaS | **Source IP anchoring** where SaaS allow-lists need fixed egress IPs (Q38) |
| Visibility | **ZDX** probes for critical SaaS and internal apps; **NSS** feeds to the SIEM; operational dashboards |
| Resilience | Two ZENs per forwarding method, tested fail-open/closed decisions, break-glass path, regular failover tests (Q79) |

**Migration phases**

1. **Foundation:** tenant, IdP, policy baseline, CA deployment, pilot IT.
2. **ZIA for remote users,** then campus and branches by tunnel.
3. **ZPA discovery** (app discovery from the Connectors), migrate apps by business function, run VPN in parallel.
4. **Decommission** VPN and on-prem proxies once usage is zero for a defined period.
5. **Optimise:** DLP enforcement, isolation, ZDX alerts, automation (Q48).

**Design considerations**

- Sizing: tunnel capacity per branch (Q60), Connector capacity per site (Q36), and a DNS strategy (Q58, Q72).
- Dependencies: egress IP allow-lists, certificate trust everywhere, third-party VPN coexistence, SD-WAN breakout policies.
- Risks: SSL bypass sprawl, shared-IP identity gaps behind NAT (use sub-locations or the client), and ZPA application segment overlap.

**Follow-up questions:** How would you phase out the VPN without a big-bang cut-over? How do you handle a partner that needs inbound access? What KPIs would you report after six months (Q53)?



### Q82: How do you manage changes to Zscaler policy safely (staging, testing, rollback and audit)?

<!-- q: new=true; section=Compliance, Resilience and Architecture -->

**Answer:** Zscaler policy changes affect every user immediately after activation. Treat them as production changes under ITIL-style change control.

**Practices**

- **Admin roles and scopes:** separate read-only, policy-editor and approver roles; scope by department/location where supported; require SSO and MFA for the admin portal and keep break-glass accounts.
- **Draft then activate:** the portal holds edits until **Activate**; review the pending changes and the **Admin Audit Log** before activating.
- **Staging by scope:** apply a new rule to a pilot user/group or location first; use a **monitor/allow-with-caution** action to measure impact before blocking.
- **Rule hygiene:** naming standards, a ticket reference in the rule description, expiry dates for temporary rules, and periodic reviews of rules with zero hits.
- **Backup and rollback:** export policy through the **OneAPI/ZIA API** and keep versioned copies in Git; recreate or restore the previous state by reverting the changed rules. Define who may roll back and how quickly.
- **Infrastructure as code:** manage configuration with the Zscaler Terraform provider or API scripts so changes are peer-reviewed (Q48).
- **Test cases:** keep a standard set (allowed site, blocked category, SSL-bypassed app, Teams call, ZPA app, large download, DLP sample) that you re-run after each change, ideally automated from a test endpoint.
- **Communication:** publish a change calendar and a helpdesk summary of expected user impact.

**Audit evidence:** Admin Audit Log, change tickets and the Git history together answer "who changed what, when and why", which auditors expect for SOC 2 and ISO 27001.

**Common mistakes:** activating several unrelated changes at once, no rollback plan, shared admin accounts, and rules without owners that nobody dares to delete.
