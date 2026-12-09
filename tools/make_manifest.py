# (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved.
"""Regenerates content/manifest.json counts from the Markdown files. Edit TOPICS to add a tab."""
import json, os, re
ROOT = os.path.join(os.path.dirname(__file__), "..")
CATS = [
 ("routing", "Routing & Switching", "Enterprise Networking and Advanced Routing"),
 ("security", "Network Security", "Firewalls, Zero Trust, SASE"),
 ("datacenter", "Data Center & Delivery", "Fabrics and application delivery"),
 ("wan", "WAN & Wireless", "SD-WAN, WLAN and multicast"),
 ("cloud", "Cloud Networking", "Hybrid and cloud design"),
 ("automation", "Automation & Operations", "Python, Ansible, Terraform and NetDevOps"),
 ("packs", "Interview Packs", "Role-targeted question sets"),
]
TOPICS = [
 ("rs", "Routing & Switching", "routing", "R&S", "Layer 2/3 switching, STP, FHRP, IGP/EGP, multicast, EVPN-VXLAN, QoS and troubleshooting.", "#38bdf8"),
 ("dns", "DNS Deep Dive", "routing", "DNS", "Resolution, DNSSEC, security, enterprise and cloud DNS design, BIND/Unbound, Kubernetes and troubleshooting.", "#818cf8"),
 ("ospf", "OSPF", "routing", "OSPF", "LSAs, areas, network types, DR/BDR, stub areas, OSPFv3, convergence and design.", "#22d3ee"),
 ("bgp", "BGP", "routing", "BGP", "Path selection, attributes, route reflectors, communities, RPKI and large-scale operations.", "#60a5fa"),
 ("eigrp-isis", "EIGRP & IS-IS", "routing", "IGP", "EIGRP DUAL and design, IS-IS levels, DIS, metrics, fast convergence, comparison and troubleshooting.", "#8b5cf6"),
 ("mpls", "MPLS", "routing", "MPLS", "Labels, LDP, L3VPN, L2VPN/EVPN, RSVP-TE, Segment Routing, vendor configs, troubleshooting and design.", "#0d9488"),
 ("qos-ipv6", "QoS & IPv6", "routing", "QoS", "DiffServ, MQC, policing/shaping, HQoS, IPv6 addressing, NDP, transition and troubleshooting.", "#d946ef"),
 ("junos", "Juniper Junos", "routing", "JNPR", "Junos architecture, commit model, routing policy, EVPN-VXLAN, SRX security and operations.", "#65a30d"),
 ("paloalto", "Palo Alto Networks", "security", "PAN", "PAN-OS architecture, App-ID, NAT, HA, GlobalProtect, decryption and Panorama.", "#f97316"),
 ("fortigate", "Fortinet FortiGate", "security", "FGT", "FortiOS packet flow, policies, IPsec/ADVPN, SD-WAN, HA and Security Fabric.", "#ef4444"),
 ("ise", "Cisco ISE", "security", "ISE", "AAA, 802.1X/MAB, EAP, policy sets, profiling, posture, guest/BYOD, TrustSec, pxGrid, deployment and troubleshooting.", "#f43f5e"),
 ("asa", "Cisco ASA & Firepower", "security", "ASA", "ASA NAT/ACLs, failover, contexts, VPN, FTD with FMC/FDM, troubleshooting and migration.", "#dc2626"),
 ("zscaler", "Zscaler & Zero Trust", "security", "ZTNA", "ZIA, ZPA, Zero Trust architecture, SASE/SSE and operations.", "#a78bfa"),
 ("prisma-sase", "Palo Alto Prisma SASE", "security", "SASE", "SASE/SSE concepts, Prisma Access (GlobalProtect, remote networks, service connections), ZTNA, SaaS security, ADEM and troubleshooting.", "#fb7185"),
 ("aci", "Cisco ACI", "datacenter", "ACI", "APIC, tenants, EPGs, contracts, L3Out, service insertion and automation.", "#14b8a6"),
 ("f5", "F5 BIG-IP", "datacenter", "F5", "LTM, GTM/DNS, SSL, iRules, HA and application security.", "#eab308"),
 ("arista", "Arista EOS & CloudVision", "datacenter", "ARISTA", "EOS, MLAG, BGP/EVPN-VXLAN leaf-spine, eAPI/AVD automation, telemetry and CloudVision.", "#0891b2"),
 ("sdwan", "SD-WAN", "wan", "SDW", "SD-WAN concepts, architectures, policy, security and migration.", "#2dd4bf"),
 ("viptela", "Cisco Catalyst SD-WAN (Viptela)", "wan", "VIP", "vManage/vSmart/vBond/WAN Edge, OMP, templates, AAR and data plane security.", "#34d399"),
 ("prisma-sdwan", "Palo Alto Prisma SD-WAN", "wan", "PSD", "ION architecture, circuits, application-defined path policy, routing, Prisma Access integration, migration and troubleshooting.", "#fbbf24"),
 ("wireless", "Wireless & Multicast", "wan", "WLAN", "Wi-Fi/RF fundamentals, WLAN architecture, security, IGMP, PIM and RPs.", "#f472b6"),
 ("gcp", "GCP Networking & Security", "cloud", "GCP", "VPC, firewall policies, Cloud Router, HA VPN, Interconnect, load balancing, PSC, VPC-SC, GKE and landing zones.", "#4ade80"),
 ("aws", "AWS Networking", "cloud", "AWS", "VPC, Transit Gateway, Direct Connect, VPN, endpoints, DNS and governance.", "#fb923c"),
 ("azure", "Azure Networking & ExpressRoute", "cloud", "AZ", "VNets, UDRs, NSG/Firewall, VPN Gateway, ExpressRoute, Private Link, DNS and hybrid design.", "#3b82f6"),
 ("automation", "Network Automation", "automation", "AUTO", "NetDevOps, Git, Jinja2, Python (Netmiko, NAPALM, Nornir), Ansible, Terraform, NETCONF/RESTCONF/gNMI, CI/CD, drift and safe rollout.", "#84cc16"),
 ("netlead", "Network Lead Concepts", "packs", "LEAD", "Concept questions across R&S, Palo Alto, FortiGate, ACI and F5 for lead roles.", "#c084fc"),
 ("architecture", "Architecture Case Studies", "packs", "ARCH", "Design scenarios for lead and architect roles: campus, DC, WAN, cloud, resilience, migration and documentation.", "#a3a3a3"),
 ("esko", "Cloud Network & Security Engineer", "packs", "JD", "Role-targeted prep: AWS networking, Fortinet, hybrid cloud, IR and IaC.", "#94a3b8"),
]
ROADMAP = []
out = {"categories": [{"id": a, "title": b, "desc": c} for a, b, c in CATS], "roadmap": ROADMAP, "topics": []}
for slug, title, cat, short, desc, color in TOPICS:
    t = open(os.path.join(ROOT, "content", slug + ".md")).read()
    n = len(re.findall(r"^### ", t, re.M)); new = len(re.findall(r"new=true", t))
    out["topics"].append({"slug": slug, "title": title, "category": cat, "short": short, "description": desc, "color": color, "file": f"content/{slug}.md", "questions": n, "new": new})
json.dump(out, open(os.path.join(ROOT, "content", "manifest.json"), "w"), indent=1)
print(sum(x["questions"] for x in out["topics"]), "questions in", len(out["topics"]), "topics")
