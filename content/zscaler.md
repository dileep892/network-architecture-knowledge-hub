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

