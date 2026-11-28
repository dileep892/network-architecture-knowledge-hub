<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: Explain how Wi-Fi medium access works (CSMA/CA and DCF).

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

Wi-Fi uses **CSMA/CA** because a station cannot detect collisions while transmitting. Under the Distributed Coordination Function (DCF) a station senses the channel; if idle for DIFS it waits a random **back-off** number of slots, then transmits. The receiver replies with an **ACK** after SIFS (shorter than DIFS, so ACKs win the medium). No ACK means retry with a doubled contention window.

Optional **RTS/CTS** reserves the medium and mitigates the **hidden node** problem. Because Wi-Fi is half duplex and contention-based, throughput falls as clients and co-channel neighbours increase; **airtime**, not bandwidth, is the scarce resource. EDCA adds four access categories (voice, video, best effort, background) for QoS.

![Figure 1: Wi-Fi medium access: sense, back off, transmit, ACK.](assets/img/wireless-fig1.webp)



### Q2: Compare 802.11n, ac, ax (Wi-Fi 4, 5, 6/6E) and be (Wi-Fi 7).

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

| Generation | Bands | Max channel | Key features |
|---|---|---|---|
| Wi-Fi 4 (11n) | 2.4 / 5 | 40 MHz | MIMO, 64-QAM |
| Wi-Fi 5 (11ac) | 5 | 160 MHz | 256-QAM, downlink MU-MIMO |
| Wi-Fi 6 (11ax) | 2.4 / 5 | 160 MHz | OFDMA, UL/DL MU-MIMO, 1024-QAM, BSS colouring, TWT |
| Wi-Fi 6E | + 6 GHz | 160 MHz | clean spectrum, WPA3 required |
| Wi-Fi 7 (11be) | 2.4 / 5 / 6 | 320 MHz | 4096-QAM, Multi-Link Operation, Multi-RU, preamble puncturing |

Headline speeds are theoretical; real throughput depends on spatial streams, client capability, RF quality and airtime.

![Figure 2: Wi-Fi generations at a glance.](assets/img/wireless-fig2.webp)



### Q3: What are the main benefits of Wi-Fi 6 for dense environments?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

Wi-Fi 6 focuses on **efficiency**, not just peak speed: **OFDMA** splits a channel into resource units so several clients (especially small packets such as IoT or voice) share one transmission; **UL and DL MU-MIMO**; **BSS** **colouring** lets stations ignore co-channel frames from distant cells; **Target Wake Time** schedules client sleep/wake to save battery and contention; 1024-QAM raises peak rate. Gains appear only when clients also support Wi-Fi 6.

![Figure 3: Wi-Fi 6 efficiency features.](assets/img/wireless-fig3.webp)



### Q4: What is new in Wi-Fi 7?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

**Multi-Link Operation (MLO)** lets a device use several bands/links simultaneously for higher throughput and lower latency; **320 MHz** channels in 6 GHz; **4096-QAM**; **Multi-RU** and preamble puncturing to use fragmented spectrum; improved scheduling for latency-sensitive traffic. It depends on 6 GHz availability and client support, and the design must provide wired uplinks of 2.5/5/10 Gbps (mGig) at the access layer.



### Q5: What are the 2.4 GHz, 5 GHz and 6 GHz bands and how do you plan channels?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

**2.4 GHz:** only three non-overlapping 20 MHz channels (1, 6, 11 in the US); long range, heavy interference (microwaves, Bluetooth). Use 20 MHz and consider turning many radios off or to 5 GHz in dense sites. **5** **GHz:** many channels; **UNII-2/2e require DFS** (radar detection, a radar hit forces a channel change); use 20 or 40 MHz in dense designs, 80 MHz only where spectrum is plentiful. **6 GHz:** up to 59 x 20 MHz channels in the US (5.925-7.125 GHz), no legacy devices, WPA3/OWE only. Plan channel reuse so co-channel cells are separated by at least one cell.

![Figure 4: Channel planning across the three bands.](assets/img/wireless-fig4.webp)



### Q6: What is co-channel interference vs adjacent-channel interference?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

**Co-channel interference (CCI):** APs on the same channel hear each other and **share airtime** (they defer, they do not corrupt each other), so too many same-channel APs reduces capacity. **Adjacent-channel interference (ACI):** overlapping partial channels (such as 2.4 GHz channels 1, 4, 8) corrupt frames and are far worse. Hence the 1/6/11 rule; and prefer controlled CCI over any ACI.



### Q7: What RSSI and SNR targets do you design for?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

Common Cisco guidance: **-67 dBm** (or better) at the cell edge for voice/video and real-time apps, **-72 dBm** typical for data; **SNR of at least 25 dB** for voice (20 dB for data); noise floor around -90 to -95 dBm; **15-20% cell overlap** for roaming. Always validate with a predictive plan and a post-install survey using the real client devices, since client antennas and transmit power are weaker than APs.



### Q8: What is the difference between a site survey types: predictive, passive, active?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

**Predictive:** software model of the floor plan, materials and AP placement before install. **Passive:** a walking survey that measures RSSI, SNR, channel and interference from APs without joining. **Active:** the surveyor client joins the SSID and measures throughput, latency and retries, validating real experience. Use predictive for BoM, then validate with passive plus active surveys. Tools: Ekahau, Hamina, Cisco Catalyst Center planning.



### Q9: What is airtime fairness and why disable low data rates?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

A slow client (low data rate) occupies the channel for longer to send the same data, reducing everybody else's throughput. **Disable low mandatory rates** (for example 1, 2, 5.5, 11 Mbps on 2.4 GHz; 6/9/12 on 5 GHz in dense sites) to shrink cell size, force sticky clients to roam and speed up beacons and multicast. Airtime fairness features try to give clients equal time rather than equal packets. Check legacy client needs before raising the minimum rate.



### Q10: What are MIMO, MU-MIMO, beamforming and spatial streams?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

**MIMO** uses multiple antennas to send multiple **spatial streams** at once. **Beamforming** focuses energy toward a client by adjusting phase. **MU-MIMO** transmits to multiple clients simultaneously (downlink in Wi-Fi 5, both directions in Wi-Fi 6). Gains depend on client antenna count (most phones are 1x1 or 2x2) and on enough spatial separation of clients.



### Q11: What is the difference between a BSS, ESS, SSID, BSSID and DS?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

A **BSS** is an AP with its associated clients; **BSSID** is the AP radio's MAC (one per SSID per radio). An **SSID** is the network name. An **ESS** is multiple BSSs sharing an SSID connected by the **distribution system** (wired LAN), enabling roaming. An **IBSS** is ad-hoc (no AP).



### Q12: What does DTIM do and how does it affect multicast and battery life?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

APs buffer multicast/broadcast for power-saving clients and deliver it after a beacon that carries a **DTIM**. The DTIM period (every N beacons) is a trade-off: low values reduce multicast latency but wake clients more often; high values save battery but delay multicast (and break some applications). Typical setting: 1 or 2 for multicast apps.



### Q13: What are common sources of Wi-Fi performance problems?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

High channel utilization and CCI, low SNR or coverage holes, sticky clients, rogue/neighbour APs, non-Wi-Fi interference (microwaves, Bluetooth, cameras, DECT), low data rates enabled, too many SSIDs (each SSID adds beacon overhead; keep to 3-4), DFS events, poor wired uplink or DHCP/DNS/RADIUS latency, and client driver issues. Tools: spectrum analysis (CleanAir), Wi-Fi analytics, client packet captures.



### Q14: How many SSIDs should you run and why?

<!-- q: new=false; section=Wi-Fi Fundamentals and RF -->

Every SSID transmits its own beacons at the lowest basic rate, consuming airtime; many SSIDs (beyond about 3-5 per radio) noticeably reduce capacity. Consolidate using **dynamic VLAN and policy** **assignment** (802.1X) instead of one SSID per department, and use features like multiple PSK (iPSK), Passpoint/OpenRoaming and Flex profiles to keep a single SSID per use case.



### Q15: Compare WEP, WPA, WPA2 and WPA3.

<!-- q: new=false; section=Wireless Security and Authentication -->

| Standard | Encryption / key | Status |
|---|---|---|
| WEP | RC4, weak IV | broken, never use |
| WPA | TKIP (RC4-based) | deprecated |
| WPA2 | AES-CCMP; PSK or 802.1X | still common, 4-way handshake offline crackable (PSK) |
| WPA3-Personal | SAE (Dragonfly), AES-CCMP/GCMP | forward secrecy, resists offline attacks, PMF mandatory |
| WPA3-Enterprise | 802.1X; optional 192-bit (CNSA) mode | required for 6 GHz Enterprise |
| OWE (Enhanced Open) | unauthenticated encryption for open networks | replaces open guest |



### Q16: How does WPA3-SAE improve security over WPA2-PSK?

<!-- q: new=false; section=Wireless Security and Authentication -->

WPA2-PSK derives keys from the passphrase; an attacker who captures the 4-way handshake can brute-force passphrases **offline**, and compromise of the passphrase decrypts recorded traffic. **SAE** (Simultaneous Authentication of Equals) is a password-authenticated key exchange: each side proves knowledge without revealing it, the exchange cannot be attacked offline (an attacker must interact per guess), and each session gets unique keys, giving **forward secrecy**. SAE-H2E (hash-to-element) fixes early side-channel problems. WPA3 also mandates **PMF (802.11w)** to protect management frames from deauthentication attacks.

![Figure 5: WPA2 four-way handshake versus WPA3 SAE.](assets/img/wireless-fig5.webp)



### Q17: Walk through the WPA2 four-way handshake.

<!-- q: new=false; section=Wireless Security and Authentication -->

After authentication/association both sides hold a **PMK** (from the PSK or from 802.1X). 1) AP sends **ANonce**. 2) Client generates **SNonce**, derives the **PTK** (from PMK, nonces, MACs) and sends SNonce with a MIC. 3) AP derives the PTK, verifies the MIC and sends the **GTK** (group key) with install instructions. 4) Client acknowledges and both install keys. The PTK encrypts unicast; the GTK encrypts broadcast/multicast. KRACK attacked message 3 retransmission; patched in clients.



### Q18: Explain 802.1X and the EAP methods used in WLANs.

<!-- q: new=false; section=Wireless Security and Authentication -->

802.1X defines the **supplicant** (client), **authenticator** (AP/WLC) and **authentication server** (RADIUS: Cisco ISE, Microsoft NPS, ClearPass). The AP blocks all but EAPOL until RADIUS approves. Methods: **EAP-TLS** (mutual certificates, strongest), **PEAP-MSCHAPv2** (server cert + password, common), **EAP-TTLS**, **EAP-FAST** (PAC based). RADIUS authorization can return VLAN, ACL, SGT, session timeout. Use **CoA** (UDP 1700/3799) to change a session after posture or compromise. A typical failure is clients not trusting the RADIUS server certificate.

![Figure 6: 802.1X / EAP flow with RADIUS.](assets/img/wireless-fig6.webp)



### Q19: What are PMKSA caching, OKC and 802.11r (FT) and why do they matter?

<!-- q: new=false; section=Wireless Security and Authentication -->

They avoid a full 802.1X authentication at each roam. **PMK caching** re-uses the PMK with a previously visited AP; **OKC** (opportunistic key caching) shares the PMK between APs on the same controller/RF group; **802.11r Fast Transition** pre-derives key hierarchy (PMK-R0/R1) so the client re-associates in one exchange (over-the-air or over-the-DS). Check client support (some older clients fail with 11r enabled; use **Adaptive 11r** or mixed mode).



### Q20: What is 802.11w (Protected Management Frames) and why is it important?

<!-- q: new=false; section=Wireless Security and Authentication -->

PMF protects deauthentication, disassociation and robust action frames with integrity/replay checks (and encryption after keying). It stops simple deauth DoS attacks and evil-twin disconnects. It is **required** for WPA3 and 6 GHz, optional/capable for WPA2. Set to 'required' only when all clients support it; use 'optional' during transition.



### Q21: What is WPA3 transition mode?

<!-- q: new=false; section=Wireless Security and Authentication -->

Transition mode advertises both WPA2 and WPA3 on one SSID (SAE and PSK) so older clients can still join. Security is limited to the weakest mode (downgrade risk), so plan migration to WPA3-only, use separate SSIDs for legacy IoT where needed, and never use transition mode on 6 GHz (WPA3 only there).



### Q22: How do you design guest wireless securely?

<!-- q: new=false; section=Wireless Security and Authentication -->

Isolate guest traffic: a dedicated VLAN/VRF, preferably **anchored** to a controller in the DMZ (tunnel from foreign WLC to anchor) so guest traffic is separated from the internal network at layer 3; client isolation (peer-to-peer blocking); captive portal (**central web auth** with ISE or local web auth), sponsor or self-registration; bandwidth limits; DNS filtering; OWE for encryption; time-limited accounts and logging for legal compliance.



### Q23: What are rogue APs and how are they detected and contained?

<!-- q: new=false; section=Wireless Security and Authentication -->

A rogue AP is an unauthorized AP on or near your network. WLC/AP monitor radios or **monitor-mode APs** scan for unknown BSSIDs, classify them (friendly, malicious, rogue on wire via MAC/ARP correlation) using **Rogue Location Discovery** and wIPS, then alert or contain by sending deauth frames to clients (with legal caution on neighbour networks). Also consider **Evil twin** and honeypot detection, and enforce PMF.



### Q24: How do you secure IoT and headless devices on Wi-Fi?

<!-- q: new=false; section=Wireless Security and Authentication -->

Use dedicated SSIDs (or iPSK / Multiple PSK per device group) mapped to segmented VLANs/SGTs, MAC-based profiling with ISE (device fingerprinting), MAB with strict ACLs, WPA2/3 with unique keys per device where possible, limited internet destinations via firewall or Umbrella/Zscaler, and monitoring for anomalous behaviour. Avoid shared PSK across all devices.



### Q25: Compare autonomous, controller-based (CAPWAP) and cloud-managed WLAN architectures.

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

- **Autonomous:** each AP is configured individually; no central RRM or mobility; legacy.
- **Controller-based (lightweight AP + WLC):** AP tunnels control and (in local mode) data to the controller with **CAPWAP**; central policy, RRM, roaming, security. Examples: Cisco Catalyst 9800, Embedded Wireless Controller on APs.
- **Cloud-managed:** APs data-switch locally; configuration/monitoring in the cloud (Cisco Meraki, Catalyst with cloud management); simple to scale, limited deep-feature control.

Pick by scale, feature needs, WAN dependence and operations model.

![Figure 7: WLAN architectures and where traffic is switched.](assets/img/wireless-fig7.webp)



### Q26: How does CAPWAP work and how does an AP join a controller?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

CAPWAP (RFC 5415) uses **UDP 5246 for control** (DTLS-protected) and **UDP 5247 for data**. AP join: get an IP (DHCP) > **discover** a controller (DHCP option 43, DNS name CISCO-CAPWAP-CONTROLLER, broadcast, previously known or primed controllers) > send Join Request over **DTLS** (certificate auth) > download image if mismatched > receive configuration > enter run state. Common join failures: no route/ACL blocks 5246/5247, DHCP option 43 wrong, regulatory-domain mismatch, certificate/time problems, license limits.



### Q27: What are local mode, FlexConnect, monitor, sniffer and bridge modes?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

**Local:** all client traffic tunnelled to the WLC (central switching). **FlexConnect:** AP can **switch locally** (local switching) and authenticate locally if the WAN is down (standalone mode); ideal for branches. **Monitor:** dedicated scanning (rogue/wIPS/location). **Sniffer:** packet capture. **Bridge/Mesh:** wireless backhaul. Newer: **Flex+Bridge**, and APs with an **embedded controller (EWC)** for small sites.



### Q28: Explain the Catalyst 9800 configuration model (profiles and tags).

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

9800 uses **profiles** applied through **tags**: a **WLAN profile** (SSID and security), a **policy profile** (VLAN, QoS, AAA override, switching mode), an **RF profile** (radio settings) and **site profile**. A **policy tag** maps WLAN profiles to policy profiles; a **site tag** defines AP join and Flex settings; an **RF tag** defines radio profiles. Each AP gets one of each tag (default or custom). This replaces the AireOS WLAN-centric model and allows granular per-site and per-AP-group control.



### Q29: What is RRM and what do DCA, TPC and CHD do?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

**Radio Resource Management** (RF group leader selected among controllers) optimizes the RF environment: **Dynamic Channel Assignment** picks channels based on interference and load; **Transmit** **Power Control** sets power to keep neighbour signal around -70 dBm; **Coverage Hole Detection** raises power if clients see poor signal. It works best with static design (correct AP count and placement) and stable RF groups; do not mask a bad design with RRM. Newer **AI-enhanced RRM** and **Flexible Radio** **Assignment** (using 2.4 GHz radio as monitor or second 5 GHz) improve results.

![Figure 8: Radio Resource Management algorithms.](assets/img/wireless-fig8.webp)



### Q30: Explain Layer 2 and Layer 3 roaming and the anchor/foreign model.

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

A **Layer 2 roam** keeps the client in the same VLAN/subnet; the new AP (same controller or via mobility) just takes over. A **Layer 3 roam** crosses subnets: to preserve the IP, the controller where the client now sits (**foreign**) tunnels the client's traffic to the controller that owns the original VLAN (**anchor**). The mobility tunnel uses CAPWAP. Guest anchoring uses the same mechanism intentionally. Large flat VLANs reduce L3 roaming but increase broadcast domains; trade-off.

![Figure 9: Roaming standards and L2/L3 roams.](assets/img/wireless-fig9.webp)



### Q31: What are 802.11k, 802.11v and 802.11r?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

**11k:** neighbour reports and beacon requests so clients scan efficiently. **11v:** BSS Transition Management lets the AP suggest/steer a client to a better AP (and sleep/WNM features). **11r:** Fast BSS Transition for sub-50 ms roams that voice needs. Together, they reduce sticky-client problems. Test on the actual client mix; behaviour of clients varies.



### Q32: How is QoS implemented on wireless?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

Wi-Fi QoS uses **WMM** (four access categories mapped from 802.1p/DSCP: voice AC_VO, video AC_VI, best effort, background). Trust and map DSCP/CoS correctly end to end (AP-to-WLC CAPWAP preserves DSCP), enable WMM, set per-SSID QoS profile (platinum/gold/silver/bronze), use **Fastlane/Apple QoS** or **Application Visibility and Control** for per-application markings, and apply **Call Admission Control** for voice. QoS only helps when the air is congested; correct coverage and rate design come first.



### Q33: How do you design Wi-Fi for voice and video?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

Cell edge -67 dBm, SNR above 25 dB, 15-20% overlap, 5 GHz (and 6 GHz) preferred, disable low rates, 11k/v/r enabled, WMM and QoS marking, consider low DTIM, check roaming delay under 50 ms, avoid DFS issues in critical areas, provide capacity (clients per AP limit), and verify with active testing using the real handsets.



### Q34: How do you design for high-density environments like auditoriums or stadiums?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

Plan **capacity first, not coverage**: client count and throughput per client determine AP count. Use directional or under-seat/small-cell antennas, 20 MHz channels at 5/6 GHz, controlled power, aggressive minimum data rates, OFDMA and BSS colouring (Wi-Fi 6/7), band steering to 5/6 GHz, limited SSIDs, mGig uplinks, strong DHCP scopes and RADIUS capacity, and thorough load testing. Disable or minimize 2.4 GHz.



### Q35: How does FlexConnect handle a WAN outage?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

In **standalone** mode the AP keeps serving existing clients, performs **local authentication** (with cached credentials/local EAP/ or backup RADIUS) and local switching; new 802.1X clients may fail if RADIUS is unreachable (unless local authentication is configured). Plan with FlexConnect groups (shared PMK cache for fast roaming), a local VLAN-to-WLAN mapping, backup RADIUS and DHCP at the site.



### Q36: What tools do you use to troubleshoot wireless client issues?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

On Catalyst 9800: **Radioactive Tracing** (`debug wireless mac <client>`), client detail (`show wireless client` `mac-address <mac> detail`), embedded packet capture, **Intelligent Capture**; Catalyst Center Assurance (client 360, onboarding timeline); ISE live logs for authentication; CleanAir / spectrum analysis; over-the-air sniffer captures (Wireshark, Omnipeek); site-survey tools. Method: identify scope (one client, AP, SSID, building), onboarding stage (association, auth, DHCP, DNS), then RF vs network vs server.



### Q37: What are common wireless onboarding failures and fixes?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

**Association:** wrong security settings, 11r/PMF incompatibility, data-rate or regulatory mismatch. **Authentication:** RADIUS unreachable, shared secret, certificate trust (client does not trust the RADIUS cert), expired user/computer account, ISE policy. **DHCP:** scope exhausted, VLAN not trunked, DHCP relay missing, snooping. **DNS/internet:** captive portal, firewall policy. Use onboarding timeline in Assurance and RADIUS/DHCP logs to see which stage fails.



### Q38: What is location services and what technologies are used?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

Location can use **RSSI trilateration** from APs, **FastLocate**, **BLE** beacons and AoA antennas, and UWB; analytics platforms such as **Cisco Spaces** provide presence, occupancy, wayfinding and asset tracking. Plan AP density, antennas and calibration, and address privacy (hashed MACs, MAC randomization, consent).



### Q39: How does MAC address randomization affect wireless networks?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

Modern clients use private/random MACs per SSID (or per connection), which breaks MAC-based identity (MAB, DHCP reservations, analytics, guest recognition). Mitigate: use 802.1X certificates or iPSK/identity rather than MAC, expect a new MAC after SSID forget/rotate (per-network fixed MAC is common), and review ISE profiling and location analytics for randomized MACs.



### Q40: What are the latest enterprise wireless trends?

<!-- q: new=false; section=Enterprise WLAN Architecture and Operations -->

**Wi-Fi 6E/7 and 6 GHz** (AFC for standard-power outdoor use), mandatory **WPA3**, **OpenRoaming/Passpoint** for seamless secure guest and cellular offload, **private 5G** alongside Wi-Fi, **AI/ML-driven RF optimization and assurance**, cloud-managed and **EWC** simplification, **multi-gig** wired access, **IoT** (BLE, Zigbee, Thread) integration on APs, and **Zero Trust** policy (SGT, ISE) for wireless users.



### Q41: Why use multicast and how does it compare with unicast and broadcast?

<!-- q: new=false; section=Multicast Fundamentals and IGMP -->

Multicast sends **one stream to many interested receivers**; routers replicate only where paths diverge. Unicast sends N copies (bandwidth and CPU grow with receivers); broadcast reaches every host in a subnet whether interested or not. Use cases: IPTV/video distribution, market data feeds, software distribution, conferencing, routing protocol hellos, discovery (mDNS), clustering. Trade-offs: UDP (unreliable) in most cases, group state in routers, and complex troubleshooting.



### Q42: Explain IPv4 multicast address ranges.

<!-- q: new=false; section=Multicast Fundamentals and IGMP -->

Class D **224.0.0.0/4**. Key ranges: **224.0.0.0/24** link-local control (never forwarded; .1 all hosts, .2 all routers, .5/.6 OSPF, .9 RIPv2, .10 EIGRP, .13 PIM, .18 VRRP, .22 IGMPv3); **224.0.1.0/24** internetwork control (NTP .1, Auto-RP .39/.40); **232.0.0.0/8** SSM; **233.0.0.0/8** GLOP; **239.0.0.0/8** administratively scoped (private use; 239.255/16 local, 239.192/14 organization-local). Use 239/8 for internal applications.

![Figure 10: Multicast ranges and MAC mapping.](assets/img/wireless-fig10.webp)



### Q43: How are multicast IP addresses mapped to Ethernet MACs and what is the 32:1 ambiguity?

<!-- q: new=false; section=Multicast Fundamentals and IGMP -->

The MAC is **01:00:5e** followed by 0 plus the **low 23 bits** of the group address. Since a group address has 28 significant bits, 5 bits are lost, so **32 groups map to one MAC** (e.g. 224.1.1.1 and 239.129.1.1 both map to 01:00:5e:01:01:01). Consequence: a host joined to one group may receive traffic of another sharing the MAC at layer 2 (filtered by IP in the host). Avoid overlapping groups in the same VLAN and in 224.0.0.x/224.128.0.x ranges, which flood on many switches.



### Q44: What is IGMP and how do versions 1, 2 and 3 differ?

<!-- q: new=false; section=Multicast Fundamentals and IGMP -->

IGMP lets hosts tell the local router which groups they want. **v1:** report and timeout only. **v2:** adds **Leave** **Group** (to 224.0.0.2) and group-specific queries for fast leave, querier election (lowest IP). **v3:** reports to **224.0.0.22** with **source filtering** (include/exclude) enabling **SSM**. General queries are sent every **125 s**, with a membership timeout of about **260 s**. IPv6 uses **MLDv1/v2** (equivalent to IGMPv2/v3).

![Figure 11: IGMP with snooping switch and router.](assets/img/wireless-fig11.webp)



### Q45: What is IGMP snooping and why does a switch need an IGMP querier?

<!-- q: new=false; section=Multicast Fundamentals and IGMP -->

Without snooping, switches flood multicast to all ports in the VLAN. **IGMP snooping** listens to IGMP reports and queries to build a table of ports with members, forwarding only to them (and the mrouter port). If no PIM router is present in the VLAN (for example an isolated video VLAN), no queries are generated and snooping entries time out; configure an **IGMP snooping querier** on the switch. Related: **PIM snooping**, fast-leave, and static joins for receivers that never send IGMP.



### Q46: How does a host leave a group in IGMPv2?

<!-- q: new=false; section=Multicast Fundamentals and IGMP -->

The host sends a **Leave Group** to 224.0.0.2. The querier sends a **group-specific query** (default 1 s interval, 2 retries) to see if any member remains. If none replies, the group is removed and the router stops forwarding. In IGMPv1 the group simply times out. Switches with **fast leave** remove the port immediately (use only with one host per port).



### Q47: What is IPv6 multicast and how is it different?

<!-- q: new=false; section=Multicast Fundamentals and IGMP -->

IPv6 replaces broadcast with multicast: prefix **ff00::/8** with flags and scope bits. Examples: **ff02::1** all nodes, **ff02::2** all routers, **ff02::5/6** OSPFv3, **ff02::d** PIM routers, **solicited-node ff02::1:ffXX:XXXX** used by Neighbor Discovery (replacing ARP). MAC mapping is **33:33** plus the low 32 bits. Group membership uses **MLD**; routing uses PIM (SM/SSM) with **embedded-RP** (RFC 3956) as an option.



### Q48: What is the difference between a multicast source tree and a shared tree?

<!-- q: new=false; section=Multicast Fundamentals and IGMP -->

A **source tree (SPT)** is rooted at the source: each (S,G) has a shortest path to receivers, giving optimal latency but more state. A **shared tree** is rooted at an RP for `(*,G)`: less state, but sources and receivers meet at the RP, so paths may be suboptimal. PIM-SM starts on the shared tree and **switches to the SPT** once traffic arrives.



### Q49: What are multicast TTL and scoping used for?

<!-- q: new=false; section=Multicast Fundamentals and IGMP -->

Multicast packets are forwarded only while TTL exceeds interface **ip multicast ttl-threshold**; TTL scoping (TTL 1 stays on the local segment, small TTLs stay local). The modern way is **administrative scoping** (`ip` `multicast boundary` with ACL) using 239/8 addresses to confine groups within a site or organization. A common application bug: sender uses TTL 1 so multicast never crosses a router.



### Q50: How is multicast used for routing protocols and infrastructure?

<!-- q: new=false; section=Multicast Fundamentals and IGMP -->

OSPF hellos (224.0.0.5/6), EIGRP (224.0.0.10), VRRP/HSRPv2 (224.0.0.18 / .102), PIM (224.0.0.13), mDNS (224.0.0.251), SSDP (239.255.255.250), IPv6 Neighbor Discovery. These link-local groups are never routed but are flooded by switches, so control-plane multicast must be allowed on trunks and storm control must not drop them.



### Q51: Explain PIM and its modes (DM, SM, SSM, BiDir).

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

PIM (protocol 103, 224.0.0.13) uses the **unicast routing table** (RPF) to build trees, independent of the routing protocol. **Dense mode:** flood and prune, no RP, only for small labs. **Sparse mode (SM):** receivers explicitly join; RP-based shared tree then SPT. **SSM:** (S,G) only for 232/8 with IGMPv3, no RP, simplest and most secure. **BiDir:** `(*,G)` shared bidirectional tree, no source state or registration, best for many-to-many with many sources.

![Figure 12: PIM modes compared.](assets/img/wireless-fig12.webp)



### Q52: Walk through PIM-SM operation: register, join, SPT switchover.

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

1) A receiver sends an IGMP join; its **DR** sends a PIM `(*,G)`** join** toward the RP. 2) A source sends traffic; its

DR encapsulates packets in unicast **PIM Register** messages to the RP. 3) The RP sends an **(S,G) join** toward the source so traffic arrives natively, then sends **Register-Stop**. 4) Traffic flows source > RP > receivers on the shared tree. 5) The receiver's DR sees the source address and, when rate exceeds the **SPT threshold** (default: first packet), sends an **(S,G) join** toward the source and prunes the (S,G,rpt) from the shared tree. The SPT bit (T flag) is set.

![Figure 13: PIM-SM: register, shared tree, SPT switchover.](assets/img/wireless-fig13.webp)



### Q53: What is RPF and what happens on an RPF failure?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

The **Reverse Path Forwarding** check accepts a multicast packet only if it arrives on the interface the router would use to reach the **source** (for shared trees: the RP). Packets arriving elsewhere are dropped; this prevents loops. Troubleshoot with `show ip rpf <source>`; fix with correct unicast routing, symmetric paths, **static mroute** (`ip mroute`), or multicast multipath. Typical culprits: asymmetric routing, ECMP, tunnels, or a static default pointing to the wrong interface.

![Figure 14: RPF check.](assets/img/wireless-fig14.webp)



### Q54: What are the RP discovery methods?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

- **Static RP:** configure the RP address on all routers (simple, but manual).
- **Auto-RP (Cisco proprietary):** candidate RPs announce on 224.0.1.39; mapping agents advertise on 224.0.1.40; the chicken-and-egg problem requires **sparse-dense mode or **`ip pim autorp listener`.
- **BSR (RFC 5059, standard):** candidate BSRs elect a BSR; candidate RPs advertise to it; BSR floods RP-sets in PIM messages.
- **Anycast RP** with **MSDP** or PIM Anycast RP (RFC 4610), plus **Phantom RP** for BiDir.
- IPv6: **Embedded RP**.



### Q55: What is Anycast RP and how does MSDP work?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

Two or more RPs share the **same loopback address**; each router uses the nearest by IGP metric, giving load sharing and fast failover. Because sources register to one RP and receivers join another, RPs exchange **MSDP Source-Active (SA) messages** over TCP 639 so every RP knows all active sources (peer-RPF check on SA messages prevents loops; use mesh groups). PIM Anycast RP (RFC 4610) does this without MSDP using PIM Register forwarding. MSDP is also used to connect separate PIM domains.

![Figure 15: Anycast RP with MSDP.](assets/img/wireless-fig15.webp)



### Q56: What is PIM-SSM and how do you deploy it?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

SSM uses **(S,G) channels**; receivers must know the source (via the application or IGMPv3 include). No RP or shared tree, so no registration traffic, less state and attack surface (spoofed sources cannot hijack a group). Configure `ip pim ssm default` (232/8), enable PIM sparse-mode on interfaces, IGMPv3 on receiver-facing interfaces. For IGMPv1/2 hosts use **SSM mapping**. Best choice for new one-to-many applications (IPTV, market data).



### Q57: What is Bidirectional PIM and when do you use it?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

BiDir PIM builds only `(*,G)`** shared trees** that carry traffic in both directions; a **Designated Forwarder** **(DF)** per link ensures loop-free forwarding toward the RP (the RP can be a **phantom** address, not a real router). There is no source registration and no (S,G) state, so it scales for many-to-many applications such as trading floors, video conferencing or data-centre multicast with many sources. Requires all routers in the domain to support BiDir and path-via-RP only (no SPT).



### Q58: How is the PIM Designated Router elected and what does it do?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

On multi-access segments, PIM neighbors elect a **DR** by highest priority (default 1), then highest IP. The DR on the receiver segment sends joins toward the RP; the DR on the source segment sends **Registers**. DR failover relies on hello hold time (105 s default; tune hello interval or use BFD for PIM). Do not confuse it with **IGMP querier** (lowest IP) or **DF** in BiDir.



### Q59: What is the PIM Assert mechanism?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

When two routers on the same multi-access LAN both forward a multicast stream (duplicate packets seen), they exchange **Assert** messages; the router with the best route metric (AD then metric then highest IP) becomes the **forwarder** and the other stops. It prevents duplicate traffic on LANs with parallel routers.



### Q60: How do you configure basic multicast on Cisco IOS?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

```
ip multicast-routing
!
interface GigabitEthernet0/1
 ip pim sparse-mode
 ip igmp version 3
!
ip pim rp-address 10.0.0.1
! or:  ip pim ssm default
```

Then verify:

```
show ip pim neighbor
show ip pim rp mapping
show ip igmp groups
show ip mroute
show ip rpf 10.1.1.10
```

Use `ip pim sparse-mode` on every interface in the path (including loopback of the RP) and keep unicast routing consistent.



### Q61: Explain the multicast routing table (show ip mroute).

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

Entries are `(*,G)` (shared tree) and **(S,G)** (source tree). Each shows the **incoming interface (IIF) with** **RPF neighbour** and the **outgoing interface list (OIL)**. Flags: **S** sparse, **D** dense, **C** connected receiver, **L** local, **P** pruned, **T** SPT-bit set (traffic on SPT), **J** join SPT, **F** register flag (source), **R** RP-bit, **s** SSM group. An empty OIL with Null means no receivers (pruned); an incoming interface 'Null' for `(*,G)` at the RP means RP-address owner.



### Q62: What are the PIM timers worth knowing?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

Hello **30 s**, neighbour hold **105 s**, join/prune refresh **60 s** with hold time 210 s, IGMP query **125 s**, IGMP membership timeout about **260 s**, Register-Suppression 60 s, MSDP SA cache entries about 6 minutes (SA advertisement every 60 s). These timers drive convergence; BFD for PIM and shorter query intervals speed failure detection in latency-sensitive designs.



### Q63: How is multicast carried across MPLS VPNs and data centre fabrics?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

**mVPN:** original Rosen design uses a default MDT built with PIM in the core (GRE encapsulation), plus data MDTs for heavy flows. **Next-gen mVPN** uses BGP for customer signaling with **mLDP**, **P2MP RSVP-TE** or ingress replication for the core. In **VXLAN EVPN** fabrics, BUM and multicast use an underlay multicast (PIM sparse or BiDir) or **ingress replication**, with IGMP snooping and EVPN route types for multicast (Type 6 SMET).



### Q64: How does multicast work with SD-WAN and across the internet?

<!-- q: new=false; section=PIM, Rendezvous Points and Routing -->

In Cisco SD-WAN, run **PIM on service-side interfaces** and OMP carries multicast routes and receiver state; replicators (hubs) distribute streams over the unicast IPsec overlay (the underlay isn't multicast-aware). Across the internet, native multicast is generally unavailable, so use **GRE/IPsec tunnels** **with PIM**, **ingress replication**, or application-level solutions (e.g. CDN, WebRTC). Plan for replication load and bandwidth.



### Q65: What are multicast design best practices?

<!-- q: new=false; section=Multicast Design, Security and Troubleshooting -->

Use **PIM-SM with Anycast RP (MSDP)** or **SSM** for new designs; **BiDir** for many-to-many. Allocate groups from **239/8** with scoping boundaries; keep RP placement central and redundant; enable IGMP snooping and a querier on every VLAN; use **IGMPv3**; ensure symmetric unicast routing for RPF; enable PIM on all transit interfaces; limit state (`ip multicast route-limit`); apply storm control and rate limiting; document groups and sources; monitor with SNMP/telemetry.



### Q66: How do you secure a multicast network?

<!-- q: new=false; section=Multicast Design, Security and Troubleshooting -->

Filter who can be an RP (`ip pim rp-address ... group-list ACL`, accept-rp), who can be a PIM neighbour (`ip` `pim neighbor-filter`) and who can register (`ip pim accept-register`), limit IGMP joins (`ip igmp access-group`, `ip igmp limit`), use MSDP SA filters and password, apply SSM to avoid unknown sources, protect the control plane (CoPP), limit mroute state, and use multicast boundaries/scoping. Rogue sources or RPs are the main attack surface.



### Q67: What causes 'no multicast traffic' and how do you troubleshoot it?

<!-- q: new=false; section=Multicast Design, Security and Troubleshooting -->

Work in order:

1. **Source:** is it sending, with a TTL above 1, correct group and interface?

2. **Receiver:** IGMP join seen? (`show ip igmp groups`, snooping table)

3. **PIM neighbours** up on every hop; PIM enabled on all interfaces.

4. **RP:** known and reachable (`show ip pim rp mapping`); registers arriving.

5. **mroute:** `(*,G)` and (S,G) with correct IIF and non-empty OIL.

6. **RPF:** `show ip rpf <source>`, mismatched interface?

7. **Boundaries/ACLs/filters,** firewall, MTU, rate limiters.

Tools: `mtrace`, `show ip mroute count`, `debug ip mpacket` (carefully), packet capture.



### Q68: What is mtrace and how do you use it?

<!-- q: new=false; section=Multicast Design, Security and Troubleshooting -->

`mtrace <source> <receiver> <group>` traces the reverse path of a multicast tree hop by hop (from receiver to source), reporting incoming interface, TTL thresholds, packet counts and errors (RPF failures, no route). `mstat` also shows loss and rates. It requires routers to support mtrace and relies on the RPF path, making it the best first tool for 'where does the tree break?'



### Q69: What is the 'multicast storm' or flooding problem and how do you prevent it?

<!-- q: new=false; section=Multicast Design, Security and Troubleshooting -->

Without IGMP snooping, multicast floods all ports; loops or misconfigured PIM dense mode can amplify traffic. Prevent with IGMP snooping + querier, PIM-SM/SSM instead of dense, loop-free topology (STP), **storm control** thresholds (careful not to drop control-plane groups like 224.0.0.x), RPF checks, and rate-limiters on unknown sources.



### Q70: How does multicast affect Wi-Fi networks and what are the options?

<!-- q: new=false; section=Multicast Design, Security and Troubleshooting -->

Multicast over the air is sent at the lowest mandatory rate without ACKs, consuming large airtime and being unreliable. Options: enable **IGMP snooping** on the WLC; **multicast-to-unicast** conversion (Multicast Direct/VideoStream) for reliable delivery to members; use the **multicast CAPWAP group** mode instead of replicating to every AP; raise the minimum data rate; restrict multicast to the VLANs that require it; **mDNS gateway** for Bonjour; and tune DTIM.

![Figure 16: Multicast on a WLAN.](assets/img/wireless-fig16.webp)



### Q71: What is Source-Specific Multicast mapping for legacy receivers?

<!-- q: new=false; section=Multicast Design, Security and Troubleshooting -->

IGMPv1/v2 hosts cannot specify a source. **SSM mapping** statically or via DNS maps a group (232/8 range) to a source address so the router converts the host's `(*,G)` join into an (S,G) join. It lets old receivers use SSM without upgrading hosts.



### Q72: What is multicast NAT and when do you need it?

<!-- q: new=false; section=Multicast Design, Security and Troubleshooting -->

Used to translate multicast group addresses (and sources) between domains, for example connecting a partner or financial feed with overlapping group addresses, or when migrating address plans. Implemented with multicast NAT (service reflection) on supported routers/firewalls; remember checksum/timing and PIM interplay. Prefer clean addressing with 239/8 scopes to avoid NAT.



### Q73: How do financial and broadcast networks design multicast for high availability?

<!-- q: new=false; section=Multicast Design, Security and Troubleshooting -->

They typically run **A and B feeds** on separate physical networks (A/B isolation), PIM-SSM with IGMPv3 or static (S,G) joins, **non-blocking** paths, BFD for fast failure detection, precise RPF and no ECMP surprises, **Anycast RP** where ASM is used, **hardware replication** with line-rate switches, ultra-low latency monitoring, and **packet capture and PTP time** for analysis. Sequence-gap arbitration is done by the receiving application.



### Q74: What are the latest multicast developments to know?

<!-- q: new=false; section=Multicast Design, Security and Troubleshooting -->

IPv6 multicast adoption with **MLDv2 and SSM**, **EVPN multicast** (IGMP/MLD proxy, optimized inter-subnet multicast, Type 6-8 routes) in data-centre fabrics, **mLDP/BGP mVPN** replacing Rosen, **BIER** (Bit Index Explicit Replication, stateless core multicast), SD-WAN and cloud multicast limitations (AWS Transit Gateway multicast supports IGMPv2 in VPCs; Azure has no native multicast in VNets), **telemetry** (streaming mroute and counters), and **multicast over Wi-Fi 6/7 improvements** in scheduling.

