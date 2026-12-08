<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: What is an Azure Virtual Network, and how should you plan its address space?

<!-- q: new=true; section=Azure Network Basics -->

**Answer:** A **Virtual Network (VNet)** is a regional, logically isolated private network in Azure. You give it one or more **address spaces** (CIDR blocks), carve them into **subnets**, and attach resources through network interfaces. A VNet lives in one region and one subscription, but it spans all availability zones of that region.

**Address planning rules of thumb:**

- Use **RFC 1918** space and make it **non-overlapping** with on-premises, other VNets, other clouds and any partner network. Overlap blocks peering, VPN and ExpressRoute routing.
- Allocate per-region supernets (for example a /16 per region, /20 to /24 per spoke) so you can **summarize** routes and write short firewall rules.
- Leave **growth headroom**: resizing subnets that hold resources is painful, and some PaaS and gateway subnets have minimum sizes.
- Reserve space for **special subnets** (gateway, firewall, Bastion, Route Server, private endpoints).
- Keep an **IPAM record** (spreadsheet, Azure Virtual Network Manager IPAM, or a tool) as the source of truth.

**Azure CLI:**

```bash
az network vnet create \
  --resource-group rg-net \
  --name vnet-hub-weu \
  --address-prefixes 10.10.0.0/16 \
  --subnet-name snet-shared \
  --subnet-prefixes 10.10.1.0/24
```

Address spaces can be added to a VNet later, but peered VNets may need the peering synced. Always verify current behaviour and limits in Microsoft documentation, since they change over time.

### Q2: Which IP addresses does Azure reserve in a subnet, and which subnets have mandatory names?

<!-- q: new=true; section=Azure Network Basics -->

**Answer:** In every subnet Azure reserves **five addresses**: the **network address**, the **default gateway** (first usable), two addresses for **Azure DNS** mapping, and the **broadcast address** (last). A /29 therefore leaves only three usable addresses, and /29 is the smallest subnet Azure allows.

Several services need a **dedicated subnet**, some with a **fixed name**:

| Service | Subnet name | Notes |
|---|---|---|
| VPN / ExpressRoute gateway | **GatewaySubnet** | /27 or larger is the common recommendation, to allow growth and coexistence |
| Azure Firewall | **AzureFirewallSubnet** | /26 commonly required; forced tunneling or Basic SKU also uses **AzureFirewallManagementSubnet** |
| Azure Bastion | **AzureBastionSubnet** | /26 or larger for current SKUs |
| Route Server | **RouteServerSubnet** | /27 or larger |
| Application Gateway | any, but **dedicated** | no other resource types in it |

Other services, such as SQL Managed Instance, API Management or App Service VNet integration, use **delegated subnets**: the subnet is delegated to a resource provider that then manages its own network policies.

:::accuracy
A common mistake is putting a UDR or NSG on `GatewaySubnet` without care. A route table with `0.0.0.0/0` there, or an NSG that blocks gateway traffic, can break the VPN or ExpressRoute gateway. Microsoft advises against NSGs on the gateway subnet.
:::

Minimum sizes and naming rules vary by SKU and over time, so confirm in current documentation before finalizing the IP plan.

### Q3: How does outbound internet access work in Azure, and when do you use NAT Gateway?

<!-- q: new=true; section=Azure Network Basics -->

**Answer:** A VM can reach the internet outbound in several ways, in this order of precedence for source NAT: a **NAT Gateway** on the subnet, then a **public IP on the NIC**, then a **Standard Load Balancer outbound rule**, and finally **default outbound access** (an implicit, Microsoft-owned public IP that you do not control).

**NAT Gateway** is a managed, zone-aware **outbound-only SNAT** service attached to a subnet:

- Provides one or more **static public IPs** (or a public IP prefix) so partners can **allowlist** your egress addresses.
- Scales **SNAT port** capacity per destination far better than load balancer outbound rules, which avoids **SNAT port exhaustion** for chatty workloads.
- It does not allow unsolicited inbound connections, and has no NSG of its own; you control traffic with NSGs and routing.
- It is **per subnet**, not per VM, and a UDR to a firewall or NVA overrides it for matching traffic.

:::update
Microsoft has been retiring **default outbound access** for new VNets/subnets (the private subnet model). Treat implicit outbound as unavailable going forward and design explicit egress: NAT Gateway, Azure Firewall, load balancer outbound rules or a public IP. Check current documentation for dates and exact behaviour.
:::

**Design tip:** In hub-and-spoke designs, send egress through Azure Firewall, and attach a NAT Gateway to the **AzureFirewallSubnet** to give the firewall many more SNAT ports and predictable public IPs.

### Q4: Explain NSGs and ASGs. How are rules evaluated?

<!-- q: new=true; section=Azure Network Basics -->

**Answer:** A **Network Security Group (NSG)** is a stateful, 5-tuple packet filter with ordered **allow/deny rules**. It can be associated with a **subnet**, a **NIC**, or both. An **Application Security Group (ASG)** is a label you attach to NICs so NSG rules can reference *groups of VMs by role* rather than by IP address.

**Evaluation:**

- Rules are processed by **priority** (lower number first, 100 to 4096 for custom rules); the first match wins and processing stops.
- Inbound: the subnet NSG is evaluated first, then the NIC NSG. Outbound: the NIC NSG first, then the subnet NSG. Traffic must be allowed by **both**.
- Defaults at priority 65000+ allow **VNet-to-VNet**, allow the **Azure load balancer** probe source, allow outbound to the **Internet**, and deny everything else.
- Rules are **stateful**: return traffic for an allowed flow is permitted automatically.
- Use **service tags** (for example `Storage`, `AzureLoadBalancer`, `Internet`) instead of maintaining IP lists.

**Azure CLI:**

```bash
az network nsg rule create \
  --resource-group rg-net --nsg-name nsg-web \
  --name allow-https --priority 100 \
  --direction Inbound --access Allow --protocol Tcp \
  --source-address-prefixes Internet \
  --destination-port-ranges 443
```

**Best practice:** apply NSGs at the subnet level for consistency, use ASGs for tiered apps (web to app on 8080), and remember that NSGs are not an inspecting firewall: they have no FQDN, TLS or threat-intelligence features.

### Q5: How do Azure's core networking constructs compare with AWS and GCP?

<!-- q: new=true; section=Azure Network Basics -->

**Answer:** The concepts map closely but scope and defaults differ, which matters in multi-cloud interviews.

| Concept | Azure | AWS | GCP |
|---|---|---|---|
| Private network | **VNet** (regional) | **VPC** (regional) | **VPC** (global, subnets are regional) |
| Stateful filter | **NSG** (subnet/NIC) | **Security Group** (ENI) plus stateless NACL (subnet) | **VPC firewall rules** (tag/service-account based) |
| Hub routing | VNet peering, **Virtual WAN** | **Transit Gateway** | **Network Connectivity Center**, VPC peering |
| Managed firewall | **Azure Firewall** | **AWS Network Firewall** | **Cloud NGFW** |
| Dedicated circuit | **ExpressRoute** | **Direct Connect** | **Cloud Interconnect** |
| Private service access | **Private Link** | **PrivateLink** | **Private Service Connect** |
| Outbound NAT | **NAT Gateway** | **NAT Gateway** | **Cloud NAT** |
| Global HTTP LB | **Front Door** | CloudFront plus ALB | Global external Application LB |

**Key differences to mention:**

- A GCP VPC is **global**, while Azure VNets and AWS VPCs are regional, so Azure needs **global peering** or Virtual WAN across regions.
- Azure **peering is non-transitive** and has no Transit Gateway equivalent, so you build transit with a hub **firewall/NVA** plus UDRs, or use Virtual WAN.
- Azure NSGs have both allow and deny rules in one object, unlike AWS security groups (allow only).

Service names and features evolve, so confirm against current provider documentation.

### Q6: What is VNet peering, and what are its properties and limits?

<!-- q: new=true; section=Azure Network Basics -->

**Answer:** **VNet peering** connects two VNets over the **Microsoft backbone** so resources talk via private IPs with low latency and no gateway, bandwidth cap per link or encryption overhead. **Global VNet peering** does the same across regions. Peering works across subscriptions and, with the right permissions, across Entra tenants.

**Key properties:**

- **Non-transitive:** if A peers with B and B peers with C, A cannot reach C unless you peer them directly or route through an NVA/firewall in B (with UDRs and forwarding enabled).
- Peering is **two one-way links**; both must exist and be connected. The CLI creates one direction at a time.
- Address spaces must **not overlap**.
- Options per link: **allow virtual network access**, **allow forwarded traffic** (accept traffic not originating in the peer, needed for NVA transit), **allow gateway transit** (on the side owning the gateway) and **use remote gateways** (on the spoke).
- Traffic stays on the backbone; peering data transfer is **billed per GB in both directions** (at a higher rate for **global peering**), and some features (for example Basic Load Balancer frontends) do not work across global peering.

**Azure CLI:**

```bash
az network vnet peering create \
  --resource-group rg-net --name hub-to-spoke1 \
  --vnet-name vnet-hub --remote-vnet vnet-spoke1 \
  --allow-vnet-access --allow-forwarded-traffic --allow-gateway-transit
```

Run the matching command from the spoke side with `--use-remote-gateways` if it should use the hub's gateway. Check current docs for limits per VNet.

### Q7: Describe Azure system routes and the route selection order.

<!-- q: new=true; section=Routing and Security -->

**Answer:** Every subnet gets **system routes** automatically, so VMs can communicate without any configuration. Typical defaults:

- The VNet address space, next hop **Virtual network**.
- `0.0.0.0/0`, next hop **Internet**.
- RFC 1918 ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) and `100.64.0.0/10` with next hop **None** (dropped) unless more specific routes exist.
- Added routes appear for **peering** (peer address space), **service endpoints**, **virtual network gateway** (BGP-learned or local network gateway prefixes) and **Route Server**.

**Selection logic:**

1. **Longest prefix match** always wins first, regardless of source.
2. If prefixes are identical, the order is **UDR**, then **BGP** (gateway/Route Server), then **system route**.
3. A few special cases exist (for example platform traffic such as 168.63.129.16 is not affected by UDRs), so verify with effective routes and check current documentation.

:::accuracy
A BGP route does not beat a UDR of the same prefix. But a more specific BGP route (say a /24 from ExpressRoute) beats a UDR for a /16, which is a frequent source of "traffic bypasses my firewall" surprises. Use equally specific UDRs or disable BGP propagation on the route table where appropriate.
:::

**Azure CLI:**

```bash
az network nic show-effective-route-table \
  --resource-group rg-app --name vm1-nic
```

The **effective routes** view shows source, state and next hop for every route, and is the first thing to check during any routing investigation.

### Q8: How do UDRs work, and how do you force traffic through a firewall or NVA?

<!-- q: new=true; section=Routing and Security -->

**Answer:** A **user-defined route (UDR)** lives in a **route table** associated with one or more **subnets**. Each route has an address prefix and a **next hop type**: Virtual appliance (with an IP), Virtual network gateway, Virtual network, Internet or None.

**Forcing traffic through a hub firewall:**

1. Create a route table for each spoke subnet.
2. Add `0.0.0.0/0` (and, if needed, specific prefixes for other spokes or on-premises) with next hop **VirtualAppliance** and the firewall's private IP.
3. Associate the table with the subnets.
4. In the hub, ensure the firewall can route back, peerings allow **forwarded traffic**, and the NVA has **IP forwarding** enabled on its NIC (not needed for Azure Firewall).

**Azure CLI:**

```bash
az network route-table create -g rg-net -n rt-spoke1 \
  --disable-bgp-route-propagation true
az network route-table route create -g rg-net \
  --route-table-name rt-spoke1 -n default-to-fw \
  --address-prefix 0.0.0.0/0 \
  --next-hop-type VirtualAppliance --next-hop-ip-address 10.10.2.4
az network vnet subnet update -g rg-net --vnet-name vnet-spoke1 \
  -n snet-app --route-table rt-spoke1
```

**Notes:**

- Disabling **BGP route propagation** stops on-premises routes from being injected into the spoke, which would otherwise override your intent for more specific prefixes.
- UDRs are not required for traffic inside the same subnet; intra-subnet traffic never goes to the appliance unless you use something like per-VM /32 routes or private-subnet segmentation.
- **Virtual Network Manager** or Azure Policy can help keep route tables consistent at scale.

### Q9: What is Azure Firewall, and how do Standard and Premium differ?

<!-- q: new=true; section=Routing and Security -->

**Answer:** **Azure Firewall** is a managed, stateful, cloud-native firewall-as-a-service with built-in high availability and autoscaling, deployed in a VNet (`AzureFirewallSubnet`) or a Virtual WAN hub (a **secured hub**). It is configured through **Firewall Policy**, which supports inheritance (a parent base policy for the organization, child policies per region or team) and **IP Groups**.

**Rule processing order:** **DNAT** rules, then **network** rules, then **application** rules. Within a policy, **rule collection groups** are processed by priority. Network rules match on IP, port and service tags/FQDN; application rules match HTTP/S and MSSQL by **FQDN**, web categories and FQDN tags.

| Capability | Standard | Premium |
|---|---|---|
| L3-L7 filtering, FQDN, threat intelligence | Yes | Yes |
| **TLS inspection** | No | Yes |
| **IDPS** (signature-based) | No | Yes |
| **URL filtering** (full path) | FQDN only | Yes |
| Web categories | Yes | Yes (more granular) |

There is also a **Basic** SKU for small environments, with reduced features and throughput. Features and SKU names change, so check current documentation.

**Design points:**

- It SNATs traffic to the internet with its public IPs; private ranges are not SNATed by default unless configured.
- It cannot see traffic that is not routed to it, so **UDRs** are essential.
- Use **availability zones** for resilience, and a **NAT Gateway** on the firewall subnet for more SNAT capacity.
- **DNS proxy** on the firewall lets FQDN rules in network rules resolve consistently.

### Q10: When would you use an NVA instead of Azure Firewall, and what is Gateway Load Balancer?

<!-- q: new=true; section=Routing and Security -->

**Answer:** A **Network Virtual Appliance (NVA)** is a third-party VM or marketplace appliance, such as a next-generation firewall, SD-WAN edge or IPS. Choose an NVA when you need **vendor-specific features** (existing policy language, advanced threat prevention, central management shared with on-premises, SD-WAN integration) or a consistent operational model across clouds. Choose **Azure Firewall** when you want a managed service with minimal operations and native integrations.

**Operating NVAs well:**

- Run at least two across **availability zones**, fronted by an **internal Standard Load Balancer** using **HA ports** (all ports, all protocols) so UDRs point to a stable frontend IP.
- Enable **IP forwarding** on NICs and enable **accelerated networking** where supported.
- Handle **symmetry**: with load-balanced active/active pairs you usually need source NAT, or flow-aware designs, otherwise return traffic can hit the other node.
- Use **Route Server** if the NVA should advertise routes by BGP rather than rely on static UDRs.

**Gateway Load Balancer (GWLB)** is a special Standard Load Balancer SKU for **transparent insertion** of NVAs. A Standard **public** load balancer frontend (or a VM's public IP) *chains* to a GWLB frontend; traffic is encapsulated using **VXLAN**, sent to the NVA pool, inspected, and returned, **preserving source and destination IPs** and without UDR or SNAT changes. It suits inline inspection, packet capture and DDoS-style filtering at scale.

Check current documentation for supported vendors and any limitations such as cross-region behaviour.

### Q11: Compare hub-and-spoke with Azure Virtual WAN. When do you choose each?

<!-- q: new=true; section=Routing and Security -->

**Answer:** **Hub-and-spoke** is a design you build with VNets: a hub VNet hosts shared services (firewall/NVA, gateways, DNS, Bastion) and spokes peer to it. You control routing explicitly with **UDRs**, and you manage gateways, firewall and scale yourself.

**Virtual WAN (vWAN)** is a managed service where Microsoft operates the **virtual hub** (a Microsoft-managed VNet) containing VPN, ExpressRoute and point-to-site gateways, optionally Azure Firewall (a **secured hub**) or integrated NVAs. Spokes connect through **hub virtual network connections**, and routing is handled by **route tables, associations and propagation** with **routing intent** policies for private and internet traffic.

| Aspect | Hub-and-spoke | Virtual WAN |
|---|---|---|
| Control | Full, manual | Opinionated, managed |
| Branch-to-branch, any-to-any | You build it | Built in |
| Multi-region | Peer hubs, build transit | Hub-to-hub automatic |
| SD-WAN | NVA in hub | Integrated partners |
| Customisation (custom NVA, Route Server) | Maximum | More limited |
| Scale of many branches | Heavy to manage | Designed for it |

**Choose vWAN** for many branches, global transit, SD-WAN integration or a small network team. **Choose classic hub-and-spoke** for deep customization, specific NVAs, or when you need features not yet in vWAN.

Both can coexist, and feature parity shifts over time, so check current vWAN limits and supported topologies before committing.

### Q12: What is Azure Route Server and what problems does it solve?

<!-- q: new=true; section=Routing and Security -->

**Answer:** **Azure Route Server** is a managed service in a dedicated `RouteServerSubnet` that lets **NVAs exchange routes via BGP** with the Azure SDN. The NVA advertises prefixes (for example an SD-WAN or on-premises range) to Route Server, which injects them into the VNet's effective routes, and Route Server in turn advertises the VNet's address space to the NVA.

**Benefits:**

- Removes the need to maintain **static UDRs** on every subnet when NVAs or their routes change.
- Provides **dynamic failover**: if an NVA stops advertising, its routes are withdrawn.
- Supports **ECMP** across multiple NVAs advertising the same prefix.
- Can enable **branch-to-branch** transit between a VPN/ExpressRoute gateway and an NVA, by turning on the branch-to-branch setting.

**Characteristics to remember:**

- Route Server is a **control-plane** component: data traffic does **not** flow through it.
- It peers over BGP with ASN 65515 on the Azure side (reserved), and your NVA uses a different ASN.
- It is not a route reflector for arbitrary iBGP designs, and there are limits on peers and routes.
- A **UDR cannot be applied to `RouteServerSubnet`**. Older deployments also required a Standard public IP for management; check current documentation for whether that still applies.

:::update
Some constraints (gateway coexistence, number of peers, route limits) have been relaxed over time. Check the current Route Server documentation before designing around a limit.
:::

Typical use cases: SD-WAN NVAs in the hub, dynamic firewall failover, and advertising a default route from an inspection appliance.

### Q13: How do Azure DDoS Protection and Azure Bastion fit into a network design?

<!-- q: new=true; section=Routing and Security -->

**Answer:** **Azure DDoS Protection** guards public IP resources against volumetric, protocol and resource-layer attacks. Every Azure public IP gets baseline **infrastructure protection** automatically. The paid tiers (currently **DDoS Network Protection**, enabled on a VNet plan, and **DDoS IP Protection**, enabled per public IP) add **adaptive tuning** from your traffic profile, attack telemetry, metrics and alerts. Extras such as DDoS Rapid Response support and cost protection are included only in the **Network Protection** tier, so compare the tiers in current documentation. For L7 attacks, combine with **WAF** on Application Gateway or Front Door, since DDoS protection mainly addresses L3/L4.

**Azure Bastion** gives browser-based or native-client **RDP/SSH over TLS** to VMs without exposing management ports or assigning public IPs to VMs. It sits in `AzureBastionSubnet` in the VNet (or a peered VNet with the right SKU), and the target VMs need only private connectivity.

**Design guidance:**

- Put Bastion in the **hub** and use it across peered spokes, rather than one per spoke, when your SKU supports that.
- Restrict the Bastion subnet NSG per Microsoft's required rules; inbound 443 from the internet or from your own ranges plus **GatewayManager** and **AzureLoadBalancer** on 443, and outbound to the VNet on 22/3389 plus Azure management endpoints.
- Combine with **just-in-time** access and Entra ID authentication, and log sessions where available.
- Higher SKUs add features such as native client, shareable links and scaling; lower SKUs are cheaper but limited.

SKU names and features change, so confirm what each tier includes in current documentation.

### Q14: What is gateway transit, and how does it make a hub's VPN or ExpressRoute gateway usable by spokes?

<!-- q: new=true; section=Routing and Security -->

**Answer:** **Gateway transit** lets a peered spoke VNet use the **virtual network gateway** in the hub to reach on-premises, instead of deploying a gateway per spoke. It needs settings on **both** peering links:

- Hub-side peering: **Allow gateway transit**.
- Spoke-side peering: **Use remote gateways**.

Once enabled, the spoke receives on-premises routes learned by the hub gateway (as system/BGP routes in its effective table), and on-premises learns the spoke prefixes (through BGP, or by static prefixes on the local network gateway for a VPN).

**Important caveats:**

- A VNet can **use a remote gateway** only if it has no gateway of its own.
- Peering is **non-transitive**, but gateway transit is the intentional exception: it exposes the gateway, **not** other spokes. Spoke-to-spoke still needs a firewall/NVA with UDRs or direct peering.
- When you add spoke address space after peering, on-premises routing for a **VPN** with static routes may need updating; BGP handles it automatically.
- If a firewall in the hub should inspect on-premises-bound traffic, add UDRs on the spoke (and on `GatewaySubnet` for return traffic) with more specific prefixes, since BGP routes would otherwise bypass the firewall.
- With **Virtual WAN** this is replaced by hub connections and routing intent.

**Azure CLI:** the `--allow-gateway-transit` and `--use-remote-gateways` flags on `az network vnet peering create` set these options, as shown earlier for peering.

### Q15: Explain Azure VPN Gateway types: route-based vs policy-based, SKUs and tunnel options.

<!-- q: new=true; section=Hybrid Connectivity and ExpressRoute -->

**Answer:** **VPN Gateway** is a managed pair of VMs in `GatewaySubnet` that terminates **IPsec/IKE** tunnels (site-to-site, VNet-to-VNet, and point-to-site).

**VPN types:**

- **Route-based:** uses **any-to-any traffic selectors** (0.0.0.0/0 on both sides) and routing decides what enters the tunnel. It supports **BGP**, multiple tunnels, active-active, VNet-to-VNet and point-to-site. This is the default and recommended type.
- **Policy-based:** uses static IPsec policies (specific prefix pairs) and IKEv1, supports only a single tunnel and no BGP. It is supported only on the legacy **Basic** SKU, and is needed mainly to talk to old on-premises devices; for those devices use a **custom IPsec/IKE policy** or **policy-based traffic selectors** on a route-based gateway instead.

**SKUs** differ in aggregate throughput, tunnel counts and availability zone support. Prefer **zone-redundant (AZ)** SKUs for production, and avoid the Basic SKU which lacks BGP and many features. Exact numbers change; check current tables.

**Other points:**

- Azure supports **custom IPsec/IKE policies** (algorithms, DH groups, lifetimes), which you must match on both ends.
- A VPN goes over the **public internet**, with variable latency and throughput typically well below ExpressRoute; each tunnel is limited in throughput, so use multiple tunnels or ECMP via BGP for more.
- You can also place the VPN over ExpressRoute private peering or use it as **backup**, covered separately.

### Q16: How do active-active VPN gateways and BGP work together?

<!-- q: new=true; section=Hybrid Connectivity and ExpressRoute -->

**Answer:** By default a VPN gateway runs **active-standby**: two instances, only one carries tunnels, and failover takes tens of seconds to minutes. In **active-active** mode both instances are active, each with its **own public IP**, and your on-premises device builds a tunnel to **each**, giving redundancy and potentially more aggregate throughput.

**BGP integration:**

- Enable **BGP** on the gateway (default Azure ASN is **65515**, but you can set your own, avoiding reserved ASNs) and on the connection.
- Each side advertises its prefixes; Azure learns on-premises routes and propagates them to the VNet and peered spokes (with gateway transit).
- With two tunnels advertising the same prefixes, Azure can use **ECMP**, so flows are hashed across both. Return flows from on-premises must be consistent to avoid asymmetry through stateful devices.
- BGP handles **fast failover** at the routing layer and lets you add VNet address space without editing static prefixes.

**Resilient reference design:**

1. Active-active zone-redundant gateway.
2. Two on-premises VPN devices, each with a tunnel to **both** Azure instances (a full mesh of four tunnels).
3. BGP on all tunnels with matching **AS-path/MED/local preference** policy so primary and backup behave as intended.

**Common mistakes:** BGP peer IPs overlapping with the VNet, not matching IPsec parameters, forgetting that active-active needs two public IPs, and expecting an ECMP split with a single on-premises device that only exposes one tunnel. Verify current SKU support for each option.

### Q17: Describe ExpressRoute architecture: circuits, providers, SKUs and billing.

<!-- q: new=true; section=Hybrid Connectivity and ExpressRoute -->

**Answer:** **ExpressRoute** provides **private layer 3 connectivity** between your network and Microsoft, not over the public internet, via a connectivity provider (or **ExpressRoute Direct** at a Microsoft peering location).

**Building blocks:**

- **Circuit:** the logical resource with a **service key**, bandwidth, provider, peering location and SKU. Every circuit has a **primary and secondary connection** to two Microsoft Enterprise Edge (MSEE) routers, each with its own **eBGP session**, so a single circuit is already redundant at the Microsoft side. Your side must have two paths too.
- **Peering types:** private peering and Microsoft peering (next question).
- **Virtual network gateway** (type ExpressRoute) in `GatewaySubnet`, linked to the circuit via a **connection**.
- **SKUs:** **Local** (access to the Azure regions near the peering location, often with simplified egress charges), **Standard** (all regions in the geopolitical area) and **Premium** (connectivity to all Azure regions globally, higher route and VNet-link limits, and Microsoft 365 access).
- **Billing models:** **metered** (pay for outbound data) or **unlimited**, plus gateway hours.

**Connectivity models:** cloud exchange co-location, point-to-point Ethernet, any-to-any (MPLS IPVPN) and Direct.

**Key properties:**

- Uses private IPs and **eBGP**, with a **/30 pair** (or /126 for IPv6) per peering link.
- **Not encrypted by default**; add MACsec on Direct, or IPsec overlay, if required.
- Latency is more predictable than VPN, but the circuit is only as resilient as your design.

Always check current SKU names, locations and limits in Microsoft documentation.

### Q18: What are private peering and Microsoft peering, and what is advertised in each?

<!-- q: new=true; section=Hybrid Connectivity and ExpressRoute -->

**Answer:** An ExpressRoute circuit carries one or more **BGP peerings**.

**Azure private peering** connects your network to **VNet resources with private IPs** (VMs, internal load balancers, private endpoints). Azure advertises the connected VNets' address spaces over BGP, and you advertise on-premises prefixes. You can link multiple VNets, including across regions with Premium or in the same geography on Standard, by creating connections from the circuit to each VNet gateway.

**Microsoft peering** provides access to **Microsoft 365, Dynamics 365 and Azure public (PaaS) services** over the circuit using **public IP addresses**. Characteristics:

- You must advertise **public prefixes that you own** (validated through route filters/registered ownership), and traffic is **NAT'd** to those public IPs so Microsoft can return it.
- You select services with **route filters** and BGP communities.
- Microsoft 365 over ExpressRoute requires a business justification and careful planning.

:::update
The legacy **Azure public peering** has been deprecated; use Microsoft peering or **private endpoints** for PaaS access instead.
:::

**Typical pattern:** private peering for IaaS workloads and private endpoints, Microsoft peering only if you have a specific need for Microsoft 365 or public PaaS over the circuit. Many organizations use **private endpoints** over private peering to reach PaaS instead of Microsoft peering.

Also remember that on-premises DNS must resolve private endpoint names correctly (see the DNS questions).

### Q19: What is ExpressRoute FastPath and how do gateway SKUs affect performance?

<!-- q: new=true; section=Hybrid Connectivity and ExpressRoute -->

**Answer:** Normally, ExpressRoute traffic to a VNet transits the **ExpressRoute virtual network gateway** in the data path, so the gateway SKU limits throughput, flows and packets per second. **FastPath** sends traffic from the on-premises network **directly to the VMs**, bypassing the gateway in the data path (the gateway is still needed for the **control plane** and route exchange).

**Benefits:**

- Higher throughput and lower latency, with less dependency on the gateway SKU.
- Useful for latency-sensitive, high-volume workloads such as databases, analytics or storage replication.

**Requirements and caveats:**

- FastPath needs a suitable **gateway SKU** (Ultra Performance, ErGw3Az or the supported tier) and a circuit on **ExpressRoute Direct** or a supported provider circuit; support has been widening, so check the current list.
- It historically had **unsupported scenarios**: for instance some **UDR** use on the gateway subnet, certain private endpoint configurations, and traffic through **VNet peering**. Support for private endpoints and peered spokes has been expanding, so verify the current feature matrix.
- Direction and scenario support (for example peered VNets, private endpoints, UDRs) have changed over time, so verify the current FastPath feature matrix before relying on it.

**Gateway SKU guidance:**

- Use **zone-redundant (ErGw*Az)** SKUs for production.
- Size by **bandwidth, number of connections and routes**, and scale up before a migration, since a resize can disrupt connectivity.
- Monitor gateway CPU, bits per second and **packets per second** with Azure Monitor.

### Q20: What are ExpressRoute Global Reach and ExpressRoute Direct?

<!-- q: new=true; section=Hybrid Connectivity and ExpressRoute -->

**Answer:** **Global Reach** links two ExpressRoute circuits at **different peering locations** so your on-premises sites can exchange traffic **through the Microsoft global backbone**. It uses private peering on both circuits and a **/29 address range** for the link. It makes Microsoft's network act as a private WAN between your data centers, for example Frankfurt to Singapore, without buying a dedicated WAN.

**Considerations:**

- Traffic between sites is not inspected by Azure, so apply your own security, and encryption may be required.
- Both circuits must be on providers/locations where Global Reach is supported, and pricing adds an add-on fee.
- Beware of **transit between sites** you did not intend, and of route advertisement scale.

**ExpressRoute Direct** lets you connect **directly to Microsoft's global network** at supported peering locations through dedicated **10 Gbps or 100 Gbps** port pairs, instead of a provider-managed circuit. You then carve circuits out of the port capacity.

| Direct adds | Detail |
|---|---|
| Dedicated capacity | You own the ports, oversubscribe circuits as allowed |
| **MACsec** | Layer 2 encryption between your edge routers and Microsoft's |
| Very high bandwidth | Suited to data ingestion or regulated workloads |
| Granular circuits | Multiple circuits (including different SKUs) on the same ports |
| FastPath | Available on Direct circuits |

**Operational notes:** you own the cross-connects and optics, and you need physical presence or a partner at the peering location. Verify current location support and bandwidth options.

### Q21: How do you build a highly available, resilient ExpressRoute design?

<!-- q: new=true; section=Hybrid Connectivity and ExpressRoute -->

**Answer:** A single circuit has two MSEE connections, but both share your provider, your edge device and a single peering location, so they are **not enough** for critical workloads.

**Microsoft's resiliency tiers (concept):**

- **Standard:** one circuit, one location. Protects against a single Microsoft or link failure only.
- **High:** protects against a peering-location failure, for example circuits at **two diverse peering locations** in a metro, or an **ExpressRoute Metro** circuit that spans two facilities in supported metros.
- **Maximum:** **circuits in different metros or locations, ideally with different providers**, each terminating on separate on-premises devices, so that a whole location or provider failure is survivable.

**Design checklist:**

1. Two or more circuits on **diverse providers and physical paths**; check the provider's actual diversity, not only the contract.
2. **Two routers on-premises**, each with BGP sessions to both MSEEs, no single device in the path.
3. **Zone-redundant ExpressRoute gateway** and connect each VNet to **both** circuits.
4. Use **BGP attributes** to control path preference: **AS-path prepending** or local preference for the primary, equal costs for active-active, and **connection weight** to influence which circuit Azure prefers for outbound traffic.
5. Add **site-to-site VPN** as a last-resort backup (see coexistence).
6. Enable **BFD** where supported, and monitor with **Connection Monitor** and circuit metrics (BGP availability, bits in/out).
7. Test **failover** regularly with maintenance windows or the ExpressRoute resiliency validation feature.

**Common mistake:** two circuits from the same provider and location, which share the same failure domain.

### Q22: How can ExpressRoute and VPN coexist, and how do you encrypt ExpressRoute traffic?

<!-- q: new=true; section=Hybrid Connectivity and ExpressRoute -->

**Answer:** **Coexistence** means a VNet has both an **ExpressRoute gateway** and a **VPN gateway** in the same `GatewaySubnet` (a /27 or larger is recommended). It supports two patterns:

- **Failover:** a S2S VPN as backup to ExpressRoute. When BGP routes from both exist for the same prefix, Azure prefers **ExpressRoute** (more specific prefix wins first; for equal prefixes ExpressRoute is preferred over VPN). On-premises devices need a preference too, such as higher local preference for the ExpressRoute path.
- **Concurrent paths:** ExpressRoute for sensitive or high-volume traffic, and VPN for branch or remote-site connectivity, using different prefixes.

Both gateways in coexistence use BGP. Route advertisements must be consistent, otherwise a more specific VPN route can unintentionally attract traffic.

**Encryption options:**

- **MACsec** on **ExpressRoute Direct** ports: hop-by-hop Layer 2 encryption between your routers and Microsoft's.
- **IPsec VPN over ExpressRoute:** build a S2S VPN whose tunnel endpoints are reached over **private peering** (private IP VPN) or via Microsoft peering, giving end-to-end encryption at the cost of VPN throughput limits.
- **Application-layer TLS** or application encryption, often sufficient for compliance.

:::accuracy
ExpressRoute is private, not encrypted. Auditors who require encryption in transit need MACsec, IPsec overlay or application encryption, and the circuit alone does not satisfy that requirement.
:::

Check current documentation for gateway SKU limits when both gateway types share the subnet.

### Q23: Compare service endpoints and private endpoints. When should you use each?

<!-- q: new=true; section=Private Access and DNS -->

**Answer:** Both let a VNet reach Azure PaaS services without a public internet path, but they work differently.

| Aspect | **Service endpoint** | **Private endpoint (Private Link)** |
|---|---|---|
| Mechanism | Subnet setting plus a system route; traffic uses the backbone but still targets the service's **public IP** | A **NIC with a private IP** in your subnet mapped to a specific resource sub-resource |
| Scope | Entire service type in a region (for example all Storage), restricted by service firewall rules to the subnet | A **single resource instance** (one storage account, one SQL server) |
| Reachable from on-premises | No | **Yes**, via VPN/ExpressRoute and DNS |
| Data exfiltration control | Weak (service-level) | Strong (per-resource) |
| DNS | No change | Needs **privatelink private DNS zones** |
| Cost | Free | Hourly plus per-GB processing charges |
| NSG on endpoint | Via service tags | Supported with network policies enabled |

**Guidance:**

- Use **private endpoints** as the default for production, regulated or hybrid scenarios.
- Use **service endpoints** where simplicity and cost matter, the client is only in Azure, and the exfiltration risk is acceptable.
- You can combine them, and many designs use private endpoints plus public network access **disabled** on the PaaS resource.

**Azure CLI:**

```bash
az network private-endpoint create \
  --resource-group rg-net --name pe-stg1 \
  --vnet-name vnet-spoke1 --subnet snet-pe \
  --private-connection-resource-id <storage-account-resource-id> \
  --group-id blob --connection-name pe-stg1-conn
```

Remember: the **group ID** differs by service and sub-resource (for example `blob`, `file`, `sqlServer`), so check the service's Private Link documentation.

### Q24: Why does DNS matter for private endpoints, and how should the zones be set up?

<!-- q: new=true; section=Private Access and DNS -->

**Answer:** A private endpoint gives a private IP, but clients still use the service's normal FQDN, such as `mystorage.blob.core.windows.net`. Public DNS answers with a **CNAME to a `privatelink` name** (`mystorage.privatelink.blob.core.windows.net`). If the **resolver** can answer that name from a **private DNS zone** holding the endpoint's A record, the client gets the **private IP**; otherwise it gets the public IP and your traffic goes public (or is blocked if public access is disabled).

**Setup:**

1. Create (or reuse) the **private DNS zone** for the service, such as `privatelink.blob.core.windows.net`.
2. **Link** the zone to the VNets whose resolvers need it, usually the **hub**.
3. Create an A record (use a **DNS zone group** on the endpoint so it's automatic).
4. Make sure on-premises DNS **conditionally forwards** the public service zone (for example `blob.core.windows.net`) to an Azure-resolving endpoint such as a **DNS Private Resolver inbound endpoint** or a DNS forwarder VM in the hub.

:::accuracy
Conditionally forward the original public zone name (for example `blob.core.windows.net`), not only the `privatelink.` name, because the client queries the public name first and the CNAME chain is resolved by the forwarder.
:::

**Governance tips:**

- Centralize zones in a **connectivity subscription**, and use **Azure Policy** (DeployIfNotExists) to create DNS records automatically for new private endpoints.
- Avoid duplicate zones in multiple subscriptions with conflicting records.
- One VNet link per zone per VNet; zones can be linked to many VNets.

### Q25: Explain Azure DNS, Azure-provided DNS and private DNS zones, including autoregistration.

<!-- q: new=true; section=Private Access and DNS -->

**Answer:** **Azure DNS** hosts **public DNS zones** on Microsoft's anycast name servers with Azure RBAC, activity logs, and alias records that point at Azure resources (public IPs, Traffic Manager profiles, Front Door, CDN) and track their lifecycle.

**Azure-provided DNS** is the default resolver for a VNet, reachable at the virtual IP **168.63.129.16**. It resolves internal VM names within the same VNet and public names, and resolves records from **private DNS zones linked to the VNet**. It cannot be queried from outside the VNet (for example from on-premises).

**Private DNS zones** provide name resolution in your private address space without running DNS servers:

- A zone is **linked** to one or more VNets; a link can enable **autoregistration** so VMs create their own A records automatically. A VNet can be linked to only one private zone with autoregistration enabled (a zone can have many autoregistration VNets).
- Zones are global resources (not regional) and are billed per zone and per query.
- Used for **private endpoints** (the `privatelink.*` zones) and custom internal namespaces such as `corp.contoso.internal`.

**Custom DNS:** you can set VNet DNS servers to your own resolvers (AD DS, a DNS Private Resolver, or a firewall DNS proxy). In that case Azure-provided DNS is only reachable when those servers **forward to 168.63.129.16**.

**Pitfalls:** forgetting to link zones to the VNet that hosts the resolver, setting custom DNS on a VNet but not updating running VMs (they need a lease renewal or reboot), and zone name typos with private endpoints.

### Q26: What is Azure DNS Private Resolver and how does it fit into hybrid DNS?

<!-- q: new=true; section=Private Access and DNS -->

**Answer:** **DNS Private Resolver** is a managed service that replaces self-managed DNS forwarder VMs. It sits in a VNet and has two endpoint types, each in its own dedicated **delegated subnet**:

- **Inbound endpoint:** a private IP that on-premises (or other VNets) can query to resolve Azure private DNS zones, including **private endpoint** names.
- **Outbound endpoint:** used by **DNS forwarding rulesets** to forward selected domains (for example `corp.contoso.com`) from Azure to on-premises DNS servers.

**Rulesets** map domain names to target DNS servers, and are **linked to VNets**, so VNets using Azure-provided DNS get the forwarding rules automatically, with no custom DNS server entry needed.

**Reference hybrid flow:**

1. On-premises DNS conditionally forwards `blob.core.windows.net` (and other required public service zones) to the **inbound endpoint IP**.
2. The resolver, in a hub VNet linked to the private DNS zones, answers with the private endpoint IP.
3. Azure VMs resolving `corp.contoso.com` hit the ruleset, which forwards via the outbound endpoint to on-premises DNS over ExpressRoute or VPN.

**Design points:**

- Needs reachable IPs both ways, so route and firewall rules must permit **UDP/TCP 53**.
- Avoid forwarding loops: do not forward a zone from on-premises to Azure while Azure forwards the same zone back.
- Use two resolvers or zone-redundant regional instances for resilience, one per region in multi-region designs.
- It does not do recursion for arbitrary on-premises zones unless you create rules, and it has **limits on rules and QPS**, so consult current limits.

Alternatively, Azure Firewall's **DNS proxy** can be the central DNS entry point, but it is not a full resolver substitute.

### Q27: How do NSGs and UDRs apply to private endpoints, and how do you secure access to a PaaS service end to end?

<!-- q: new=true; section=Private Access and DNS -->

**Answer:** Historically, **NSGs and UDRs did not apply** to private endpoint traffic: the endpoint NIC bypassed them, and system /32 routes sent traffic straight to the endpoint. Now, with the subnet property **private endpoint network policies** enabled (NSG and/or UDR support), you can apply **NSG rules** to the endpoint subnet and use **UDRs** to steer traffic via a firewall. Enabling the policy creates the opportunity, but also the risk: you need rules that actually permit the flow.

**Layered controls for a PaaS resource:**

1. **Disable public network access** on the PaaS resource (for example storage `publicNetworkAccess` disabled), so only private endpoint connections work.
2. **Private endpoint** in a dedicated subnet, approved through the **connection approval** workflow (auto or manual).
3. **DNS** resolving the private name correctly (private DNS zone, forwarders).
4. **NSG** on the endpoint subnet, restricted to required sources and ports.
5. Optional **firewall inspection**: route client-to-endpoint traffic through Azure Firewall with a UDR, remembering the endpoint's /32 route can be more specific than your 0.0.0.0/0, so you may need specific UDRs for the endpoint subnet range, and SNAT considerations for return traffic.
6. **Identity controls:** managed identities, RBAC and data-plane authorization, since network isolation does not replace authentication.
7. **Azure Policy** to deny creation of PaaS resources with public access enabled, and require private endpoints.

**Follow-up questions:** What happens with cross-region private endpoints? Can on-premises reach the endpoint? (Yes, over private peering or VPN, with correct DNS.) Is peering required for another VNet to use it? (Reachability is needed: peering, hub routing or Virtual WAN.)

### Q28: Compare Azure's load balancing options and when to use each.

<!-- q: new=true; section=Load Balancing and Edge -->

**Answer:** Azure splits load balancing by **layer** and by **scope** (regional vs global).

| Service | Layer / scope | Typical use |
|---|---|---|
| **Azure Load Balancer** (Standard) | L4 TCP/UDP, regional (plus **cross-region** global tier) | VM/VMSS pools, NVA HA ports, non-HTTP, internal tiers |
| **Application Gateway** | L7 HTTP/S, regional, optional **WAF** | URL/host routing, TLS offload, cookie affinity, regional web apps |
| **Front Door** | L7 HTTP/S, **global**, anycast edge, WAF, CDN, caching | Global web apps, multi-region failover, edge acceleration |
| **Traffic Manager** | **DNS-based**, global, any protocol | Geographic or priority routing, multi-region failover for non-HTTP endpoints |
| **Gateway Load Balancer** | L3 transparent chaining | Inline NVA insertion |

**Choosing:**

- Non-HTTP traffic inside a region: **Load Balancer**.
- HTTP routing and WAF in one region: **Application Gateway**.
- Global HTTP with edge TLS, fast failover and acceleration: **Front Door**.
- DNS-level steering of anything (including legacy apps or on-premises endpoints): **Traffic Manager**.
- Combine them: Front Door in front of regional Application Gateways, which load balance to backends, with an internal Load Balancer for deeper tiers.

**Key distinctions:** Load Balancer is **pass-through** (it does not terminate connections), while Application Gateway and Front Door are **proxies** (terminate and re-originate). Traffic Manager never sees your data path, so failover depends on **DNS TTL** and client caching. Always check current SKU availability, because Basic Load Balancer and older Application Gateway v1 SKUs are retired or being retired.

### Q29: How do Application Gateway with WAF and Front Door differ, and how do you combine them?

<!-- q: new=true; section=Load Balancing and Edge -->

**Answer:** **Application Gateway** is a **regional** L7 load balancer deployed into your VNet in a dedicated subnet. It offers listeners, path/host routing rules, **end-to-end TLS**, autoscaling, WebSockets, session affinity, rewrite rules, and the **WAF** policy (based on OWASP core rule sets with custom rules). It can have a **private frontend IP**, so it also serves internal applications, and it reaches backends in the VNet or peered networks directly.

**Front Door** is a **global** L7 service with edge points of presence. It terminates client connections near the user, applies routing, caching and WAF at the edge, and sends traffic over Microsoft's backbone to **origins** (regional gateways, App Service, storage, or any public endpoint). It performs health probes and fast origin failover across regions.

| Question | Application Gateway | Front Door |
|---|---|---|
| Scope | Regional, in VNet | Global, Microsoft edge |
| Private backends | Natively | Premium with **Private Link** origins |
| Caching/CDN | No | Yes |
| Non-HTTP | No | No |
| Internal apps | Yes (private frontend) | Not for fully private frontends |

**Combined pattern:** Front Door (global WAF, edge) to **Application Gateway** (regional WAF, VNet routing) to backends. To stop attackers bypassing the edge, restrict the regional entry point to the `AzureFrontDoor.Backend` service tag and validate the **X-Azure-FDID** header.

**Common mistakes:** double WAF with conflicting rules, no health probe path tuning, forgetting the Application Gateway subnet needs the gateway-manager NSG rules, and not planning **WAF exclusions** after testing in detection mode first.

### Q30: What are the key behaviours of Azure Load Balancer: SKUs, probes, HA ports and SNAT?

<!-- q: new=true; section=Load Balancing and Edge -->

**Answer:** **Azure Load Balancer** is a high-performance L4 pass-through service. **Standard SKU** is the one to use: zone-redundant or zonal frontends, secure by default (inbound requires an NSG allow), larger backend pools, and an SLA. Basic is being retired.

**Components:** a **frontend IP** (public or internal), a **backend pool** (NICs or IPs), **health probes** (TCP, HTTP, HTTPS), **load-balancing rules** and **inbound NAT rules**, plus **outbound rules** for SNAT.

**Behaviours worth knowing:**

- Distribution uses a **5-tuple hash** by default, with optional source-IP affinity (2- or 3-tuple).
- If all probes fail, a Standard load balancer sends **no new traffic** to the pool, and existing flows to healthy-then-unhealthy instances may end depending on protocol.
- The probe source is **168.63.129.16**; NSGs and OS firewalls must allow it, a very frequent cause of "unhealthy" backends.
- **HA ports** rule: a single rule for all ports and protocols on an **internal** Standard LB, used for NVAs.
- **Floating IP (Direct Server Return)** is required for scenarios like SQL Always On listeners.
- **Outbound:** VMs behind a public LB without a NAT Gateway use outbound rules and allocated SNAT ports; heavy connection churn can cause **SNAT exhaustion**, solved by more frontend IPs, a NAT Gateway, or connection reuse.
- A backend VM that is in an internal LB pool and tries to connect to the same frontend can hit a **hairpin limitation**.
- **Cross-region Load Balancer** adds a global anycast frontend over regional Standard LBs.

Check current documentation for limits, since they differ by SKU and change.

### Q31: Which Network Watcher tools do you use for diagnostics, and how do they differ?

<!-- q: new=true; section=Governance and Operations -->

**Answer:** **Network Watcher** is a regional toolset (auto-enabled per region) for monitoring, diagnosing and logging IaaS network behaviour.

| Tool | What it answers |
|---|---|
| **IP flow verify** | Would NSG rules allow or deny this 5-tuple on this VM NIC, and which rule decides? |
| **Next hop** | Which route/next hop does a packet from this VM to a destination use? |
| **Effective security rules / effective routes** | The combined NSG rules and the final route table on a NIC |
| **NSG diagnostics** | Evaluates all NSGs along the path for a given flow |
| **Packet capture** | Captures traffic on a VM (agent extension) |
| **VPN troubleshoot** | Diagnoses VPN gateway and connection health, with logs to storage |
| **Connection Monitor** | Continuous end-to-end reachability, latency and path tests |
| **Topology** | Visual map of resources and relationships |

**Azure CLI examples:**

```bash
az network watcher show-next-hop \
  --resource-group rg-app --vm vm1 \
  --source-ip 10.1.0.4 --dest-ip 10.2.0.5

az network nic show-effective-route-table \
  --resource-group rg-app --name vm1-nic

az network nic list-effective-nsg \
  --resource-group rg-app --name vm1-nic
```

:::update
Network Watcher tooling has been consolidating, with older tools such as classic Connection Monitor and Network Performance Monitor retired in favour of **Connection Monitor** and related diagnostics. Always check the current Network Watcher documentation for which tools remain available.
:::

**Method:** start with effective routes and next hop to prove the path, then NSG diagnostics or IP flow verify to prove filtering, then packet capture on both ends when you suspect something dropping or modifying packets. Remember that none of these tools can see inside an NVA or on-premises device.

### Q32: What logging and monitoring do you set up for Azure networks: flow logs, Connection Monitor, firewall logs?

<!-- q: new=true; section=Governance and Operations -->

**Answer:** A good design has **flow visibility**, **path health** and **control-plane/audit logs**.

**Flow logs:** capture IP flow metadata (5-tuple, allow/deny, bytes, state) and store it in a storage account, with optional **Traffic Analytics** for aggregation in Log Analytics.

:::update
**NSG flow logs** are being retired in favour of **virtual network flow logs**, which cover traffic at the VNet, subnet or NIC scope irrespective of NSG presence (and can include encryption/state information). Plan migration, and confirm the current retirement dates in Microsoft documentation.
:::

**Connection Monitor** runs synthetic tests (TCP, ICMP, HTTP) between Azure and on-premises endpoints using agents, tracking **latency, packet loss and topology hops**, and alerting when thresholds are crossed. It is the best way to prove a hybrid link is healthy before users complain.

**Other signals:**

- **Azure Firewall** diagnostic logs (application, network, DNS proxy, threat intel, IDPS) to Log Analytics; use **structured firewall logs** for easier queries.
- **VPN Gateway** diagnostics (tunnel, route, IKE logs) and **ExpressRoute** metrics: BGP availability, ARP availability, bits in/out, circuit and gateway CPU and packets per second.
- **Activity Log** for configuration changes, and **Azure Monitor alerts** with action groups.
- **Resource Graph** to query inventory (for example all subnets without NSGs).
- **Azure Monitor Network Insights** for topology and health dashboards.

**Cost note:** flow logs and Log Analytics ingestion can be expensive at scale, so use retention policies, sampling by scope, and send only what compliance and troubleshooting need.

### Q33: What is an Azure landing zone, and how does Azure Policy govern networking?

<!-- q: new=true; section=Governance and Operations -->

**Answer:** An **Azure landing zone** is a pre-designed, scalable environment where workloads can be deployed with consistent governance, identity, networking and management. The Microsoft **Cloud Adoption Framework** describes a reference **management group** hierarchy: a root, **Platform** (identity, management, **connectivity**) and **Landing zones** (corp and online) plus sandbox and decommissioned groups. A dedicated **connectivity subscription** hosts the hub (or Virtual WAN), firewalls, gateways, DNS and Bastion, and application teams get **spoke subscriptions** pre-wired by a subscription vending process.

**Azure Policy for network governance:**

- **Deny** creation of public IPs in corp landing zones, or deny NICs with public IPs.
- **Deny/audit** subnets without an NSG or a route table (or **DeployIfNotExists** to attach them).
- **Modify/DeployIfNotExists** to configure **diagnostic settings**, flow logs and DNS zone groups for private endpoints.
- **Deny** PaaS resources with public network access enabled, or require private endpoints.
- Restrict **allowed locations** and **allowed address ranges** for VNets, and block creation of VNet peerings or gateways outside the platform team.
- Enforce **DDoS plan** association and standard tags.

**Policy effects** to know: Audit, Deny, Modify, DeployIfNotExists, AuditIfNotExists and Disabled. Assign policy at management group scope as **initiatives**, test in audit mode first, and use **exemptions** sparingly.

**Operating model:** platform team owns the hub and shared services; app teams own spoke resources within guardrails. **Azure Virtual Network Manager** helps enforce connectivity and security admin rules across many VNets. Always verify current built-in policy names before relying on them.

### Q34: How would you manage Azure networking with Terraform or Bicep?

<!-- q: new=true; section=Governance and Operations -->

**Answer:** Treat network infrastructure as **declarative, reviewed, versioned code**. Both tools work; choose based on your estate.

- **Bicep** is Azure-native: no state file to manage, day-one support for new resource types and API versions, compiles to ARM, with **what-if** previews and deployment stacks for lifecycle control.
- **Terraform** (the `azurerm` and `azapi` providers) is multi-cloud, has a rich module ecosystem, uses a **state file** (store it remotely with locking, for example in a storage account) and supports `plan`/`apply` workflows. Use `azapi` when `azurerm` lags behind a new feature.

**Bicep example:**

```bicep
resource vnet 'Microsoft.Network/virtualNetworks@2023-09-01' = {
  name: 'vnet-hub-weu'
  location: resourceGroup().location
  properties: {
    addressSpace: { addressPrefixes: [ '10.10.0.0/16' ] }
    subnets: [
      { name: 'snet-shared', properties: { addressPrefix: '10.10.1.0/24' } }
    ]
  }
}
```

**Terraform example:**

```hcl
resource "azurerm_virtual_network" "hub" {
  name                = "vnet-hub-weu"
  location            = azurerm_resource_group.net.location
  resource_group_name = azurerm_resource_group.net.name
  address_space       = ["10.10.0.0/16"]
}
```

**Practices:**

- Use modules or **Azure Verified Modules** for hub, spoke, firewall policy and DNS, and parameterize address space from your IPAM.
- Run pipelines (GitHub Actions or Azure DevOps) with **OIDC/workload identity**, PR plan or what-if reviews and policy-as-code checks.
- Avoid defining subnets both inline on the VNet and as separate resources, since this causes drift in Terraform.
- Beware of long-running gateway deployments and dependencies (peering, route tables).
- Detect **drift** and restrict portal changes with policy and RBAC.

API versions shown are examples; use current ones.

### Q35: A site-to-site VPN shows "Connected" but traffic does not flow. How do you troubleshoot?

<!-- q: new=true; section=Governance and Operations -->

**Answer:** "Connected" only means **IKE and IPsec SAs are up**; it says nothing about routing or filtering. Work through the layers.

**Troubleshooting:**

1. **Routes:** With BGP, check learned and advertised routes on the gateway (portal or `az network vnet-gateway list-learned-routes` and `list-advertised-routes --peer <bgp-peer-ip>`). Without BGP, check the **local network gateway address prefixes** and the on-premises route for the Azure range.
2. **Effective routes** on the VM NIC: does the on-premises prefix point to the **Virtual network gateway**? A UDR or more specific route may redirect it.
3. **Traffic selectors:** for policy-based devices or custom policies, the proxy IDs/selectors must match both subnets; mismatches create tunnels that carry only some prefixes.
4. **NSGs and host firewalls** on the Azure VM and the on-premises server, including return path.
5. **Asymmetry or overlap:** overlapping address spaces, or the on-premises firewall seeing only one direction.
6. **MTU/MSS:** large packets fail (ping works, SMB or HTTPS hangs). Clamp **TCP MSS** (often to about 1350 to 1360) on the on-premises device.
7. **Gateway/tunnel health:** use Network Watcher **VPN troubleshoot**, review gateway diagnostic logs (tunnel and IKE), and check for **DPD** timeouts or rekey problems.
8. **Peered spokes:** confirm gateway transit and "use remote gateways" and that on-premises routes include spoke prefixes.

**Azure CLI:**

```bash
az network vnet-gateway list-learned-routes \
  --resource-group rg-net --name vpngw-hub
```

Common culprits are missing prefixes, an NSG or UDR blocking the return path, and MTU.

### Q36: Users report intermittent failures through Azure Firewall. How do you diagnose asymmetric routing?

<!-- q: new=true; section=Governance and Operations -->

**Answer:** A **stateful firewall** must see both directions of a flow. If the forward packet crosses the firewall but the return takes a different path, the firewall has no matching session and drops it, producing **resets, hangs or intermittent timeouts**.

**Typical causes in Azure:**

- **Spoke-to-spoke or spoke-to-on-premises** where one direction uses a UDR to the firewall and the other goes direct because of **VNet peering** (a more specific system route for the peered prefix) or **BGP** routes from ExpressRoute that are more specific than the UDR.
- Two firewall instances or NVAs behind a load balancer without SNAT, so return traffic hits the other node.
- ExpressRoute plus VPN advertising the same prefixes, with on-premises sending return traffic through the other path.
- Traffic to a **private endpoint** or an internal load balancer in the same subnet bypassing the firewall on the way back.
- Missing UDRs on `GatewaySubnet` or on the destination subnet.

**Diagnosis:**

1. Get **effective routes** on both source and destination NICs, plus `GatewaySubnet`, to see the actual next hop in each direction.
2. Use **Network Watcher next hop** from each end.
3. Check **Azure Firewall logs** for denied or dropped flows in Log Analytics, and look for the flow appearing only once.
4. Run packet captures or flow logs on both sides.

**Fixes:**

- Add **symmetric UDRs** with matching specific prefixes on all involved subnets, including `GatewaySubnet`, to steer the return through the firewall.
- Disable BGP route propagation on spoke route tables where appropriate.
- Use SNAT on NVAs when load balanced, or a flow-symmetric design.
- Keep traffic inside one subnet unfiltered by design, or segment subnets properly.

### Q37: What are the pitfalls of a 0.0.0.0/0 UDR to a firewall or NVA?

<!-- q: new=true; section=Governance and Operations -->

**Answer:** A default route to a virtual appliance is the standard way to inspect all egress, but it overrides the **system `0.0.0.0/0` to Internet** and can surprise you.

**Pitfalls:**

- **Management plane breakage:** some services (App Service Environment, SQL Managed Instance, API Management, AKS, Application Gateway v2, Azure Firewall itself, Bastion) need direct internet or Azure management paths. A 0.0.0.0/0 UDR on their subnets can break provisioning or health. Application Gateway v2 requires the default route to stay internet-bound, and Azure Firewall needs outbound internet or a management subnet with forced tunneling.
- **Firewall subnet looping:** applying the same route table to the firewall's own subnet sends its traffic back to itself.
- **Return path / asymmetry:** inbound public traffic to a VM enters directly, but replies leave via the firewall with a different source IP and are dropped by the client.
- **Platform traffic:** probes from 168.63.129.16 and metadata at 169.254.169.254 are not routed through UDRs, but misconfigured NSGs/NVAs can still break DNS, KMS activation or monitoring if you expect them to be inspected.
- **PaaS and service endpoints:** a service endpoint route is more specific than 0.0.0.0/0 and bypasses the firewall, which may violate inspection requirements.
- **Gateway subnet:** a 0.0.0.0/0 UDR on `GatewaySubnet` can break VPN or ExpressRoute gateways, and BGP advertisement of default routes from on-premises can also take over spokes unexpectedly.
- **No FQDN or SNAT capacity:** egress now depends on firewall rules and its SNAT ports.

**Mitigations:** disable BGP route propagation intentionally, add specific routes for management traffic, test in a pilot subnet first, and use NAT Gateway on the firewall subnet. Review each service's network requirements in current documentation.

### Q38: A private endpoint is deployed but clients still reach the public IP or fail to connect. How do you troubleshoot?

<!-- q: new=true; section=Governance and Operations -->

**Answer:** Nearly all such problems are **DNS**, so prove name resolution first, then connectivity.

**Troubleshooting sequence:**

1. **Resolve from the client**, not from your laptop: `nslookup mystorage.blob.core.windows.net`. You should see a **CNAME to the `privatelink` name and a private IP**. A public IP means the client's resolver did not use the private zone.
2. Check which **DNS server** the client uses: Azure-provided DNS (168.63.129.16) or custom. Custom DNS servers must forward to Azure DNS or a **Private Resolver**.
3. Confirm the **private DNS zone** exists, has the **A record**, and is **linked to the VNet** of the resolver (the hub for centralised DNS), and not to a different VNet only.
4. For **on-premises** clients: conditional forwarder for the public service zone pointing to the Azure inbound endpoint or hub forwarder, with UDP/TCP 53 permitted across VPN/ExpressRoute and firewalls.
5. Verify the **endpoint connection state** is Approved (not Pending or Rejected) and the PaaS **firewall/public access** settings match your intent.
6. Test connectivity: `Test-NetConnection` or `nc` to the private IP and port; check **NSG on the endpoint subnet**, **UDR** routes (the endpoint /32 route may override your inspection route, causing asymmetry), and the **firewall rules** if traffic is inspected.
7. Check **multiple zones**: one VNet linked to two zones with the same name in different subscriptions can return stale or conflicting records.
8. For services with several sub-resources (for example storage `blob` vs `dfs`), each needs its own endpoint and zone.

**Common mistakes:** forwarding only the `privatelink.` zone, caching DNS (flush the client cache), cross-tenant endpoints needing manual approval, and TLS errors from using the IP directly rather than the FQDN.

### Q39: Scenario: Design hybrid connectivity and a hub-and-spoke network for a regulated company with two Azure regions and two data centers.

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** A bank is moving applications to Azure (West Europe and North Europe). It has two data centers, needs inspected east-west and egress traffic, private-only access to PaaS, and an RTO measured in minutes.

**Architecture perspective:**

- **Management groups and subscriptions:** a landing zone layout with a connectivity subscription for hubs, and spoke subscriptions per workload with Policy guardrails.
- **Hubs:** one hub VNet (or Virtual WAN hub) per region; hubs **globally peered** (or hub-to-hub in vWAN). Each hub contains **Azure Firewall Premium** (zonal, with IDPS and TLS inspection for outbound), ExpressRoute and VPN gateways, **DNS Private Resolver**, Bastion, and a NAT Gateway on the firewall subnet.
- **Connectivity:** two ExpressRoute circuits per region from **two providers** at diverse peering locations, each data center having two routers; Global Reach between data centers if the WAN needs backbone transit. **Zone-redundant gateways**, and an **S2S VPN** as backup. Use BGP attributes to prefer a primary path per region.
- **Routing:** spokes have UDRs for `0.0.0.0/0` and for other spokes through the regional firewall; BGP propagation disabled on spoke tables; matching UDRs on `GatewaySubnet` for symmetric return. Cross-region traffic via the hubs' firewalls.
- **PaaS access:** private endpoints, public access disabled, central private DNS zones linked to the hub, on-premises forwarding to the resolver inbound endpoints.
- **Edge:** Front Door with WAF to regional Application Gateways for internet-facing apps; DDoS protection on public IPs.
- **Ops:** Connection Monitor, VNet flow logs, firewall logs to Log Analytics, IaC (Bicep/Terraform) via pipelines.

**Design considerations:** non-overlapping IPAM, firewall SNAT capacity, quotas and limits, cost of inspection and data transfer, and regular **failover testing**. Verify all feature choices (Premium TLS inspection scope, FastPath support) against current documentation.

**Follow-up questions:** Why vWAN rather than classic hubs? When would you drop the firewall for NSGs only? How would you add a third region?

### Q40: Scenario: Your ExpressRoute circuit is saturated and on-premises users report slow access to Azure. How do you investigate and redesign?

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** A 1 Gbps ExpressRoute circuit with a single gateway serves backups, database replication and user traffic to a hub-and-spoke environment. Users complain about latency and drops at peak hours.

**Investigation:**

1. **Circuit metrics:** check bits in/out, dropped packets and BGP availability for the circuit, per peering and per connection, to confirm saturation versus errors.
2. **Gateway metrics:** CPU, packets per second and bits per second of the ExpressRoute gateway; a small SKU can bottleneck before the circuit does.
3. **Who is talking:** use VNet flow logs with Traffic Analytics, or firewall logs, to identify top talkers (for example backup jobs).
4. **Path check:** Connection Monitor for latency and loss from on-premises to Azure; verify there is no **asymmetric** or **hairpin** routing (spoke to spoke via on-premises, or via two firewalls).
5. **MTU and TCP** tuning for large transfers; check provider QoS.

**Redesign options:**

- **Scale the circuit** bandwidth (it can usually be increased without recreating it) and the **gateway SKU**, preferably zone-redundant, checking for supported upgrade paths.
- Enable **FastPath** to take the gateway off the data path where supported.
- **Separate traffic classes:** a second circuit (or a dedicated ExpressRoute Direct circuit) for bulk replication, with BGP attributes and **UDR/route design** steering bulk and interactive flows differently; schedule backups off-peak and use compression.
- Move heavy data movement to **ExpressRoute Direct**, or use Azure-side staging, for example offline transfer for one-off seeds.
- Use **metered vs unlimited** analysis, since egress charges often justify unlimited at high volumes.
- Improve resilience: second circuit at a different peering location.

**Common mistakes:** upsizing the circuit when the **gateway** is the limit, ignoring firewall throughput, and sending east-west traffic via on-premises. Always test changes in a maintenance window, and confirm SKU limits and upgrade behaviour in current Microsoft documentation.
