<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: How would you design connectivity for 50+ VPCs across multiple accounts and regions?

<!-- q: new=false; section=AWS Networking -->

Use **Transit Gateway (TGW)** as the hub in each region, shared across accounts with **AWS RAM**. Segment with **multiple TGW route tables** (prod, non-prod, shared services, inspection) so that association and propagation control who can talk to whom.

- Connect regions with **TGW inter-region peering**.
- Send east-west and egress traffic through a central **inspection VPC** (FortiGate behind Gateway Load Balancer).
- Put DNS, Active Directory and tooling in a **shared-services VPC**.
- Plan non-overlapping CIDRs up front; an IPAM tool helps enforce this.

![Figure 1: Multi-region hub-and-spoke with central inspection.](assets/img/esko-fig1.webp)



### Q2: Transit Gateway vs VPC peering. When would you use each?

<!-- q: new=false; section=AWS Networking -->

- **Peering**: simple, cheap, no extra hop, lowest latency. But it is non-transitive and does not scale (a full mesh needs N x (N-1) / 2 connections).
- **TGW**: transitive, centrally managed, route-table segmentation, VPN and Direct Connect attachments, multicast. Costs more (per attachment plus per GB).
- **Rule of thumb**: a few VPCs with heavy traffic can use peering. At scale, or in any hybrid design, use TGW.



### Q3: What is TGW appliance mode, and why does it matter?

<!-- q: new=false; section=AWS Networking -->

With a stateful firewall in an inspection VPC spread over several AZs, the return traffic can be sent through a different AZ's firewall than the request. That firewall has no session for it and drops the packet. **Appliance mode** on the inspection VPC attachment keeps both directions of a flow on the same AZ's appliance.

![Figure 2: Appliance mode keeps request and reply on the same firewall.](assets/img/esko-fig2.webp)



### Q4: Does TGW peering support dynamic routing?

<!-- q: new=false; section=AWS Networking -->

**No.** Inter-region peering uses **static routes only**; there is no BGP propagation across the peering. You must add static routes in the TGW route tables on both sides. This is a common gotcha, so mention it unprompted.



### Q5: Explain Site-to-Site VPN on AWS. How do you get more than 1.25 Gbps?

<!-- q: new=false; section=AWS Networking -->

- Each VPN connection has **two IPsec tunnels** (to two AWS endpoints in different AZs). Each tunnel is limited to roughly **1.25 Gbps**.
- Terminated on a **TGW**, you can enable **ECMP** across several VPN connections (requires BGP) to add up the bandwidth. On a VGW there is no ECMP.
- For heavy or steady throughput, use **Direct Connect**, or the large-bandwidth VPN option over a Transit VIF where it is available in your design.



### Q6: Direct Connect: what are the VIF types, and how do you design for resilience?

<!-- q: new=false; section=AWS Networking -->

- **Private VIF**: to a VPC through a VGW, or to several VPCs through a Direct Connect Gateway.
- **Transit VIF**: to a TGW through a Direct Connect Gateway.
- **Public VIF**: to AWS public endpoints.

**Resilience:** two connections at **two different DX locations** (maximum resiliency), BGP with **BFD** for fast failover, and a **Site-to-Site VPN as backup**. Steer the path with BGP attributes: local preference on your side for traffic leaving, AS-path prepending or MED for traffic returning. AWS also honors BGP local-preference communities on Direct Connect.

![Figure 3: Direct Connect primary with VPN backup.](assets/img/esko-fig3.webp)



### Q7: Security groups vs network ACLs?

<!-- q: new=false; section=AWS Networking -->

|  | Security group | Network ACL |
|---|---|---|
| Attached to | ENI (instance, ENI-based service) | Subnet |
| State | Stateful | Stateless (allow return ports yourself) |
| Rules | Allow only; all rules evaluated | Allow and deny; numbered, first match wins |
| Best used for | Primary control, SG-to-SG references | Coarse subnet guardrail, blocking a bad CIDR |

![Figure 4: Where route tables, NACLs and security groups act on a packet.](assets/img/esko-fig4.webp)



### Q8: How do you handle DNS in a hybrid environment?

<!-- q: new=false; section=AWS Networking -->

Use **Route 53 Resolver endpoints**. **Inbound** endpoints let on-prem resolve AWS private hosted zones. **Outbound** endpoints with forwarding rules send queries for on-prem domains to on-prem DNS. Share the rules across accounts with RAM, and associate private hosted zones with many VPCs (or centralize them in the shared-services VPC).

![Figure 5: Route 53 Resolver inbound and outbound endpoints.](assets/img/esko-fig5.webp)



### Q9: A VPC instance cannot reach on-prem over VPN. How do you troubleshoot?

<!-- q: new=false; section=AWS Networking -->

1. Check tunnel status in the console or CloudWatch (`TunnelState`). Are Phase 1 and Phase 2 up?

2. Check BGP session state and the received and advertised routes (or the static route config).

3. Check the **VPC and TGW route tables**: is there a route to the on-prem CIDR, and is the attachment

associated and propagating?

4. Check the instance's security group, the subnet's NACL (including ephemeral ports) and the host

firewall.

5. Check the on-prem side: firewall policy, routing, NAT and overlapping CIDRs.

6. Use **VPC Reachability Analyzer** and **Flow Logs** (look for REJECT) to find where packets die, plus

packet captures on the firewall.

![Figure 6: Layer-by-layer VPN troubleshooting flow.](assets/img/esko-fig6.webp)



### Q10: How do you diagnose asymmetric routing?

<!-- q: new=false; section=AWS Networking -->

**Symptoms:** a SYN is seen but no session is established, or the firewall logs drops for packets with no session.

- Trace the forward and return paths hop by hop: route tables, BGP preferences, ECMP, multiple exits.
- On AWS, check **TGW appliance mode** (see Figure 2) and whether stateful devices see both directions.
- Fix with route priorities or a symmetrical path design. Use source NAT only as a last resort.



### Q11: FortiGate HA modes, and how do you check cluster health?

<!-- q: new=false; section=Fortinet -->

**Active-Passive** (FGCP) is the common choice. Active-Active load-balances sessions but is less common. Config and sessions sync over heartbeat links. On AWS, use FGCP HA with **unicast heartbeat**, or an active-active fleet behind **GWLB**.

```
get system ha status
diagnose sys ha status
diagnose sys ha checksum cluster   # confirm config is in sync
```

Typical failure causes: a monitored interface going down, heartbeat loss, and priority or uptime misconfiguration.



### Q12: Walk me through troubleshooting a FortiGate traffic drop.

<!-- q: new=false; section=Fortinet -->

1. **Is traffic arriving?** Sniffer on the ingress interface.

2. **Why was it dropped?** Debug flow shows the route lookup, matched policy ID, NAT and the drop

reason.

3. **Session state:** check the session table.

4. **Routing:** routing table and policy routes.

5. **Logs:** Forward Traffic logs in FortiAnalyzer. Also check UTM, IPS and SSL inspection profiles, which are

often the culprit.

```
diagnose sniffer packet any 'host X and port Y' 4
diagnose debug flow filter addr X
diagnose debug flow filter port Y
diagnose debug flow trace start 100
diagnose debug enable
diagnose sys session filter dst X
diagnose sys session list
get router info routing-table all
```

:::accuracy
**Interview tip:** always turn debug off afterwards (`diagnose debug disable` and `diagnose debug reset`) and say so in the interview. It shows operational discipline.
:::

![Figure 7: Where a packet can die on a FortiGate, and which command shows it.](assets/img/esko-fig7.webp)



### Q13: The IPsec VPN is up but no traffic passes. What do you check on a FortiGate?

<!-- q: new=false; section=Fortinet -->

- **Phase 2 selectors** (proxy IDs) must match on both sides exactly.
- A **static or BGP route** pointing to the tunnel interface, and firewall policies in both directions.
- **NAT-T**, and **MTU / MSS** (clamp with `tcp-mss-sender` on the policy or `tcp-mss` on the interface) to fix fragmentation.
- Overlapping subnets on the two sides.

```
diagnose vpn ike gateway list
diagnose vpn tunnel list
diagnose debug application ike -1
```



### Q14: What does FortiWeb do, and how is it different from a FortiGate?

<!-- q: new=false; section=Fortinet -->

FortiWeb is a **WAF** focused on Layer 7 and application-specific threats: the OWASP Top 10 (SQL injection, XSS, CSRF and so on), API protection, bot mitigation, ML-based anomaly detection and virtual patching. FortiGate is a general next-generation firewall (L3 to L7: IPS, app control, VPN). It is not a deep, application-aware WAF.



### Q15: How do you roll out a WAF policy without breaking production?

<!-- q: new=false; section=Fortinet -->

1. Start in **monitor / alert-only** mode.

2. Run **learning** (or auto-learn profiles) to baseline legitimate traffic.

3. Review logs and **tune false positives** with exceptions or signature exclusions per URL or parameter.

4. Move to **blocking** gradually, starting with high-confidence signatures.

5. Expand, keep a **rollback plan**, and get sign-off from the application teams.

![Figure 8: Phased WAF rollout.](assets/img/esko-fig8.webp)



### Q16: A legitimate request is blocked by FortiWeb (a false positive). What do you do?

<!-- q: new=false; section=Fortinet -->

1. Find the event in the attack log: signature ID, URL, parameter, client IP.

2. Reproduce the request.

3. Add a **targeted exception**: disable that signature for that specific parameter or URL, not globally.

4. Document the change and retest in staging if possible.



### Q17: What are FortiManager and FortiAnalyzer used for?

<!-- q: new=false; section=Fortinet -->

- **FortiManager**: central configuration and policy management. ADOMs for segmentation or multi-tenancy, policy packages, device templates and objects, firmware upgrades, install to devices.
- **FortiAnalyzer**: central log aggregation, reporting, event handlers (alerting), correlation and forensics. Integrates with a SIEM and with automation.

Common issues worth mentioning: policy-package install conflicts, out-of-sync device status, revision rollbacks, and log ingestion rate limits.

![Figure 9: FortiManager (config) and FortiAnalyzer (logs).](assets/img/esko-fig9.webp)



### Q18: How would you deploy FortiGate for centralized inspection in AWS?

<!-- q: new=false; section=Fortinet -->

- Put FortiGate instances in an **inspection VPC behind a Gateway Load Balancer** (GENEVE encapsulation plus health checks).
- Attach the inspection VPC to the TGW with **appliance mode**, and use TGW route tables to steer east-west and egress traffic through it.
- Use **GWLB endpoints** for distributed inspection inside spoke VPCs.
- Manage with FortiManager and bootstrap with user-data and config templates (Terraform).

![Figure 10: Centralized inspection with TGW, GWLB and FortiGate.](assets/img/esko-fig10.webp)



### Q19: How do you connect AWS to a private cloud platform (for example VMware or OpenStack)?

<!-- q: new=false; section=Hybrid Cloud and High Availability -->

- A **Direct Connect or IPsec VPN** to a TGW, with **BGP** for dynamic routing (see Figure 3).
- Firewall inspection at the edge (FortiGate).
- Consistent IP addressing with **no overlaps**, and shared DNS (Resolver forwarding).
- Plan **MTU and MSS** carefully, and monitor latency and bandwidth.
- Define clear route advertisement policies (prefix lists, route maps) so routes are not leaked or black-holed.



### Q20: What does a "highly available multi-site network" mean to you in practice?

<!-- q: new=false; section=Hybrid Cloud and High Availability -->

No single point of failure at the device, link, AZ, location or provider level:

- Dual ISPs or DX locations, and redundant firewalls.
- BGP with BFD for fast failure detection.
- Multi-AZ designs, tested failover runbooks, documented RTO and RPO.
- **Failover drills**: untested HA is not HA.



### Q21: How do you improve the network security posture of an existing environment?

<!-- q: new=false; section=Security Posture -->

1. **Visibility first**: Flow Logs, FortiAnalyzer, an inventory of assets and rules.

2. **Segment**: prod / non-prod / shared, micro-segmentation with SG references.

3. **Least privilege**: clean up the rulebase (shadowed, unused and any-any rules, using hit counts);

tighten egress.

4. Enable **IPS and SSL inspection** where sensible, and a **WAF** for internet-facing apps.

5. Enforce **change control** and regular rule reviews, and keep everything as code for auditability.



### Q22: OWASP Top 10: what can a WAF help with, and what can it not?

<!-- q: new=false; section=Security Posture -->

- **Helps with**: injection, XSS, security-misconfiguration signals, some broken-access-control patterns, known vulnerable components (virtual patching), bot abuse.
- **Does not fix**: insecure design, business-logic flaws, weak authentication logic. Those need secure development practices.
- A WAF is a **compensating control**, not a replacement for fixing the code.



### Q23: How do you optimize a firewall rulebase?

<!-- q: new=false; section=Security Posture -->

1. Analyze hit counts and logs over 60 to 90 days.

2. Identify unused, duplicate and overly permissive rules.

3. Consolidate with address groups and service objects; move high-hit rules up.

4. Add explicit logging on deny.

5. Implement in phases with approval and a rollback. FortiManager and FortiAnalyzer help with policy

analysis.



### Q24: Tell me about a major incident you handled.

<!-- q: new=false; section=Incident Response and Behavioral -->

Prepare this one in advance using **STAR**. Write your own real example in the right-hand column.

| Step | What to cover | Your example |
|---|---|---|
| Situation | Customer-facing outage, scale of impact, how it was detected |  |
| Task | Your role and responsibility on the bridge |  |
| Action | How you isolated it: recent changes, layer-by-layer tests, vendor escalation, workaround or rollback |  |
| Result | Time to restore, root cause, permanent fix, post-incident review, what changed afterwards |  |

:::accuracy
**Interview tip:** show calm, structured communication and ownership. Mention what you changed afterwards (monitoring, runbook, automation).
:::



### Q25: Production is down and you suspect the firewall. What are your first 15 minutes?

<!-- q: new=false; section=Incident Response and Behavioral -->

1. Confirm scope and impact (who, what, since when) and open or join the bridge.

2. Check for **recent changes** (change log, deployments, policy pushes).

3. Check device health: HA state, CPU and memory, interfaces, sessions.

4. Test the path hop by hop and read the logs.

5. If a change is suspected and rollback is safe, **roll back first** and investigate later.

6. Communicate updates at regular intervals, and escalate to the vendor (Fortinet TAC or AWS Support)

early with diagnostic data (debug flow output, tech support file).

![Figure 11: The first 15 minutes of a suspected firewall incident.](assets/img/esko-fig11.webp)



### Q26: How do you work with vendors and managed service partners during escalations?

<!-- q: new=false; section=Incident Response and Behavioral -->

- Gather **evidence** before escalating: timelines, configs, packet captures, debug output.
- Define severity and impact clearly, and keep a single point of contact.
- Hold vendors to their response SLAs.
- Document the outcome in the knowledge base.
- **Own the problem** even when the vendor is engaged.



### Q27: How do you explain a complex network issue to non-network teams?

<!-- q: new=false; section=Incident Response and Behavioral -->

- Lead with **impact and status**.
- Use simple analogies ("the firewall is a checkpoint that is rejecting this badge") and avoid jargon.
- Give a clear next step and an ETA.
- Keep the deep technical detail for the post-mortem.



### Q28: How do you manage AWS networking as code?

<!-- q: new=false; section=IaC, Multi-Account and Monitoring -->

- **Terraform** modules for VPCs, TGW attachments, route tables and endpoints.
- Remote state (S3 with locking), separate state per environment and account.
- CI pipelines that run `plan` with review before `apply`, plus drift detection.
- **CloudFormation StackSets** for organization-wide baselines.
- Fortinet can be managed with the Terraform FortiOS provider or through FortiManager.



### Q29: Describe a multi-account Landing Zone network design.

<!-- q: new=false; section=IaC, Multi-Account and Monitoring -->

- AWS Organizations with a dedicated **Network account** that owns the TGW, inspection VPC and DX / VPN, shared with RAM.
- Workload accounts get spoke VPCs attached to the TGW.
- **SCPs** prevent unauthorized changes (for example creating internet gateways).
- Central logging in a **Log Archive account**; Control Tower or custom guardrails.

![Figure 12: Multi-account Landing Zone network design.](assets/img/esko-fig12.webp)



### Q30: What monitoring and logging do you set up for network health?

<!-- q: new=false; section=IaC, Multi-Account and Monitoring -->

- **VPC Flow Logs** to S3 (query with Athena) or to a SIEM.
- **CloudWatch** metrics and alarms: VPN tunnel state, TGW bytes and drops, DX connection state.
- Route 53 Resolver query logs.
- **FortiAnalyzer** for firewall and WAF logs, with SIEM correlation (Splunk, Sentinel or similar).
- Alert on tunnel flaps, BGP neighbor changes, throughput saturation and unusual spikes in denies.

