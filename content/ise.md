<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is Cisco ISE and how does it map to AAA?

<!-- q: new=true; section=ISE Fundamentals -->

**Answer:** **Cisco Identity Services Engine (ISE)** is a policy platform for **network access control (NAC)**. It decides who or what may connect to the wired, wireless or VPN network, what level of access they get, and records what they did. Network devices act as enforcement points and ISE acts as the decision point.

It implements the three **AAA** functions:
- **Authentication**: proves identity. ISE checks a username and password, a certificate, a MAC address, or a token against an identity source such as Active Directory.
- **Authorization**: decides what the authenticated identity may do. ISE returns results such as a **VLAN**, a **downloadable ACL**, a **Security Group Tag (SGT)** or a web redirect.
- **Accounting**: records session start, interim updates and stop, so you can see who was on which port or SSID and for how long.

ISE speaks **RADIUS** for network access and **TACACS+** for device administration. Beyond AAA it adds **profiling**, **posture**, **guest and BYOD** workflows, **TrustSec** and **pxGrid** context sharing.

:::accuracy
ISE does not enforce anything itself. The switch, wireless controller or firewall enforces the result that ISE sends back. If the NAD is misconfigured, a perfect ISE policy still produces no enforcement.
:::

**Common mistakes:** treating ISE as only a RADIUS server and ignoring the NAD-side configuration, or deploying it without a clear definition of which user and device types must be handled.

### Q2: How do RADIUS and TACACS+ differ, and when do you use each?

<!-- q: new=true; section=ISE Fundamentals -->

**Answer:** Both are AAA protocols, but they target different problems.

| Aspect | **RADIUS** | **TACACS+** |
|---|---|---|
| Typical use | Network access (802.1X, MAB, VPN, Wi-Fi) | Device administration (CLI login, commands) |
| Transport | **UDP**: auth 1812, accounting 1813 (legacy 1645/1646) | **TCP 49** |
| Encryption | Only the password attribute is obscured | Whole packet body is encrypted |
| AAA model | Authentication and authorization combined in one reply | Authentication, authorization and accounting separated |
| Command control | Not designed for it | Per-command authorization and accounting |
| Standard | IETF standard | Cisco-originated, widely supported |

Use **RADIUS** when an endpoint is joining the network, because it carries the attributes ISE needs: Calling-Station-ID, NAS-Port, session IDs, and returned VLAN, ACL and SGT values. It also supports **Change of Authorization (CoA)**.

Use **TACACS+** when an administrator logs into a router, switch or firewall and you need granular control over which commands are allowed and a log of each one.

In ISE the two live in separate policy areas: network access policy sets and device administration policy sets, and they use different licensing and enable options. Many networks run both against the same ISE cluster.

**Common mistakes:** using RADIUS for admin login and losing command-level control, or forgetting that firewalls between the NAD and ISE must allow both the UDP and TCP flows.

### Q3: How does device administration with TACACS+ work in ISE, including command sets and shell profiles?

<!-- q: new=true; section=ISE Fundamentals -->

**Answer:** ISE can act as a **TACACS+** server so that engineers log into network devices with their directory identity instead of local accounts. You enable the device administration service on the PSNs, add devices as network devices with a TACACS+ shared secret, and build a dedicated **device administration policy set**.

Policy has an **authentication** part (who is this, checked against AD or internal users) and an **authorization** part, which returns two kinds of result:
- **Shell profile**: session-level settings such as the **privilege level** (for example 15 or 1), default privilege, and custom attributes such as a role name.
- **Command set**: an ordered list of permitted or denied commands with arguments. Typical sets are read-only (permit `show`, deny everything else) and full admin (permit all). A set can end with "deny any not listed".

Authorization normally keys on AD group membership and device type or location, so NOC staff get read-only on all devices while the network team gets full access.

**Cisco IOS-XE switch configuration:**
```
aaa new-model
tacacs server ISE-TAC1
 address ipv4 10.1.1.10
 key <shared-secret>
aaa group server tacacs+ ISE-TACACS
 server name ISE-TAC1
aaa authentication login default group ISE-TACACS local
aaa authorization exec default group ISE-TACACS local if-authenticated
aaa authorization commands 15 default group ISE-TACACS local
aaa accounting commands 15 default start-stop group ISE-TACACS
```

:::accuracy
Always keep a local fallback and test with a second session open. A wrong TACACS+ configuration with no fallback can lock everyone out of the device.
:::

### Q4: What are the ISE personas and what does each do?

<!-- q: new=true; section=ISE Fundamentals -->

**Answer:** A **persona** is a role a node performs. One node can hold several personas in small deployments, while larger designs separate them.

- **Policy Administration Node (PAN)**: the management plane. It is where administrators configure policy, and it replicates configuration to every other node. Only one PAN is active (primary), with a secondary for resilience.
- **Monitoring and Troubleshooting node (MnT)**: collects logs, accounting and session data from all nodes; serves **Live Logs**, reports and alarms. Primary and secondary MnT nodes exist, and both receive data.
- **Policy Service Node (PSN)**: the data plane. It handles RADIUS and TACACS+ requests, runs profiling, posture, guest and BYOD portals, and evaluates policy. You scale authentication capacity by adding PSNs.
- **pxGrid node**: brokers context sharing (sessions, SGTs, endpoint data) with subscribed security products through the **pxGrid** service.

Network devices only ever talk to PSNs for authentication; administrators only talk to the PAN for configuration.

**Architecture perspective:** keep PAN and MnT off the authentication path in larger designs so heavy reporting or admin work does not compete with live authentications. Place PSNs close to the network devices or users they serve.

**Common mistakes:** pointing switches at the PAN, or sizing a small standalone node and then expecting it to survive growth in sessions and logging volume.

### Q5: What deployment models does ISE support?

<!-- q: new=true; section=ISE Fundamentals -->

**Answer:** There are two basic models.

**Standalone**: a single node holds all personas. It is simple and suited to labs or very small sites, but there is no redundancy. Cisco generally recommends at least two nodes for production, so a standalone pair is not a cluster; it is two independent systems.

**Distributed**: multiple nodes forming one deployment, with a primary PAN pushing configuration to the others. A typical medium design:
- 2 nodes with PAN and MnT roles (primary and secondary)
- 2 or more dedicated PSNs
- optional dedicated pxGrid nodes

Larger deployments use **PSN scaling**: add PSNs near each campus or data center, group them in **node groups** (PSNs in the same LAN that share session state for failover) and spread load using NAD-side server lists or a **load balancer** in front of the PSNs.

Design points:
- Authentication capacity grows by adding PSNs; the PAN/MnT size grows with session counts and log volume.
- Nodes must reach each other with reliable low-latency links; check current Cisco documentation for the latency and bandwidth limits between nodes.
- Redundancy comes from secondary PAN and MnT, plus at least two PSNs per region.

**Common mistakes:** putting all personas on two nodes in a design that is meant to grow, or spreading a single deployment across slow WAN links without checking the supported latency.

### Q6: How does ISE licensing work at a concept level?

<!-- q: new=true; section=ISE Fundamentals -->

**Answer:** ISE licensing is **tiered and capability-based**, and it is counted by active concurrent endpoints or sessions rather than by node. Cisco has changed names, packaging and smart licensing details over the years, so always confirm the current model in Cisco's ordering guide.

Conceptually the tiers cover:
- **Base-level access**: AAA, 802.1X, MAB, guest access, basic profiling, TACACS+ device administration in some packaging.
- **Advanced features**: posture assessment, BYOD onboarding, TrustSec policy, endpoint compliance and richer context and integrations.
- **Specialised or add-on capabilities**: for example, enhanced device administration or ecosystem integrations, depending on version.

Licenses are registered with **Cisco Smart Licensing** and typically allow a grace or evaluation period. Exceeding entitlement usually produces alarms and compliance warnings rather than an immediate hard stop, but check current behaviour.

**Design considerations:**
- Count peak concurrent authenticated endpoints, including IoT and BYOD, not just users.
- Decide which features you actually need before choosing the tier; posture and TrustSec often drive the higher tier.
- Plan for growth, since an under-licensed deployment creates alarm noise and procurement delays at the worst moment.

:::update
Packaging and license names have been revised across ISE releases. Treat any specific tier name you remember as a hint, and verify it against the current Cisco licensing documentation.
:::

### Q7: Explain the three roles in 802.1X and how a port authenticates.

<!-- q: new=true; section=802.1X, MAB and EAP -->

**Answer:** **IEEE 802.1X** is port-based network access control with three roles:
- **Supplicant**: software on the endpoint (Windows or macOS native supplicant, Cisco Secure Client Network Access Manager, or a wireless client).
- **Authenticator**: the switch or WLC. It blocks traffic on the port except **EAPOL** (EAP over LAN) until the result is known. It relays EAP to the server inside RADIUS.
- **Authentication server**: ISE, which actually validates the credentials.

Sequence:
- Link comes up; the authenticator sends an **EAP-Request/Identity** (or the supplicant sends **EAPOL-Start**).
- The supplicant replies with its identity; the authenticator wraps it in a RADIUS **Access-Request** to ISE.
- ISE negotiates an **EAP method** with the supplicant, usually building a TLS tunnel, and the authenticator just forwards packets.
- ISE returns **Access-Accept** (with VLAN, ACL, SGT and so on) or **Access-Reject**.
- The authenticator applies the result and opens the port.

Before success the port is **unauthorized**. Only EAPOL and, on some designs, a pre-authentication ACL traffic is allowed.

:::accuracy
The authenticator does not inspect credentials. It is a relay, so EAP method problems usually come from the supplicant or the ISE certificate and policy, not the switch.
:::

**Common mistakes:** forgetting that endpoints without a supplicant will time out before falling back to MAB, which can cause long delays at boot.

### Q8: Compare the common EAP types: EAP-TLS, PEAP, EAP-FAST and EAP-TTLS.

<!-- q: new=true; section=802.1X, MAB and EAP -->

**Answer:** All of these create or use a protected exchange between the supplicant and ISE; they differ in what proves identity.

- **EAP-TLS**: mutual **certificate** authentication. Both ISE and the client present certificates. It is the strongest and most phishing-resistant option and is the usual target for managed devices, but needs a **PKI** and certificate lifecycle.
- **PEAP**: ISE presents a server certificate to build a TLS tunnel, and the client authenticates inside it, normally with **MSCHAPv2** (username and password) or sometimes EAP-TLS. It is very common because only the server needs a certificate, but it relies on the client validating the server certificate correctly.
- **EAP-FAST**: Cisco method that uses a **Protected Access Credential (PAC)** or an anonymous tunnel to protect the inner method. It supports **EAP chaining**. Common with AnyConnect NAM.
- **EAP-TTLS**: tunnel with an inner method such as PAP or MSCHAPv2; often found with non-Windows supplicants. ISE support exists, but check the current release notes.

**Security notes:**
- Without server certificate validation on the client, PEAP can be attacked by rogue access points that harvest MSCHAPv2 hashes.
- Passwords in a tunnel are only as safe as the tunnel is trusted.

:::update
**TEAP** (RFC 7170) is the standards-based tunnel method that also supports chaining and is gaining support in newer ISE and OS supplicants. Verify the current support matrix.
:::

**Common mistakes:** deploying PEAP with "do not validate server certificate" enabled, and mixing EAP types in policy without understanding which one each endpoint class actually uses.

### Q9: What is EAP chaining and how are certificates used in EAP-TLS deployments?

<!-- q: new=true; section=802.1X, MAB and EAP -->

**Answer:** **EAP chaining** authenticates both the **machine** and the **user** inside one EAP session, so ISE sees a combined result and can grant full access only when a corporate machine and a valid user are both present. It is implemented with EAP-FAST on **Cisco Secure Client / AnyConnect NAM**, and with TEAP where supported. Without chaining, machine and user authentications are separate sessions and correlating them is awkward.

Typical outcome in policy: machine OK and user OK gives employee access; machine OK but user fails gives limited access; no machine auth means a personal device policy.

**EAP-TLS and certificates:**
- ISE needs an **EAP system certificate** with the right Extended Key Usage (server authentication), a suitable subject or SAN, and a chain the clients trust.
- Clients need a **client certificate** from a CA that ISE trusts, with the client authentication EKU. Distribute via Group Policy autoenrollment, MDM or SCEP.
- ISE validates the chain, checks expiry and, if configured, revocation (**OCSP** or **CRL**).
- A **Certificate Authentication Profile** tells ISE which certificate field supplies the identity (for example SAN or CN) and whether to compare it with AD.

**Design considerations:** automate renewal, monitor expiry, and plan for the day an issuing CA changes. Certificate expiry is a leading cause of 802.1X outages.

**Common mistakes:** forgetting to import the intermediate CA into ISE trusted certificates, or using a client certificate with the wrong EKU.

### Q10: What is MAB and how does it fit with 802.1X in the fallback order?

<!-- q: new=true; section=802.1X, MAB and EAP -->

**Answer:** **MAC Authentication Bypass (MAB)** lets a switch authenticate a device using its **MAC address** as the identity when the device has no supplicant. The switch sends a RADIUS Access-Request with the MAC as username (and often as password). ISE looks the MAC up in an endpoint group or a **profiling** result and decides.

MAB is weak authentication, since MAC addresses are visible and can be spoofed. Use it for devices that cannot do 802.1X, such as printers, cameras and badge readers, and combine it with profiling and restricted authorization.

**Order and priority:**
- `authentication order dot1x mab` means try 802.1X first, then MAB.
- `authentication priority dot1x mab` means 802.1X wins if both could succeed, so a device that later starts a supplicant can upgrade its session.

Flow on a port with an endpoint lacking a supplicant: the switch sends EAP requests, waits for the **tx-period** retries to expire (with the usual defaults of a 30-second tx-period and 2 retries, this can take around 90 seconds), then starts MAB. Tuning timers shortens that, but too aggressive settings break slow supplicants at boot.

Also consider **MAB-first**: authenticate by MAB, then redirect if needed. Use it when most endpoints are non-802.1X or when speed matters.

:::accuracy
MAB is not "no authentication". It is MAC-based authentication, and in a mature design a MAC match alone should yield only limited access unless profiling also confirms device type.
:::

### Q11: Describe open, monitor, low-impact and closed modes on a switch port.

<!-- q: new=true; section=802.1X, MAB and EAP -->

**Answer:** These are phases of a staged rollout that controls how much traffic is allowed before authentication succeeds.

- **Monitor mode (open access)**: `authentication open` allows all traffic even when authentication fails. Authentication is attempted and logged, so you can find endpoints that would fail without disrupting anyone. It is the first deployment phase.
- **Low-impact mode**: the port has a **pre-authentication ACL** allowing only essential traffic (DHCP, DNS, access to ISE, perhaps PXE or remediation). After success, ISE sends a **dACL** or similar that opens access. Failures remain limited.
- **Closed mode**: no `authentication open`. Nothing except EAPOL passes until authentication succeeds, giving the strongest control.
- **High-security (closed)** is the common name for this end state, often combined with TrustSec.

The usual migration is monitor, then low-impact or closed, per site and per user group once logs prove most devices authenticate correctly.

**Cisco IOS-XE legacy interface commands:**
```
interface GigabitEthernet1/0/10
 switchport mode access
 authentication open
 authentication order dot1x mab
 authentication priority dot1x mab
 authentication port-control auto
```
Removing `authentication open` moves the port to closed. In low-impact designs you add an interface ACL applied before authentication.

**Common mistakes:** jumping directly to closed mode, and leaving a port in open mode indefinitely so authentication becomes decorative.

### Q12: Show a legacy IOS-XE switch configuration for 802.1X and MAB with ISE.

<!-- q: new=true; section=802.1X, MAB and EAP -->

**Answer:** The commands below use the **legacy `authentication` interface style**, supported on older IOS and many IOS-XE releases. Newer IOS-XE also supports **IBNS 2.0** policy maps (next question). The two styles should not be mixed on one interface.

**Cisco IOS-XE switch configuration (legacy style):**
```
aaa new-model
radius server ISE-PSN1
 address ipv4 10.1.1.10 auth-port 1812 acct-port 1813
 key <shared-secret>
aaa group server radius ISE-GROUP
 server name ISE-PSN1
aaa authentication dot1x default group ISE-GROUP
aaa authorization network default group ISE-GROUP
aaa accounting dot1x default start-stop group ISE-GROUP
aaa server radius dynamic-author
 client 10.1.1.10 server-key <shared-secret>
radius-server vsa send authentication
radius-server vsa send accounting
dot1x system-auth-control
!
interface GigabitEthernet1/0/10
 switchport mode access
 switchport access vlan 10
 authentication order dot1x mab
 authentication priority dot1x mab
 authentication port-control auto
 authentication host-mode multi-auth
 authentication periodic
 authentication timer reauthenticate server
 mab
 dot1x pae authenticator
 spanning-tree portfast
```

Key points:
- `aaa server radius dynamic-author` makes the switch accept **CoA** requests from ISE. Without it, posture and profiling changes never apply.
- `dot1x system-auth-control` enables 802.1X globally.
- Device tracking or the IOS-XE equivalent policy is also needed on many releases for features such as URL redirect and dACLs; check the release configuration guide.
- The ISE side needs the switch added as a **network device** with the same shared secret.

**Common mistakes:** missing the dynamic-author client, or mismatching the secret between the RADIUS server definition and ISE.

### Q13: How does IBNS 2.0 differ from the legacy authentication commands?

<!-- q: new=true; section=802.1X, MAB and EAP -->

**Answer:** **Identity-Based Networking Services (IBNS) 2.0** is the newer, policy-driven model on IOS-XE. Instead of many per-interface `authentication` commands, you define a **control policy** (policy-map type control subscriber) that reacts to **events** such as session start, authentication failure or AAA server unavailable, and applies **actions**. The interface just references the policy. It is more flexible, enables identical policy on many ports, and handles failure cases (critical authentication, service templates) more cleanly.

**Cisco IOS-XE switch configuration (IBNS 2.0 style, simplified):**
```
policy-map type control subscriber DOT1X-MAB-POLICY
 event session-started match-all
  10 class always do-until-failure
   10 authenticate using dot1x priority 10
   20 authenticate using mab priority 20
!
interface GigabitEthernet1/0/10
 switchport mode access
 access-session port-control auto
 access-session host-mode multi-auth
 mab
 dot1x pae authenticator
 service-policy type control subscriber DOT1X-MAB-POLICY
```
A production policy adds more events, such as authentication failure, server dead and server alive, with their own actions. This snippet is deliberately minimal.

Related commands: `access-session closed` or its absence controls closed versus open behaviour, and `show access-session` shows sessions in the new style.

:::accuracy
Legacy and IBNS 2.0 are two configuration models, and conversion tools exist on some platforms. Pick one per switch and follow the release documentation, since some commands are accepted by one model only.
:::

**Design considerations:** standardise on one style across the estate, and use templates or automation to avoid drift.

### Q14: How do WLCs integrate with ISE for wireless authentication?

<!-- q: new=true; section=802.1X, MAB and EAP -->

**Answer:** A wireless controller (WLC) is the **authenticator** for Wi-Fi. For an **802.1X (WPA2/WPA3-Enterprise)** SSID, the WLC relays EAP between the client and ISE over RADIUS, then enforces what ISE returns.

Basic setup:
- Add the WLC as a **network device** in ISE with a RADIUS shared secret (and CoA settings).
- On the WLC, define ISE as a **RADIUS authentication and accounting server** (ports 1812 and 1813), enable **CoA** support, and attach the servers to the WLAN.
- Configure the WLAN for **802.1X** security and allow **AAA override** so ISE can return VLAN, ACL, SGT or redirect values.
- For guest or BYOD, add a MAC-filter or open SSID with **web redirect ACL** and use CWA from ISE.

Wireless-specific points:
- **Fast roaming** methods (such as 802.11r or OKC) change how often re-authentication occurs.
- Session-state during roaming depends on the controller architecture, such as local or flex mode and central or local switching.
- CoA arrives at the WLC, which maps it to the client MAC.
- Redirect ACLs are defined on the controller and referenced by name in the ISE authorization profile.

**Common mistakes:** missing AAA override, a mismatched redirect ACL name, or CoA not enabled on the WLC so posture and guest flows stall.

Follow-up: always check the WLC platform guide (AireOS versus Catalyst 9800) because the menus and some behaviours differ.

### Q15: What is a policy set, and how do authentication and authorization policy differ?

<!-- q: new=true; section=Policy and Identity Sources -->

**Answer:** A **policy set** is a top-level container that matches a type of request, for example wired 802.1X, wireless 802.1X, MAB, or TACACS+ admin. Within the set there are separate rule lists.

- **Authentication policy**: answers "how do we verify this identity?". It selects an **allowed protocols** list and an **identity source or sequence**. Rules match on conditions such as the **NAS port type** (wired or wireless), the EAP method, or a device group. Result: success, failure or user not found.
- **Authorization policy**: answers "what access does this identity get?". Rules evaluate conditions like AD group, certificate attributes, endpoint profile, posture status, location or time, and produce an **authorization profile** and optionally an **SGT**.

Rules are evaluated **top to bottom, first match wins**. A final catch-all (default) rule is typically deny or limited access.

Policy set selection happens first: the top-level condition decides which set applies; unmatched requests go to the default set.

Practical rules:
- Put specific rules above generic ones.
- Use **library conditions** to reuse logic.
- Keep the number of policy sets modest; use authentication conditions to separate protocol types rather than copying whole sets.

**Common mistakes:** putting a broad rule at the top that hides a later specific one, and not having a sensible default rule, which makes unknown devices land on full access.

### Q16: What identity sources does ISE support and how do sequences and certificate authentication profiles work?

<!-- q: new=true; section=Policy and Identity Sources -->

**Answer:** ISE can verify identities against several **identity sources**:
- **Internal users and endpoints**: stored in the ISE database, useful for service accounts, local admins and guests.
- **Active Directory**: joined by ISE; the most common for corporate users and machines.
- **LDAP**: for non-AD directories, with bind and search settings.
- **RADIUS token / RSA** and **SAML** providers for MFA or SSO flows.
- **Certificate Authentication Profile (CAP)**: not a store but a profile that extracts an identity from a certificate (CN, SAN and so on) and may do a binary comparison with an account in AD or LDAP.

An **Identity Source Sequence (ISS)** is an ordered list of sources ISE searches until the identity is found. It supports a rule such as "check internal users, then AD, then LDAP", and behaviour on lookup failure, for example continue to next source if one is unavailable.

A CAP is chosen in the authentication policy for EAP-TLS rules, and the ISS in rules for password-based methods.

**Design considerations:**
- Put the most likely source first to cut latency.
- Limit search scope: use AD **scopes** or join points to avoid searching irrelevant domains.
- Remember that credential type determines which source works: MSCHAPv2 can authenticate against AD but not against some LDAP configurations.

**Common mistakes:** using a long sequence on high-volume MAB traffic, and mapping the wrong certificate field so valid certificates never match the directory account.

### Q17: How does ISE join Active Directory, and what must be right for it to work?

<!-- q: new=true; section=Policy and Identity Sources -->

**Answer:** ISE joins AD as a **computer account**, creating a trust so it can authenticate users and machines and retrieve **group membership** and attributes. You add a **join point** (domain name), supply an account allowed to create or modify computer objects (a service account with delegated rights is better than a domain admin), and join each node. The join is per node, and every PSN that does AD authentication needs it.

Prerequisites:
- **DNS**: ISE nodes must resolve the domain, domain controllers and SRV records. Wrong DNS is the top cause of join failure.
- **NTP**: clock skew with the domain beyond the Kerberos tolerance (default 5 minutes) causes failures. Use the same reliable NTP sources as AD.
- **Network reachability**: DNS, Kerberos, LDAP, SMB, RPC and Global Catalog ports to the DCs (check Cisco's port reference for the exact list).
- **Permissions** for the join account, and no stale computer object with a conflicting name.
- Correct node **hostname** length and format.

After joining, you select **groups** to retrieve and use them in authorization conditions. Enable options such as machine authentication and **MS-RPC** details only as needed.

**Troubleshooting:** check the join status from each node, domain controller selection, and the AD connector logs. Use the **Diagnostic Tool** in the AD page for DNS, time and connectivity tests.

**Common mistakes:** joining only the PAN and expecting PSNs to authenticate, and using AD sites with distant DCs for local authentications.

### Q18: What are authorization profiles and what results can they send?

<!-- q: new=true; section=Policy and Identity Sources -->

**Answer:** An **authorization profile** is the result bundle sent in the RADIUS **Access-Accept**. The authorization policy picks a profile; the switch or WLC applies it.

Common contents:
- **Access type**: ACCESS_ACCEPT or ACCESS_REJECT.
- **VLAN**: sends **Tunnel-Private-Group-ID** attributes (tunnel type VLAN, medium 802) to place the endpoint in a VLAN by number or name.
- **dACL (downloadable ACL)**: a per-session ACL fetched from ISE.
- **Named ACL** (airespace or filter-ID): applies an ACL that already exists on the device.
- **SGT**: assigns a **Security Group Tag** for TrustSec enforcement.
- **Web redirection**: **URL redirect** and **redirect ACL** for CWA, posture, BYOD or other portals.
- **Reauthentication timers**, **session timeout**, voice domain permit, and custom Cisco AV-pairs.

Use **profiles of intent**: "Employee-Access", "Printer-Restricted", "Guest-Internet", "Quarantine". Policy rules then pick the right profile based on conditions.

A single authorization rule can return more than one profile (for example one for VLAN and one for SGT).

**Common mistakes:**
- The VLAN returned does not exist on the switch, so the port fails authorization.
- A dACL is sent to a device or release that does not support it.
- Mixing IPv4 and IPv6 ACL expectations; ensure the device and the profile cover both stacks if needed.

### Q19: Compare downloadable ACLs with named ACLs, and explain when CoA and port bounce are needed.

<!-- q: new=true; section=Policy and Identity Sources -->

**Answer:** **Downloadable ACLs (dACLs)** are defined centrally in ISE. The switch fetches the ACL content by name over RADIUS at authentication. Benefits: one place to edit, easy to update. Costs: extra RADIUS exchange, and the switch must have a working `radius-server vsa send authentication` and device tracking or equivalent support; feature support varies by platform.

**Named ACLs** exist locally on the device and ISE only returns their name (Filter-ID or vendor attribute). Benefits: no download, can be consistent with WLC or firewall features. Cost: you must keep every ACL in sync across all devices, which is error-prone in large estates.

Typical guidance: use dACLs on wired access switches for per-session control, named ACLs where the platform requires it (for example redirect ACLs for web redirect and WLC ACLs).

**Change of Authorization (CoA)** lets ISE push a new policy to an existing session. Types:
- **Reauthenticate**: the NAD re-runs authentication; good for ACL, SGT and redirect changes.
- **Session terminate / disconnect**: removes the session.
- **Port bounce**: shuts and re-enables the port. Needed when an endpoint must **renew DHCP** after a VLAN change, because reauthentication alone does not make the host ask for a new address.

CoA is sent from the PSN that holds the session, to the NAD's CoA port (UDP **1700** is the Cisco default, **3799** per RFC), and requires the NAD to be configured with a dynamic-author client.

**Common mistakes:** using port bounce on a port with an IP phone and a PC chained behind it, interrupting voice unnecessarily, or sending the wrong CoA type for a VLAN change.

### Q20: How does ISE profiling work, and which probes are most useful?

<!-- q: new=true; section=Profiling, Posture and Guest -->

**Answer:** **Profiling** identifies the type of an endpoint (for example "Apple-iPhone", "HP-Printer", "Axis-Camera") by collecting attributes and matching them to **profiling policies**. Each policy has conditions with a **certainty factor**; when the total reaches the minimum certainty, the endpoint is assigned that profile. Profiles are hierarchical, so a generic "Printer" parent can have vendor-specific children.

Common **probes** (attribute collectors):
- **DHCP**: via `ip helper-address` pointing to the PSN or via DHCP SPAN. Gives hostname, vendor class and requested options; one of the strongest sources.
- **RADIUS**: uses attributes already in authentication requests, such as MAC OUI and NAS details.
- **SNMP** query and trap: reads switch tables, CDP and LLDP information.
- **HTTP**: User-Agent from redirected web sessions.
- **NMAP**: active scan for OS and open ports on demand.
- **DNS, NetFlow and AD** probes add supplementary context.

Matching results populate **endpoint identity groups**, which authorization policy can use. Endpoints can also be statically assigned to groups.

The **profiler feed service** downloads updated profiling policies from Cisco, so new device types are recognised without writing everything yourself. Check the current feed behaviour in the release documentation.

**Design considerations:** enable only the probes you need to limit load, and send DHCP or RADIUS information to every PSN that might see the endpoint. Profiling alone is not strong security, so combine it with authentication or restricted access.

**Common mistakes:** relying on a MAC OUI profile for privileged access, or a profile change not triggering CoA because the setting was not enabled.

### Q21: What is posture assessment and what are its components?

<!-- q: new=true; section=Profiling, Posture and Guest -->

**Answer:** **Posture** checks whether an endpoint meets a **compliance** standard before or while it is allowed on the network, for example OS patch level, antivirus presence and definitions, disk encryption, firewall enabled, or required registry settings and files.

Components:
- **Posture agent**: **Cisco AnyConnect (now Cisco Secure Client)** with its ISE Posture module, or an agentless or temporal option in some releases.
- **Compliance module**: a library on the endpoint that knows how to query security products; it is updated from Cisco and delivered by ISE.
- **Conditions**: individual checks (file, registry, service, application, antivirus, anti-spyware, patch management and so on).
- **Requirements**: group conditions with **remediation** actions such as link, file distribution, script or AV update.
- **Posture policy**: maps endpoint attributes (OS, role, group) to the requirements it must meet.
- **Provisioning**: client provisioning policy that delivers the agent through the portal.

Result states: **unknown**, **non-compliant**, **compliant**. Authorization rules use these states, so unknown or non-compliant endpoints get restricted access with a redirect, and compliant ones get full access.

:::update
Newer releases add options such as agentless posture and stricter requirements for the client module version. Always check the compatibility matrix for ISE, Secure Client and the OS version.
:::

**Common mistakes:** too many requirements making users non-compliant on day one, and forgetting the grace period for remediation.

### Q22: Walk through the posture lifecycle from connection to compliant access.

<!-- q: new=true; section=Profiling, Posture and Guest -->

**Answer:** The sequence has several steps and each needs a working network path.

1. **Initial authentication**: the endpoint authenticates (802.1X or MAB). Posture status is unknown, so ISE returns a limited authorization with a **redirect** (or access to the posture server) and a redirect ACL or dACL.
2. **Discovery**: the posture agent discovers the PSN, either by redirected HTTP/HTTPS traffic or through a configured server name or probe. If the agent is not installed, client provisioning offers it through a portal.
3. **Policy download**: the PSN sends the posture policy and requirements that match this endpoint.
4. **Assessment**: the agent runs checks locally and may start remediation. Users see progress and failures.
5. **Report**: the agent sends results to ISE.
6. **CoA**: ISE changes the endpoint's posture status and sends a **CoA reauthentication**, so the NAD requests a new authorization. The endpoint now matches a **compliant** rule with full access.
7. **Reassessment**: policy can require periodic reassessment, and an endpoint that becomes non-compliant is moved back.

**Troubleshooting points:** limited access ACL must allow DNS, the PSN, remediation servers and the agent update paths; the PSN used for redirect must be the same one that handles posture; certificate trust on the portal and agent must be correct; CoA must succeed.

**Common mistakes:** a redirect ACL that blocks agent traffic, posture traffic landing on a different PSN than the session, and no endpoint access to remediation sources.

### Q23: What guest access models does ISE provide?

<!-- q: new=true; section=Profiling, Posture and Guest -->

**Answer:** ISE provides **guest portals** with three standard flows, each suited to a different audience.

- **Hotspot guest**: the user accepts an **acceptable use policy** and gets access, with no credentials. Simple for lobbies and cafes, with minimal accountability, though ISE can record the MAC address.
- **Self-registered guest**: the guest fills in a form and receives credentials (display, email or SMS). Optionally requires **sponsor approval**. Gives accountability and time-limited accounts.
- **Sponsored guest**: an employee, the **sponsor**, creates a guest account through a **sponsor portal** and shares the credentials. Strongest control, used for visitors, contractors and events.

Related concepts:
- **Guest types** define account duration, allowed days and times, device limits and sponsor groups.
- **Portal customisation**: branding, language, AUP text and post-login redirect.
- **Guest endpoints** can be stored in an endpoint group so returning devices skip login for a period.

Access is enforced through **Central Web Authentication (CWA)** on wired or wireless, and the authorization after login typically sends internet-only access through a VLAN or ACL.

**Design considerations:** put guest traffic in a separate VLAN or tunnel (such as to a DMZ anchor), restrict it to the internet and DNS, and make the portal reachable through a certificate name guests' devices trust. Consider data retention and privacy rules for guest records.

**Common mistakes:** guests who can reach internal subnets, and portal certificates that trigger browser warnings and train users to ignore them.

### Q24: How does Central Web Authentication (CWA) redirect work, and what does the redirect ACL do?

<!-- q: new=true; section=Profiling, Posture and Guest -->

**Answer:** In **CWA** the web login page is hosted by ISE, not the NAD. The flow:

1. The guest connects; the switch or WLC sends **MAB** (open SSID with MAC filtering on wireless).
2. ISE does not know the MAC, so authorization returns **access-accept with a URL redirect** and a **redirect ACL** name, plus possibly a pre-authentication ACL.
3. The guest opens a browser. HTTP and HTTPS traffic that matches the redirect ACL is intercepted by the NAD and redirected to the **ISE guest portal** (with a session ID).
4. After the guest logs in, ISE sends a **CoA** and the NAD reauthenticates the session.
5. The new authorization matches a guest rule and grants internet access.

The **redirect ACL** is not a firewall filter. Entries that **permit** define traffic to be **redirected**, and entries that **deny** are excluded from redirection (DNS, DHCP, traffic to ISE).

**Cisco IOS-XE switch configuration:**
```
ip access-list extended REDIRECT-ACL
 deny   udp any any eq domain
 deny   udp any eq bootpc any eq bootps
 deny   ip any host 10.1.1.10
 permit tcp any any eq www
 permit tcp any any eq 443
!
ip http server
ip http secure-server
```
The switch also needs device tracking configured per the release guide, and ISE references the ACL name in the authorization profile.

:::accuracy
In a redirect ACL, `permit` means "redirect this", not "allow it through". Many broken portals come from reading it the wrong way round.
:::

### Q25: Explain BYOD onboarding in ISE.

<!-- q: new=true; section=Profiling, Posture and Guest -->

**Answer:** **BYOD** lets personal devices join securely, normally by moving them from a password-based or open first connection to a **certificate-based** identity. The aims are to keep personal devices off corporate trust levels unless registered and to give each device its own revocable credential.

Typical flow (**single SSID** variant):
1. The user connects with **PEAP** and directory credentials.
2. ISE sees an unregistered device and returns a **redirect** to the **BYOD portal**.
3. The portal registers the device and runs **native supplicant provisioning (NSP)**. On supported OSes, a wizard or profile configures the Wi-Fi settings and installs a **client certificate**.
4. ISE issues the certificate from its **internal CA**, or forwards the request to an external CA (for example through SCEP or similar).
5. A **CoA** or reconnect happens; now the device authenticates with **EAP-TLS** and matches a BYOD authorization rule.

A **dual SSID** design uses an open or PEAP onboarding SSID and a secure production SSID. The device is moved after provisioning.

Other pieces: **My Devices portal** so users can lost-mark or delete their devices, device limits per user, and endpoint groups for registered devices.

**Design considerations:** decide who runs the CA and certificate lifecycle, choose how MDM-managed devices differ from unmanaged, and test each OS version, since OS changes regularly break wizards.

**Common mistakes:** poor certificate template settings, no revocation path when a device is lost, and not testing the iOS and Android provisioning each time the OS updates.

### Q26: How do you choose between profiling, posture and 802.1X for a given device?

<!-- q: new=true; section=Profiling, Posture and Guest -->

**Answer:** They answer different questions, and mature designs combine them.

- **802.1X** proves **identity** (user, machine, certificate). Use it for any endpoint with a supplicant.
- **Profiling** tells you **what the device is**. It is valuable to classify MAB devices, and as a condition ("this is a printer") that limits where a MAC-authenticated device may go.
- **Posture** tells you the **health** of a managed computer. It needs an agent, so it is only for supported laptops and desktops.

Decision guide:
| Device type | Typical approach |
|---|---|
| Corporate laptop | 802.1X with EAP-TLS or chaining, optionally posture |
| BYOD phone or laptop | PEAP or onboarding then EAP-TLS, limited access |
| Printer, camera, sensor | MAB + profiling, restricted ACL or SGT |
| Guest | CWA, internet only |
| Headless medical or OT device | MAB or profiling with strict SGACL, plus monitoring |

**Design considerations:** assign the lowest access that still works, use an SGT for segmentation rather than many VLANs, and record exceptions in a managed list instead of ad hoc static MAC entries.

**Common mistakes:** applying posture to devices that cannot run an agent, and trusting a profile for sensitive access when a MAC could be cloned.

### Q27: What is TrustSec and how do SGTs and the SGACL matrix work?

<!-- q: new=true; section=TrustSec and Integrations -->

**Answer:** **Cisco TrustSec** (software-defined segmentation) separates **who or what a device is** from **where it is** in the network. Endpoints and servers are placed into **Security Groups** and each group has a **Security Group Tag (SGT)**, a 16-bit value. Policy is written between groups, not IP subnets.

Three steps:
- **Classification**: assign an SGT. Dynamically through ISE authorization (an SGT in the profile), or statically by IP, VLAN, subnet or port mapping.
- **Propagation**: carry the SGT across the network, either **inline** in the Ethernet frame (CMD header) on supported links, or through **SXP**.
- **Enforcement**: at an enforcement point (switch, firewall, router) the **SGACL** applies for the source and destination SGT pair.

In ISE the policy is a **matrix**: rows are source SGTs, columns are destination SGTs, each cell holds an SGACL or default action. Example: Employees to Servers permit, IoT to Servers deny, IoT to Internet permit.

Advantages: simpler ACLs, policy follows the user, fewer VLANs and subnets to manage, and consistent policy across wired, wireless and VPN.

ISE distributes the matrix to enforcement devices over the TrustSec **environment data and policy** download. Devices need to be configured as TrustSec devices with credentials.

**Common mistakes:** over-designing dozens of SGTs at the start, and not planning how traffic will be tagged on links where inline tagging is not supported.

### Q28: What is SXP and when do you use inline tagging instead?

<!-- q: new=true; section=TrustSec and Integrations -->

**Answer:** **SGT eXchange Protocol (SXP)** carries **IP-to-SGT bindings** between devices over a TCP session (default port **64999**). A **speaker** sends bindings and a **listener** receives them. It is used when a device on the path cannot tag frames (older switches, some WAN or firewall platforms), so the mapping is shared out of band instead.

Contrast with **inline tagging**: the SGT travels in each packet's Layer 2 header, hop by hop. It is scalable and needs no binding table synchronisation but requires hardware and link support (and often MACsec-capable or compatible interfaces) on every hop.

Practical choice:
- Use **inline** where the whole path supports it, such as between modern campus and data center switches.
- Use **SXP** for the gaps: legacy switches, firewalls or places where only IP binding is known.

**Cisco IOS-XE switch configuration (concept sample):**
```
cts sxp enable
cts sxp default password <password>
cts sxp connection peer 10.1.1.30 password default mode local speaker
```
Verify with `show cts sxp connections` and `show cts role-based sgt-map all`.

**Design considerations:** SXP scales with the number of bindings, so use **SXP reflectors** or ISE as an SXP hub carefully and check scale guidance in Cisco documentation. Use consistent passwords and check the timers.

**Common mistakes:** forgetting that SXP only shares bindings, not policy, and leaving a speaker without a listener on the other side so enforcement never has the mapping.

### Q29: What is pxGrid and what does it enable?

<!-- q: new=true; section=TrustSec and Integrations -->

**Answer:** **Platform Exchange Grid (pxGrid)** is ISE's publish and subscribe framework for sharing **context** with other security and network products. ISE (the pxGrid controller) publishes information such as session and user identity, device type, posture state, SGT assignment and endpoint group. Subscribed partners consume it, and some can send back actions such as **adaptive network control (ANC)** mitigation: quarantine, port shut or reauthenticate an endpoint.

Why it matters: a firewall sees an IP address, ISE knows who owns it. With pxGrid, the firewall can write rules by **user or SGT** instead of IP. A SIEM can enrich alerts with identity. A threat detection tool can trigger quarantine without a person logging into ISE.

Security model:
- Clients authenticate to pxGrid with **certificates** (or account-based credentials in some versions) and need approval by the ISE admin or auto-approval.
- Authorisation is per **topic** (what a client may subscribe to or publish).
- Communications are TLS-protected, using WebSockets and REST in current versions.

:::update
Current deployments use **pxGrid 2.0**, based on REST and WebSocket with STOMP. Older pxGrid 1.0 integrations use XMPP and are deprecated; check the product compatibility lists.
:::

**Design considerations:** run pxGrid on dedicated nodes in large deployments, monitor certificate expiry (pxGrid certificate issues break integrations quietly), and restrict approvals.

**Common mistakes:** trusting every client automatically and not tracking which systems have ANC authority.

### Q30: How does ISE integrate with Firepower, Stealthwatch, DNA Center and a SIEM?

<!-- q: new=true; section=TrustSec and Integrations -->

**Answer:** ISE is a source of **identity and policy context** for other tools, and several integrate in both directions.

- **Firepower / Secure Firewall**: through **pxGrid** or the **Identity Services** connector, the firewall maps IPs to **users and SGTs** for identity-based access control. It can also trigger ISE remediation for flagged hosts (quarantine through ANC).
- **Stealthwatch (Secure Network Analytics)**: learns session identity from ISE to attach user and device names to flow records, and can send **ANC** quarantine requests.
- **DNA Center (Catalyst Center)**: integrates as the **policy and automation** layer. It can push network device and ISE settings, manage **group-based policy** (SGTs and contracts), and shows identity and assurance information. In SD-Access, ISE is the policy engine and authentication server.
- **SIEM and logging**: ISE sends **syslog** (and pxGrid) to platforms such as Splunk or QRadar, supplying authentication events and accounting for correlation and alerting.
- **MDM / EMM**: ISE queries the MDM server for compliance state of mobile devices.
- **Threat intelligence and vulnerability scanners**: send events that affect endpoint authorization.

**Design considerations:** define which tool is authoritative for each decision (for example ISE for access, the firewall for traffic policy) to avoid conflicts, and secure pxGrid with proper certificates.

**Common mistakes:** enabling ANC without a defined process, so a false-positive alert quarantines a critical server, and flooding the SIEM with every debug-level event.

### Q31: How are certificates used in ISE, and why does expiry cause outages?

<!-- q: new=true; section=Deployment and Operations -->

**Answer:** ISE uses certificates for several distinct purposes, each assigned to a **system certificate** through a **usage** tag:
- **Admin**: the web interface and inter-node communication.
- **EAP Authentication**: the certificate presented to supplicants (PEAP, EAP-TLS, EAP-FAST).
- **Portal**: guest, sponsor, BYOD, posture and My Devices portals.
- **pxGrid**: for integration clients.
- **SAML** and **messaging** or **DTLS** usages for particular services.

Separately, the **Trusted Certificates** store holds CA certificates that ISE trusts for client certificates, AD LDAPS, pxGrid clients and other integrations. Trust options control which purposes each CA is trusted for.

**Chain trust:** a client validates the ISE EAP certificate by building a chain to a root it trusts, so the client must trust the issuing CA (and intermediate). ISE must likewise have the CA chain of client certificates.

**Why outages happen:** an expired EAP certificate makes clients fail the TLS handshake, so **802.1X stops for everyone** at once. An expired admin certificate breaks node communication. An expired internal CA or intermediate invalidates all client certificates.

Practices:
- Track every certificate expiry with alerting well in advance.
- Use SAN and the right EKU.
- Replace the same-named certificate with a new one signed by the same CA, to avoid reconfiguring supplicants.
- Check current guidance on admin certificate changes, since replacing it may restart services.

**Common mistakes:** a self-signed EAP certificate that clients never trusted, and forgetting the PSNs, which each have their own system certificates.

### Q32: How do you back up, patch and upgrade ISE, and what about rollback?

<!-- q: new=true; section=Deployment and Operations -->

**Answer:** There are two backup types: **configuration backup** (policy, settings, certificates in the PAN database) and **operational backup** (MnT logs and reports). Both write to a **repository** (SFTP, FTP, NFS or similar) configured in ISE. Schedule them, encrypt them, test restores, and protect the backup key.

**Patching** installs a cumulative fix on a specific release. In a distributed deployment the patch is applied from the PAN to nodes in sequence. A patch can generally be **rolled back** through the same interface, so it is a lower-risk change than an upgrade.

**Upgrading** to a new release has several methods, and the supported paths change per version, so read the release's upgrade guide:
- **In-place / GUI upgrade** of a deployment, usually with a staged order (secondary PAN first, then other nodes, then primary).
- **Backup and restore to a fresh installation**: build new nodes on the new version and restore configuration. This gives a clean rollback by keeping the old nodes untouched, and is often safest for large changes.
- **Parallel new deployment**, moving NADs gradually to the new PSNs.

**Rollback:** there is generally no simple in-place rollback of a major upgrade, so plan one through backups, snapshots (for virtual nodes, as supported) or by keeping the old deployment alive.

Before any change: check licence, certificates, free disk, health of replication, and compatibility of ISE, Secure Client and NAD software.

**Common mistakes:** upgrading without a tested restore, and doing it during business hours without an outage plan for authentications.

### Q33: How should ISE be designed for high availability across multiple sites?

<!-- q: new=true; section=Deployment and Operations -->

**Answer:** Design for failure of a node, a site and a link, and decide what the network does when ISE is unreachable.

**Architecture perspective:**
- **Admin plane**: a primary and secondary **PAN** in separate data centers. By default, the secondary PAN is promoted manually. Optional automatic promotion exists but needs careful design to avoid split-brain risk; check current documentation.
- **Monitoring**: primary and secondary **MnT** in separate locations; both receive logs, and the secondary takes over reporting if the primary fails.
- **Policy service**: at least two PSNs per region, in different failure domains. Remote sites authenticate against the nearest PSNs, with a secondary set elsewhere.
- **NAD configuration**: ordered RADIUS server lists, with **dead criteria** and timers tuned so a failed PSN is skipped quickly.

During PAN loss, PSNs usually keep authenticating from their local policy copy, but you cannot change policy and some flows needing the PAN (for example guest account creation or BYOD registration in some cases) may be affected.

**Design considerations:**
- Check inter-node latency limits and bandwidth in current Cisco sizing guidance.
- Use **node groups** inside a LAN for session failover.
- Plan for the **WAN failure** case: sites that lose access to ISE need local fallback behaviour (critical VLAN, cached credentials) decided in advance.

**Follow-up questions:** where do you place PSNs for a branch with a slow WAN? What happens to sessions already established when a PSN fails?

### Q34: How do you load balance and scale PSNs, and how do you approach sizing?

<!-- q: new=true; section=Deployment and Operations -->

**Answer:** There are two ways to spread RADIUS load.

**On the NAD**: list several PSNs and let the switch distribute. Cisco IOS-XE supports `radius-server load-balance method least-outstanding`, which sends new requests to the server with the fewest outstanding ones. It is simple and needs no extra hardware but gives only approximate balance, and NAD configuration is per device.

**Through a load balancer** (hardware or virtual appliance): NADs point to a **virtual IP**. The balancer must provide:
- **Session persistence** so all packets of one endpoint's authentication (and its EAP conversation) go to the same PSN; commonly keyed on Calling-Station-ID or similar.
- **Health checks** that really test RADIUS, not only that a port is open.
- A **CoA path**: CoA comes from the PSN's own address, so the load balancer must not break source IP expectations, or the NAD must trust that address.
- Balancing of **profiling, guest portal and web** traffic, with the right FQDN and certificate behaviour.

**Sizing at concept level:**
- Capacity depends on the concurrent sessions, the authentication rate (especially at boot or shift change), the protocols used (EAP-TLS and PEAP cost CPU), the number of identity lookups, profiling and logging volume.
- Size PAN/MnT for the number of endpoints and log retention; size PSNs for authentications per second plus failure tolerance (N+1).

Use Cisco's current performance and scaling guides for real numbers, since limits differ per release and platform.

**Common mistakes:** sizing for steady state but not for the morning surge, and a load balancer that source-NATs RADIUS and breaks CoA.

### Q35: What monitoring and diagnostic tools does ISE provide?

<!-- q: new=true; section=Deployment and Operations -->

**Answer:** ISE has several layers of visibility, from quick checks to deep debugging.

- **Live Logs**: near-real-time list of authentications and accounting. Each entry has a **detail view** with the **Steps** the policy engine took, the matched policy set and rules, identity source results and the attributes returned. It is the first place to look.
- **Live Sessions** and **RADIUS authentication reports**: historical and active session data, filterable by user, MAC, NAD, failure reason.
- **Alarms and notifications**: built-in alarms for things like authentication inactivity, certificate expiry, license issues, replication failure, high load or disk usage. Send them by email or syslog.
- **Dashboards**: summaries of authentications, profiles, posture and compliance.
- **TCP dump**: capture packets on a node interface and download for Wireshark, helpful to see whether requests arrive and what is returned.
- **Debug log configuration**: raise logging for specific components, such as runtime AAA, then collect a **support bundle** for Cisco TAC. Remember to return the levels to normal.
- **CLI show commands** on the node, for example `show application status ise`, `show logging application`, `show clock` and `show ntp`.
- **Syslog and SIEM export** for long-term retention.

**Troubleshooting approach:** locate the request in Live Logs; if absent, the request never reached ISE (network, secret, NAD definition). If present and failed, read the Steps.

**Common mistakes:** leaving debug on, hiding alarms instead of fixing causes, and ignoring MnT storage limits.

### Q36: How do you migrate from Cisco ACS to ISE at a concept level?

<!-- q: new=true; section=Deployment and Operations -->

**Answer:** ACS reached end of life, so migration moves its functions into ISE, typically in phases rather than a cutover of everything.

Steps:
1. **Inventory**: network devices, device groups, identity stores, access policies, command sets, shell profiles, authorization profiles and which devices use RADIUS versus TACACS+.
2. **Design the target**: ISE policy sets replace ACS service selection rules. ISE splits **network access** and **device administration** policy, and its model for identity and conditions differs, so a rebuild with review is usually better than a literal copy.
3. **Use migration tooling where available**: Cisco has provided migration tools and export paths for ACS data, but support depends on version; check current documentation. Verify results manually.
4. **Pilot**: stand up ISE, add a few devices, test TACACS+ command sets and RADIUS policies with a test group.
5. **Move in waves**: repoint devices (by site or type) to ISE, keeping ACS as secondary during the transition.
6. **Validate and decommission**: compare logs and authorization outcomes, retire ACS after a stable period.

**Design considerations:**
- Command authorization semantics should be tested carefully, since a missing command set can lock admins out.
- Use the migration as a chance to clean up unused devices and rules.
- Check that every NAD supports what ISE needs, such as CoA.

**Common mistakes:** copying legacy rules without cleaning, and skipping fallback accounts on devices during the move.

### Q37: An endpoint is failing authentication. How do you troubleshoot it step by step in ISE?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Work from the request outward.

1. **Find the request in Live Logs**, filtering by MAC address, username or NAD. 
   - **Not present**: the request never reached ISE. Check IP reachability, firewall rules for UDP 1812/1813, the shared secret, and that the NAD IP is defined in ISE as a network device. ISE drops requests from unknown NADs (a failure such as "RADIUS request dropped" appears in logs or reports).
2. **Open the detail view and read Steps**. They show the order of operations: policy set selected, protocol, identity lookup, authorization result. Find the first step that reports an error.
3. **Match the failure reason** to a cause:
   - wrong password or invalid secret
   - user not found in the identity source
   - client stopped responding or rejected the server certificate (supplicant side)
   - EAP method not allowed in the **allowed protocols** list
   - AD or LDAP unreachable
   - **no authorization rule matched**, so the default denied
4. **Check the matched policy set and rule**. A request that hits the wrong policy set explains unexpected results.
5. **Validate from the NAD side** with `show authentication sessions interface <int> details` and `test aaa group`.
6. **Capture traffic** with TCP dump if the cause is still unclear, and enable component debugging as a last step.

Error numbers shown in Live Logs are indexed in Cisco's message documentation, so use the number to search the exact meaning for your release.

**Common mistakes:** changing policy before reading the Steps, and not noticing that the endpoint is hitting a different PSN than expected.

### Q38: Authentication works for some users but AD authentication fails or the join breaks. What do you check?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Most AD problems come from time, DNS or connectivity.

**Time skew:** Kerberos allows only a small clock difference (default five minutes). If ISE and the domain controllers differ more than that, joins and lookups fail. Check `show clock` and `show ntp` on ISE, configure the same NTP sources as the domain, and correct VM time-sync conflicts.

**DNS:** ISE must resolve the domain name, DC SRV records and its own FQDN. A wrong DNS server or missing reverse zone causes join and authentication failures.

**Connectivity and ports:** firewalls between each PSN and the DCs must permit the required AD ports (DNS, Kerberos, LDAP, SMB, RPC, Global Catalog; see Cisco's port list).

**Join and account problems:**
- the join account lacks rights, or the computer object is stale or in the wrong OU
- the machine password rotated incorrectly or the object was deleted
- one PSN is not joined, so only requests landing on that node fail
- the domain controller selected is slow, unreachable or in a far site

**Authentication specifics:**
- MSCHAPv2 failures such as account locked, expired password or logon hours.
- Group retrieval fails or the user is in too many groups.
- Machine authentication name formats (host/name) not matching.

**Approach:** check the AD join point status per node, use the AD diagnostic tests, read the Live Logs steps for AD errors, and compare with a user log in from a Windows member server.

**Common mistakes:** assuming a problem is certificate-related when it is time or DNS, and fixing only one node.

### Q39: Clients reject ISE's certificate or EAP-TLS fails. How do you troubleshoot certificate problems?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Determine which side is failing the TLS handshake.

**Client rejects ISE (PEAP or EAP-TLS):**
- The Live Logs show a failure such as the client rejecting the server certificate or the supplicant stopping its response.
- Causes: the CA chain is not trusted on the client, the ISE EAP certificate is **expired**, the name in the supplicant's trusted server settings does not match the certificate subject or SAN, or the EKU is missing.
- Fix: install the correct root and intermediate CAs on clients (group policy or MDM), re-issue the EAP certificate with proper SAN and EKU, and ensure the full chain is sent.

**ISE rejects the client (EAP-TLS):**
- ISE does not trust the issuing CA of the client certificate, so the CA must be imported into **trusted certificates** with the right trust usage.
- The client certificate is expired, revoked (OCSP or CRL check), or lacks the client authentication EKU.
- The **Certificate Authentication Profile** extracts a field that does not match the directory account.
- OCSP or CRL servers unreachable and policy set to fail closed.

**Tools:** the Live Logs detail, the certificate details in the client's store, a packet capture of the TLS handshake, and ISE certificate and trust pages.

**Design considerations:** monitor expiry well ahead of time, automate renewal, keep chain files complete, and test with a pilot client before replacing a production EAP certificate.

**Common mistakes:** installing only the leaf certificate without the intermediate, and checking the wrong node, since each PSN has its own EAP certificate.

### Q40: CoA is not working: posture or guest users stay on restricted access. What do you check?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** CoA is ISE sending a UDP request to the NAD, so check each part of that path.

1. **NAD configuration**: the switch needs `aaa server radius dynamic-author` with a `client` entry for the PSN and the matching key. On a WLC, CoA support must be enabled for the RADIUS server. In ISE, the network device entry must match the NAD's IP and use the same shared secret (and the right CoA port setting).
2. **Network path**: UDP **1700** (Cisco default) or **3799** (RFC) from the PSN to the NAD must be allowed. Firewalls and ACLs often block it because they only allow the NAD-to-ISE direction.
3. **Correct PSN and source**: the CoA comes from the PSN that handled the session. A load balancer or NAT changing the source address makes the NAD ignore it.
4. **Session match**: CoA identifies the session by session ID or MAC. If the session already ended, or the NAD has a different session ID, ISE gets a **CoA-NAK**. Check the CoA details in Live Logs.
5. **CoA type**: a VLAN change requires a port bounce or a new DHCP lease. Reauthentication alone leaves the host with an old IP.
6. **Trigger**: for posture and profiling, ensure the CoA option is enabled for the relevant policy, and the posture result was really reported.
7. **Capture**: TCP dump on the PSN and a packet capture on the NAD show whether the request and the ACK/NAK happened.

**Verification on the switch:** `show authentication sessions interface <int> details` for the current authorization, and `debug radius` for CoA messages, used briefly.

**Common mistakes:** firewalls blocking the CoA port and a secret mismatch only in the dynamic-author block.

### Q41: Which switch-side commands do you use to troubleshoot 802.1X, MAB and RADIUS?

<!-- q: new=true; section=Troubleshooting -->

**Answer:** Start with state, then connectivity, then debugs.

**Session state:**
- `show authentication sessions interface Gi1/0/10 details` (legacy style) shows status, method (dot1x or mab), authorization result, ACLs, VLAN, SGT and which methods have been tried. In IBNS 2.0, `show access-session interface Gi1/0/10 details` gives the equivalent.
- `show dot1x interface Gi1/0/10 details` shows the 802.1X port state and timers.

**RADIUS server status:**
- `show aaa servers` shows whether each server is marked alive or dead, and counters for requests, timeouts and failures.
- `test aaa group ISE-GROUP <test-user> <password> new-code` sends a test authentication using a server group and verifies reachability and shared secret. Create a test identity in ISE and remember the test uses a simple method, so success proves transport and secret, not EAP.

**Configuration:**
- `show running-config interface Gi1/0/10`, `show running-config | section aaa` and `show running-config | section radius` to confirm the lines in earlier questions.

**Debugging (use sparingly, ideally with a logging filter or on a single port, because debug output can load a production switch):**
- `debug radius` for packets to and from ISE.
- `debug dot1x events` for the EAP exchange on the switch.
- Platform authentication debug options differ by release; check the documentation.

**Interpretation:** a server that is dead explains local fallback behaviour. If the switch never sends a request, look at the port state and the order and priority commands. If the response is a reject, go back to the ISE Live Logs.

**Common mistakes:** leaving debugs enabled and testing with real production credentials.

### Q42: Describe a phased campus 802.1X/NAC rollout with ISE.

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** A company with a few thousand wired endpoints wants network access control without disrupting users.

**Answer:** Plan in phases and let data drive each step.

1. **Discovery and design**: inventory endpoints and NADs, define user, device and guest classes, choose EAP methods, certificate strategy and success criteria. Build the ISE deployment (redundant PAN/MnT and PSNs) and certificates.
2. **Foundation**: configure AAA, RADIUS and CoA on a pilot of switches, add NADs to ISE, set up AD, and enable logging and profiling.
3. **Monitor mode**: enable `authentication open` and 802.1X/MAB on all target ports. Nothing is blocked, but Live Logs reveal who fails and why. Fix supplicants, certificates and missing MAB entries. Use profiling to classify devices.
4. **Policy refinement**: build authorization rules for employees, phones, printers and unknown devices, and add endpoint groups. Introduce **SGTs** or dACLs in a reporting-only way.
5. **Enforcement pilot**: move one building or group to low-impact or closed mode, with help-desk training and a documented exception path.
6. **Scale-out**: roll by site using templates or automation. Add posture, guest and BYOD after the base is stable.
7. **Operate**: monitor, review exceptions, renew certificates, upgrade on a schedule.

**Design considerations:** executive sponsorship, communications to users, rollback commands ready on each switch, and success measures such as percentage of endpoints authenticated.

**Common mistakes:** going to closed mode before monitoring data is clean, and skipping the help-desk process.

### Q43: How do you handle printers, IoT and other headless devices in a NAC design?

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** Hundreds of printers, cameras, badge readers and medical or OT devices that cannot run a supplicant must be onboarded safely.

**Answer:** Treat them as a class with their own risk model.

**Identification**
- Use **MAB** to give them a network identity, combined with **profiling** (DHCP, RADIUS, SNMP/CDP/LLDP and HTTP probes) to classify each type, so a MAC alone does not decide access.
- Import known MAC addresses from asset systems into **endpoint identity groups** for critical devices.

**Authorization**
- Assign type-specific profiles: printers to the print VLAN or an **SGT** that may only talk to print servers, cameras to a video segment, and OT devices to tightly limited zones.
- Prefer **SGACLs** or dACLs to limit east-west traffic, rather than a large VLAN sprawl.
- Send unknown devices to a quarantine or restricted profile, and alert when the profile changes unexpectedly, which can signal MAC spoofing.

**Hardening options**
- Use **802.1X where supported** (some modern cameras and printers support EAP-TLS).
- Consider **MAC-based rules plus port-level checks**, such as expected switch port, location or device-sensor data, to detect cloned MACs.
- For sensitive devices, add **vendor-supplied profiles** and monitor for anomalies via a security analytics tool and pxGrid.

**Operational process:** onboarding workflow for new devices, ownership of the asset database, and periodic cleanup of stale endpoints.

**Common mistakes:** allowing profiled devices broad access because "it's only a printer", and no process when a device is replaced and its MAC changes.

### Q44: What happens when ISE or the RADIUS servers are unreachable, and how do critical VLAN and inaccessible authentication bypass work?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** If no PSN responds, the NAD cannot authenticate new endpoints. How it behaves depends on configuration.

**Detection:** the switch marks a server **dead** after the configured criteria and checks it again later. Related global commands include `radius-server dead-criteria time 5 tries 3` and `radius-server deadtime <minutes>`. You can also use a probe user with `automate-tester` on the server definition, so the switch detects when the server is back without waiting for a real client.

**Inaccessible authentication bypass (IAB) / critical authentication:** when all servers are dead, the switch authorizes the port locally into a **critical VLAN** or applies a critical service template so users keep working. When servers return, the switch **reinitialises** the session and the endpoint authenticates normally.

**Cisco IOS-XE switch configuration (legacy style):**
```
interface GigabitEthernet1/0/10
 authentication event server dead action authorize vlan 999
 authentication event server dead action authorize voice
 authentication event server alive action reinitialize
```
With IBNS 2.0 the same intent is expressed in the control policy using server-unavailable and server-available events and service templates.

**Design considerations:**
- Decide what the critical VLAN allows. Full access is fail-open and favours availability, a restricted VLAN is fail-closed and limits risk.
- Existing authenticated sessions normally stay up; only new sessions are affected.
- Ensure dead and alive timing prevents flapping.
- Test the behaviour in the lab by blocking RADIUS on a pilot switch.

**Common mistakes:** critical VLAN with no DHCP or routing so users think the network is down, and no reinitialise action so devices stay in the critical VLAN after recovery.

### Q45: How would you answer a Zero Trust and NAC architecture design question using ISE, fail-open versus fail-closed included?

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** An architect asks you to design secure access for a multi-site enterprise with wired, wireless, VPN, BYOD, guests and IoT, while keeping the business running.

**Architecture perspective:** Zero Trust means no implicit trust from network location. Every access decision uses **identity, device state and context**, is least-privilege, and is continuously verified. ISE is the **policy decision point** for network access; switches, WLCs, VPN and firewalls are **enforcement points**.

**Design considerations:**
- **Identity**: EAP-TLS or chaining for managed devices, PEAP or onboarding for BYOD, MAB with profiling for headless devices, CWA for guests, and MFA via SAML or token on VPN.
- **Device trust**: posture or MDM compliance as an input to authorization.
- **Segmentation**: **SGTs** with an SGACL matrix, shared with firewalls over **pxGrid**, so policy follows identity across campus, branch, data center and VPN.
- **Visibility and response**: logs to a SIEM, ANC quarantine through pxGrid with a defined process.
- **Resilience**: redundant PAN, MnT and PSNs across sites, tested failover, and monitored certificates.

**Fail-open versus fail-closed:**
- **Fail-open** (critical VLAN with broad access) protects availability but means an attacker who can break authentication gets access.
- **Fail-closed** protects security but risks outages for clinical, manufacturing or safety systems.
- A balanced answer is **risk-based**: critical authentication to a limited VLAN for general users, a more permissive path for life-safety or operational systems with compensating controls, and strong monitoring for any fail-open event.

**Follow-up questions:** how do you phase it, how do you measure success, who owns exceptions, and what is your rollback plan?

**Common mistakes:** treating NAC as a one-time project rather than an operating service, and ignoring the human process around exceptions and onboarding.
