<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### G1: How is a Google Cloud VPC different from an AWS VPC, and why does it matter for design?

<!-- q: new=true; section=VPC Fundamentals -->

**Answer:** A Google Cloud **VPC network is a global resource**, while its **subnets are regional** and span every zone in the region. An AWS VPC is regional and its subnets are tied to one Availability Zone. A GCP VPC is also a pure software-defined construct with no CIDR of its own: only subnets (primary plus optional secondary ranges) carry IP ranges.

| Aspect | Google Cloud | AWS |
|---|---|---|
| VPC scope | Global | Regional |
| Subnet scope | Regional (all zones in the region) | Single AZ |
| VPC CIDR | None; ranges live on subnets | Required primary CIDR (plus secondaries) |
| Cross-region private traffic | Works inside one VPC with no extra construct | Needs peering or Transit Gateway |
| Default internal routing | Implicit subnet routes to every subnet in the VPC | Local route in each VPC route table |
| Firewall model | Distributed, VPC-level rules and policies targeting tags, service accounts or secure tags | Security groups on ENIs plus stateless NACLs on subnets |

**Architecture perspective:** One global VPC can span regions, so a single network can hold a multi-region application with private connectivity and no peering. Isolation is normally built with **projects, Shared VPC and firewall policy**, not with many small VPCs.

**Design considerations:**
- Plan IP space as if the VPC were one flat routing domain, because subnet routes are created automatically for every subnet in every region.
- Subnets cannot overlap inside a VPC and cannot overlap with peered VPCs.
- A VM can have multiple NICs, each attached to a different VPC network in the same project.

**Common mistakes:** Treating subnets as AZ-scoped, and creating a VPC per application when Shared VPC plus policy would do.

**Follow-up questions:** How does global dynamic routing change what a Cloud Router learns and advertises? How would you segment prod and non-prod in one organisation?



### G2: Explain auto mode versus custom mode VPC networks, and how subnet primary and secondary ranges, reserved addresses and expansion work.

<!-- q: new=true; section=VPC Fundamentals -->

**Auto mode** networks automatically create one subnet per region from the **10.128.0.0/9** block, and new regions get subnets automatically. **Custom mode** networks start with no subnets; you create exactly what you need. Production designs use custom mode because auto mode ranges overlap with on-premises and other VPCs, and the ranges cannot be changed. An auto mode network can be converted to custom mode, but not back.

**Subnet ranges:**
- Each subnet has a **primary IPv4 range** (VM NICs and internal load balancer IPs).
- It can have **secondary ranges** used for **alias IPs**, which GKE uses for Pod and Service CIDRs.
- In every primary IPv4 range, Google reserves the **first two and last two addresses** (network, default gateway, second-to-last reserved, broadcast), so a /29 has only 4 usable addresses.
- You can **expand** a subnet primary range (change the prefix to a shorter length) without downtime, but you can never shrink it.

```
gcloud compute networks create prod-vpc --subnet-mode=custom

gcloud compute networks subnets create app-eu \
  --network=prod-vpc --region=europe-west1 --range=10.10.0.0/20 \
  --secondary-range=pods=10.64.0.0/14,services=10.68.0.0/20 \
  --enable-private-ip-google-access

gcloud compute networks subnets expand-ip-range app-eu \
  --region=europe-west1 --prefix-length=19
```

**Common mistakes:** Leaving the **default network** (auto mode with permissive default rules) in new projects; enforce `constraints/compute.skipDefaultNetworkCreation`. Also forgetting that secondary range sizing for GKE is hard to fix later.

**Best practices:** Allocate non-overlapping RFC 1918 space per environment and region, document it in IPAM, and consider using non-RFC 1918 or Class E ranges only after confirming on-premises and partner compatibility.

**Follow-up questions:** Can two subnets in different regions use the same range? (No, subnets in one VPC cannot overlap.) Can you extend a secondary range? (Yes, you can add secondary ranges; extending existing ones depends on use, verify against current Google Cloud docs.)



### G3: Why can't you run VRRP, keepalived or GARP-based failover in Google Cloud, and how does the Andromeda network work?

<!-- q: new=true; section=VPC Fundamentals -->

**Andromeda** is Google's software-defined network virtualization stack. The VPC is not a Layer 2 broadcast domain. Packets are encapsulated and forwarded by host-level virtual switching and a distributed control plane, so there is no real switch, VLAN or broadcast segment between VMs.

**Consequences for design:**
- The VPC network answers ARP/NDP itself. VMs cannot learn or spoof a neighbor's MAC, so **gratuitous ARP does not move an IP** between VMs.
- **Broadcast and multicast are not supported** in the VPC data plane, so VRRP, HSRP, keepalived (VRRP mode), and Layer 2 clustering protocols do not work as on-premises.
- Anti-spoofing is on by default: a VM can only send traffic with its own IPs unless **IP forwarding** (`canIpForward`) is enabled.

**How highly available VIPs are done instead:**
- **Internal passthrough Network Load Balancer** (frontend VIP, health-checked backends).
- **Alias IP ranges** that you move between VMs through the API (slow, scripted failover).
- A **custom static route** whose next hop is a VM or an internal passthrough load balancer.
- **BGP via Cloud Router** to a router appliance (Network Connectivity Center).

**Scenario:** A lift-and-shift active/passive firewall pair that uses VRRP must be redesigned. Typical outcome: active/active or active/passive NVAs behind an internal load balancer used as a **next hop** (see the NVA question), with health checks deciding the active unit.

:::accuracy
Do not describe Google VPC as "Layer 2". Two VMs in the same subnet still send traffic through the virtual network; they are not on a shared Ethernet segment, and the default gateway is a virtual address, not a device you can log into.
:::

**Follow-up questions:** How does an NVA see client source IPs behind an internal passthrough load balancer? (Passthrough preserves source IP.) How would you do HA for a license server that needs one fixed IP?



### G4: What are the MTU options in Google Cloud and where do MTU mismatches show up?

<!-- q: new=true; section=VPC Fundamentals -->

A VPC network has a configurable **MTU**, with a default of **1460** bytes, and supported alternatives of **1500** and **8896** (jumbo). The MTU is set on the network and applies to all VM interfaces in it; set it when creating the network or later (VMs pick it up after a restart or DHCP renewal, verify behavior for your images).

```
gcloud compute networks create prod-vpc --subnet-mode=custom --mtu=1500
gcloud compute networks update prod-vpc --mtu=8896
```

**Where mismatches hurt:**
- **Cloud VPN (HA VPN):** IPsec overhead reduces the usable payload. The documented gateway MTU is **1460**, and the effective inner MTU is lower; clamp TCP **MSS** and avoid fragmentation. Verify the current numbers for your gateway type.
- **Cloud Interconnect VLAN attachments:** support MTU **1440** (default), **1460**, **1500** and **8896**. All devices on the path must agree, including the on-premises router interface and any firewall.
- **VPC Peering and Shared VPC:** peered networks should use a consistent MTU, otherwise the lower value applies for packets crossing between them. Larger packets are dropped or fragmented if DF is set.
- **Third-party NVAs and tunnels (GRE, VXLAN):** encapsulation adds overhead; configure the NVA interface MTU and clamp MSS.

**Troubleshooting:** Symptoms are "small requests work, large ones hang", TLS handshakes stalling after ClientHello, or SMB/NFS stalls. Test with `ping -M do -s <size>` (Linux) from both ends, check ICMP "fragmentation needed" is not blocked by a firewall, and compare the MTU on both interfaces.

**Follow-up questions:** Does jumbo frame traffic work across the Internet? (No, path MTU to the Internet is typically 1500 or less.) Do you get jumbo frames between VMs in different regions? (Within one VPC set to 8896, yes, subject to current documented limits.)



### G5: How do VPC firewall rules work: implied rules, priority, statefulness, and tags versus service accounts?

<!-- q: new=true; section=Firewalling -->

**Answer:** GCP VPC firewall rules are **distributed and stateful**, enforced at each VM NIC (not on a central appliance). Rules are **allow or deny, ingress or egress**, with a **priority from 0 to 65535 (lower number wins)**. Each rule applies to a **target** and matches a source/destination.

**Implied rules (cannot be deleted):**
- **Allow all egress**, priority 65535.
- **Deny all ingress**, priority 65535.
- Some traffic is always blocked regardless of rules (for example, egress to external IPs on **TCP 25**, and certain protocols to the metadata server are always allowed).

**Targets:**

| Target type | Characteristics |
|---|---|
| All instances in the network | Broad, rarely a good idea |
| **Network tags** | Free-form labels set by anyone who can edit the VM; weak security boundary |
| **Service accounts** | Identity-based; only IAM principals who can attach the service account change the target; stronger |
| **Secure tags** (network firewall policies) | IAM-governed key/value tags; see the firewall policy question |

**Configuration:**

```
gcloud compute firewall-rules create allow-ssh-from-iap \
  --network=prod-vpc --direction=INGRESS --action=ALLOW \
  --rules=tcp:22 --source-ranges=35.235.240.0/20 \
  --target-service-accounts=web-sa@PROJECT.iam.gserviceaccount.com \
  --priority=1000 --enable-logging
```

**Best practices:** Prefer service-account or secure-tag targets over network tags; add an explicit **deny-all at priority 65534 with logging** so denied connections are visible (implied rules cannot be logged); keep rules narrow and use firewall policy for guardrails.

**Common mistakes:** Assuming rules are per subnet; forgetting that **egress** to a destination needs allow on the source side and **ingress** allow on the destination side; expecting rules to apply across projects in a peered VPC (they do not).

**Follow-up questions:** Why are rules stateful? (Return traffic for established flows is allowed automatically.) How are connection tracking limits relevant? (Tracking table limits exist per VM; verify current values.)



### G6: Explain hierarchical firewall policies, global/regional network firewall policies, secure tags and the rule evaluation order.

<!-- q: new=true; section=Firewalling -->

**Answer:** Firewall policies are reusable rule collections that can be attached at the **organization, folder, or VPC network** level, in addition to classic VPC firewall rules.

| Policy type | Attached to | Notes |
|---|---|---|
| Hierarchical firewall policy | Organization or folder | Inherited by all projects below; ideal for guardrails |
| Global network firewall policy | VPC network | Replaces classic rules; supports secure tags, FQDN, geo, address groups |
| Regional network firewall policy | VPC network, one region | Rules apply to that region |

**Evaluation order (high level):**
1. Organization policy, then folder policies (hierarchical).
2. **VPC firewall rules and global network firewall policy**. The default order is VPC rules first, then policy; it is configurable per network with the network firewall policy enforcement order setting.
3. Regional network firewall policy.
4. Implied rules.

Within a policy, rules are evaluated by priority. An action of **goto_next** passes the decision to the next level; **allow** and **deny** are terminal; **apply_security_profile_group** sends traffic to Cloud NGFW Enterprise for L7 inspection.

**Secure tags:** key/value tags managed by Resource Manager with **IAM-controlled** binding. They can be used as source and target in network firewall policies, so only authorised admins can change a workload's security posture. Network tags can be edited by anyone who can edit the instance, so secure tags are the enterprise answer to tag-based segmentation.

**Architecture perspective:** Use hierarchical policy for non-negotiable rules (block known bad ranges, allow IAP and health-check ranges, deny RDP/SSH from the Internet), and delegate application rules to project teams through network firewall policy with secure tags.

**Common mistakes:** Using `allow` in a hierarchical policy when `goto_next` was intended, which silently bypasses lower-level deny rules.

**Follow-up questions:** How would you audit shadowed rules? (Firewall Insights.) How do secure tags differ from labels? (Labels are metadata for billing and filtering, not firewall targets.)



### G7: What are the Cloud NGFW tiers, and what does the Enterprise tier add?

<!-- q: new=true; section=Firewalling -->

**Cloud Next Generation Firewall (Cloud NGFW)** is Google's distributed, fully managed firewall service. It is delivered in tiers; confirm the current names and feature split in the documentation.

| Tier | Typical capabilities |
|---|---|
| **Essentials** | Stateful L3/L4 policy with network firewall policies |
| **Standard** | Adds FQDN objects, geolocation, Google Threat Intelligence IP lists, address groups |
| **Enterprise** | Adds **intrusion prevention (IPS)** with Palo Alto Networks threat signatures and **TLS inspection**, delivered through **firewall endpoints** |

**How Enterprise works:**
1. Create a **firewall endpoint** (zonal, organisation-scoped resource) and **associate** it with the VPC.
2. Create a **security profile** (threat prevention severity/action overrides) and a **security profile group**.
3. Create a **TLS inspection policy** using a CA from **Certificate Authority Service**, and distribute the CA to clients.
4. In a network firewall policy rule, use `apply_security_profile_group` for matching traffic.

Traffic matching the rule is redirected transparently to the endpoint for inspection, so no appliance routing or NVA load balancer is needed.

**Design considerations:** Endpoints are zonal; plan for at least one per zone where inspected workloads run; TLS inspection needs client trust of the CA, exceptions for pinned or privacy-sensitive categories, and capacity planning. Latency and cost apply per inspected GB.

:::update
Cloud NGFW Enterprise replaced much of the earlier pattern of building Palo Alto VM-Series pairs behind internal load balancers for east-west inspection, although third-party NVAs remain valid where specific vendor features are required.
:::

**Follow-up questions:** What can Enterprise not do that an NVA can? (Vendor-specific features such as full App-ID/User-ID policy, SD-WAN termination or proprietary VPN.) How do you inspect traffic for a workload without TLS inspection? (Rely on SNI/FQDN and IP controls only.)



### G8: How do Packet Mirroring and Cloud IDS work, and when would you use them?

<!-- q: new=true; section=Firewalling -->

**Packet Mirroring** clones traffic from selected VMs (by subnet, network tag or instance) to a **collector**: an **internal passthrough Network Load Balancer** whose forwarding rule is flagged as a **mirroring collector**. Mirrored packets are full copies of ingress and egress, with optional filters on CIDR, protocol and direction, so a third-party IDS, NDR or forensic tool can analyse them.

```
gcloud compute packet-mirrorings create mirror-prod \
  --region=us-central1 --network=prod-vpc \
  --collector-ilb=ids-collector-fr \
  --mirrored-subnets=app-us \
  --filter-cidr-ranges=0.0.0.0/0 --filter-protocols=tcp,udp
```

**Cloud IDS** is a managed detection service. You create an **IDS endpoint** in a zone, attach packet mirroring policies to it, and Google-managed detection (powered by Palo Alto Networks threat research) generates **threat alerts** in Cloud Logging and the console. It is **detection only**; it does not block.

**When to use:**
- Compliance requires IDS and the team does not want to run sensors.
- Forensic capture for a limited window of high-risk workloads.
- Feeding a third-party NDR/SIEM.

**Design considerations:** Mirrored traffic adds load and cost (it counts as egress from the mirrored VM's NIC bandwidth budget); size collectors for peak, keep the collector in the same region as the mirrored VMs, and limit mirroring scope with filters. Encrypted traffic is only visible as metadata unless decrypted before the sensor.

**Follow-up questions:** How does this differ from Cloud NGFW Enterprise IPS? (IDS detects out-of-band; NGFW Enterprise is in-line and can drop.) Can you mirror GKE Pod traffic? (Yes, via node or subnet scope, but Dataplane V2 and encryption affect visibility; verify.)



### G9: Describe the Google Cloud route types and how a route is selected for a packet.

<!-- q: new=true; section=Routing -->

**Route types:**

| Type | Created by | Examples |
|---|---|---|
| **System-generated** | Google | Subnet routes for each subnet range; default route `0.0.0.0/0` to the default internet gateway |
| **Custom static** | You | Next hop: instance, internal passthrough load balancer, VPN tunnel, default internet gateway, etc. |
| **Custom dynamic** | Cloud Router (BGP) | Routes learned from on-premises or other clouds |
| **Peering** | VPC Peering | Peer subnet routes (and custom routes if exchanged) |
| **Policy-based** | You | Match on source, destination and protocol, evaluated before other routes |

**Selection logic (simplified):**
1. **Policy-based routes** are considered first, if any match.
2. Among normal routes, the **most specific destination (longest prefix match)** wins.
3. For the same destination, subnet and peering subnet routes win over custom routes; custom routes compare **priority** (lower number wins, default static priority is 1000; dynamic route priority comes from the BGP **MED** plus Cloud Router base priority and any inter-region cost).
4. Equal-priority routes lead to **ECMP**.

Routes can be scoped with **network tags** (static routes only), so you can send only tagged VMs through an NVA.

**Troubleshooting:** Use the **effective routes** view for a VM NIC in the console, `gcloud compute routes list --filter="network:prod-vpc"`, and **Connectivity Tests** to see which route a probe uses.

:::accuracy
The exact tie-break between static and dynamic routes with the same destination and priority is nuanced. Verify against the current "Routes overview" documentation before quoting it in an interview.
:::

**Common mistakes:** Deleting the default route and forgetting that Private Google Access also relies on a route to the default internet gateway for the Google API VIPs.

**Follow-up questions:** How do you force all egress through an NVA while still reaching Google APIs privately? How do peering custom route imports change selection?



### G10: Explain Cloud Router, regional versus global dynamic routing, MED, custom advertisement and BFD.

<!-- q: new=true; section=Routing -->

**Cloud Router** is a managed control-plane BGP speaker. It is not in the data path. It exchanges routes with HA VPN, Cloud Interconnect VLAN attachments and router appliances, and programs the VPC.

**Dynamic routing mode (per VPC):**
- **Regional** (default): a Cloud Router only programs learned routes into subnets of **its own region**, and advertises only that region's subnets.
- **Global:** learned routes are programmed in **all regions**, and the Cloud Router advertises subnets from all regions. Routes learned from a Cloud Router in a different region receive an **inter-region cost** added to the MED.

**Advertisement modes:**
- **Default:** advertise subnet ranges according to the dynamic routing mode.
- **Custom:** choose `ALL_SUBNETS` groups plus custom prefixes, for example the Google API VIPs `199.36.153.4/30` or `199.36.153.8/30`.

**MED and priority:** the **base priority** (default 100) on a BGP peer becomes the MED advertised to the peer. With global routing, MED = base priority + inter-region cost for routes from other regions. On-premises should prefer the lowest MED when selecting an exit.

**BFD:** Cloud Router supports **Bidirectional Forwarding Detection** for faster failover on Interconnect and HA VPN (verify supported attachment types in current docs). **Graceful restart** is on by default.

```
gcloud compute routers create r1 --network=prod-vpc --region=us-central1 --asn=64514 \
  --advertisement-mode=custom --set-advertisement-groups=all_subnets \
  --set-advertisement-ranges=199.36.153.4/30
gcloud compute routers update-bgp-peer r1 --peer-name=bgp-tun0 --region=us-central1 \
  --advertised-route-priority=200
gcloud compute networks update prod-vpc --bgp-routing-mode=global
```

**Design considerations:** Use two Cloud Routers per region for redundancy, set consistent ASNs on-premises, and watch learned-route quotas. For Partner Interconnect (Layer 2) the Google side uses **ASN 16550** on its BGP session to your router.

**Follow-up questions:** What happens to a learned route in a different region with regional routing mode? (It is not installed there.) How do you make inbound traffic prefer one VLAN attachment? (Set lower MED on that attachment and/or AS-path prepend from the on-premises side.)



### G11: What are policy-based routes in Google Cloud and when are they used?

<!-- q: new=true; section=Routing -->

**Policy-based routes (PBR)** let you steer traffic by **source, destination and protocol** instead of destination alone, and are evaluated **before** the normal routing table. The next hop is typically an **internal passthrough Network Load Balancer** fronting NVAs.

```
gcloud network-connectivity policy-based-routes create pbr-to-nva \
  --network=projects/PROJECT/global/networks/prod-vpc \
  --source-range=10.10.0.0/16 --destination-range=0.0.0.0/0 \
  --ip-protocol=ALL --priority=1000 \
  --next-hop-ilb-ip=10.0.0.10 --description="Send tenant egress via inspection"
```

**Use cases:**
- Send only a subset of sources (a tenant, a Pod range, a tagged VM set) through an inspection appliance while others take the default path.
- Steer traffic to Google APIs or a particular destination through a proxy while leaving other flows untouched.
- Service insertion without overriding the default route.

**Design considerations:** Match fields and the `skip` action let you exempt traffic (health checks or the NVA itself) to avoid loops. PBR applies to VM-originated traffic and certain forwarded traffic; confirm behavior for traffic from VPN, Interconnect or peering in current docs.

**Common mistakes:** Forgetting to exempt the ILB's health check and NVA sources, creating routing loops; using PBR where a tag-scoped static route would suffice.

**Follow-up questions:** How do PBR and static routes with tags differ? (PBR can match on source and protocol, runs earlier, and is not limited to network tags.)



### G12: Explain Shared VPC: host and service projects, IAM, and when to choose it over VPC Peering.

<!-- q: new=true; section=VPC Connectivity -->

**Answer:** **Shared VPC** lets an organisation connect resources from multiple **service projects** to one VPC network that lives in a **host project**, using internal IPs from the shared subnets. Networking is centralised (host project, network team); workloads are decentralised (service projects, app teams, separate IAM and billing).

**Mechanics:**
- A **Shared VPC Admin** (`roles/compute.xpnAdmin`, granted at organisation or folder) enables the host project and attaches service projects.
- Service project users get **`roles/compute.networkUser`**, ideally on **specific subnets** rather than the whole host project, to control who can create VMs, GKE nodes or load balancers in which subnet.
- A project can be a host or a service project, not both; a service project attaches to one host.
- Firewall rules, routes, Cloud Router, Interconnect, Cloud NAT and DNS private zones are managed centrally in the host project.

```
gcloud compute shared-vpc enable HOST_PROJECT
gcloud compute shared-vpc associated-projects add SERVICE_PROJECT --host-project=HOST_PROJECT
gcloud projects add-iam-policy-binding HOST_PROJECT \
  --member="group:team-a@example.com" --role="roles/compute.networkUser"
```

| Need | Prefer |
|---|---|
| Central network and security control, one IP plan, many app teams | **Shared VPC** |
| Two separately administered networks, different orgs, mostly point-to-point | **VPC Peering** |
| Many VPCs needing transitivity or central policy | **Network Connectivity Center** |

**Best practices:** One Shared VPC host per environment (prod, non-prod) is common; use org policy `constraints/compute.restrictSharedVpcSubnetworks` and `restrictSharedVpcHostProjects` to limit blast radius; GKE needs additional host-project roles (for example `roles/container.hostServiceAgentUser`).

**Common mistakes:** Granting `networkUser` at the host project level, letting any service project use any subnet; ignoring per-network quotas that are shared across all service projects.

**Follow-up questions:** How does Shared VPC interact with VPC-SC perimeters? How would you charge back network costs? (Labels and Billing export; Flow Logs/NAT data per project.)



### G13: What are the limits and behaviors of VPC Network Peering, and why is it non-transitive?

<!-- q: new=true; section=VPC Connectivity -->

**VPC Network Peering** connects two VPC networks (same or different projects/organisations) over Google's internal network with private IPs, no gateway, and no extra bandwidth cost beyond normal egress rules.

**Key properties:**
- Both sides must create their half of the peering; it is active only when both exist.
- **Subnet ranges must not overlap**, including ranges created later. Overlapping subnets block the peering or later subnet creation.
- By default only **subnet routes** are exchanged. You can opt in to exchange **custom static and dynamic routes** (`--import-custom-routes`, `--export-custom-routes`) and subnet routes with public IPs.
- **Non-transitive:** if A peers with B and B peers with C, A cannot reach C. Routes learned from a peer are not re-exported to other peers. This is also true for hybrid: on-premises reaching a spoke through a hub requires explicit custom route export from the hub (hub exports its dynamic routes to the spoke), and the reverse needs advertisement from the hub Cloud Router.
- **Firewalls, IAM and DNS are not shared.** Each VPC enforces its own firewall rules; cross-VPC name resolution requires DNS peering zones.
- Quotas: a maximum number of peerings per network (default is in the tens; verify) and a **shared limit group** for VM instances and internal forwarding rules across peered networks.

```
gcloud compute networks peerings create hub-to-spoke1 \
  --network=hub-vpc --peer-network=spoke1-vpc \
  --export-custom-routes --import-custom-routes
```

**Design considerations:** Peering hub-and-spoke to share on-premises connectivity works for a modest number of spokes, but you cannot transit between spokes without an NVA or **Network Connectivity Center**. Peering also cannot be used for transit through another VPC's VPN.

**Common mistakes:** Assuming spokes can reach each other through the hub; forgetting that on-premises can only reach a peered VPC if the hub Cloud Router advertises the spoke range via custom advertisement.

**Follow-up questions:** When would you replace peering with NCC VPC spokes? What happens if a peered VPC adds an overlapping subnet? (The subnet creation fails or the peering is affected.)



### G14: What is Network Connectivity Center, and how do VPC, hybrid and router appliance spokes work?

<!-- q: new=true; section=VPC Connectivity -->

**Network Connectivity Center (NCC)** is Google's hub-and-spoke connectivity service. A **hub** is a global control-plane resource; **spokes** attach network resources to it.

| Spoke type | Attaches | Use |
|---|---|---|
| **VPC spoke** | A VPC network | Full-mesh style VPC to VPC connectivity without peering limits; supports centrally managed topology |
| **Hybrid spoke** | HA VPN tunnels or VLAN attachments | Connect on-premises sites and use Google's backbone for **site-to-site data transfer** between locations |
| **Router appliance spoke** | VMs running BGP (SD-WAN or firewall NVAs) | Dynamic routing between NVAs and the VPC through Cloud Router |
| **Producer VPC spoke** | Service producer networks (private services access) | Reach managed services across spokes |

**How it differs from peering:** NCC provides **transitive connectivity between spokes** through the hub's route exchange (mesh or star topology using groups, verify current topology options), automatic route propagation, and overlap checks.

```
gcloud network-connectivity hubs create core-hub --description="Global hub"
gcloud network-connectivity spokes linked-vpc-network create spoke-prod \
  --hub=core-hub --vpc-network=projects/PROJECT/global/networks/prod-vpc \
  --global
```

**Architecture perspective:** Use NCC where you have many VPCs (per business unit) that need controlled any-to-any or hub-to-spoke reachability, or where you want branch offices to use Google's network as transit. For an SD-WAN vendor's virtual appliances in GCP, register them as **router appliance spokes** and peer them with Cloud Router.

**Design considerations:** Spoke-to-spoke traffic follows imported routes and your firewall policy still decides what is allowed; data transfer charges apply, particularly for site-to-site transfer between hybrid spokes. Verify the current limits for spokes per hub and route counts.

**Follow-up questions:** How does NCC compare to AWS Transit Gateway? (Similar goal, but NCC leverages the global VPC and does not provide per-attachment route tables in the same way; policy is by groups and firewall.) Can NCC replace an NVA for inspection? (No, it routes; it does not inspect.)



### G15: What is Private Google Access and how do restricted.googleapis.com and private.googleapis.com work, including for on-premises hosts?

<!-- q: new=true; section=VPC Connectivity -->

**Private Google Access (PGA)** is a **per-subnet** setting that lets VMs **without external IPs** reach Google APIs and services over Google's network. Traffic leaves the VM on the default route towards the default internet gateway but stays inside Google.

**API VIPs:**

| Domain | VIP range | Use |
|---|---|---|
| `private.googleapis.com` | **199.36.153.8/30** | Reach most Google APIs and services privately |
| `restricted.googleapis.com` | **199.36.153.4/30** | Reach only APIs supported by **VPC Service Controls**; blocks access to APIs outside the perimeter model |
| Default `*.googleapis.com` | Public IPs | Works with PGA when the subnet has PGA enabled |

**For VMs:** enable PGA on the subnet, keep a route to the VIP (the default route works) and, to use the private VIPs, create a **Cloud DNS private zone** for `googleapis.com` with `CNAME *.googleapis.com. -> private.googleapis.com.` (or `restricted.`) and A records for the VIP.

**For on-premises hosts (PGA for on-premises):**
1. Advertise the chosen VIP range from Cloud Router with **custom route advertisement** over VPN or Interconnect.
2. Resolve `*.googleapis.com` to that VIP on your on-premises DNS (CNAME to `restricted.googleapis.com` or `private.googleapis.com`).
3. Allow HTTPS egress to the VIP from the on-premises firewall.

**Related options:** **Private Service Connect for Google APIs** offers a consumer-specific internal IP endpoint that can be reached across VPC peering and hybrid links, and supports bundles aligned with VPC-SC; consider it when you need endpoint-level control or overlapping ranges.

**Common mistakes:** Enabling PGA but not creating the DNS override (traffic still resolves to public IPs); using `private.googleapis.com` when VPC-SC enforcement is required (it allows reaching APIs that bypass the perimeter model); forgetting `*.gcr.io`, `*.pkg.dev` and `*.run.app` need DNS entries too.

**Follow-up questions:** Does PGA allow reaching the Internet? (No.) Does Cloud NAT replace PGA for Google APIs? (No; PGA is cheaper and keeps traffic private.)



### G16: Compare Private Service Connect with private services access (VPC peering to producer networks). When do you use each?

<!-- q: new=true; section=VPC Connectivity -->

**Private Service Connect (PSC)** exposes a **service through an internal IP in the consumer VPC**. **Private services access (PSA)** connects your VPC to a Google-managed or third-party **producer VPC** over **VPC Peering** using an allocated IP range (used by Cloud SQL private IP, Memorystore, Filestore, AlloyDB and similar).

| Aspect | PSC | PSA |
|---|---|---|
| Mechanism | Forwarding rule (endpoint) or NEG-backed load balancer, service attachment on the producer | VPC Peering via **Service Networking** and an allocated range (for example /16 recommended for some services) |
| Directionality | Consumer to producer; producer cannot reach back unless PSC interface is used | Peered, subnet routes exchanged |
| IP overlap | **Handled**: consumer chooses the endpoint IP; no range negotiation | Requires a non-overlapping allocated range |
| Transitivity | Reachable from peered/hybrid networks (endpoint IP is routable) | Not transitive; on-premises needs custom route export and advertisement |
| Scale | Many producers per consumer, no peering limits | Peering limits apply |
| Targets | Google APIs, published services, SaaS, your own services | Specific managed Google services |

**Publishing your own service with PSC:** producer creates a **service attachment** fronted by an internal load balancer and a **PSC NAT subnet** (purpose `PRIVATE_SERVICE_CONNECT`), choosing **automatic** or **explicit (accept list by project)** connection approval. Consumers create an endpoint pointing to the attachment URI.

```
gcloud compute forwarding-rules create psc-endpoint \
  --region=us-central1 --network=prod-vpc --subnet=app-us \
  --address=psc-ip --target-service-attachment=projects/PRODUCER/regions/us-central1/serviceAttachments/svc-attach
```

**Architecture perspective:** Prefer PSC for new service exposure and SaaS integrations because of overlap tolerance and security (unidirectional, no network-wide reachability). PSA remains the way many Google managed databases get private IPs, though PSC support is expanding (verify per service).

**Common mistakes:** Allocating too small a PSA range, and forgetting to enable `--export-custom-routes` on the Service Networking peering so on-premises can reach managed services.

**Follow-up questions:** How does PSC handle source NAT? (Producer sees addresses from the NAT subnet; use PROXY protocol or PSC interface features if client identity is needed.) How do you let a producer initiate to consumers? (PSC interfaces.)



### G17: What is VPC Service Controls and how do perimeters, access levels and ingress/egress rules work?

<!-- q: new=true; section=VPC Connectivity -->

**VPC Service Controls (VPC-SC)** adds a **service perimeter** around Google-managed services (Cloud Storage, BigQuery, Pub/Sub, and many more) to reduce **data exfiltration** through stolen credentials or misconfigured IAM. IAM answers "who may do it"; VPC-SC answers "from where, and to which resource boundary".

**Concepts:**
- **Perimeter:** a set of projects (or VPC networks) and a list of **restricted services**. API calls that cross the perimeter boundary (inside to outside, outside to inside) are blocked unless allowed.
- **Access levels** (Access Context Manager): conditions such as source IP ranges, device policy, or identity, used to allow requests from outside.
- **Ingress and egress rules:** fine-grained allowances for specific identities, sources, services and methods, replacing legacy bridge perimeters in most designs.
- **Dry-run mode:** logs what would be blocked without enforcing, essential during rollout.
- **VPC accessible services:** limits which services a VM inside a perimeter can reach through the VPC network.

**Network integration:** VMs inside the perimeter should use **`restricted.googleapis.com` (199.36.153.4/30)** so that only VPC-SC-supported APIs are reachable. Use **private.googleapis.com (199.36.153.8/30)** only where unrestricted access is intended.

**Troubleshooting:** Blocked calls return errors like "Request is prohibited by organization's policy" with a `vpcServiceControlsUniqueIdentifier`. Search **Cloud Audit Logs** (policy denied) for that identifier to see the violated rule, source, and service.

**Design considerations:**
- Start with dry run for weeks, review denials, then enforce.
- Cross-perimeter patterns (shared data lake, CI/CD, SaaS) need explicit ingress/egress rules.
- Projects, not individual resources, are the boundary, so data layout decisions (project per sensitivity level) matter.

**Common mistakes:** Enforcing without allowing Google-managed service accounts (for example for logging sinks or Cloud Build), breaking pipelines; assuming VPC-SC replaces IAM.

**Follow-up questions:** How does VPC-SC relate to VPC firewall rules? (Independent layers: one at the API level, one at the packet level.) How do you let an on-premises job read a protected bucket? (Access level by IP or identity plus PGA for on-premises with the restricted VIP.)



### G18: Walk through configuring HA VPN to an on-premises device, and explain the 99.99% SLA requirements.

<!-- q: new=true; section=Hybrid Connectivity -->

**Answer:** **HA VPN** is Google's IPsec VPN with two interfaces, each with its own regional external IP. It always uses **dynamic BGP routing** through Cloud Router and supports **IKEv2** only. For the **99.99% availability SLA**, you must build the documented redundant topology: two HA VPN interfaces connected to **two interfaces on the peer** (or to two peer devices), with tunnels on both interfaces and BGP sessions on each, and a peer configuration that meets the doc requirements. Single peer interface layouts get a lower SLA, so verify the supported topologies in current documentation.

**Configuration (two peer interfaces):**

```
gcloud compute vpn-gateways create ha-gw --network=prod-vpc --region=us-central1

gcloud compute external-vpn-gateways create peer-gw \
  --interfaces 0=203.0.113.1,1=203.0.113.2

gcloud compute routers create r1 --network=prod-vpc --region=us-central1 --asn=64514

gcloud compute vpn-tunnels create tun0 --region=us-central1 --ike-version=2 \
  --shared-secret=SECRET0 --router=r1 --vpn-gateway=ha-gw --interface=0 \
  --peer-external-gateway=peer-gw --peer-external-gateway-interface=0
gcloud compute vpn-tunnels create tun1 --region=us-central1 --ike-version=2 \
  --shared-secret=SECRET1 --router=r1 --vpn-gateway=ha-gw --interface=1 \
  --peer-external-gateway=peer-gw --peer-external-gateway-interface=1

gcloud compute routers add-interface r1 --interface-name=if-tun0 \
  --ip-address=169.254.0.1 --mask-length=30 --vpn-tunnel=tun0 --region=us-central1
gcloud compute routers add-bgp-peer r1 --peer-name=bgp-tun0 --interface=if-tun0 \
  --peer-ip-address=169.254.0.2 --peer-asn=65002 --region=us-central1
# repeat add-interface/add-bgp-peer for tun1 with 169.254.1.1/30 and peer 169.254.1.2
```

**On-premises:** match IKE/IPsec proposals (AES-GCM or AES-CBC with SHA2, DH group, PFS), use route-based tunnel interfaces with the link-local /30 addresses, run eBGP to the Cloud Router, and clamp TCP MSS.

**Design considerations:** Per-tunnel throughput is limited (documented at roughly **3 Gbps per tunnel**; verify current quota), so scale with **more tunnels and ECMP**. Use **BGP active/active** with equal MED, or active/passive by setting different advertised priorities. Classic VPN is being phased out for dynamic routing and is not recommended for new designs.

**Common mistakes:** Mismatched IKE lifetimes; asymmetric routing because on-premises prefers one tunnel while GCP uses ECMP; forgetting firewall rules for expected traffic (VPN does not bypass VPC firewall).

**Follow-up questions:** How do you encrypt Interconnect traffic with IPsec? (HA VPN over Cloud Interconnect.) What if the peer has only one public IP? (Lower SLA configurations apply.)



### G19: Compare Cloud Interconnect options (Dedicated, Partner, Cross-Cloud) and the 99.9% and 99.99% topologies.

<!-- q: new=true; section=Hybrid Connectivity -->

| Option | Capacity | Who provides the circuit | When |
|---|---|---|---|
| **Dedicated Interconnect** | 10 Gbps or 100 Gbps circuits, bundled in LAGs | You co-locate at a Google colocation facility | Large, predictable bandwidth; you manage the physical cross-connect |
| **Partner Interconnect** | VLAN attachments from **50 Mbps up to 50 Gbps** | Service provider | No presence in a Google facility or smaller needs |
| **Cross-Cloud Interconnect** | 10 or 100 Gbps | Google-managed link to another cloud provider | Private multi-cloud connectivity |

**VLAN attachments** connect an Interconnect to a **Cloud Router** in a VPC and carry the **BGP session**. For Partner Interconnect, **Layer 2** partners let you run BGP directly to the Cloud Router (Google side ASN **16550**); with **Layer 3** partners the partner terminates BGP for you.

**SLA topologies (always verify the current requirements in the docs):**
- **99.9%:** two Interconnect connections in the **same metro**, in different **edge availability domains**, with at least two VLAN attachments.
- **99.99%:** **four connections across two metros** (two in each, in different edge availability domains), VLAN attachments to Cloud Routers in **two regions**, and **global dynamic routing** so traffic can shift between regions.

**MTU:** VLAN attachments support **1440 (default), 1460, 1500 and 8896**; match on-premises interfaces.

**Security:** Traffic is not encrypted by default. Options: **MACsec for Dedicated Interconnect**, or **HA VPN over Cloud Interconnect** (IPsec within encrypted VLAN attachments) for compliance.

**Design considerations:** Place attachments to match where workloads live; use custom advertisement for Google API VIPs; capacity plan with ECMP across attachments (up to 8 attachments for ECMP per region/Cloud Router in practice; verify limit); plan LAG min-links to avoid partial capacity black-holing.

**Common mistakes:** Both circuits in the same edge availability domain (single maintenance domain), omitting global routing for the 99.99% design, and underestimating that Partner attachment bandwidth is a rate limit.

**Follow-up questions:** How does Cross-Cloud Interconnect differ from a colocation cross-connect to AWS? (Google provisions the link end to end.) What monitoring exists? (Interconnect metrics, light levels, BGP status in Cloud Monitoring.)



### G20: How do you design BGP over hybrid links for failover and to avoid asymmetric routing with stateful firewalls?

<!-- q: new=true; section=Hybrid Connectivity -->

**Answer:** Control **both directions** deliberately. Traffic from GCP to on-premises is decided by the VPC's chosen dynamic route (lowest MED/priority after inter-region cost). Traffic from on-premises to GCP is decided by your routers using the MED, AS path and local preference of routes **advertised by Cloud Router**.

**Steering GCP to on-premises:**
- Set on-premises **MED** on advertised prefixes; GCP selects the lowest. Cloud Router converts the learned MED into route priority.
- Use different **base priority** values on Cloud Router BGP peers to prefer one attachment for outbound routes advertised **to** on-premises.

**Steering on-premises to GCP:**
- Set **advertised route priority** (MED) lower on the preferred VLAN attachment or tunnel.
- Add **AS-path prepending** at the on-premises side or custom advertisements as needed. Cloud Router supports MED but not arbitrary AS-path prepend on advertised routes (verify current features).

**Active/active with stateful firewalls:** Use ECMP only if both paths traverse the same stateful device or you can accept session sync; otherwise use **active/standby** by MED so a given flow is symmetric. Regional versus global dynamic routing changes which Cloud Router in which region wins, which can cause **cross-region asymmetry** if both regions advertise the same prefix with equal metrics.

**Failover time:** Rely on **BFD** and graceful-restart timers; tune hold timers. HA VPN and Interconnect failover are bounded by BGP convergence, typically seconds with BFD, tens of seconds without (verify settings).

**Scenario:** Two regions, two metros, global VPC. Prefix 10.20.0.0/16 lives in us-east. Advertise from the us-east Cloud Router with a better MED than the us-west Cloud Router, so on-premises prefers us-east for that prefix and uses us-west only as backup.

**Common mistakes:** Equal MED on both regions with a stateful on-premises firewall; advertising summary routes from a region that does not host the subnets.

**Follow-up questions:** How do you test failover safely? (Withdraw an attachment's BGP session, or use a maintenance window and compare Flow Logs.)



### G21: An HA VPN tunnel shows ESTABLISHED but the BGP session is down or no routes are learned. How do you troubleshoot it?

<!-- q: new=true; section=Hybrid Connectivity -->

**Answer:** IPsec being up only proves phase 1/2. BGP needs reachability between the **link-local /30 addresses** inside the tunnel and compatible BGP parameters.

**Checklist:**
1. **Cloud Router status:** `gcloud compute routers get-status r1 --region=us-central1` shows BGP session state, learned routes, and advertised routes.
2. **Addresses and ASNs:** the Cloud Router interface IP and the peer IP must be in the same /30 (169.254.x.x), peer ASN must match what the on-premises device uses, and the Cloud Router ASN must match what the on-premises side expects.
3. **On-premises routing to the peer IP:** the tunnel interface must carry the /30; a firewall or ACL may block **TCP 179** to or from the link-local address.
4. **Authentication and timers:** MD5 settings must match; check hold timer compatibility and BFD configuration on one side only.
5. **Multihop:** not required for link-local peers; do not enable ebgp-multihop unless the design demands it.
6. **Policy:** an on-premises route-map might filter all prefixes; Cloud Router custom advertisements might not include expected ranges.
7. **Routes learned but traffic fails:** check **VPC firewall rules**, the dynamic routing mode (regional vs global), route priority conflicts, MSS/MTU, and the on-premises return path.

```
gcloud compute vpn-tunnels describe tun0 --region=us-central1 --format="value(status,detailedStatus)"
gcloud compute routers get-status r1 --region=us-central1 --format="yaml(result.bgpPeerStatus)"
```

**Logs:** Cloud Logging for VPN gateway and Cloud Router events show IKE negotiation errors and BGP state changes. Compare IKE proposals if the tunnel flaps.

:::update
Use **Network Intelligence Center Connectivity Tests** to validate VPC-side reachability once routes are learned, and Cloud Monitoring metrics (`vpn.googleapis.com` and `router.googleapis.com`) for session uptime and received routes.
:::

**Follow-up questions:** Why might routes be learned in one region but not another? (Regional dynamic routing mode.) How can both tunnels be up but only one carry traffic? (MED/priority differences or ECMP disabled by policy.)



### G22: Give a taxonomy of Google Cloud load balancers and explain how you choose between them.

<!-- q: new=true; section=Load Balancing -->

**Answer:** Google Cloud load balancers are classified on four axes: **external or internal**, **Layer 7 (Application) or Layer 4 (Network)**, **proxy or passthrough**, and **global or regional**.

| Load balancer | Layer / mode | Scope | Typical use |
|---|---|---|---|
| Global external Application LB | L7 proxy (HTTP/S/2/3) | Global, anycast IP (Premium Tier) | Public web/API, multi-region, Cloud CDN, Cloud Armor |
| Regional external Application LB | L7 proxy (Envoy) | Regional | Public web with regional data-residency needs, Standard Tier |
| Classic Application LB | L7 proxy (GFE) | Global (Premium) or regional-like (Standard) | Legacy; migrate to the global external Application LB |
| Cross-region internal Application LB | L7 proxy (Envoy) | Multi-region, internal | Internal microservices with cross-region failover |
| Regional internal Application LB | L7 proxy (Envoy) | Regional, internal | Internal web/API behind RFC 1918 VIP |
| External proxy Network LB | L4 TCP proxy (TLS optional) | Global or regional | Non-HTTP TCP such as SMTP, custom TLS, with global reach |
| Internal proxy Network LB | L4 TCP proxy | Regional/cross-region, internal | Internal TCP services needing proxy behavior |
| External passthrough Network LB | L4 passthrough, preserves client IP | Regional | UDP/TCP/ESP/ICMP, gaming, VoIP, appliances |
| Internal passthrough Network LB | L4 passthrough | Regional, internal | NVA next hop, internal TCP/UDP, any-protocol VIP |

**Selection logic:**
1. Is the client on the internet or inside the VPC (or on-premises via hybrid)?
2. Do you need HTTP-aware features (URL maps, header routing, Cloud Armor, CDN, IAP)? Choose **Application**.
3. Do you need to preserve the **client source IP**, UDP, or non-TCP protocols? Choose **passthrough**.
4. Do you need a **single anycast IP** across regions? Choose **global external**.
5. Do you need a **regional** footprint for compliance or Standard Tier cost? Choose a **regional** variant.

**Common mistakes:** choosing a proxy LB for a workload that requires the original client IP at the backend; forgetting the **proxy-only subnet** for regional Envoy-based LBs; using a classic LB for new builds.

**Follow-up questions:** How do you migrate from a classic to the global external Application LB with no downtime? (Create the new LB in parallel, validate with a temporary IP and test hostnames, then shift DNS with a low TTL.)



### G23: Walk through the components of a global external Application Load Balancer and how a request flows through them.

<!-- q: new=true; section=Load Balancing -->

**Answer:** A global external Application LB is a set of linked objects, not a single appliance. The data path is: **client → forwarding rule (anycast VIP) → target HTTP(S) proxy → URL map → backend service (or backend bucket) → backend (instance group or NEG) → VM/container/serverless**.

| Object | Role |
|---|---|
| Forwarding rule | Holds the VIP, protocol and port (80/443). Premium Tier gives one global anycast IP. |
| Target proxy | Terminates the client connection; attaches **SSL certificates** and an **SSL policy** (minimum TLS version, cipher profile). |
| URL map | Host and path based routing, redirects, rewrites, header actions, weighted traffic splitting. |
| Backend service | Protocol, health check, balancing mode, session affinity, timeouts, Cloud CDN, Cloud Armor, IAP. |
| Backend | Managed instance group, zonal/serverless/internet/hybrid NEG. |
| Health check | Decides which backends receive traffic. |

**Architecture perspective:** TLS terminates at **Google Front Ends** at the edge nearest to the client, then traffic rides Google's backbone to the closest healthy backend with capacity. Because the VIP is anycast, there is no DNS-based regional steering, and failover between regions is automatic as health and capacity change.

```
gcloud compute backend-services create web-be --global --protocol=HTTP \
  --health-checks=web-hc --load-balancing-scheme=EXTERNAL_MANAGED
gcloud compute url-maps create web-map --default-service=web-be
gcloud compute target-https-proxies create web-proxy \
  --url-map=web-map --ssl-certificates=web-cert
gcloud compute forwarding-rules create web-fr --global \
  --load-balancing-scheme=EXTERNAL_MANAGED --target-https-proxy=web-proxy --ports=443
```

**Troubleshooting:** 502 usually means no healthy backend or a backend closing connections early; 503 means no healthy backend or capacity exhausted; check **backend service timeout** (default 30 seconds) for long uploads and WebSockets.

**Follow-up questions:** Where is the client IP visible? (In the `X-Forwarded-For` header and the LB logs, not as the packet source.)



### G24: Explain Premium versus Standard Network Service Tiers and how they change the design.

<!-- q: new=true; section=Load Balancing -->

**Answer:** **Premium Tier** carries traffic on Google's global backbone for as much of the path as possible (entering and leaving Google's network at the edge point closest to the user). **Standard Tier** hands traffic to the public internet near the region of the resource, so it behaves like conventional regional egress and ingress.

| Aspect | Premium | Standard |
|---|---|---|
| Path | Google backbone, nearest edge | Public internet to the region |
| External IP scope | Global or regional | Regional only |
| Global external Application LB | Supported | Not supported (the regional external LB is the Standard Tier option) |
| Cost | Higher egress | Lower egress |
| Latency/consistency | Better, more predictable | Varies with ISP |

**Design considerations:**
- Choose the tier **per resource** (IP address, VM, LB). You can mix tiers in one project.
- For latency-sensitive global users, use Premium with the global external Application LB.
- For cost-sensitive regional workloads (batch egress, regional-only audience), Standard saves money, but lose anycast and cross-region failover at the VIP.
- Set the project **default tier** and use an organization policy if you need to enforce it.

:::accuracy
Tier feature availability varies by load balancer type. Verify the current matrix in Google Cloud documentation before committing to Standard Tier for a given LB.
:::

**Follow-up questions:** How does tier choice affect Cloud CDN and Cloud Armor? (The global external Application LB, which requires Premium, is where the richest CDN and Armor features apply.)



### G25: What are Network Endpoint Groups (NEGs), and which types exist?

<!-- q: new=true; section=Load Balancing -->

**Answer:** A **NEG** is a configuration object that points a load balancer at endpoints directly (IP:port or a managed service), instead of at a VM instance group. NEGs let the LB balance to containers, serverless services, on-premises hosts and internet endpoints.

| NEG type | Endpoints | Typical use |
|---|---|---|
| **Zonal NEG** (GCE_VM_IP_PORT) | VM IP:port or Pod IP:port | Container-native load balancing in GKE; multiple ports per VM |
| **Serverless NEG** | Cloud Run, Cloud Functions, App Engine | Put serverless behind a global LB with Armor/CDN |
| **Internet NEG** | Public FQDN or IP:port | Hybrid or multi-cloud origin, SaaS origin behind Cloud CDN |
| **Hybrid connectivity NEG** | On-premises or other-cloud IP:port reachable over VPN/Interconnect | Fronting on-premises apps with a Google LB |
| **Private Service Connect NEG** | Published service or Google API | Reach a producer service or regional Google API |

**Architecture perspective:** Container-native load balancing in GKE removes the extra kube-proxy hop. The LB sends traffic straight to the **Pod IP**, preserves client information better and gives accurate health checks per Pod.

**Troubleshooting:** For hybrid NEGs, the **health check probes and proxy-only subnet** must be able to reach the endpoint through the hybrid path and the firewall must allow them; on-premises must have a route back to the proxy-only subnet range.

**Common mistakes:** forgetting that a hybrid NEG endpoint must be an IP:port reachable from the LB's source range; assuming internet NEGs bypass Cloud Armor (they do not, policies apply to the backend service).

**Follow-up questions:** Why use NEGs rather than instance groups for GKE? (Pod-level balancing, fewer hops, faster readiness-driven draining.)



### G26: How do health checks, probe source ranges and proxy-only subnets interact with firewall rules?

<!-- q: new=true; section=Load Balancing -->

**Answer:** Load balancer data and health-check traffic come from **Google-managed source ranges**, so the VPC firewall must allow them or backends will look unhealthy even though the application is fine.

| Traffic | Source range to allow |
|---|---|
| Health check probes (most LB types) | **130.211.0.0/22** and **35.191.0.0/16** |
| Regional Envoy-based LB data traffic to backends | The **proxy-only subnet** range |
| Identity-Aware Proxy TCP forwarding | 35.235.240.0/20 |

**Proxy-only subnet:** Regional external Application, regional internal Application and internal proxy Network LBs run Envoy proxies in a dedicated subnet with purpose `REGIONAL_MANAGED_PROXY`. You create one **per region per VPC** and size it for expected load (a /23 is a common starting point).

```
gcloud compute networks subnets create proxy-only-us-central1 \
  --network=prod-vpc --region=us-central1 \
  --purpose=REGIONAL_MANAGED_PROXY --role=ACTIVE --range=10.129.0.0/23

gcloud compute firewall-rules create allow-lb-hc \
  --network=prod-vpc --direction=INGRESS --action=allow \
  --rules=tcp:80,tcp:443 --source-ranges=130.211.0.0/22,35.191.0.0/16 \
  --target-tags=web
```

**Troubleshooting:** If backends show UNHEALTHY, (1) check the firewall for the probe ranges, (2) check that the **health check port and path** match the app, (3) check a host-based firewall such as iptables, (4) check that the app returns the expected status code, (5) look at health check logs.

:::accuracy
External passthrough Network Load Balancers using legacy target pools use legacy HTTP health checks from additional ranges (209.85.152.0/22 and 209.85.204.0/22 alongside 35.191.0.0/16). Verify the ranges for your specific LB type in current documentation.
:::

**Follow-up questions:** Why can a hybrid NEG look unhealthy only from one region? (The probes or proxy subnet in that region have no route or firewall path to the on-premises endpoint.)



### G27: Explain backend service balancing modes, session affinity, connection draining and failover behavior.

<!-- q: new=true; section=Load Balancing -->

**Answer:** A backend service decides **how much** traffic each backend gets (balancing mode and capacity), **which** backend a client sticks to (affinity), and **how gracefully** backends leave (draining and failover).

| Setting | Options and behavior |
|---|---|
| **Balancing mode** | **UTILIZATION** (CPU, for instance groups), **RATE** (requests per second per instance or group), **CONNECTION** (concurrent connections for TCP/SSL/passthrough). The mode defines the target that, when exceeded, spills traffic to the next-nearest backend. |
| **Capacity scaler** | A 0.0 to 1.0 multiplier; 0 drains a backend without removing it. |
| **Session affinity** | NONE, CLIENT_IP, GENERATED_COOKIE, HEADER_FIELD, HTTP_COOKIE (varies by LB type). Affinity is best-effort: it breaks when backends change or become unhealthy. |
| **Connection draining** | Lets in-flight requests finish for a timeout (up to 3600 seconds) when a backend is removed or fails health checks. |
| **Failover** (passthrough LBs) | Active and backup backends with a **failover ratio** and option to drop traffic when all are unhealthy. |

**Behavior for global LBs:** requests go to the closest region with capacity; when it is full or unhealthy, they overflow to the next-closest region. **Capacity** is therefore a design lever: set it realistically so overflow happens predictably and does not melt a single region.

**Best practices:** use **RATE** for HTTP microservices, **CONNECTION** for long-lived sockets, avoid cookie affinity unless the app needs it, always set a draining timeout that exceeds your longest request, and test region failover with the capacity scaler.

**Common mistakes:** relying on affinity to hold state; leaving draining at 0 so deployments drop requests; setting max capacity so high that a region never spills over.

**Follow-up questions:** How would you do a blue/green rollout on a global LB? (Weighted traffic splitting in the URL map, or backend service capacity scaler shifting.)



### G28: How do you use an internal passthrough Network Load Balancer as a next hop to insert network virtual appliances (NVAs)?

<!-- q: new=true; section=Load Balancing -->

**Answer:** A static route can use an **internal passthrough Network LB forwarding rule** as its next hop. Packets matching the route are delivered to a healthy NVA behind the LB, which gives you **scale-out and high availability** for firewalls, IPS or SD-WAN virtual appliances without relying on the missing L2 failover features (see G3).

**Architecture perspective:**
- Each NVA needs at least two NICs (inside and outside) in different VPC networks, or a single-NIC design with careful routing.
- The LB uses **all ports** and the L3_DEFAULT protocol so any traffic can transit.
- The NVA must have **IP forwarding** enabled (`canIpForward`) and must handle the traffic as a router.
- The LB health check should test the appliance's real forwarding state, not just that the VM is up.

```
gcloud compute routes create via-nva \
  --network=spoke-vpc --destination-range=0.0.0.0/0 \
  --next-hop-ilb=nva-ilb-fr --next-hop-ilb-region=us-central1 \
  --priority=800
```

**Design considerations:**
- **Symmetry:** a stateful NVA must see both directions of a flow. Use an ILB on each side (inside and outside) with the same session affinity and hashing so forward and return packets land on the same NVA, or use a single-NVA active/standby design (verify the symmetric hashing guidance in current documentation).
- **Source NAT** on the NVA is a simpler but less transparent fix.
- Tag-scoped routes or **policy-based routes** can steer only selected subnets.
- Exempt the **health check source ranges** and NVA management traffic from the steering route to avoid loops.

**Common mistakes:** a health check that passes while the NVA data path is broken; forgetting that the route only applies in the VPC where it is created (peered VPC routes need explicit export of custom routes).

**Follow-up questions:** How do you scale NVAs horizontally while keeping flow symmetry? (Managed instance group behind both ILBs with consistent hashing and a common session affinity.)



### G29: How do Cloud Armor security policies work, and how would you design a policy for a public application?

<!-- q: new=true; section=Load Balancing -->

**Answer:** **Cloud Armor** is Google's edge **WAF and DDoS** service. You attach a **security policy** (an ordered list of rules) to a backend service (and, for edge policies, to backend buckets or Cloud CDN origins). It evaluates traffic at the Google edge before it reaches your backends.

**Capabilities:**
- **IP and geo rules:** allow or deny by CIDR, named IP lists or region code.
- **Preconfigured WAF rules:** OWASP ModSecurity Core Rule Set signatures (SQL injection, XSS, local/remote file inclusion, protocol attacks) with a tunable **sensitivity level**.
- **Custom rules:** the Common Expression Language (CEL) over headers, paths, query strings and request attributes.
- **Rate limiting:** throttle or temporarily ban clients exceeding a threshold, keyed by IP, header or other attributes.
- **Bot management:** reCAPTCHA Enterprise integration for challenges.
- **Adaptive Protection:** ML-based detection of Layer 7 DDoS patterns with suggested rules.
- **Preview mode:** log a rule's effect without enforcing it.

```
gcloud compute security-policies create app-policy
gcloud compute security-policies rules create 1000 --security-policy=app-policy \
  --expression="evaluatePreconfiguredWaf('sqli-v33-stable', {'sensitivity': 1})" \
  --action=deny-403 --preview
gcloud compute backend-services update web-be --global --security-policy=app-policy
```

**Best practices:** start every new rule in **preview**, review logs in Cloud Logging for false positives, then enforce; keep a low-priority **default allow** or default deny deliberately; lock origin access so clients cannot bypass the LB (allow only the LB and probe ranges, and consider a secret header); combine with **Cloud CDN** to absorb volumetric load.

**Common mistakes:** enabling WAF rules at high sensitivity with no tuning; assuming Armor protects traffic that reaches VM external IPs directly; forgetting that policy rules are evaluated in priority order and the first match wins.

**Follow-up questions:** How do you handle a false positive on one URL? (Add a higher-priority allow rule for that path, or exclude the specific signature ID.)



### G30: How does Cloud CDN work with a global external Application LB, and how do you control caching?

<!-- q: new=true; section=Load Balancing -->

**Answer:** **Cloud CDN** is enabled on a **backend service or backend bucket** behind a global external Application LB. Responses are cached at Google edge locations and served from cache on later requests, reducing origin load and latency.

**Controls:**

| Control | Behavior |
|---|---|
| **Cache mode** | `CACHE_ALL_STATIC` (cache common static content types), `USE_ORIGIN_HEADERS` (honor `Cache-Control`/`Expires`), `FORCE_CACHE_ALL` (cache everything successful, use carefully) |
| **TTLs** | Default, min, max and client TTL override |
| **Cache key policy** | Which parts of the URL, host, protocol and headers form the key; smaller keys raise hit ratio |
| **Signed URLs/cookies** | Restrict access to cached private content |
| **Negative caching and serve-while-stale** | Cache errors briefly; serve stale content during origin trouble |
| **Invalidation** | Remove cached content by path |

```
gcloud compute backend-services update web-be --global --enable-cdn \
  --cache-mode=CACHE_ALL_STATIC --default-ttl=3600
gcloud compute url-maps invalidate-cdn-cache web-map --path="/static/*"
```

**Troubleshooting:** low hit ratio is usually caused by cache keys that include volatile query strings or headers, `Cache-Control: private` or `no-store` from the origin, or `Set-Cookie` on cacheable responses. Check **LB logs** for `cacheHit` and `cacheLookup` fields.

**Common mistakes:** `FORCE_CACHE_ALL` on personalized pages (data leakage between users); relying on invalidation as the normal deploy mechanism instead of versioned asset names.

**Follow-up questions:** How would you front an on-premises origin with Cloud CDN? (Internet NEG or hybrid NEG as the backend with the CDN enabled.)



### G31: Explain Cloud DNS zone types, DNS policies and the order in which a VM resolves a name.

<!-- q: new=true; section=DNS and NAT -->

**Answer:** **Cloud DNS** is a managed authoritative DNS service plus the resolver service every VM uses through the metadata server address **169.254.169.254**.

| Zone / feature | Purpose |
|---|---|
| **Public zone** | Authoritative records visible on the internet; supports **DNSSEC**. |
| **Private zone** | Records visible only to the VPC networks you attach (split-horizon for `corp.example.com`). |
| **Forwarding zone** | Sends queries for a domain to **target name servers** (on-premises or other cloud). |
| **Peering zone** | Hands resolution of a domain to **another VPC's** DNS context (hub-and-spoke DNS). |
| **Reverse lookup zone** | PTR records for private ranges. |
| **Response policy zone / rules** | Override or block specific names inside the VPC (internal RPZ-style control). |
| **DNS server policy** | Network-level settings: enable **inbound forwarding** (a resolver IP on-premises can query) and set **alternative name servers** (outbound to a custom resolver for all queries). |

**Resolution order for a VM (simplified):** (1) a **response policy** match; (2) the **most specific private, forwarding or peering zone** authorized for that VPC (longest suffix match); (3) if the network has an **alternative name server** policy, all other queries go there; (4) otherwise Google's public resolution, including `*.internal` names for Compute Engine.

**Architecture perspective:** Zonal DNS (`VM.ZONE.c.PROJECT.internal`) is the default internal naming in new projects; **global DNS** names are an option for multi-zone workloads. Private zones are **global resources** attached to networks, so one zone can serve every region of the VPC.

```
gcloud dns managed-zones create corp-private --dns-name="corp.example.com." \
  --visibility=private --networks=prod-vpc --description="Private zone"
gcloud dns managed-zones create onprem-fwd --dns-name="onprem.example.com." \
  --visibility=private --networks=prod-vpc \
  --forwarding-targets=10.10.0.53,10.10.0.54
```

**Common mistakes:** attaching a private zone to the wrong network so VMs get NXDOMAIN; overlapping zones whose longest match overrides what you intended.

**Follow-up questions:** How do you avoid forwarding loops? (Do not forward a zone to a resolver that forwards it back; use peering from a single DNS hub VPC.)



### G32: Design hybrid DNS between Google Cloud and on-premises, including firewall, routing and source ranges.

<!-- q: new=true; section=DNS and NAT -->

**Answer:** Hybrid DNS has two directions: **GCP to on-premises** (outbound forwarding) and **on-premises to GCP** (inbound forwarding).

**Outbound (cloud resolves corporate names):**
- Create a **forwarding zone** for each corporate domain, pointing to on-premises resolvers.
- Cloud DNS sends these queries from the range **35.199.192.0/19** when targets are reached over a hybrid link (VPN or Interconnect), so the on-premises network must have a **route back** to that range. Advertise **35.199.192.0/19** from Cloud Router with **custom route advertisement**.
- Allow UDP and TCP 53 from that range on on-premises firewalls.

**Inbound (on-premises resolves cloud names):**
- Create a **DNS server policy** with **inbound forwarding** enabled for the VPC; Cloud DNS creates **inbound forwarder IPs**, one per region subnet (visible with `gcloud compute addresses list --filter='purpose=DNS_RESOLVER'`).
- On-premises resolvers use **conditional forwarding** for the cloud domains (private zones, `internal`) to these IPs.
- Allow the on-premises resolver ranges to those IPs over the hybrid link.

```
gcloud dns policies create hybrid-policy --description="inbound DNS" \
  --networks=hub-vpc --enable-inbound-forwarding
```

**Hub-and-spoke pattern:** Put the **forwarding zone and policy in a hub VPC**; spoke VPCs use **DNS peering zones** pointing to the hub. This centralizes control and avoids repeating forwarding configuration. Peering only applies to the zone's DNS names, and the **producer network** needs the right IAM (`dns.networks.targetWithPeeringZone`).

**Design considerations:** make on-premises resolvers redundant across both hybrid links; monitor resolution latency; align with **Private Google Access** DNS (`googleapis.com`) when you route Google APIs privately (see G15).

**Troubleshooting:** NXDOMAIN or timeouts from on-premises usually mean the inbound policy is not on the right network, the hybrid firewall blocks the forwarder IP, or the route to 35.199.192.0/19 is missing so responses cannot return.

**Follow-up questions:** Why does the 35.199.192.0/19 range matter for asymmetric hybrid paths? (Responses must return over the same hybrid link, otherwise stateful firewalls drop them.)



### G33: How does Cloud NAT work, how are ports allocated, and what limits should you plan for?

<!-- q: new=true; section=DNS and NAT -->

**Answer:** **Cloud NAT** is a managed, distributed **outbound** source NAT for VMs and GKE nodes without external IPs. It is configured on a **Cloud Router** per region and VPC. It is software defined, so there is no proxy VM in the path. It does **not** allow unsolicited inbound connections and does not translate traffic to private destinations over VPN or Interconnect (use **Private NAT** with Network Connectivity Center for that).

**Port allocation:**
- Each NAT external IP provides about **64,512 usable ports per protocol** (ports 1024 to 65535).
- By default each VM gets a minimum of **64 ports**. With **dynamic port allocation (DPA)** a VM starts at a small minimum and Cloud NAT grants more (up to a configurable maximum) when needed.
- **Endpoint-independent mapping** (EIM) reuses the same NAT IP:port for different destinations but consumes more ports and must be enabled deliberately.
- Ports are keyed by the connection's destination 3-tuple (IP, port, protocol), so many VMs can share a port when talking to different destinations.

```
gcloud compute routers nats create nat1 --router=r1 --region=us-central1 \
  --auto-allocate-nat-external-ips --nat-all-subnet-ip-ranges \
  --enable-dynamic-port-allocation --min-ports-per-vm=64 \
  --enable-logging --log-filter=ERRORS_ONLY
```

**Troubleshooting port exhaustion:** symptoms are intermittent outbound failures to a popular destination. Check the Cloud Monitoring metrics for **allocation failures** and **dropped sent packets**, and NAT logs for `OUT_OF_RESOURCES` or port-related drops. Fixes: add **NAT IPs**, enable **DPA**, raise **max ports per VM**, reduce `TIME_WAIT` (shorter TCP timeouts), use connection pooling and keep-alive, or send heavy destinations through **Private Google Access** or Private Service Connect.

**Security note:** manually allocated NAT IPs give **stable egress IPs** you can give to SaaS allow-lists. Auto-allocation can change IPs.

**Common mistakes:** one NAT gateway shared across very different workloads; forgetting NAT is regional so each region needs its own; expecting Cloud NAT to serve VMs that already have external IPs.

**Follow-up questions:** How do you give a specific app a stable egress IP? (Dedicated subnet and NAT rule or a dedicated NAT gateway with reserved IPs; NAT rules can match destinations.)



### G34: Which IAM roles and organization policies matter for network governance in Google Cloud?

<!-- q: new=true; section=Security and Operations -->

**Answer:** Network governance combines **IAM roles** (who can do what) with **organization policies** (what is allowed at all) and **hierarchical firewall policies** (see G6).

| Role / constraint | Purpose |
|---|---|
| `roles/compute.networkAdmin` | Create and modify network resources (not firewall rules or SSL certs) |
| `roles/compute.securityAdmin` | Manage firewall rules, SSL policies and certificates |
| `roles/compute.networkUser` | Use subnets in a Shared VPC (attach VMs); granted on specific subnets |
| `roles/compute.xpnAdmin` | Shared VPC Admin at the organization or folder level |
| `roles/compute.networkViewer` | Read-only network visibility |
| `constraints/compute.vmExternalIpAccess` | Restrict which VMs may have external IPs |
| `constraints/compute.restrictVpcPeering` | Limit which networks can peer |
| `constraints/compute.restrictSharedVpcSubnetworks` / `restrictSharedVpcHostProjects` | Limit Shared VPC use |
| `constraints/compute.skipDefaultNetworkCreation` | Prevent the default network in new projects |
| `constraints/compute.restrictProtocolForwardingCreationForTypes` | Limit protocol forwarding |
| `constraints/compute.disableSerialPortAccess` | Close a common back door |

**Best practices:**
- Separate the **network team** (owns host project, routes, firewall policies) from **application teams** (own service projects).
- Grant **networkUser at subnet level**, not project level, so teams can only use their subnets.
- Use **service accounts as firewall targets** and restrict who can impersonate them.
- Use **tags with IAM-governed secure tags** rather than free-form network tags where a developer could add a tag and widen access.
- Send **Admin Activity audit logs** to a central sink for network resource changes.

**Common mistakes:** giving application teams `compute.networkAdmin` on the host project; relying on network tags for security when anyone with instance edit permission can change them.

**Follow-up questions:** How do you stop a developer from adding a VM with a public IP? (`vmExternalIpAccess` organization policy plus Cloud NAT and IAP for access.)



### G35: How does Identity-Aware Proxy TCP forwarding provide admin access without external IPs or a VPN?

<!-- q: new=true; section=Security and Operations -->

**Answer:** **IAP TCP forwarding** tunnels SSH, RDP or other TCP traffic through Google's IAP service, authenticating and authorizing the user with Cloud IAM before any packet reaches the VM. The VM needs **no external IP** and no inbound rule from the internet.

**How it works:** the client (for example `gcloud`) opens a WebSocket/HTTPS connection to IAP. IAP checks the user's identity and the `iap.tunnelInstances.accessViaIAP` permission (role **IAP-secured Tunnel User**, `roles/iap.tunnelResourceAccessor`), optionally evaluates **context-aware access levels**, then connects to the VM's internal IP from the range **35.235.240.0/20**.

```
gcloud compute firewall-rules create allow-iap-ssh \
  --network=prod-vpc --direction=INGRESS --action=allow \
  --rules=tcp:22,tcp:3389 --source-ranges=35.235.240.0/20

gcloud compute ssh app-vm-1 --zone=us-central1-a --tunnel-through-iap
```

**Design considerations:**
- Pair with **OS Login** for per-user, IAM-controlled Linux accounts and audit trails.
- Add **Cloud NAT** so private VMs still reach package repositories and updates.
- Use IAP with **conditions** on resource and time for just-in-time access.
- Log **IAP access** in Cloud Audit Logs for compliance.

**Troubleshooting:** error 4003 or 4033 usually means the firewall rule for 35.235.240.0/20 is missing or the user lacks the IAM role; 4047 means the instance cannot be reached on that port. Connection resets mid-session can be caused by the IAP idle timeout.

**Follow-up questions:** How does IAP TCP forwarding differ from IAP for web apps? (TCP forwarding tunnels arbitrary TCP; web IAP is an HTTP proxy in front of an LB-backed application.)



### G36: Configure and interpret VPC Flow Logs and Firewall Rules Logging, and explain how to control their cost.

<!-- q: new=true; section=Security and Operations -->

**Answer:** Both are sampled telemetry sources written to **Cloud Logging**, but they answer different questions. **VPC Flow Logs** record network flows seen by VMs for a subnet; **Firewall Rules Logging** records connections that **matched** a specific firewall rule (allow or deny).

| Feature | Scope | What it tells you |
|---|---|---|
| VPC Flow Logs | Per subnet (and VLAN attachment/VPN tunnel options) | Who talked to whom, bytes and packets, RTT, reporter (src/dest), GKE and VM metadata |
| Firewall Rules Logging | Per firewall rule | Which rule allowed or denied a connection, plus rule reference and instance details |

```
gcloud compute networks subnets update app-subnet --region=us-central1 \
  --enable-flow-logs --logging-flow-sampling=0.5 \
  --logging-aggregation-interval=interval-5-sec \
  --logging-metadata=include-all

gcloud compute firewall-rules update allow-web --enable-logging \
  --logging-metadata=include-all
```

**Key behaviors:**
- Flow logs are **sampled** (the default is about 50 percent) and **aggregated** (default 5 seconds), so they are not a per-packet audit record.
- Logs are produced for traffic **to and from VMs**, including traffic on the VM side of the load balancer. They do not capture all Google service flows.
- Firewall logs for the **implied deny** are not available unless you create an explicit deny rule with logging.

**Cost control:** lower the sampling rate, use **metadata exclusion or a custom field list**, set a **filter expression** (for example only denied or only specific CIDRs), increase the aggregation interval, route to **BigQuery or Cloud Storage** with exclusion filters in the log router, and only enable detailed logging for **investigation windows**.

**Best practices:** forward logs to the SIEM through a **log sink**; build log-based metrics for denied-by-rule spikes; use flow logs for **capacity and dependency mapping** before tightening firewall rules.

**Follow-up questions:** Why is a connection missing from flow logs? (Sampling, aggregation interval, flow not touching a VM NIC in that subnet, or logging disabled on that subnet.)



### G37: What is Network Intelligence Center and how do Connectivity Tests, Firewall Insights and the other modules help operations?

<!-- q: new=true; section=Security and Operations -->

**Answer:** **Network Intelligence Center** is a set of diagnostic and analytics tools for Google Cloud networks.

| Module | What it does |
|---|---|
| **Connectivity Tests** | Static **configuration analysis** (and live data-plane probes for some resources) that simulates a path from a source to a destination and reports which firewall rule, route, or peering drops or allows it. |
| **Network Topology** | Visual map of VPCs, subnets, hybrid links and traffic volumes. |
| **Performance Dashboard** | Packet loss and latency between zones and from VMs. |
| **Firewall Insights** | Shadowed rules, overly permissive rules, unused allow rules, hit counts. |
| **Network Analyzer** | Continuously flags misconfigurations (for example a route with no healthy next hop, an LB without healthy backends, IP address exhaustion warnings). |
| **Flow Analyzer** | Query and analyze VPC Flow Logs without writing SQL. |

```
gcloud network-management connectivity-tests create vm-to-db \
  --source-instance=projects/app/zones/us-central1-a/instances/web-1 \
  --destination-ip-address=10.20.0.15 --destination-port=5432 --protocol=TCP
gcloud network-management connectivity-tests describe vm-to-db
```

**Usage guidance:** Connectivity Tests are the first stop for "why can't A reach B", and they are valuable **before** a change (test the planned firewall or route state) and in **change review**. A reachable result is based on configuration, so it does not prove the application is listening or that an on-premises device permits the path.

**Best practices:** use **Firewall Insights** during firewall clean-up to remove shadowed or unused rules; schedule **Network Analyzer** findings into the ticketing system; combine with flow logs for evidence.

**Follow-up questions:** What does a "reachable" Connectivity Test not prove? (Application health, on-premises ACLs and host firewalls, or MTU problems.)



### G38: Give a methodical troubleshooting approach when "a VM cannot reach X" in Google Cloud.

<!-- q: new=true; section=Security and Operations -->

**Answer:** Work the path in order and prove each layer, because the VPC is software defined and most failures are configuration, not cabling.

**Method:**
1. **Define the flow:** source VM and NIC, destination IP and port, protocol, direction, expected path (internet, peered VPC, hybrid, Google API).
2. **Run a Connectivity Test** (G37) for an immediate answer on routes, firewall rules and peering.
3. **Routes:** `gcloud compute routes list --filter="network=prod-vpc"` and `gcloud compute instances describe` to confirm network tags. Look for a higher-priority or more-specific route (custom static, policy-based route, or NVA next hop) hijacking the flow. Check **dynamic routes** learned via Cloud Router.
4. **Firewall:** evaluate **hierarchical policy, global network firewall policy, VPC rules** in order. Check **egress** rules, not only ingress, and remember the **implied rules**. Enable rule logging to see hits.
5. **Destination side:** is the service listening (`ss -ltnp`), is a host firewall blocking, is the destination in the right subnet and VPC?
6. **NAT/external:** a VM with no external IP needs **Cloud NAT** or an explicit proxy path for the internet; **Private Google Access** is needed for Google APIs if no NAT.
7. **Return path:** especially for hybrid, peering and NVAs (G20, G28). Asymmetric routing and stateful drops are the usual hidden cause.
8. **MTU/MSS:** if small packets work and large ones hang, suspect MTU (G4) and tunnel overhead.
9. **DNS:** confirm name resolution first with `dig` against the metadata server (169.254.169.254).
10. **Telemetry:** VPC Flow Logs and firewall logs, packet capture or **Packet Mirroring** if needed.

```
# From the VM
ip route get 10.20.0.15
curl -v --connect-timeout 5 http://10.20.0.15:8080/
sudo tcpdump -ni ens4 host 10.20.0.15
```

**Common mistakes:** blaming the application before checking for an egress deny; forgetting that a **peered** network needs route exchange in both directions; assuming a tag-based rule applies when the tag is missing.

**Follow-up questions:** How do you tell routing from firewall problems quickly? (Connectivity Test reports the dropping step; otherwise `traceroute`/`tcpdump` shows whether packets leave the VM and whether replies come back.)



### G39: Explain VPC-native GKE clusters, alias IP ranges and how to size Pod and Service ranges.

<!-- q: new=true; section=GKE Networking -->

**Answer:** A **VPC-native** cluster uses **alias IP ranges**: nodes get IPs from the subnet's primary range, **Pods** get IPs from a **secondary range**, and **Services** (ClusterIP) from another secondary range. Because Pod IPs are real VPC addresses, they are routable inside the VPC and in peered or hybrid networks (subject to route exchange), work with **firewall rules and flow logs**, and enable **container-native load balancing**. VPC-native is the default for new clusters and is required for features such as Dataplane V2 and private clusters with PSC.

**Sizing:**
- Each node reserves a Pod CIDR block based on **max Pods per node**: the default of 110 Pods per node uses a **/24** per node (256 addresses, about 2x the Pods to allow churn); 64 Pods uses /25; 32 uses /26; 16 uses /27; 8 uses /28 (Standard clusters).
- **Node count × block size** gives the Pod range size. For 500 nodes at /24 you need 500 /24 blocks, that is a **/15** (512 blocks).
- Service range: one IP per Service; a /20 gives about 4,000 Services.
- The node subnet's primary range must hold all nodes plus any internal LB IPs and growth.

```
gcloud compute networks subnets create gke-subnet --network=prod-vpc \
  --region=us-central1 --range=10.0.0.0/22 \
  --secondary-range=pods=10.4.0.0/14,services=10.8.0.0/20

gcloud container clusters create prod-gke --region=us-central1 \
  --network=prod-vpc --subnetwork=gke-subnet \
  --cluster-secondary-range-name=pods --services-secondary-range-name=services \
  --enable-ip-alias --default-max-pods-per-node=64
```

**Design considerations:**
- **Plan non-overlapping, non-exhausting ranges** across clusters, VPC peering and on-premises. Pod range exhaustion is the most common GKE networking outage and cannot be shrunk later; additional Pod ranges can be added (**multi-Pod CIDR**) but design for growth.
- When RFC 1918 space is short, consider **Class E** ranges or **privately used public IPs** for Pods, with SNAT rules, and verify support in your hybrid devices.
- **Autopilot** manages ranges but still consumes your secondary range.

**Common mistakes:** using the default /14 Pod range everywhere and overlapping with on-premises; setting max Pods per node to 110 when real density is 30, wasting addresses.

**Follow-up questions:** Why are Pod IPs routable on-premises only if you advertise them? (Cloud Router must advertise the Pod secondary range via custom advertisement, and on-premises must route back to it.)



### G40: Describe GKE Dataplane V2, Kubernetes NetworkPolicy and how private clusters control access to the control plane.

<!-- q: new=true; section=GKE Networking -->

**Answer:** **GKE Dataplane V2** replaces the iptables/kube-proxy data plane with an **eBPF** based dataplane built on **Cilium**. It provides built-in **NetworkPolicy** enforcement, policy **logging**, better scale and lower overhead, and it is the default for new clusters. **Kubernetes NetworkPolicy** is a namespaced allow-list: once a policy selects a Pod, ingress or egress not matched is denied.

```
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: db-allow-app, namespace: prod}
spec:
  podSelector: {matchLabels: {role: db}}
  policyTypes: [Ingress]
  ingress:
  - from:
    - podSelector: {matchLabels: {role: app}}
    ports: [{protocol: TCP, port: 5432}]
```

**Private clusters:** nodes have only internal IPs. Control plane access is controlled by:
- **Private endpoint** (control plane reachable only on an internal IP via **Private Service Connect** or peering depending on the cluster generation) versus a **public endpoint** with **authorized networks** limiting source CIDRs.
- **Control plane global access** so on-premises or other regions can reach the private endpoint.
- Outbound internet from private nodes through **Cloud NAT**; Google APIs through **Private Google Access**.

**Best practices:** default-deny NetworkPolicies per namespace with explicit allows; use **FQDN network policy** where supported for egress to SaaS; **do not rely on the control plane IP being private** as a security control, keep IAM and RBAC tight; combine with **Workload Identity** and mTLS (Cloud Service Mesh) for identity-based access.

**Troubleshooting:** Pods cannot reach `kubernetes.default` or the master: check authorized networks, hybrid route and DNS to the private endpoint. NetworkPolicy drops: use **Dataplane V2 policy logging** and Hubble or flow logs.

:::accuracy
The private cluster control-plane connectivity model has changed over time (VPC peering versus Private Service Connect). Check the current GKE documentation for your cluster version before designing firewall and route requirements.
:::

**Follow-up questions:** Can NetworkPolicy replace VPC firewall rules? (No: it is east-west Pod-level control; VPC firewalls still protect nodes and the perimeter.)



### G41: Compare GKE Ingress and the Gateway API, and explain container-native load balancing.

<!-- q: new=true; section=GKE Networking -->

**Answer:** **GKE Ingress** provisions a Google Cloud Application LB from an `Ingress` object. The **Gateway API** is the newer, more expressive and role-oriented standard: `GatewayClass` (infrastructure provider), `Gateway` (the LB and listeners, owned by platform teams) and `HTTPRoute` (routing, owned by app teams). GKE implements it with several GatewayClasses, for example `gke-l7-global-external-managed` (global external), `gke-l7-regional-external-managed`, `gke-l7-rilb` (regional internal) and multi-cluster classes.

**Container-native load balancing** uses **NEGs** (G25) so the LB targets **Pod IPs directly**, using `cloud.google.com/neg` annotations or automatic standalone NEGs when the cluster is VPC-native.

```
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: {name: web-gw, namespace: infra}
spec:
  gatewayClassName: gke-l7-global-external-managed
  listeners:
  - name: https
    protocol: HTTPS
    port: 443
    tls: {mode: Terminate, certificateRefs: [{name: web-cert}]}
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: {name: web-route, namespace: prod}
spec:
  parentRefs: [{name: web-gw, namespace: infra}]
  rules:
  - backendRefs: [{name: web-svc, port: 8080}]
```

**Architecture perspective:** The platform team owns Gateways (certs, security policy, IP) and application teams attach routes, which fits multi-tenant clusters. Cloud Armor, Cloud CDN and IAP attach through **policy resources** (`GCPBackendPolicy`, `GCPGatewayPolicy`).

**Troubleshooting:** a Service backend shows UNHEALTHY when the LB health check source ranges are blocked (G26), the Pod readiness differs from the LB health check, or the BackendConfig/HealthCheckPolicy path is wrong. Allow ranges and check the NEG status annotation on the Service.

**Common mistakes:** exposing Services through `LoadBalancer` type per app (many IPs) instead of one shared Gateway; mixing node-port (instance group) and NEG modes.

**Follow-up questions:** How does multi-cluster Gateway help DR? (One LB with backends in several clusters and regions, health-based failover.)



### G42: Design an enterprise Google Cloud network landing zone using Shared VPC, hub-and-spoke and centralized egress.

<!-- q: new=true; section=Architecture and Scenarios -->

**Answer:** A landing zone is the repeatable foundation: **organization hierarchy, IAM, networking, logging and guardrails** established before workloads arrive.

**Reference design:**
- **Resource hierarchy:** Organization → folders (Prod, Non-prod, Shared Services) → projects. Network host projects live in a **Networking** folder owned by the network team.
- **Shared VPC** per environment (prod, non-prod) in host projects; service projects attach per application or business unit with **subnet-level networkUser** grants.
- **Hub VPC** for shared services (DNS hub, security inspection, hybrid termination). Hybrid links (HA VPN or Interconnect) land in the hub. **Network Connectivity Center** hub-and-spoke or VPC peering with custom route export connects hub and spokes (note peering is non-transitive; NCC VPC spokes or a transit design is required for spoke-to-spoke through the hub).
- **Centralized egress:** workload default routes steered (static or policy-based) to an **internal passthrough LB in front of NVAs** (G28) or to **Secure Web Proxy**, with **Cloud NAT** for the non-inspected paths.
- **Firewall:** **hierarchical firewall policies** at organization/folder for non-negotiables (block known bad, allow IAP and health checks), network firewall policies per VPC, secure tags for workload identity.
- **DNS:** hub private zones and forwarding, peering zones to spokes (G32).
- **Private access:** Private Google Access or PSC for Google APIs, **VPC Service Controls** perimeters for sensitive data (G17).
- **Observability:** org-level aggregated log sinks, VPC Flow Logs on key subnets, Network Intelligence Center, alerting on route and tunnel health.
- **Automation:** Terraform with the **Cloud Foundation Fabric or Cloud Foundation Toolkit** modules, policy checks (OPA or Terraform validation), CI/CD gated changes.

**Design considerations:** IP plan (supernets per region and environment, reserved ranges for GKE, PSC, proxy-only subnets and on-premises), regions and zones for DR, quotas, and separation of duties.

**Common mistakes:** one giant flat VPC with project-level admin rights; no IP plan so peering and hybrid later collide; forgetting transitive routing limits when moving from a single VPC to multiple.

**Follow-up questions:** When would you choose multiple Shared VPCs rather than one? (Hard isolation boundaries, regulatory separation, blast-radius control, or hitting quotas and route-table limits.)



### G43: How do you design multi-region high availability and disaster recovery for a web application on Google Cloud?

<!-- q: new=true; section=Architecture and Scenarios -->

**Answer:** Combine a **global entry point**, **regionally independent stacks** and a **data strategy** that matches your RTO and RPO.

**Network and traffic layer:**
- **Global external Application LB** with one anycast IP and backends in two or more regions. Health checks and capacity settings drive **automatic failover** and overflow (G27).
- **Cloud CDN** and **Cloud Armor** at the edge, **SSL policy** with modern TLS, and certificates managed by Certificate Manager.
- For internal apps, a **cross-region internal Application LB** or DNS-based failover with a low TTL.

**Application and data layer:**
- Stateless tiers in **managed instance groups** or GKE with regional clusters across zones.
- Data: **Spanner** (multi-region, synchronous), **Cloud SQL** with cross-region replicas (promotion needed), **Firestore/Bigtable** replication, or object storage dual-region/multi-region buckets.
- Decide the pattern: **active/active** (both regions serve; needs multi-region data), **active/warm standby** (small capacity in region B, scale on failover), or **pilot light**.

**Hybrid connectivity:** two Interconnect metros with **99.99% topology**, Cloud Routers in both regions, **global dynamic routing**, and tested BGP failover (G19, G20). Duplicate DNS forwarders on-premises.

**Testing:** game days that fail a region by draining the backend (capacity scaler 0) or blocking health checks; verify quotas in region B can absorb 100 percent of load; check that autoscaling reacts fast enough.

**Design considerations:** quotas (CPUs, IPs, forwarding rules) in the DR region, **warm-up** for caches, runbooks for data promotion, and DNS/records for non-HTTP services.

**Common mistakes:** a global LB in front of regional databases with no cross-region data plan; DR region without quota; failover tested only on paper.

**Follow-up questions:** How do you handle WebSockets or long-lived sessions during failover? (They reconnect; design clients with retry/backoff and avoid sticky local state.)



### G44: Map AWS networking concepts to Google Cloud for an engineer migrating between clouds.

<!-- q: new=true; section=Architecture and Scenarios -->

**Answer:** The concepts match, but scoping and defaults differ. Use this table as a starting point and call out the differences in interviews.

| AWS | Google Cloud | Key difference |
|---|---|---|
| VPC (regional) | VPC network (global) | One VPC spans regions; subnets are regional |
| Subnet (zonal) | Subnet (regional) | A GCP subnet spans all zones in a region |
| Security Group (stateful, attach to ENI) | VPC firewall rules / network firewall policy (stateful, targets by tag or service account) | Rules are network-wide with priorities and deny rules; no per-ENI group object |
| Network ACL (stateless) | No direct equivalent (hierarchical/network policies cover it) | Prefer firewall policies |
| Route table (per subnet) | Routes (per VPC, selected by priority and tags) | Not associated per subnet |
| Internet Gateway / NAT Gateway | Implicit internet route and external IP / **Cloud NAT** | Cloud NAT is distributed, not an instance |
| Transit Gateway | **Network Connectivity Center** (and peering/Shared VPC) | No exact peer; NCC hubs plus Cloud Router |
| VPC Peering | VPC Network Peering | Both non-transitive; GCP exchanges subnet routes by default |
| Direct Connect | **Cloud Interconnect** | VLAN attachments via Cloud Router |
| Site-to-Site VPN | **HA VPN** | BGP via Cloud Router |
| PrivateLink | **Private Service Connect** | PSC endpoints/backends and published services |
| VPC Endpoint (gateway/interface) | Private Google Access / PSC for Google APIs | PGA uses special VIPs and DNS |
| ELB/ALB/NLB/GWLB | Cloud Load Balancing family; internal passthrough LB as NVA next hop | Global anycast LB is a distinct capability |
| Route 53 | **Cloud DNS** | Inbound/outbound forwarding with policies and zones |
| AWS Network Firewall / Firewall Manager | **Cloud NGFW** and hierarchical firewall policies | |
| Shield / WAF | **Cloud Armor** | |
| Organizations SCP | **Organization Policy** | Constraints rather than IAM denies |
| RAM-shared subnets | **Shared VPC** | Host and service projects |

**Differences to highlight:** global VPC and anycast LB, **no Layer 2 constructs** (G3), **Premium Tier backbone**, **project-level boundaries** for IAM and quota, and different quotas and defaults.

**Follow-up questions:** What changes in a migration runbook? (Address planning for global VPC, firewall rule redesign from SG to tag/service-account rules, and replacing NACL logic.)



### G45: What drives network cost in Google Cloud and how do you optimize egress and data-transfer charges?

<!-- q: new=true; section=Architecture and Scenarios -->

**Answer:** Google Cloud charges mostly for **data leaving a zone, region or Google** and for network **infrastructure** (NAT, load balancers, VPN, Interconnect, logging). Optimize by controlling the data path, not just the rate.

**Main cost drivers:**
- **Internet egress**, priced by destination and tier (Premium costs more than Standard).
- **Inter-region** and **inter-zone** traffic within the same region (cross-zone traffic can add up for chatty clusters).
- **Cloud NAT** data processing charges and **NAT IP** costs.
- **Interconnect and VPN** ports, VLAN attachments and egress over hybrid.
- **Load balancer** forwarding rules and processed data.
- **Cloud Logging** ingestion from flow and firewall logs.
- **Cloud CDN** egress (cheaper than origin egress) and cache fill.

**Optimization levers:**
1. **Keep traffic local:** colocate chatty services in the same zone or use **topology-aware routing** in GKE.
2. **Cache:** Cloud CDN and edge caching to cut origin egress.
3. **Use Private Google Access / PSC** instead of NAT for Google API traffic where charges differ.
4. **Compress and batch** data transfer; avoid cross-region replication where not required.
5. **Choose the right tier:** Standard Tier for non-latency-sensitive regional egress.
6. **Peering and Interconnect:** direct peering or carrier arrangements can reduce egress pricing for heavy flows.
7. **Reduce log volume:** sample flow logs and filter (G36).
8. **Rightsize** NAT gateways, hybrid circuits and LBs; delete unused forwarding rules and reserved IPs.
9. **Measure:** export billing to BigQuery, label by team and use flow logs to attribute chargeback.

:::accuracy
Pricing and free tiers change frequently. Always check the current Google Cloud pricing pages and billing exports rather than quoting rates.
:::

**Follow-up questions:** How do you find top talkers for cost? (Flow logs in BigQuery grouped by source, destination and bytes, joined with billing labels.)



### G46: Compare patterns for inserting third-party and Google security appliances into the traffic path.

<!-- q: new=true; section=Architecture and Scenarios -->

**Answer:** There are four common insertion patterns, each with trade-offs between control, scale and operational effort.

| Pattern | How it works | Strengths | Weaknesses |
|---|---|---|---|
| **ILB next hop to NVAs** (G28) | Static or policy-based routes point to an internal passthrough LB over NVAs | Mature, works with any vendor, scale-out | Symmetry, health check design, routing complexity, Sizing and license cost |
| **Multi-NIC NVA in a transit VPC** | NVAs with interfaces in several VPCs act as routers | Clear segmentation, simple mental model | Quotas on NICs, limited scale per instance, peering is non-transitive |
| **Cloud NGFW Enterprise** | Google-managed firewall endpoints (Palo Alto threat prevention) inspect via firewall policy actions | No appliances to run, native policy and logging | Feature set differs from a full vendor firewall; regional endpoints and cost |
| **Out-of-band mirroring** | Packet Mirroring to IDS/IPS or Cloud IDS | No path impact, good visibility | Detection only, not blocking |
| **Proxy-based** | Secure Web Proxy, Zscaler/other SSE via tunnels | Strong web and SaaS controls | Only for proxied protocols, egress design needed |

**Architecture perspective:** many enterprises mix: Cloud NGFW for baseline east-west and north-south policy, NVAs only where a vendor feature is required (for example SD-WAN termination, specific IPS profiles), Cloud IDS for detection, and Secure Web Proxy or SSE for internet egress.

**Design considerations:** inspection **placement** (per VPC vs central), **bandwidth** per NVA and per forwarding rule, **TLS inspection** certificate management, **HA** with health checks reflecting the data path, **logging** into the SIEM, and operational ownership.

**Follow-up questions:** Why can a firewall endpoint be simpler than NVAs? (No VM lifecycle, scaling or licensing, but you accept Google's feature set and limits; verify regional availability.)



### G47: Which Google Cloud networking quotas and limits should an architect plan around?

<!-- q: new=true; section=Architecture and Scenarios -->

**Answer:** Quotas and hard limits shape a design as much as features do. Limits change, so treat the table as **categories to check** rather than numbers to memorize, and **verify current values** in documentation and in the console quota page.

| Area | What to check |
|---|---|
| **Routes and route advertisement** | Maximum dynamic routes learned per Cloud Router, per region and per network; prefixes advertised; policy-based routes |
| **Firewall** | Rules per network and per policy; rule attribute counts (IP ranges, tags, secure tags); hierarchical policy limits |
| **VPC Peering** | Peerings per network; subnet and instance counts in a peering group; forwarding rule limits |
| **Cloud Router / BGP** | BGP sessions per router, routers per region, ASN rules, BFD |
| **Hybrid** | HA VPN tunnel throughput per tunnel; VLAN attachment capacity tiers; Interconnect circuit and port limits |
| **Load balancing** | Forwarding rules per project and per network, backends and NEG endpoints per backend service, URL map size, SSL certificates, proxy-only subnet sizing |
| **IP addressing** | Subnets per network, secondary ranges per subnet, internal IPs per VPC, regional external IPs, reserved IPs |
| **Cloud NAT** | NAT gateways per router, IPs per gateway, ports per VM, VMs per NAT IP |
| **VM networking** | Number of NICs per VM (by machine type), egress bandwidth per VM and per NIC |
| **DNS** | Zones, records per zone, queries per second per VM |
| **GKE** | Pods per node, nodes per cluster, services/NEG limits, IP range exhaustion |

**Architecture perspective:** when you reach a limit the answer is often architectural: summarize routes, shard across multiple VPCs or regions, move to Shared VPC or NCC hubs, use PSC to avoid peering group limits, or split DNS zones.

**Best practices:** keep a **quota register** per environment, set **alerts at 70 to 80 percent** of important quotas, request increases **before** a migration wave, include DR region quotas, and run **load tests** that include NAT and LB limits.

**Common mistakes:** discovering the dynamic route limit when adding a new branch; peering many VPCs to a hub and hitting peering group limits; ignoring per-VM bandwidth caps in sizing.

**Follow-up questions:** How do you detect quota pressure early? (Cloud Monitoring quota metrics and Network Analyzer warnings.)



### G48: Scenario: design the network for a regulated payments platform moving from on-premises to Google Cloud. Walk through your answer.

<!-- q: new=true; section=Architecture and Scenarios -->

**Scenario:** A payments company is moving a card-processing platform to Google Cloud. Requirements: PCI DSS scope reduction, 99.99% hybrid availability, two regions, private connectivity to partner banks, centralized internet egress inspection, no direct internet access for workloads, data must not leave the EU, RTO 15 minutes and RPO near zero.

**Answer (structure it in layers):**

1. **Foundations:** Organization with **EU-only resource location policy** (`gcp.resourceLocations`), separate folders for PCI and non-PCI, projects per environment, and **VPC Service Controls** perimeters around data services (BigQuery, Cloud Storage, Cloud SQL, Spanner) with dry-run first (G17).
2. **Network layout:** Shared VPCs in two EU regions. A **PCI Shared VPC** isolated from non-PCI; hub VPC for DNS, inspection and hybrid termination; connect with NCC or controlled peering, with a **firewall policy** allowing only required flows.
3. **Hybrid:** **Dedicated or Partner Interconnect 99.99%** topology across two metros, Cloud Routers in both regions with **global dynamic routing**, BGP with BFD, MED for preferred paths and stateful-firewall symmetry (G19, G20). HA VPN as backup. Partner bank connectivity via **Partner Interconnect or PSC-based publishing** with **Private NAT** for overlapping ranges.
4. **Egress and inspection:** default route to **NVA/Cloud NGFW Enterprise** with TLS inspection where allowed; **Secure Web Proxy** with FQDN allow-lists; **no external IPs** (org policy), **Cloud NAT** only for patching through allow-listed destinations; **Private Google Access/PSC** for APIs (restricted VIP with VPC-SC).
5. **Ingress:** global external Application LB (or regional external if residency demands) with **Cloud Armor** (WAF, rate limiting, Adaptive Protection), Certificate Manager, mTLS or API gateway for partners, **IAP** for admin access (G35).
6. **Workloads:** GKE private clusters with Dataplane V2 and default-deny NetworkPolicy, Workload Identity, Cloud Service Mesh mTLS, Pod ranges planned (G39, G40).
7. **Data and DR:** **Spanner multi-region (EU)** or Cloud SQL HA with cross-region replica; active/active stateless tiers behind the global LB; DR drills (G43).
8. **DNS:** hub private zones, forwarding to on-premises and partners, DNSSEC for public zones (G31, G32).
9. **Observability and compliance:** flow and firewall logs to a **central SIEM** with retention, Network Intelligence Center, audit logs, access reviews, change management via Terraform and policy-as-code; evidence mapped to PCI DSS controls.
10. **Migration:** staged by workload wave, DNS TTL reductions, parallel run, rollback plan.

**Likely follow-up questions:**
- *How do you prove the PCI segment is isolated?* Firewall policies and flow logs, Connectivity Tests, perimeter dry-run results, regular segmentation testing by a QSA.
- *What if a bank partner uses overlapping RFC 1918 ranges?* Private NAT or PSC publishing to avoid routing their ranges.
- *What breaks if one Interconnect metro fails?* Traffic shifts by BGP to the other metro; MED and BFD tuning determines convergence; sized for 100 percent load on one path.
- *How would you reduce blast radius of a compromised workload?* Secure-tag-based microsegmentation, service-account firewall targets, per-service VPC-SC rules and egress allow-lists.
