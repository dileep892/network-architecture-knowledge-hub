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
 ("paloalto", "Palo Alto Networks", "security", "PAN", "PAN-OS architecture, App-ID, NAT, HA, GlobalProtect, decryption and Panorama.", "#f97316"),
 ("fortigate", "Fortinet FortiGate", "security", "FGT", "FortiOS packet flow, policies, IPsec/ADVPN, SD-WAN, HA and Security Fabric.", "#ef4444"),
 ("ise", "Cisco ISE", "security", "ISE", "AAA, 802.1X/MAB, EAP, policy sets, profiling, posture, guest/BYOD, TrustSec, pxGrid, deployment and troubleshooting.", "#f43f5e"),
 ("zscaler", "Zscaler & Zero Trust", "security", "ZTNA", "ZIA, ZPA, Zero Trust architecture, SASE/SSE and operations.", "#a78bfa"),
 ("aci", "Cisco ACI", "datacenter", "ACI", "APIC, tenants, EPGs, contracts, L3Out, service insertion and automation.", "#14b8a6"),
 ("f5", "F5 BIG-IP", "datacenter", "F5", "LTM, GTM/DNS, SSL, iRules, HA and application security.", "#eab308"),
 ("sdwan", "SD-WAN", "wan", "SDW", "SD-WAN concepts, architectures, policy, security and migration.", "#2dd4bf"),
 ("viptela", "Cisco Catalyst SD-WAN (Viptela)", "wan", "VIP", "vManage/vSmart/vBond/WAN Edge, OMP, templates, AAR and data plane security.", "#34d399"),
 ("wireless", "Wireless & Multicast", "wan", "WLAN", "Wi-Fi/RF fundamentals, WLAN architecture, security, IGMP, PIM and RPs.", "#f472b6"),
 ("gcp", "GCP Networking & Security", "cloud", "GCP", "VPC, firewall policies, Cloud Router, HA VPN, Interconnect, load balancing, PSC, VPC-SC, GKE and landing zones.", "#4ade80"),
 ("aws", "AWS Networking", "cloud", "AWS", "VPC, Transit Gateway, Direct Connect, VPN, endpoints, DNS and governance.", "#fb923c"),
 ("automation", "Network Automation", "automation", "AUTO", "NetDevOps, Git, Jinja2, Python (Netmiko, NAPALM, Nornir), Ansible, Terraform, NETCONF/RESTCONF/gNMI, CI/CD, drift and safe rollout.", "#84cc16"),
 ("netlead", "Network Lead Concepts", "packs", "LEAD", "Concept questions across R&S, Palo Alto, FortiGate, ACI and F5 for lead roles.", "#c084fc"),
 ("esko", "Cloud Network & Security Engineer", "packs", "JD", "Role-targeted prep: AWS networking, Fortinet, hybrid cloud, IR and IaC.", "#94a3b8"),
]
ROADMAP = ["Juniper Junos (routing, EVPN, firewall filters)", "Azure networking and ExpressRoute", "EIGRP and IS-IS deep dives", "Cisco ASA and Firepower", "MPLS L3VPN, QoS and IPv6 deep dives", "Architecture and design case studies"]
out = {"categories": [{"id": a, "title": b, "desc": c} for a, b, c in CATS], "roadmap": ROADMAP, "topics": []}
for slug, title, cat, short, desc, color in TOPICS:
    t = open(os.path.join(ROOT, "content", slug + ".md")).read()
    n = len(re.findall(r"^### ", t, re.M)); new = len(re.findall(r"new=true", t))
    out["topics"].append({"slug": slug, "title": title, "category": cat, "short": short, "description": desc, "color": color, "file": f"content/{slug}.md", "questions": n, "new": new})
json.dump(out, open(os.path.join(ROOT, "content", "manifest.json"), "w"), indent=1)
print(sum(x["questions"] for x in out["topics"]), "questions in", len(out["topics"]), "topics")
