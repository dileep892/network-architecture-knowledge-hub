<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### D1: Walk through a full DNS resolution for www.example.com from a cold-cache resolver. Where do root priming, TLD servers and glue fit in?

<!-- q: new=true; section=DNS Fundamentals -->

**Answer:** The stub resolver on the client sends one **recursive** query (RD=1) to the configured resolver. The **recursive resolver** then performs **iterative** resolution on the client's behalf, following referrals until it gets an authoritative answer.

1. **Priming:** at start-up the resolver uses its built-in **root hints** (a list of the 13 root server names and addresses) to send an `NS .` query to one root, and replaces the hints with the authoritative root NS set it receives.
2. **Root:** query `www.example.com A` goes to a root server. The root is not authoritative for it and returns a **referral**: the NS records for `com.` plus **glue** (A/AAAA of those name servers).
3. **TLD:** the resolver asks a `com.` server, which returns a referral to `example.com`'s name servers (for example `ns1.example.net`). If the name servers are *inside* the delegated zone (`ns1.example.com`) the TLD must also supply **glue**, otherwise there is a circular dependency.
4. **Authoritative:** the resolver asks `ns1.example.net` and receives an answer with the **AA** (Authoritative Answer) flag set.
5. The resolver caches every record (answer, NS, glue) for its **TTL**, then returns the answer with RD/RA set to the client.

```
dig +trace www.example.com
```

**Architecture perspective:** a warm resolver almost never contacts the root: NS records for TLDs have long TTLs (typically 2 days), so most queries start at the TLD or the authoritative server. Resolvers also use **QNAME minimisation** (RFC 9156) so upstream servers only see the labels they need.

**Common mistakes:** thinking the client talks to the root; confusing the stub (no cache logic, no recursion) with the recursive resolver; forgetting that an out-of-bailiwick NS name needs its own resolution.

**Follow-up questions:** What happens if the TLD returns a referral without glue for an in-zone name server? How does resolver behaviour differ with a CNAME in the chain?



### D2: Distinguish authoritative servers, recursive resolvers, forwarders and stub resolvers. Which role should each tier in an enterprise perform?

<!-- q: new=true; section=DNS Fundamentals -->

**Answer:** The roles are different functions, and a single daemon (BIND, Unbound, Windows DNS) can hold more than one.

| Role | What it does | Cache? | Typical software |
|---|---|---|---|
| **Authoritative** | Holds zone data and answers with AA=1 for its zones. Does not resolve other names. | No (it is the source) | BIND, NSD, Knot, PowerDNS, Route 53, Windows DNS |
| **Recursive resolver** | Walks the tree from the root and caches results. | Yes | Unbound, BIND, Knot Resolver, Windows DNS |
| **Forwarder** | A resolver that sends queries it cannot answer to another resolver instead of iterating itself. | Yes | BIND `forwarders`, Windows conditional forwarder |
| **Stub resolver** | Client library that sends RD=1 to a configured resolver and has minimal or no cache. | Minimal | glibc, Windows DNS Client service |

**Architecture perspective:** keep **authoritative and recursive functions on separate servers**. A server that is both is exposed to cache poisoning of its own zones, and open recursion on an authoritative host enables amplification abuse. Typical enterprise layout: internal authoritative servers (AD DNS, Infoblox) for private zones; a **resolver tier** (anycast or load-balanced VIP) that forwards internal zones to the authoritative servers and recurses or forwards externally; external authoritative DNS hosted separately or at a provider.

**Best practices:** disable recursion on authoritative servers (`recursion no;` in BIND); restrict recursion by ACL on resolvers; use `forward only` only when you trust the upstream.

**Follow-up questions:** Why can a forwarding chain hide the real client IP from logs? When would you prefer full recursion over forwarding to a public resolver?



### D3: Describe the DNS root server system. Why are there only 13 root server names, and how does anycast change that?

<!-- q: new=true; section=DNS Fundamentals -->

**Answer:** The root zone is served under **13 root server identities** (`a.root-servers.net` to `m.root-servers.net`), operated by 12 independent organisations. The number 13 comes from the original constraint that a priming response (13 NS names with IPv4 glue) had to fit in a 512-byte UDP DNS message.

Today each identity is an **anycast** service: the same IP address is advertised by BGP from many sites. Public figures from root-servers.org show well over a thousand instances worldwide. A resolver sends a query to the root address and the routing system delivers it to the topologically nearest instance, which improves latency and spreads DDoS load.

**Architecture perspective:**

- Root hints are only a bootstrap. The resolver replaces them with the live NS set after **priming**.
- The root zone is **DNSSEC-signed**, and the root trust anchor (KSK) is what validating resolvers are configured with.
- Many resolvers use **local root** (RFC 8806): they slave the root zone and answer root referrals locally, which removes a dependency and cuts latency.
- Negative answers for junk TLDs are a large share of root traffic; resolvers using aggressive NSEC caching (RFC 8198) reduce it.

**Common mistakes:** saying there are 13 physical servers; hard-coding root addresses in firewalls (root addresses do change rarely, so use the current IANA `root.hints`).

**Follow-up questions:** What happens to resolution if all root instances are unreachable but caches are warm? What is the trust anchor and how is it rolled?



### D4: Explain delegation, glue records and lame delegation. How do you detect and fix a lame delegation?

<!-- q: new=true; section=DNS Fundamentals -->

**Answer:** **Delegation** is the parent zone publishing NS records for a child zone (the "zone cut"). The parent is not authoritative for the child's data; it only says who is. **Glue** is an A/AAAA record held in the parent for a name server whose name is *within the delegated zone* (for example `ns1.example.com` for `example.com`), so a resolver can reach it without already resolving `example.com`.

A **lame delegation** occurs when a name server listed in the parent's NS set is not authoritative for the zone: it returns REFUSED, SERVFAIL, or an answer with AA=0. Causes: server removed or reconfigured without updating the registrar, zone not loaded, typo in NS, or decommissioned IP.

**Detection:**

```
dig +norec NS example.com @a.gtld-servers.net      # what the parent says
dig +norec SOA example.com @ns1.example.net         # check AA flag and serial on each NS
dig +norec SOA example.com @ns2.example.net
```

Compare the NS set at the parent with the NS set in the child zone, and the SOA serial on every server. Tools such as DNSViz or `zonemaster` automate this.

**Impact:** resolvers retry other NS records, so lame servers cause **latency and intermittent failures** rather than a clean outage, a pattern that is hard to diagnose.

**Best practices:** update glue at the registrar when changing name server IPs; keep parent and child NS sets identical; monitor with a check that queries every NS for SOA and compares serials.

**Follow-up questions:** Why can a stale glue record cause outages even when the child zone is correct? Who is allowed to change glue?



### D5: Give a reference of the DNS record types an architect should know, including SRV, CAA, DS, DNSKEY, SVCB/HTTPS and ALIAS.

<!-- q: new=true; section=Records and Protocol -->

**Answer:**

| Type | Purpose | Notes |
|---|---|---|
| **A / AAAA** | IPv4 / IPv6 address | Multiple records give round-robin style answers |
| **CNAME** | Alias to canonical name | Cannot coexist with other data at the same name |
| **NS** | Delegates a zone / lists name servers | Parent and child both hold copies |
| **SOA** | Zone parameters (serial, refresh, retry, expire, negative TTL) | One per zone |
| **MX** | Mail exchangers with preference | Target must be a name with A/AAAA, not a CNAME |
| **PTR** | Reverse mapping | Lives under `in-addr.arpa` / `ip6.arpa` |
| **TXT** | Arbitrary text | SPF, DKIM, DMARC, domain verification |
| **SRV** | Service location: priority, weight, port, target | `_ldap._tcp.example.com`; used by AD, SIP, XMPP |
| **CAA** | Which CAs may issue certificates | Checked by CAs before issuance |
| **DNSKEY / DS / RRSIG / NSEC(3)** | DNSSEC keys, delegation signer, signatures, authenticated denial | DS lives in the parent |
| **SVCB / HTTPS** | Service binding: ALPN, port, ECH keys, IP hints (RFC 9460) | Allows HTTPS records at the apex, unlike CNAME |
| **ALIAS / ANAME** | Provider-specific apex "CNAME" | Resolved by the provider, returned as A/AAAA; not a standard RR |
| **NAPTR** | Rewrite rules | ENUM, SIP, 3GPP |

**Best practices:** use SRV where clients support it; publish CAA to limit certificate issuers; prefer HTTPS/SVCB records for modern web delivery and ECH.

**Common mistakes:** pointing MX at a CNAME; assuming ALIAS is a real record type that other resolvers understand (it is synthesised into A/AAAA by the authoritative provider).

**Follow-up questions:** How does a resolver treat an SRV record's priority and weight? What does CAA with `issuewild` control?



### D6: Explain the SOA record fields and negative caching (RFC 2308). How does the SOA minimum affect NXDOMAIN behaviour?

<!-- q: new=true; section=Records and Protocol -->

**Answer:** The SOA record carries zone-wide parameters:

| Field | Meaning |
|---|---|
| **MNAME** | Primary server name |
| **RNAME** | Admin mailbox (dots instead of @) |
| **SERIAL** | Version of the zone; secondaries compare it to decide whether to transfer |
| **REFRESH** | How often a secondary polls the primary |
| **RETRY** | Retry interval after a failed refresh |
| **EXPIRE** | How long a secondary keeps serving without contact before it stops answering |
| **MINIMUM** | Originally the default TTL; since RFC 2308 it is the **negative caching TTL** limit |

**Negative caching:** a resolver caches **NXDOMAIN** and **NODATA** responses. The TTL used is the **lower of the SOA record's own TTL and its MINIMUM field**, taken from the SOA included in the authority section of the negative response.

**Operational impact:** if a record is queried before it exists (for example when a deployment pipeline checks a hostname before creating it), the NXDOMAIN is cached for up to the SOA minimum. A new record then appears "missing" for that long even though the zone is correct.

```
dig example.com SOA +short
ns1.example.com. hostmaster.example.com. 2026120101 7200 3600 1209600 300
```

Here the negative TTL is at most 300 seconds.

**Best practices:** set negative TTL low (300 to 900 seconds) for dynamic environments; use date-based serials (`YYYYMMDDnn`); set EXPIRE to about two weeks.

**Common mistakes:** forgetting to increment the serial so secondaries never update; confusing SOA MINIMUM with the default record TTL.

**Follow-up questions:** What is the difference between NXDOMAIN and NODATA in caching? How does NSEC aggressive caching change this?



### D7: How do you use TTLs strategically for a DNS change or migration, and what are the limits of that strategy?

<!-- q: new=true; section=Records and Protocol -->

**Answer:** TTL is the maximum time a resolver may cache a record. The change window for a record is therefore bounded by its **previous TTL**, not the new one.

**Standard runbook:**

1. Inspect current TTL (`dig +noall +answer www.example.com`).
2. At least one full old TTL **before** the change, lower the TTL (for example 86400 to 300).
3. Wait for the old TTL to expire everywhere.
4. Make the change (new IP, new CNAME target).
5. Validate from several resolvers and vantage points.
6. After the new setup is stable, raise the TTL again to reduce query load.

**Limits:**

- Some resolvers and CPE devices **ignore low TTLs** or enforce minimums (a floor of 30 to 60 seconds is common; some ISPs hold longer).
- Applications cache independently: Java's `networkaddress.cache.ttl`, long-lived connection pools, and browsers (Chrome caches for about a minute).
- Negative caching (D6) can pin a stale NXDOMAIN.
- Records in a chain (CNAME to CNAME) are each cached with their own TTL.
- Very low TTLs raise query volume and make you more dependent on authoritative availability.

**Architecture perspective:** for planned cutovers use low TTL plus **parallel running** (both old and new endpoints active) so stragglers still work. For failover, DNS is a slow lever: pair it with a load balancer or anycast for fast failover.

**Follow-up questions:** Why can clients still hit the old IP hours after TTL expiry? How does serve-stale (RFC 8767) interact with TTLs?



### D8: Why can't a CNAME exist at the zone apex, and how do ALIAS/ANAME and CNAME flattening solve it?

<!-- q: new=true; section=Records and Protocol -->

**Answer:** A **CNAME** says "this name is an alias for another name, look up everything there". Per RFC 1034/2181, if a CNAME exists at a name, **no other record types may coexist** at that name. The zone apex must hold **SOA and NS** (and usually MX, TXT, DNSKEY), so a CNAME at the apex is illegal and breaks mail and DNSSEC.

**Workarounds:**

| Technique | How it works | Caveat |
|---|---|---|
| **ALIAS / ANAME** (provider feature) | Authoritative server resolves the target itself and returns A/AAAA at the apex | Proprietary; answer may differ from what the target's own DNS would give (geo/CDN steering based on the provider's location, not the user's) |
| **CNAME flattening** (for example Cloudflare) | Same idea; provider follows the CNAME chain and returns the final addresses | Same steering caveat; TTL is set by the provider |
| **HTTPS/SVCB record** (RFC 9460) | Standards-based alias mode at the apex for HTTPS service | Needs client support |
| **Redirect from apex** | Point apex to a small web service that redirects to `www` | Extra hop |
| **Route 53 Alias** | AWS-specific; points to ELB, CloudFront, S3 etc., free of query charge | AWS targets only |

**Common mistakes:** putting a CNAME on a name that also needs MX or TXT (for example `mail.example.com` with a TXT verification record); creating CNAME chains that exceed resolver limits; forgetting that flattened answers lose the CDN's ECS-based steering.

**Follow-up questions:** What happens to DNSSEC when a provider synthesises apex answers? Can an NS record point to a CNAME?



### D9: Interpret the DNS header flags (AA, TC, RD, RA, AD, CD) and the RCODEs NOERROR, NODATA, NXDOMAIN, SERVFAIL and REFUSED.

<!-- q: new=true; section=Records and Protocol -->

**Answer:**

| Flag | Meaning |
|---|---|
| **QR** | 0 query, 1 response |
| **AA** | Answer is from an authoritative server |
| **TC** | Truncated: response did not fit, retry over TCP |
| **RD** | Recursion desired (set by client) |
| **RA** | Recursion available (set by resolver) |
| **AD** | Authenticated Data: the resolver validated DNSSEC for this answer |
| **CD** | Checking Disabled: client asks the resolver to skip validation and return data anyway |

| RCODE | Meaning | Typical cause |
|---|---|---|
| **NOERROR** (0) | Query succeeded; answer section may be empty (**NODATA**: name exists but not that type) | Asking for AAAA on an IPv4-only host |
| **NXDOMAIN** (3) | Name does not exist | Typo, record not created, expired domain |
| **SERVFAIL** (2) | Server failed to answer | Upstream unreachable, **DNSSEC validation failure**, lame delegation, broken zone |
| **REFUSED** (5) | Server refuses by policy | Recursion not allowed for your IP, zone transfer ACL, wrong server |
| **FORMERR** (1) | Malformed query | EDNS issues, middlebox mangling |

**Troubleshooting insight:**

- **NOERROR with no answer** is not an error; it is the signal that the name exists. Many clients wrongly treat it like NXDOMAIN, causing "IPv6 broken" symptoms.
- SERVFAIL plus `dig +cd` succeeding is the classic proof that **DNSSEC validation** is the cause.
- REFUSED from a resolver usually means your source IP is outside its ACL (often after an IP change or NAT).

**Follow-up questions:** How can NXDOMAIN hijacking by ISPs be detected? Why does a resolver not set AA when answering from cache?



### D10: Explain DNS transport: UDP vs TCP, EDNS0, the 1232-byte DNS Flag Day recommendation, truncation and fragmentation.

<!-- q: new=true; section=Records and Protocol -->

**Answer:** DNS uses **UDP/53** by default and falls back to **TCP/53** when a response is truncated, for zone transfers, and increasingly by design (DoT uses TCP/853). The original UDP limit was **512 bytes**. **EDNS0** (RFC 6891) adds an OPT pseudo-record in which the client advertises the UDP payload size it can receive, enabling larger answers (DNSSEC, many records, SVCB).

**Problem:** responses larger than the path MTU become **IP fragments**. Fragments are frequently dropped by firewalls, load balancers and NAT devices, and fragmentation is an attack vector for cache poisoning. The result is timeouts that look like "DNS is flaky".

**DNS Flag Day 2020:** the community recommended an EDNS buffer size of **1232 bytes** (fits in a 1280-byte IPv6 minimum MTU after headers), so resolvers and servers avoid fragmentation. When a response is larger, the server sets **TC=1** and the client retries over **TCP**.

```
dig +bufsize=1232 +ignore example.com DNSKEY    # +ignore: do not auto-retry over TCP
dig +tcp example.com DNSKEY                     # force TCP
```

**Architecture perspective:** firewalls must allow **TCP/53** (not only UDP/53) between resolvers and authoritative servers and to clients. TCP is required for large DNSSEC responses, and DoT clients use 853. Size resolver and load balancer connection tables for TCP load.

**Common mistakes:** "DNS is UDP only" rules on perimeter firewalls; DNS inspection devices that drop EDNS or option codes; setting a large `edns-udp-size` that triggers fragment loss.

**Follow-up questions:** How would you prove a path drops fragments? What does `+bufsize=512` reveal about a firewall?



### D11: How do AXFR, IXFR, NOTIFY and TSIG work together for zone transfers, and how do you secure them?

<!-- q: new=true; section=Records and Protocol -->

**Answer:** A primary (master) server holds the writable zone; secondaries (slaves) copy it.

- **NOTIFY** (RFC 1996): the primary tells secondaries the zone changed, so they query the SOA immediately instead of waiting for REFRESH.
- **IXFR** (RFC 1995): incremental transfer of only the changes between serials. Falls back to AXFR when history is unavailable.
- **AXFR** (RFC 5936): full zone transfer over **TCP/53**.
- **TSIG** (RFC 8945): HMAC-signed transactions using a shared secret, authenticating the transfer request and response.

**BIND example:**

```
key "xfer-key" { algorithm hmac-sha256; secret "base64secret=="; };

zone "example.com" {
    type primary;
    file "example.com.zone";
    allow-transfer { key xfer-key; };
    also-notify { 192.0.2.53; };
    notify yes;
};
```

On the secondary: `type secondary; primaries { 192.0.2.1 key xfer-key; };`.

**Security considerations:** an open AXFR hands an attacker the complete host inventory. Restrict by **ACL and TSIG**, not by IP alone (IPs can be spoofed over UDP triggers). Consider **XoT** (zone transfer over TLS, RFC 9103) to protect confidentiality. Use hidden primaries so only secondaries are exposed.

**Troubleshooting:** secondary not updating: check serial increment, NOTIFY reaching the secondary (UDP), TCP/53 reachability, clock skew for TSIG (`BADTIME`), and key name/algorithm mismatches (`BADKEY`, `BADSIG`).

```
dig @192.0.2.1 example.com AXFR -k xfer.key
```

**Follow-up questions:** Why do you want a hidden primary? What happens when EXPIRE passes without contact?



### D12: How does reverse DNS work, and what is classless in-addr.arpa delegation (RFC 2317)?

<!-- q: new=true; section=Records and Protocol -->

**Answer:** Reverse lookups map an IP to a name using **PTR** records under `in-addr.arpa` (IPv4) and `ip6.arpa` (IPv6). The address octets are reversed: `192.0.2.10` becomes `10.2.0.192.in-addr.arpa`. IPv6 uses reversed **nibbles**: `2001:db8::1` becomes `1.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6.arpa`.

```
dig -x 192.0.2.10 +short
dig -x 2001:db8::1
```

**Delegation by the address owner:** the RIR or ISP delegates the reverse zone for allocated blocks. For a /24 or larger this is simple: delegate `2.0.192.in-addr.arpa` to your servers.

**Classless delegation (RFC 2317):** for blocks smaller than /24 (say a /28), the parent /24 owner cannot delegate on a non-octet boundary. The parent publishes a **CNAME** for each address into a child zone with a name like `0/28.2.0.192.in-addr.arpa`, and delegates that zone with NS records:

```
; in parent zone 2.0.192.in-addr.arpa
0/28   NS    ns1.customer.example.
1      CNAME 1.0/28.2.0.192.in-addr.arpa.
2      CNAME 2.0/28.2.0.192.in-addr.arpa.
```

**Why it matters:**

- Mail servers use **forward-confirmed reverse DNS (FCrDNS)**: the PTR must resolve back to the same IP, otherwise mail is often rejected.
- Logs, `traceroute` and SIEM enrichment become readable.
- Some SSH/NFS/Kerberos configurations require working reverse lookups; missing PTR causes login delays.

**Best practices:** automate PTR creation from IPAM/DHCP; keep forward and reverse consistent; allow reverse zones to be queried from monitoring tools.

**Follow-up questions:** Who can create PTR records for a cloud-provider public IP? How does Windows DNS auto-create PTRs?



### D13: Show mastery of dig: +trace, +norec, +short, +dnssec, +tcp, @server and -x, and how to read the output.

<!-- q: new=true; section=dig and Operations -->

**Answer:** `dig` is the reference diagnostic tool because it shows the raw protocol exchange.

| Option | Use |
|---|---|
| `@server` | Query a specific server, bypassing the system resolver |
| `+trace` | Iterate from the root yourself, showing every referral |
| `+norec` | Clear RD: ask a server for what it knows without recursion (tests cache or authoritative status) |
| `+short` | Answer data only (scripts) |
| `+dnssec` | Set the DO bit and show RRSIGs |
| `+cd` | Set CD: skip validation (isolates DNSSEC failures) |
| `+tcp` | Force TCP |
| `+bufsize=N` / `+noedns` | Control EDNS (find MTU/middlebox problems) |
| `+subnet=1.2.3.0/24` | Send EDNS Client Subnet to test geo steering |
| `-x ip` | Reverse lookup |
| `+nssearch` | Query SOA from every authoritative server to compare serials |
| `+noall +answer +stats` | Compact output with query time and server |

**Reading the output:**

```
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 4711
;; flags: qr rd ra ad; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1
www.example.com. 300 IN A 192.0.2.10
;; Query time: 23 msec
;; SERVER: 10.0.0.53#53(10.0.0.53) (UDP)
```

- `status` is the RCODE; `flags` show **aa/ra/ad/tc**.
- The TTL (300) on a cached answer **counts down**; on an authoritative answer it stays at the configured value, which tells you whether you are talking to cache or source.
- `SERVER` confirms which resolver actually answered.
- `Query time` near 0 msec with a high count-down TTL means a cache hit.

**Scenario:** compare `dig @10.0.0.53 name` and `dig @8.8.8.8 name` to determine whether a failure is local or global; use `+norec` against the authoritative server to compare with the resolver's cached copy.

**Follow-up questions:** How does `dig +trace` differ from asking your recursive resolver? Why might `+trace` succeed when normal queries fail?



### D14: Which operational commands should an engineer know for BIND and Unbound (config checks, reloads, cache inspection and flush)?

<!-- q: new=true; section=dig and Operations -->

**Answer:**

**BIND 9**

```
named-checkconf -z /etc/bind/named.conf         # syntax check; -z also loads zones
named-checkzone example.com /var/lib/bind/example.com.zone
rndc reload                    # reload config and changed zones
rndc reload example.com        # reload one zone
rndc status                    # version, uptime, zone counts
rndc flush                     # flush whole resolver cache
rndc flushname www.example.com # flush one name
rndc dumpdb -cache             # write cache to named_dump.db for inspection
rndc querylog on               # toggle query logging
rndc retransfer example.com    # force secondary to re-fetch zone
rndc zonestatus example.com    # serial, loaded time, next refresh
```

**Unbound**

```
unbound-checkconf
unbound-control reload
unbound-control flush www.example.com       # one name
unbound-control flush_zone example.com      # whole zone from cache
unbound-control dump_cache > cache.txt
unbound-control stats_noreset               # counters: cache hits, misses, requestlist
unbound-control list_forwards
```

**Operational guidance:**

- Always run the checker before reload; a bad zone file results in the old zone being retained in BIND but a typo in `named.conf` stops the daemon on restart.
- Flushing a cache causes a **query storm** to upstream and a latency spike; flush a name, not everything.
- Keep `rndc`/`unbound-control` access on loopback or with keys; both are administrative control channels.
- Enable **query logging** only temporarily on busy resolvers (it is expensive); use dnstap for production telemetry.

**Common mistakes:** forgetting to bump the SOA serial after an edit (secondaries do not update); editing a dynamic zone file by hand while named is running (use `rndc freeze` / `rndc thaw`).

**Follow-up questions:** How would you safely roll a config change across a fleet of resolvers behind a VIP? What is dnstap?



### D15: Explain the DNSSEC chain of trust: DNSKEY, RRSIG, DS, KSK vs ZSK and how a validating resolver verifies an answer.

<!-- q: new=true; section=DNSSEC -->

**Answer:** **DNSSEC** adds origin authentication and integrity to DNS data (not confidentiality). Each signed zone holds:

- **DNSKEY** records: the public keys. The **KSK** (key signing key) signs the DNSKEY RRset; the **ZSK** (zone signing key) signs all other RRsets. (Many modern deployments use a single combined key per zone with CSK.)
- **RRSIG**: a signature over each RRset, with inception and expiration times.
- **DS** (delegation signer): a hash of the child's KSK, stored in the **parent** zone and signed by the parent.

**Validation path for `www.example.com A`:**

1. The resolver holds the **trust anchor** (root KSK).
2. Root DNSKEY validates with the trust anchor; the root signs the `com.` **DS**.
3. `com.` DNSKEY must match that DS; `com.` signs the `example.com.` DS.
4. `example.com.` DNSKEY matches that DS; the ZSK validates the RRSIG over the A record.
5. If every link verifies, the resolver sets **AD=1** in its response.

```
dig +dnssec example.com A
dig example.com DS @a.gtld-servers.net
delv example.com A +rtrace
```

**Failure behaviour:** if validation fails the resolver returns **SERVFAIL** (not the data). With `+cd` the client can still obtain the data for diagnosis.

**Architecture perspective:** DNSSEC protects against spoofed responses and poisoning but does not encrypt queries (DoT/DoH do that) and does not protect the last hop between stub and resolver unless the stub validates.

**Follow-up questions:** Why separate KSK and ZSK? What happens if the DS at the parent does not match the child's KSK?



### D16: How do NSEC and NSEC3 prove non-existence, and how are DNSSEC keys rolled over safely?

<!-- q: new=true; section=DNSSEC -->

**Answer:** A signed zone cannot sign "nothing", so it uses **authenticated denial of existence**.

- **NSEC:** each name points to the next name in canonical order and lists the types present. A signed NSEC proves no name exists in between. Downside: **zone walking**, since an attacker can enumerate the whole zone by following the chain.
- **NSEC3:** uses salted, iterated **hashes** of names so the chain is over hashes. Makes enumeration harder (offline dictionary attacks remain possible) and supports **opt-out** for large delegation-heavy zones such as TLDs. Current guidance (RFC 9276) is **0 additional iterations and an empty/short salt**, because high iterations cost CPU for validators and add little protection.
- **Compact denial / online signing** (NSEC with black lies) is used by some providers to reduce exposure and size.

**Key rollover:**

| Key | Method | Notes |
|---|---|---|
| **ZSK** | **Pre-publish** or double-signature: publish new key, wait for caches (DNSKEY TTL), switch signing, retire old key after RRSIG TTLs expire | Frequent, automated, invisible to the parent |
| **KSK** | **Double-DS**: publish new DS at the parent, wait for parent TTL, then roll DNSKEY | Needs parent interaction (registrar), planned carefully; automate with **CDS/CDNSKEY** (RFC 7344/8078) where the parent supports it |

**Common mistakes:** removing the old DS before the new one has propagated; letting RRSIGs **expire** because the signer stopped running; moving DNS provider without handling DS (see D33).

**Follow-up questions:** Why does a signature have a validity window? What is the root KSK rollover and how do resolvers learn the new anchor (RFC 5011)?



### D17: A domain suddenly returns SERVFAIL on validating resolvers but works elsewhere. How do you troubleshoot DNSSEC failures?

<!-- q: new=true; section=DNSSEC -->

**Answer:** SERVFAIL on some resolvers (those that validate, such as 1.1.1.1, 8.8.8.8, Unbound or BIND with validation) but not on others (non-validating ISP resolvers) is the signature of a **DNSSEC problem**.

**Methodology:**

1. Reproduce and isolate: `dig example.com A @8.8.8.8` returns SERVFAIL.
2. Bypass validation: `dig +cd example.com A @8.8.8.8`. If this works, validation is the cause.
3. See why: `delv example.com A +rtrace +vtrace`, or `dnsviz probe example.com | dnsviz graph`. Look for the broken link in the chain.
4. Check the typical causes:

| Symptom | Cause |
|---|---|
| RRSIG expired / not yet valid | Signer stopped, or clock skew on the signing server |
| DS at parent does not match any DNSKEY | KSK changed without updating DS, or provider migration without DS removal |
| Missing RRSIG / DNSKEY | Secondary server serving unsigned zone, or inconsistent signed data between servers |
| Wrong algorithm in DS | Unsupported algorithm or digest mismatch |
| NSEC/NSEC3 denial invalid | Bad signer config; stale NSEC3 chain |
| Inconsistent answers across anycast/nameservers | One NS has an older signed copy |

5. Fix at the source: re-sign the zone, publish the correct DS at the registrar, or temporarily **remove the DS** (and wait for the parent TTL) to return the domain to "insecure" state during an incident.

```
dig example.com DS +short          # parent view
dig example.com DNSKEY +short      # child view
dig +dnssec +multi example.com A   # inspect RRSIG validity dates
```

**Scenario:** after changing DNS provider, only users on validating resolvers lose the site: the old DS is still at the registrar and points to the old provider's key. Fix: remove or replace the DS.

**Best practices:** monitor RRSIG expiry days ahead; alert on DS/DNSKEY mismatch; test changes against a validating resolver.

**Follow-up questions:** Is it safe to set a negative trust anchor (NTA)? What does NTA do and for how long?



### D18: Explain DNS cache poisoning and the Kaminsky attack. What mitigations are used today?

<!-- q: new=true; section=DNS Security -->

**Answer:** **Cache poisoning** inserts forged records into a resolver's cache so users are directed to attacker-controlled addresses. The attacker races to answer a resolver's outstanding query before the legitimate server, guessing the values that identify the transaction: the **16-bit transaction ID**, the **source port**, and the query name.

**Kaminsky attack (2008):** instead of waiting for one specific name's TTL to expire, the attacker queries random non-existent subdomains (`a1.example.com`, `a2.example.com`...). Each query creates a new race, and the forged response includes **extra records in the authority/additional section** (NS and glue for `example.com` pointing to the attacker's server). A single successful guess poisons the **delegation** and takes over the whole domain.

**Mitigations:**

| Control | Effect |
|---|---|
| **Source port randomisation** | Adds about 16 bits of entropy (total about 32 bits) |
| **0x20 encoding** | Randomises letter case in the query name; the response must echo it |
| **Bailiwick checking** | Ignore records outside the queried zone's authority |
| **DNS cookies (RFC 7873)** | Lightweight client/server authentication |
| **DNSSEC validation** | Cryptographic fix: forged data fails validation |
| **DoT/DoH/TCP upstream** | Off-path attacker cannot inject |
| **Limit fragments / EDNS 1232** | Blocks fragmentation-based poisoning |
| **Rate limiting and monitoring** | Detects bursts of NXDOMAIN to one zone |

**Common mistakes:** firewalls/NAT devices that rewrite source ports to sequential values undo port randomisation; resolvers behind a **port-restricted** NAT lose entropy.

**Follow-up questions:** What is the SAD DNS attack (2020) and how does it use ICMP rate limiting? Why does DNSSEC not help for unsigned zones?



### D19: How are open resolvers and authoritative servers abused for DNS amplification DDoS, and how do you defend against it?

<!-- q: new=true; section=DNS Security -->

**Answer:** In a **reflection/amplification** attack, the attacker sends small UDP queries with a **spoofed source IP (the victim)** to many DNS servers. Each server sends a much larger response to the victim. Queries such as `ANY`, DNSKEY or large TXT records give amplification factors of tens of times; botnets plus thousands of open servers produce hundreds of Gbps.

**Defences by role:**

| Where | Control |
|---|---|
| **Network edge (everyone)** | **BCP 38 / uRPF**: drop packets with spoofed source addresses at ingress; the root fix |
| **Resolver operator** | Never run an **open resolver**: restrict recursion to your own prefixes (`allow-recursion`, ACLs); check with tools such as openresolver tests |
| **Authoritative operator** | **Response Rate Limiting (RRL)**: slip responses (TC=1) or drop identical responses to the same /24 beyond a threshold; minimise ANY responses (RFC 8482 allows a minimal answer); anycast capacity; scrubbing providers |
| **Victim** | Upstream scrubbing, BGP **Flowspec** or RTBH, drop UDP/53 source-port traffic that you did not solicit |

**BIND RRL example:**

```
options {
    rate-limit { responses-per-second 10; window 5; slip 2; };
    minimal-responses yes;
};
```

**Detection:** large outbound UDP/53 volume with low query diversity; spikes in `ANY` or DNSSEC type queries; source IPs that do not belong to your user base.

**Architecture perspective:** authoritative DNS for important zones should sit behind **anycast with DDoS mitigation**, and critical zones should use more than one provider (D32).

**Follow-up questions:** Why does RRL "slip" some responses instead of dropping all? How does DNSSEC increase amplification potential?



### D20: How do attackers abuse DNS for tunnelling, C2 and exfiltration, and how do you detect and block it (including DGAs)?

<!-- q: new=true; section=DNS Security -->

**Answer:** DNS is allowed almost everywhere, so it is an attractive covert channel. In **DNS tunnelling** (iodine, dnscat2, Cobalt Strike DNS beacons) data is encoded into the labels of queries (`<base32-data>.tunnel.attacker.com`) and returned in TXT, CNAME, NULL or A/AAAA answers. The attacker controls the authoritative server for `attacker.com`, so any recursive resolver relays the traffic.

**Indicators:**

- Very long or high-entropy labels; many unique subdomains under one parent (high **cardinality**).
- Heavy use of **TXT, NULL, CNAME** query types and unusually large responses.
- Regular beaconing intervals; high query volume from a single host to one domain.
- **Newly registered or newly observed domains**; low-reputation TLDs.
- **DGA** (domain generation algorithm) malware: bursts of NXDOMAIN for random-looking names as the bot searches for its live C2 domain.

**Controls:**

| Layer | Control |
|---|---|
| **Policy** | Force all clients through corporate resolvers; block outbound UDP/TCP 53 and DoT (853) to the internet; control DoH (D22) |
| **Protective DNS / DNS security** | Palo Alto **DNS Security** (cloud-delivered DGA and tunnelling analytics, DNS sinkhole action), Zscaler **DNS Control** and tunnelling detection, Cisco Umbrella style services |
| **RPZ / sinkholing** | Return a controlled answer for known-bad domains and log the infected host (D21) |
| **Analytics** | SIEM rules on query length, entropy, unique-subdomain counts, NXDOMAIN ratio per host |
| **Egress** | Alert on workstations talking to external resolvers directly |

**Common mistakes:** only logging at the resolver without client identity (NAT/forwarder hides the source); allowing outbound 53 to any server "for convenience".

**Follow-up questions:** How would you tune an alert to avoid false positives from CDNs and security products that use long DNS labels? Why do sinkholes need log review?



### D21: What are RPZ (Response Policy Zones) and DNS sinkholing, and how would you deploy them?

<!-- q: new=true; section=DNS Security -->

**Answer:** **RPZ** is a resolver feature that applies policy to DNS answers by loading a specially formatted zone (the policy zone), often fed from threat-intelligence providers. When a client query matches a rule, the resolver rewrites the response instead of returning the real data. It is supported in BIND, Unbound, Knot Resolver, PowerDNS Recursor and Infoblox.

**Triggers and actions:**

| Trigger | Matches |
|---|---|
| QNAME | Queried domain (`badsite.example`) |
| Response IP | Addresses in the answer |
| NSDNAME / NSIP | The authoritative name server of the domain |
| Client IP | Source of the query |

| Action | Result |
|---|---|
| **NXDOMAIN** | Pretend the name does not exist |
| **NODATA** | Empty answer |
| **PASSTHRU** | Whitelist (override block) |
| **Local data / CNAME** | Redirect to a **sinkhole** or block page |

**BIND example:**

```
options { response-policy { zone "rpz.local"; } break-dnssec yes; };
zone "rpz.local" { type primary; file "rpz.local.zone"; };

; rpz.local.zone
malware.example.com    CNAME .          ; NXDOMAIN
tracker.example.net    A 10.9.9.9       ; sinkhole
```

**Sinkholing:** return an internal IP where a listener logs the connection. The log identifies **infected clients** (for example, a laptop trying to reach a C2 domain), which a plain NXDOMAIN would hide.

**Architecture perspective:** deploy on the corporate recursive tier, not at authoritative servers. Subscribe to reputable feeds, use a **PASSTHRU allow list** with change control, and monitor false positives. Palo Alto firewalls provide a **DNS sinkhole** action on the Anti-Spyware profile that works the same way for traffic passing through them.

**Common mistakes:** RPZ `break-dnssec` implications for validating clients (rewritten answers fail validation on clients that validate themselves); not controlling DoH/DoT bypass; forwarding to a public resolver that skips the policy.

**Follow-up questions:** How does RPZ differ from firewall URL filtering? Why does a sinkhole IP need to be reachable from all VLANs?



### D22: Compare DoT, DoH and DoQ. What are the enterprise implications and how do you control encrypted DNS?

<!-- q: new=true; section=DNS Security -->

**Answer:**

| Protocol | Transport | Port | Notes |
|---|---|---|---|
| **DoT** (RFC 7858) | TLS over TCP | 853 | Easy to identify and block by port |
| **DoH** (RFC 8484) | HTTPS (HTTP/2 or 3) | 443 | Blends with web traffic; browser-integrated |
| **DoQ** (RFC 9250) | QUIC | UDP 853 | Low latency, less head-of-line blocking |

They encrypt the **stub-to-resolver** (or resolver-to-upstream) hop, protecting against eavesdropping and manipulation, but they **do not validate** data (DNSSEC does that) and they move the trust to the chosen resolver.

**Enterprise problem:** browsers (Firefox, Chrome) and operating systems can send DNS to a public DoH resolver, **bypassing corporate resolvers**, split-horizon zones, RPZ, logging and filtering. Internal names stop resolving and malware can hide C2 inside DoH.

**Control options:**

1. Provide an **internal DoT/DoH resolver** so privacy and policy coexist.
2. Use browser policy (Chrome `DnsOverHttpsMode`, Firefox `network.trr.mode` through enterprise policy) to disable or point DoH at the corporate resolver. Firefox also honours the **canary domain** `use-application-dns.net`: returning NXDOMAIN signals "disable DoH by default".
3. Block known DoH endpoints with **URL/App-ID categories**: Palo Alto App-ID (`dns-over-https`, SSL decryption required to identify some), Zscaler URL/Cloud App control and DNS Control with DoH detection, secure web gateway lists.
4. Block TCP/UDP 853 outbound except to approved resolvers.
5. Use TLS inspection where policy allows to identify DoH in HTTPS.

**Architecture perspective:** blocking by IP list is a moving target; combine **policy on endpoints** with **egress control** and visibility.

**Follow-up questions:** Does DoH remove the need for DNSSEC? What is Oblivious DoH?



### D23: What are DNS rebinding and dangling DNS records (subdomain takeover), and how do you prevent them?

<!-- q: new=true; section=DNS Security -->

**Answer:**

**DNS rebinding:** an attacker's domain first resolves to the attacker's server (loading malicious JavaScript in the victim's browser), then the DNS answer changes (low TTL) to an internal address such as `192.168.1.1` or `127.0.0.1`. The browser still considers the origin to be the same hostname, so the script can read responses from internal devices, bypassing the same-origin policy.

*Mitigations:* resolver-level **rebinding protection** that drops public-name answers containing RFC 1918/loopback addresses (`private-address` in Unbound, `stop-dns-rebind` in dnsmasq, firewall DNS rules); require **Host header validation** and authentication on internal admin interfaces; browser Private Network Access restrictions; use HTTPS and authentication on internal services.

**Dangling DNS / subdomain takeover:** a record such as `app.example.com CNAME example.azurewebsites.net` remains after the cloud resource is deleted. An attacker claims the unclaimed resource name and now controls content on `app.example.com`, enabling phishing, cookie theft and bypassing CSP/CORS trust.

*Prevention:*

- Lifecycle process: **delete DNS records before or with** decommissioning resources.
- Inventory and scan DNS for CNAMEs pointing to unclaimed cloud services (S3, Azure, GitHub Pages, Heroku, Elastic Beanstalk). Cloud provider features such as Azure domain verification and AWS "alias" with ownership checks reduce risk.
- Use infrastructure as code so DNS and resources are created and destroyed together.
- Avoid wildcard CNAMEs to third parties.

**Scenario:** a security review finds 40 stale CNAMEs: triage by target type, remove the unused, add automated checks to CI and an owner tag for each record.

**Follow-up questions:** Can NS records be dangling too? What is the risk of a delegated subdomain whose name server domain expired?



### D24: How do you secure dynamic DNS updates (DDNS) with TSIG, GSS-TSIG and secure updates in Active Directory?

<!-- q: new=true; section=DNS Security -->

**Answer:** **Dynamic updates** (RFC 2136) let clients and DHCP servers add and remove records automatically. Unauthenticated updates are dangerous: anyone able to reach the server could overwrite records and redirect traffic or hijack names.

**Authentication options:**

| Method | Use |
|---|---|
| **TSIG** (RFC 8945) | Shared-secret HMAC signatures on update messages; common between DHCP servers and BIND |
| **GSS-TSIG** (RFC 3645) | Kerberos-based; used by Windows clients and Active Directory-integrated zones |
| **SIG(0)** | Public-key signed updates (rare) |
| **ACL by IP** | Weak: spoofable and not per-name |

**BIND:**

```
zone "corp.example.com" {
    type primary;
    file "corp.example.com.zone";
    update-policy {
        grant dhcp-key zonesub ANY;
        grant EXAMPLE.COM ms-self * A AAAA;   # GSS-TSIG self-update
    };
};
```

**Active Directory:** set zones to **Secure only** dynamic updates. A computer can only modify its own record; the creator owns the record (ACL on the object), which prevents another machine overwriting it. Avoid "Nonsecure and secure". Use a dedicated **DHCP credential** (a low-privilege account) for DHCP-registered records so stale records do not become unwritable, and enable **aging and scavenging** (D27) to clean old ones.

**Security issues:**

- **Name squatting:** an attacker registers `wpad.corp.example.com` or an existing server name before the owner. Block the **GlobalQueryBlockList** (WPAD, ISATAP) on Windows DNS.
- Stale records cause wrong answers after IP reuse.

**Follow-up questions:** Why does `ms-self` limit damage from a compromised host? How do you handle records owned by decommissioned machines?



### D25: Explain split-horizon (split-brain) DNS. How do you implement it with BIND views and in cloud environments?

<!-- q: new=true; section=Enterprise Design -->

**Answer:** **Split-horizon DNS** returns different answers for the same name depending on who asks, usually internal clients getting private addresses and internet clients getting public ones (or nothing). It keeps internal topology out of public DNS and lets internal users reach services directly instead of hairpinning through the internet edge.

**Implementation options:**

| Approach | How it works |
|---|---|
| **Separate namespaces** | Internal zone `corp.example.com`, public zone `example.com`; no overlap, simplest and least error-prone |
| **Same name, two servers** | Internal resolvers hold an internal copy of `example.com`; public authoritative servers hold the external copy |
| **BIND views** | One server, `match-clients` selects the view, each view has its own zone data |
| **Cloud private zones** | Route 53 private hosted zone, Azure Private DNS zone or Cloud DNS private zone with the same name as the public zone, visible only to attached VPCs/VNets |

**BIND views:**

```
acl "internal" { 10.0.0.0/8; 172.16.0.0/12; };

view "internal" {
    match-clients { internal; };
    recursion yes;
    zone "example.com" { type primary; file "internal/example.com.zone"; };
};

view "external" {
    match-clients { any; };
    recursion no;
    zone "example.com" { type primary; file "external/example.com.zone"; };
};
```

Once you use `view`, **every** zone must live inside a view, and views are evaluated top-down, first match wins.

**Common mistakes:**

- **Shadowing:** the internal zone is a complete copy, so any record added only to the public zone (a new SaaS CNAME, for example) is invisible internally. Automate synchronisation or avoid the same-name design.
- Remote or VPN users fall into the wrong view because the match uses the resolver's source IP.
- Public cloud private zones with the same name override public resolution inside the VPC for **all** names in that zone.

**Follow-up questions:** How do you keep two zone copies consistent? What breaks when a laptop moves between office and home?



### D26: Compare conditional forwarders, stub zones, secondary zones and delegation. When would you use each?

<!-- q: new=true; section=Enterprise Design -->

**Answer:** All four make a resolver able to answer for a namespace it does not host, but they differ in how they find the servers and how much they depend on the other side.

| Mechanism | What is stored | Resolution behaviour | Best for |
|---|---|---|---|
| **Conditional forwarder** | A fixed list of IPs for a domain | Sends the query (recursion desired) to those IPs | Partner/Cloud namespaces with stable resolver IPs |
| **Stub zone** | NS (and glue) records copied from the remote zone, refreshed from its SOA | Iterative query to current NS set | Remote zones whose server IPs change, within a routable network |
| **Secondary zone** | Full copy via AXFR/IXFR | Answers locally | Resilience, low latency, tolerance of link loss |
| **Delegation** | NS records in the parent | Normal iterative resolution | Namespaces you own, hierarchically |

**Notes:**

- A stub zone needs the resolver to reach the remote **authoritative** servers directly (UDP/TCP 53). A forwarder only needs to reach the forwarding target, which does its own recursion.
- Forwarders mask resolver failure modes: if the target is down, answers fail even though authoritative servers are up. Use at least two targets in different failure domains.
- Windows Server examples:

```
Add-DnsServerConditionalForwarderZone -Name "partner.example.net" -MasterServers 10.20.0.53,10.20.1.53 -ReplicationScope Forest
Add-DnsServerStubZone -Name "branch.corp.example.com" -MasterServers 10.30.0.53 -ReplicationScope Domain
```

- BIND stub zone:

```
zone "remote.example.org" { type stub; primaries { 192.0.2.53; }; file "stub/remote.example.org"; };
```

**Design considerations:** forwarding loops (A forwards to B which forwards back to A) cause timeouts, so document the namespace ownership map. Conditional forwarders for a zone take precedence over a general forwarder.

**Follow-up questions:** What happens to a stub zone when the remote SOA is unreachable? Why might a secondary be preferred over a forwarder for a mission-critical namespace?



### D27: How does Active Directory depend on DNS? Explain the SRV records, how clients locate domain controllers and how you troubleshoot it.

<!-- q: new=true; section=Enterprise Design -->

**Answer:** Active Directory uses DNS, not NetBIOS, as its **locator service**. Domain controllers register **SRV** records, and clients (the DC Locator process) query them to find LDAP, Kerberos and Global Catalog servers in their own AD site first.

**Key records (under `_msdcs` and the domain zone):**

| Record | Purpose |
|---|---|
| `_ldap._tcp.dc._msdcs.<domain>` | Domain controllers |
| `_ldap._tcp.<site>._sites.dc._msdcs.<domain>` | DCs in a specific site (site-aware lookup) |
| `_kerberos._tcp.dc._msdcs.<domain>` | KDCs |
| `_gc._tcp.<forest-root>` | Global Catalog servers |
| `<GUID>._msdcs.<forest-root>` CNAME | Replication partner lookup |

The **Netlogon** service writes these from `%SystemRoot%\System32\Config\netlogon.dns`. Clients must use a DNS server that hosts or can resolve the AD zones, never a public resolver alone.

**Troubleshooting:**

```
nslookup -type=SRV _ldap._tcp.dc._msdcs.corp.example.com
nltest /dsgetdc:corp.example.com
dcdiag /test:dns /v
ipconfig /registerdns          # on the client
nltest /dsregdns               # on the DC: re-register SRV records
```

**Aging and scavenging:** stale dynamic records accumulate. Scavenging removes them after the **no-refresh** (default 7 days) plus **refresh** (default 7 days) intervals.

```
Set-DnsServerScavenging -ScavengingState $true -ScavengingInterval 7.00:00:00
Set-DnsServerZoneAging -Name corp.example.com -Aging $true
```

Enable it on one server only, and be careful with statically-created records (they are excluded unless a timestamp is set).

**Common mistakes:** pointing DCs' own NIC DNS only to themselves during a split replication, putting the ISP resolver as an alternate DNS on domain members (causes intermittent login failures), and forgetting AD site subnets so clients select a remote DC.

**Follow-up questions:** Why do domain-join failures often turn out to be DNS? How does the DC Locator handle a DC that is down?



### D28: How do you design anycast DNS, for both recursive resolvers and authoritative servers?

<!-- q: new=true; section=Enterprise Design -->

**Answer:** **Anycast** advertises the same service IP (usually a /32 or /128) from multiple nodes using BGP or OSPF. Routing delivers each query to the topologically nearest healthy node. It provides low latency, horizontal scale and fast failover for DNS, which is mostly stateless UDP.

**Architecture perspective:**

- Each node runs the DNS daemon and a **routing daemon** (FRR, BIRD or ExaBGP) that announces the service IP.
- A **health-check script** withdraws the route if the local DNS process stops answering a real test query (not just if the port is open). This prevents blackholing.
- Upstream routers use **ECMP** across nodes in the same site. Use per-flow hashing and, where supported, resilient hashing so node changes disturb few flows.
- Use a management unicast address on each node for monitoring, because the anycast address cannot tell you which node answered. Enable **NSID** (RFC 5001) or `hostname.bind`/`id.server` CHAOS queries to identify the node.

```
dig @10.53.0.1 id.server CH TXT +short
dig @10.53.0.1 example.com +nsid
```

**Considerations:**

- **TCP and large responses:** a route change mid-connection can break a TCP session to a different node. This is generally tolerable for short DNS transactions but matters for zone transfers (use unicast addresses for AXFR).
- **Authoritative anycast:** advertise from several diverse sites and ASes; limit blast radius with multiple independent anycast prefixes (as the root and TLD operators do).
- **Withdrawal storms:** damp flapping and avoid all nodes failing the same health check at once.
- **Consistency:** all nodes must serve identical data and versions.

**Follow-up questions:** How would you handle a "gray failure" where the node answers some queries but not others? Why test with a real record instead of a TCP port check?



### D29: How does DNS-based load balancing and GSLB work, and what are its limitations, including EDNS Client Subnet?

<!-- q: new=true; section=Enterprise Design -->

**Answer:** DNS-based load balancing returns different answers to steer clients: **round-robin** (several A records), **weighted**, **latency-based**, **geolocation**, or **failover** driven by health checks. A **GSLB** (F5 GTM/BIG-IP DNS, Route 53, NS1, Azure Traffic Manager, Cloud DNS routing policies) combines these with monitors of each site or VIP.

**Limitations to explain in an interview:**

- **Caching:** resolvers honour TTL (and some ignore low TTLs), so failover is not instant. A 30-60 second TTL raises query load and still leaves a tail of stale clients.
- **Resolver location is not client location:** the authoritative server sees the **resolver's** IP, not the user's. A user on a centralised enterprise or public resolver may be sent to a distant site.
- **No visibility of load or session state:** DNS cannot do per-connection balancing or persistence; clients cache one answer and pin to it.
- **Browser behaviour:** some clients keep connections to an old IP long after the TTL expires.

**EDNS Client Subnet (ECS, RFC 7871):** the recursive resolver includes a truncated client prefix (typically /24 for IPv4) in the query so the authoritative server can geolocate the user. Drawbacks: reduced **cache efficiency** (one cache entry per prefix), **privacy** leakage, and not all resolvers send it (some privacy-focused public resolvers deliberately do not).

**Design considerations:** use DNS GSLB for site-level steering, then a proper L4/L7 load balancer inside each site. Pair health monitors with realistic synthetic transactions and set TTL according to failover objectives.

**Follow-up questions:** Why can a GSLB direct a user to a far data centre even when the geolocation database is correct? How does anycast compare to DNS steering for failover speed?



### D30: How would you design an enterprise recursive resolver tier (software, caching, security and capacity)?

<!-- q: new=true; section=Enterprise Design -->

**Answer:** A resolver tier is critical infrastructure: when it fails, "the network is down". Design it for availability, security and visibility.

**Architecture perspective:**

1. **Software:** Unbound, BIND 9, Knot Resolver, PowerDNS Recursor or a vendor appliance (Infoblox, BlueCat, Windows DNS for AD-heavy shops). Keep recursion on dedicated servers separate from **authoritative** servers.
2. **Redundancy:** at least two (usually three or more) nodes across failure domains, ideally behind an **anycast** or load-balanced VIP. Remember glibc only uses the first three nameservers listed.
3. **Upstream strategy:** full recursion from the root (best privacy, no dependency on a third party) versus forwarding to an upstream or a security service (Zscaler, Cisco Umbrella, Cloudflare, Quad9). Many enterprises forward to a protective DNS service with a fallback.
4. **Security:** `access-control` lists (no open resolver), **DNSSEC validation**, **QNAME minimisation** (RFC 9156), RPZ, rate limiting, 0x20 randomisation, response-size limits.
5. **Resilience features:** **prefetch**, **serve-stale** (RFC 8767) and aggressive NSEC caching (RFC 8198).
6. **Observability:** query logging or `dnstap`, metrics, alerting.

**Unbound example:**

```
server:
    interface: 0.0.0.0
    access-control: 10.0.0.0/8 allow
    access-control: 0.0.0.0/0 refuse
    num-threads: 4
    msg-cache-size: 256m
    rrset-cache-size: 512m
    prefetch: yes
    serve-expired: yes
    qname-minimisation: yes
    harden-dnssec-stripped: yes
    hide-identity: yes
    hide-version: yes
```

```
unbound-control stats_noreset | grep -E 'total.num.(queries|cachehits|cachemiss)'
unbound-control flush www.example.com
unbound-control dump_cache > cache.txt
```

**Follow-up questions:** Why size `rrset-cache-size` larger than `msg-cache-size`? What are the trade-offs of forwarding to a public resolver versus recursing yourself?



### D31: How do DHCP, DNS and IPAM integrate, and what operational problems does that integration create?

<!-- q: new=true; section=Enterprise Design -->

**Answer:** **IPAM** (Infoblox, BlueCat, Microsoft IPAM, EfficientIP, or an open source source-of-truth such as NetBox) tracks subnets, addresses, DHCP scopes and DNS records in one system of record. DHCP hands out addresses plus DNS settings, and either the client or the DHCP server registers the host's records dynamically.

**Relevant DHCP options:**

| Option | Purpose |
|---|---|
| 6 | DNS server addresses |
| 15 | Default domain name |
| 119 | Domain search list |
| 81 | Client FQDN: tells the server who should update A and PTR |

**Update models:**

- Client registers A, DHCP server registers PTR.
- DHCP server registers both (common when clients are not trusted or cannot do secure updates).
- IPAM-driven: the DHCP lease event is pushed into IPAM, which writes DNS.

**Problems and mitigations:**

- **Stale records** after lease expiry: tie DNS record lifetime to lease lifetime and enable scavenging.
- **Record ownership conflicts** (client created, server cannot overwrite): use a dedicated DHCP credential, or **DHCP name protection** (uses DHCID records) to stop one host taking another's name.
- **DHCP failover** pairs both attempting DNS updates: configure a single updater or consistent behaviour.
- **Multiple names per IP** and shared addresses from NAT/VDI pools.
- Security: unauthenticated dynamic updates enable spoofing (see D24).

**Best practices:** treat IPAM as the source of truth, use APIs for static records (Terraform providers exist for Infoblox and others), reconcile discovered versus allocated addresses regularly.

**Follow-up questions:** Who should own PTR records for client devices? How would you prevent duplicate-name registrations?



### D32: How do you build resilient authoritative DNS using multiple providers, and what does serve-stale add?

<!-- q: new=true; section=Enterprise Design -->

**Answer:** Authoritative DNS is a single point of failure for everything under the zone. The 2016 attack on the Dyn DNS provider showed that customers using only one provider lost access to their services even though their own servers were healthy. **Multi-provider authoritative DNS** places the same zone with two or more independent providers and lists NS records for both.

**Architecture perspective:**

| Pattern | Notes |
|---|---|
| **Hidden primary with several secondaries** | Primary is not in the NS set; providers act as AXFR/IXFR secondaries. Simple and standards-based; requires providers that support secondary mode |
| **API synchronisation** | Tools such as **octoDNS** or **DNSControl** push the same declarative zone to each provider's API from Git; works with proprietary features limited to the common subset |
| **Provider-native replication** | Convenient but ties you to one vendor |

**Constraints:**

- Provider-specific features (ALIAS, geo-steering, health-checked failover) cannot be consistent across vendors; keep them in the common subset or confine them to a delegated sub-zone.
- **DNSSEC** needs care: either share keys, or use the **multi-signer** model (RFC 8901) so each provider signs with its own key and DNSKEY sets are cross-published.
- NS records at the registrar and in the zone must match.

**Serve-stale (RFC 8767):** a recursive resolver may return an **expired** cached answer, with a very short TTL, when it cannot reach the authoritative servers. This shields clients from authoritative outages (Unbound `serve-expired: yes`; BIND `stale-answer-enable yes`). It does not help for names that were never cached.

**Follow-up questions:** What is the downside of a very long TTL in an outage? How would you test failover to the second provider safely?



### D33: Describe a zero-downtime runbook for migrating a domain between DNS providers.

<!-- q: new=true; section=Enterprise Design -->

**Answer:** The aim is that every query is answered correctly by either provider throughout the cut-over. The main constraint is **parent-side caching of the NS set**, which you do not control (TLD delegation TTLs are often 1-2 days).

**Runbook:**

1. **Inventory:** export the zone (AXFR, provider export, or a scripted dump). Record special features: ALIAS, geo/weighted policies, DNSSEC, CAA, mail records.
2. **Prepare the new provider:** import the zone and verify record-by-record.

```
for rr in SOA NS A AAAA MX TXT CNAME CAA; do
  diff <(dig @ns1.oldprovider.net example.com $rr +short | sort) \
       <(dig @ns1.newprovider.net example.com $rr +short | sort) && echo "$rr ok"
done
```

3. **Lower TTLs** on important records (and the SOA minimum) at least one old-TTL ahead.
4. **DNSSEC:** if signed, either remove the DS at the registrar first and wait out the DS TTL (unsigned migration), or use a key-sharing/multi-signer approach. Re-sign and publish a new DS after the move. Getting this wrong makes validating resolvers return SERVFAIL.
5. **Test** the new servers directly with `dig @newns` and by temporarily using a test hostname.
6. **Cut over:** change NS records at the registrar to the new provider (optionally during the overlap list both providers' NS values).
7. **Keep the old provider serving** the identical zone for at least the maximum of the old NS TTL and record TTLs (commonly 48-72 hours).
8. **Monitor** query volume on both providers; when the old one is quiet, decommission it. Restore normal TTLs.

**Common mistakes:** forgetting records that exist only at the old provider (for example verification TXT records), deleting the old zone too early, and mismatched NS sets between zone and registrar.

**Follow-up questions:** How do you find forgotten records? How does the plan change for a signed zone?



### D34: How does a Windows client resolve names, and how do the DNS client cache, NRPT and common PowerShell commands fit in?

<!-- q: new=true; section=Platforms and Operating Systems -->

**Answer:** Windows applications call the OS resolver, which consults several sources. A simplified order is: the **DNS Client service cache**, the **hosts file**, then DNS servers configured on the interface, and for single-label names LLMNR and NetBIOS may follow if they are enabled.

**Name Resolution Policy Table (NRPT):** a per-namespace policy that overrides which DNS servers (and optionally DNSSEC or DirectAccess settings) apply to a suffix or prefix. It is configured by Group Policy or PowerShell and is used heavily by DirectAccess, Always On VPN and some ZTNA clients.

```
Add-DnsClientNrptRule -Namespace ".corp.example.com" -NameServers 10.0.0.53
Get-DnsClientNrptPolicy
Get-DnsClientServerAddress
Get-DnsClientCache
Clear-DnsClientCache      # same as ipconfig /flushdns
Resolve-DnsName www.example.com -Type A -Server 10.0.0.53
```

**Important behaviours:**

- With several DNS servers, Windows queries the preferred server first, and after a short timeout queries others; a dead first server causes noticeable delay, so remove it.
- Interface metric and per-adapter DNS order matter on multi-homed hosts and with VPN clients.
- **`nslookup` does not use the OS resolver**: it ignores the hosts file, DNS client cache and NRPT, and talks directly to the server it picks. `Resolve-DnsName` follows the OS stack when no `-Server` is given.
- DNS suffix search list and devolution can cause unexpected extra queries.

**Troubleshooting tip:** if `nslookup` works but an app fails, compare with `Resolve-DnsName` and check the hosts file, NRPT and proxy settings.

**Follow-up questions:** How does NRPT help split DNS over VPN? Why can a stale negative cache entry linger after you fix a record?



### D35: How does Linux resolve names (nsswitch, resolv.conf, systemd-resolved, ndots) and what are the traps?

<!-- q: new=true; section=Platforms and Operating Systems -->

**Answer:** Most programs use the C library, which follows `/etc/nsswitch.conf`. A typical line is `hosts: files dns` (sometimes with `resolve` or `mdns`), meaning `/etc/hosts` first, then DNS. DNS servers come from `/etc/resolv.conf`.

```
nameserver 10.0.0.53
nameserver 10.0.1.53
search corp.example.com example.com
options timeout:2 attempts:2 ndots:1 rotate
```

**Key facts:**

- glibc honours at most **three** `nameserver` lines and a limited search list.
- **`ndots:n`**: a name with fewer than *n* dots is tried against the search list **before** being tried as absolute. The default is 1.
- **`systemd-resolved`** runs a local stub at `127.0.0.53`, supports per-link DNS servers and routing domains, DNS over TLS and DNSSEC modes, and caches. `/etc/resolv.conf` is then often a symlink to its stub file.

```
resolvectl status
resolvectl query www.example.com
resolvectl flush-caches
getent hosts www.example.com     # uses nsswitch like real applications
```

**Traps:**

- `dig` and `nslookup` bypass nsswitch; **`getent hosts`** reproduces what applications see.
- Applications such as Go or Java may use their own resolvers or caches (Java's DNS cache TTL setting `networkaddress.cache.ttl` can hold stale records for long periods).
- Alpine/musl resolvers historically behave differently (search handling, TCP fallback), a frequent surprise in containers.
- A dead first nameserver adds `timeout` seconds to many lookups unless `rotate` or a local caching resolver is used.

**Follow-up questions:** How would you give a VPN link its own DNS domain without changing global resolution? Why can an app use a stale IP after the record changes?



### D36: What security risks come from LLMNR, mDNS and NetBIOS name resolution, and how do you mitigate them?

<!-- q: new=true; section=Platforms and Operating Systems -->

**Answer:** When DNS fails for a name, Windows (and some other systems) fall back to **multicast and broadcast** protocols to ask the local network. Any host on the segment can answer, so an attacker can claim to be the requested name.

| Protocol | Transport | Notes |
|---|---|---|
| **LLMNR** | UDP/TCP 5355, multicast 224.0.0.252 / ff02::1:3 | Windows fallback for single-label names |
| **mDNS** | UDP 5353, 224.0.0.251 / ff02::fb | Used by Apple Bonjour, Avahi, printers, Chromecast |
| **NBT-NS** | UDP 137 broadcast | Legacy NetBIOS name service |

**Attack:** tools such as **Responder** reply to these queries ("yes, I am FILESRV"), then capture NTLM authentication attempts and relay or crack them. A misspelled UNC path or a missing `wpad` record is enough to trigger it.

**Mitigations:**

- Disable **LLMNR** by Group Policy: Computer Configuration, Administrative Templates, Network, DNS Client, **Turn off multicast name resolution**.
- Disable **NetBIOS over TCP/IP** on adapters (DHCP option or adapter setting).
- Disable **mDNS** where not needed (Windows 11 has a related setting; Linux: disable Avahi).
- Make sure legitimate internal names resolve in DNS, and pre-create the **WPAD** entry or block it (GlobalQueryBlockList).
- Require **SMB signing**, disable NTLM where possible, and use network segmentation and IDS rules for suspicious responders.

**Follow-up questions:** Why do typos in server names create exploitable windows? How would you detect a Responder instance on a VLAN?



### D37: How does DNS work in Kubernetes, and how do you fix slow or failing lookups (ndots:5, CoreDNS, NodeLocal DNSCache)?

<!-- q: new=true; section=Platforms and Operating Systems -->

**Answer:** Pods use the cluster DNS service (normally **CoreDNS**, a Deployment behind the `kube-dns` Service) set in their `/etc/resolv.conf` with `dnsPolicy: ClusterFirst`. Services get names like `my-svc.my-ns.svc.cluster.local`.

A typical pod `resolv.conf`:

```
search my-ns.svc.cluster.local svc.cluster.local cluster.local
nameserver 10.96.0.10
options ndots:5
```

**The ndots:5 problem:** an external name such as `api.example.com` has only 2 dots, so it is tried with each search suffix first (`api.example.com.my-ns.svc.cluster.local`, and so on), each with A and AAAA queries, producing several NXDOMAIN answers before the real query. This multiplies load and latency.

**Fixes:**

- Use a fully-qualified name with a trailing dot (`api.example.com.`).
- Lower `ndots` for pods that mostly call external services:

```
spec:
  dnsConfig:
    options:
      - name: ndots
        value: "2"
```

- CoreDNS `autopath` plugin, and suitable caching.
- **NodeLocal DNSCache** (a DaemonSet listening on a link-local IP such as 169.254.20.10) answers from a node cache and upgrades upstream queries to TCP, avoiding conntrack and DNAT problems.

**Typical failure causes:** UDP packet loss from **conntrack race conditions** on DNAT (symptom: 5-second delays), CoreDNS under-scaled for pod count, upstream resolver problems, `NetworkPolicy` blocking port 53 egress, and loops detected by the `loop` plugin.

Minimal Corefile:

```
.:53 {
    errors
    health
    ready
    kubernetes cluster.local in-addr.arpa ip6.arpa {
        pods insecure
        fallthrough in-addr.arpa ip6.arpa
        ttl 30
    }
    prometheus :9153
    forward . /etc/resolv.conf
    cache 30
    loop
    reload
    loadbalance
}
```

**Troubleshooting:** run a debug pod (`kubectl run -it --rm dnsutils --image=registry.k8s.io/e2e-test-images/jessie-dnsutils:1.3 -- sh`), `nslookup kubernetes.default`, and read CoreDNS logs and metrics.

**Follow-up questions:** Why does NodeLocal DNSCache reduce conntrack pressure? How do you scale CoreDNS with cluster size?



### D38: How do you harden BIND for recursive and authoritative roles, including rate limiting?

<!-- q: new=true; section=Platforms and Operating Systems -->

**Answer:** The most important hardening principle is **separating roles**: do not run an internet-facing authoritative server that also recurses. Then apply role-specific controls.

**Authoritative server:**

```
options {
    recursion no;
    allow-query { any; };
    allow-transfer { none; };       # or specific secondaries / TSIG key
    version "none";
    hostname none;
    server-id none;
    rate-limit {
        responses-per-second 10;
        window 5;
    };
};
```

**Recursive server:**

```
acl "corp" { 10.0.0.0/8; 172.16.0.0/12; 127.0.0.1; };
options {
    recursion yes;
    allow-recursion { corp; };
    allow-query-cache { corp; };
    allow-query { corp; };
    dnssec-validation auto;
    qname-minimization relaxed;
    minimal-responses yes;
};
```

**Other practices:**

- Run unprivileged and chrooted/containerised, keep BIND updated (DNS software has had regular critical CVEs).
- **Response Rate Limiting (RRL)** mitigates amplification against authoritative servers; it is not meant for recursive servers.
- Use TSIG for transfers and updates, restrict `rndc` to localhost with a key.
- Log queries selectively (`rndc querylog on`) and use `dnstap` for production-scale logging.
- Validate with `named-checkconf -z` and `named-checkzone`, and reload with `rndc reconfig` / `rndc reload zone`.

**Common mistakes:** open recursion to the internet, allowing zone transfers to any host, and exposing a version string that helps fingerprinting.

**Follow-up questions:** Why is RRL inappropriate on a resolver? What does `minimal-responses` change?



### D39: Explain AWS DNS architecture: the VPC resolver, Route 53 private hosted zones and Route 53 Resolver endpoints.

<!-- q: new=true; section=Cloud DNS -->

**Answer:** Every VPC has an **Amazon-provided resolver** at the VPC base address plus two (for example 10.0.0.2) and at **169.254.169.253**. It resolves public names, EC2 internal names and records from **private hosted zones** associated with the VPC. It requires the VPC attributes `enableDnsSupport` (and `enableDnsHostnames` for instance DNS names).

**Hybrid DNS with Route 53 Resolver:**

| Component | Direction | Use |
|---|---|---|
| **Inbound endpoint** | On-premises to VPC | ENIs with IPs in your subnets; on-prem resolvers forward AWS-hosted namespaces to them |
| **Outbound endpoint** | VPC to on-premises | Resolver rules forward matching domains to on-prem DNS servers |
| **Resolver rules** | Per domain | Forward, system or recursive; can be shared with other accounts through AWS RAM |

```
aws route53resolver create-resolver-endpoint --name onprem-in \
  --direction INBOUND --creator-request-id req1 \
  --security-group-ids sg-0abc --ip-addresses SubnetId=subnet-1,SubnetId=subnet-2
```

**Limits and design points:**

- The VPC resolver handles roughly **1,024 packets per second per network interface**; chatty workloads (large NAT egress, Kubernetes without caching) can hit throttling, visible as intermittent resolution failures (check the `linkLocalAllowance` ENA metric). Mitigate with local caches.
- Resolver endpoints have per-IP capacity limits; deploy at least two IPs across AZs and verify current quotas.
- **Route 53 Resolver DNS Firewall** filters outbound queries using domain lists, and Resolver Query Logging records them.
- Private hosted zones with the same name as a public zone cause **split-horizon** behaviour for associated VPCs.
- Hub-and-spoke designs centralise endpoints in a shared-services VPC and share rules with RAM.

**Follow-up questions:** How does the ENA allowance counter help diagnose DNS throttling? How would you resolve a private hosted zone from another account's VPC?



### D40: Explain Azure DNS architecture: Azure-provided DNS, private DNS zones, Private Endpoints and Azure DNS Private Resolver.

<!-- q: new=true; section=Cloud DNS -->

**Answer:** By default, VMs use **Azure-provided DNS** via the virtual public IP **168.63.129.16**, which resolves public names and private DNS zones linked to the VNet. VNets can instead specify custom DNS servers.

**Components:**

- **Azure Private DNS zones:** linked to VNets; a **registration link** auto-registers VM records, a **resolution link** only resolves.
- **Private Endpoints:** a service such as Storage or SQL gets a private IP. Clients resolve the service's public name through a **CNAME to a `privatelink` zone** (for example `privatelink.blob.core.windows.net`), which must be an Azure Private DNS zone linked to the client's VNet.
- **Azure DNS Private Resolver:** a managed service with an **inbound endpoint** (on-premises resolvers forward to it) and an **outbound endpoint** with **DNS forwarding rulesets** (Azure forwards chosen domains to on-premises or other resolvers). It replaces self-managed DNS forwarder VMs.

**The classic design trap:** on-premises clients cannot query 168.63.129.16, because it is only reachable from inside Azure. To resolve private endpoint names from on-premises, forward the `privatelink` zones (or the service's public zone, per Microsoft's guidance) to a resolver inside Azure, such as the **Private Resolver inbound endpoint**.

**Considerations:**

- Link private DNS zones to the hub VNet and spokes, or use a central resolver.
- Avoid creating conflicting zones in several subscriptions.
- Hybrid flow: on-prem DNS to conditional forwarder to inbound endpoint (private IP) to private DNS zone answers.

**Follow-up questions:** Why does a Private Endpoint still resolve to a public IP from some networks? How are forwarding rulesets linked to VNets?



### D41: Explain Google Cloud DNS features for hybrid designs: private, forwarding and peering zones, and inbound policies.

<!-- q: new=true; section=Cloud DNS -->

**Answer:** **Cloud DNS** provides public authoritative zones and **private managed zones** visible only to selected VPC networks. VMs query the metadata server resolver (169.254.169.254), which applies the Cloud DNS rules for the VPC.

| Zone/policy | Purpose |
|---|---|
| **Private zone** | Authoritative private records for authorised VPCs |
| **Forwarding zone** | Forwards a namespace to specified targets (on-premises resolvers, other VPC resolvers) |
| **Peering zone** | Resolves a namespace by using **another VPC's** DNS configuration (hub VPC pattern); not transitive |
| **Inbound server policy** | Creates an internal IP in a subnet so on-premises hosts can query Cloud DNS |
| **Response policy** | Overrides answers (private Google API domains, blocking) |
| **Alternative name servers policy** | Sends all queries to specified servers |

```
gcloud dns managed-zones create corp-fwd --description="to on-prem" \
  --dns-name=corp.example.com. --visibility=private --networks=hub-vpc \
  --forwarding-targets=10.10.0.53,10.10.0.54

gcloud dns policies create inbound-policy --description="inbound" \
  --networks=hub-vpc --enable-inbound-forwarding
```

**Design points:**

- Outbound forwarded queries originate from **35.199.192.0/19** when going to private (RFC 1918) targets over VPN or Interconnect; on-premises firewalls must allow it and **routes back to that range** must be advertised (custom advertisement on Cloud Router).
- A forwarding target on a VPC network can use standard routing, but public targets use the internet.
- Peering zones are not transitive and the producer VPC must have the authoritative or forwarding configuration.
- For Google APIs, use response policies or private zones for `googleapis.com` pointing to the restricted or private VIP ranges.

**Follow-up questions:** Why does hybrid DNS break if the 35.199.192.0/19 return route is missing? Why are peering zones not chainable?



### D42: Design DNS for a multi-cloud and on-premises enterprise (AWS, Azure, GCP and data centres).

<!-- q: new=true; section=Cloud DNS -->

**Answer:** The goal is that any workload can resolve any internal name, without circular dependencies, with clear ownership, and with a manageable number of forwarding paths.

**Architecture perspective:**

1. **Namespace plan:** give each domain of authority a clear subdomain, for example `aws.corp.example.com`, `az.corp.example.com`, `gcp.corp.example.com`, `dc.corp.example.com`, with the corporate root owned centrally.
2. **Authority stays local:** cloud-native private zones remain authoritative in each cloud (Route 53 private zones, Azure Private DNS, Cloud DNS private zones). Avoid copying data between clouds when forwarding will do.
3. **Resolution hub:** each cloud has a **shared-services network** with inbound and outbound resolver endpoints (Route 53 Resolver, Azure DNS Private Resolver, Cloud DNS inbound policy and forwarding zones). Spokes use the hub (peering/rulesets/peering zones).
4. **Forwarding matrix:** each domain forwards other namespaces to the right place; the enterprise resolvers (Infoblox/BlueCat/Windows/Unbound) act as the central policy point or as just another participant.
5. **Hybrid transport:** DNS traffic rides existing private connectivity (VPN, Direct Connect, ExpressRoute, Interconnect). Allow UDP and TCP 53 and the cloud resolver source ranges.
6. **Egress and security:** forward unknown external names to protective DNS (Zscaler, Umbrella, Route 53 Resolver DNS Firewall) and log centrally.

**Pitfalls:**

- **Forwarding loops** and overlapping zones (the same suffix defined in two places).
- Private Endpoint/PSC records needing zones linked everywhere they are consumed.
- Per-cloud throttling limits (for example the AWS 1,024 pps per ENI limit).
- Pipelines that deploy zones inconsistently: manage with Terraform and review.

**Scenario follow-ups:** How do you test the full resolution matrix automatically? What happens to DNS if the on-premises link fails: can cloud workloads still resolve cloud names?



### D43: What are DNS64 and NAT64, and how do IPv6-only networks use them? What are the DNSSEC and application pitfalls?

<!-- q: new=true; section=IPv6 and DNS -->

**Answer:** In an **IPv6-only** network, clients must still reach IPv4-only services. **NAT64** translates IPv6 packets to IPv4 at a gateway, and **DNS64** (RFC 6147) makes this transparent: when a name has no AAAA record, the DNS64 resolver synthesises one by embedding the IPv4 address in an IPv6 prefix, usually the well-known **64:ff9b::/96** (RFC 6052) or a network-specific prefix.

Example: an A record of `192.0.2.33` becomes `64:ff9b::c000:221` (or `64:ff9b::192.0.2.33`). The client connects to that IPv6 address, which routes to the NAT64 gateway.

**Pitfalls:**

- **DNSSEC:** synthesised answers cannot validate. A client or resolver that validates must be exempt, or validation must be performed by the DNS64 resolver itself (and the client trusts it).
- **IPv4 literals** and apps using hard-coded IPv4 addresses do not work; **464XLAT** (a client-side CLAT) fixes this for mobile devices.
- Split resolvers: if clients also use a non-DNS64 resolver, they get inconsistent results.
- Logs and security tools see the NAT64 gateway as the IPv4 source.

**Dual-stack behaviour:** clients use **Happy Eyeballs** (RFC 8305) to race IPv6 and IPv4 connection attempts. A broken AAAA path (published AAAA but blackholed IPv6) causes slow connections, a common real-world DNS-related issue.

**In cloud:** AWS supports DNS64 on subnets plus NAT64 on NAT gateways for IPv6-only subnets; verify current regional support.

**Follow-up questions:** Why does DNS64 interfere with DNSSEC? How would you diagnose "the site is slow only on dual-stack"?



### D44: What DNS records secure and authenticate email (MX, SPF, DKIM, DMARC, MTA-STS), and how do you troubleshoot them?

<!-- q: new=true; section=Email and Application DNS -->

**Answer:** Mail delivery and trust depend heavily on DNS, which makes it a frequent infrastructure interview topic.

| Record | Name | Example and purpose |
|---|---|---|
| **MX** | `example.com` | `10 mx1.example.com.` lower number is preferred; target must be a name with A/AAAA, not a CNAME |
| **SPF** | TXT at `example.com` | `"v=spf1 ip4:203.0.113.0/24 include:_spf.google.com -all"`: which servers may send; max **10 DNS lookups** (include, a, mx, ptr, exists, redirect) |
| **DKIM** | TXT at `selector._domainkey.example.com` | `"v=DKIM1; k=rsa; p=<public key>"`: verifies a signature added by the sender |
| **DMARC** | TXT at `_dmarc.example.com` | `"v=DMARC1; p=quarantine; rua=mailto:dmarc@example.com; adkim=s; aspf=s"`: policy plus reporting; requires SPF or DKIM **alignment** with the From domain |
| **MTA-STS** | TXT at `_mta-sts.example.com` plus policy at `https://mta-sts.example.com/.well-known/mta-sts.txt` | Forces TLS and name validation for inbound SMTP |
| **TLS-RPT** | TXT at `_smtp._tls.example.com` | Reports on TLS delivery failures |
| **PTR** | Sending IP's reverse zone | Forward-confirmed reverse DNS expected by many receivers |

```
dig +short MX example.com
dig +short TXT example.com
dig +short TXT _dmarc.example.com
dig +short TXT selector1._domainkey.example.com
```

**Common problems:**

- SPF exceeding 10 lookups returns `permerror` (flatten or restructure).
- Multiple SPF records on one name are invalid; merge them.
- DKIM key published in two TXT strings split incorrectly, or the wrong selector.
- DMARC set to `p=reject` before every legitimate sender is aligned.
- Missing PTR or mismatched forward and reverse names causes rejection.

**Follow-up questions:** Why does DMARC check alignment and not just SPF/DKIM pass? How would you roll out DMARC safely?



### D45: Which metrics tell you whether DNS is healthy, and how do you size and test capacity?

<!-- q: new=true; section=Performance and Monitoring -->

**Answer:** DNS problems look like application problems, so you need DNS-specific service level indicators.

**Metrics for resolvers:**

| Metric | Why it matters |
|---|---|
| **Queries per second** (by type: A, AAAA, PTR, TXT) | Capacity and anomaly detection (sudden TXT growth may indicate tunnelling) |
| **Cache hit ratio** | Healthy enterprise caches are often well above 70-90%; a drop suggests low TTLs, a cache flush, or attack traffic |
| **Latency** (p50, p95, p99), cache hit vs miss | Users feel p95/p99 |
| **SERVFAIL rate** and **NXDOMAIN rate** | SERVFAIL spikes mean upstream or DNSSEC failures; NXDOMAIN spikes point to misconfigured apps, search-list expansion or DGA malware |
| **Upstream timeouts / retries** | Detect failing authoritative servers or blocked paths |
| **TCP fallback and truncation rate** | Indicates large responses or fragmentation trouble |
| **Recursive clients in flight** | Overload indicator |

**Metrics for authoritative servers:** query rate, response codes, response size, transfer lag (serial difference between primary and secondaries), zone load errors, and synthetic probes from several vantage points.

**Tools:** BIND statistics channel and Prometheus exporters, `unbound-control stats_noreset`, `dnstap`, packet capture (`tcpdump -ni any port 53`), Prometheus plus Grafana, and **dnsperf/resperf** (DNS-OARC) for load testing.

```
unbound-control stats_noreset | egrep 'total.num.(queries|cachehits|cachemiss)|total.recursion.time.avg'
dig +stats www.example.com | grep 'Query time'
```

**Capacity planning:** measure peak QPS (not the average), keep nodes below about 50% utilisation so a node loss does not overload the others (N+1 or N+2), test with representative query mixes including cache-miss heavy traffic, and review after growth events like Kubernetes clusters or IoT fleets. Absolute numbers vary widely by hardware and software; benchmark your own build.

**Alerting practice:** probe real names through every resolver VIP, alert on SERVFAIL ratio and p99 latency, and test the failure of each dependency (upstream, DNSSEC trust anchor, forwarder).

**Follow-up questions:** Why can a high NXDOMAIN rate be a security signal? What does a falling cache-hit ratio after a deployment tell you?



### D46: "nslookup works but the browser (or application) fails to resolve the name." How do you troubleshoot it?

<!-- q: new=true; section=Troubleshooting Scenarios -->

**Answer:** `nslookup` and `dig` ask a specific DNS server directly. Browsers and applications go through more layers, so the difference lies in one of those layers.

**Method:**

1. **Reproduce with the OS resolver**, not the DNS tool.

```
Resolve-DnsName app.example.com           # Windows OS stack
getent hosts app.example.com              # Linux (nsswitch)
ping -n 1 app.example.com                 # shows what the stack resolved
```

2. **Check local overrides:** hosts file (`C:\Windows\System32\drivers\etc\hosts`, `/etc/hosts`), the DNS client cache, NRPT rules, VPN or ZTNA client DNS interception.
3. **Different resolver:** `nslookup` used the first server on the primary interface, while the browser may use **DNS over HTTPS** with its own resolver, or a different interface (VPN adapter metrics).
4. **Proxy:** with an explicit proxy or PAC file, the **proxy resolves the name**, not the client. A name resolvable by the client may fail at the proxy (and the reverse). PAC functions such as `dnsResolve()` also trigger client lookups.
5. **IPv6:** the browser may prefer an AAAA record that is unreachable. Compare `dig AAAA` and test `curl -4`/`curl -6`.
6. **Search suffixes and ndots:** the short name resolves differently from the FQDN.
7. **Caching:** browser and OS caches may hold a stale or negative answer (Chrome: `chrome://net-internals/#dns`, then clear host cache), or the Java/runtime cache.
8. **Not DNS at all:** TLS errors, HSTS, certificate name mismatch, or a blocked connection can look like "name not resolved" in some UIs. Check the actual error code (for example `ERR_NAME_NOT_RESOLVED` versus `ERR_CONNECTION_TIMED_OUT`).

**Best practice:** first establish which layer disagrees: compare `dig @resolver`, OS resolver output and the application's own diagnostics (`curl -v`, browser developer tools).

**Follow-up questions:** Why might `ping` and `nslookup` return different addresses? How does a ZTNA agent change local DNS behaviour?



### D47: Users report intermittent SERVFAIL or timeouts, and it seems to affect only some resolvers. How do you isolate the cause?

<!-- q: new=true; section=Troubleshooting Scenarios -->

**Answer:** Intermittent and partial failures usually mean one of several redundant components is bad (one resolver node, one authoritative server, one path) or a size/transport issue that depends on the answer.

**Step by step:**

1. **Scope it:** which names, which clients, which resolvers, which times? A single zone or everything?
2. **Test each resolver directly and repeatedly:**

```
for s in 10.0.0.53 10.0.1.53 10.0.2.53; do
  echo "== $s"; dig @$s www.example.com +tries=1 +time=2 | egrep 'status|Query time'
done
```

   Anycast or load-balanced VIP: also test each real node address and identify the node (NSID, `id.server`).
3. **Check resolver health:** CPU, memory, file descriptor and recursive-client limits, cache state, upstream reachability, logs for `SERVFAIL` reasons (BIND `rndc recursing`, Unbound verbosity).
4. **Test authoritative servers individually** with recursion off to find lame, inconsistent or slow ones:

```
for ns in $(dig +short NS example.com); do
  echo "== $ns"; dig @$ns example.com SOA +norec +noall +answer +comments
done
```

   Compare SOA serials: a secondary behind on transfers returns old data, and a broken one causes sporadic failure.
5. **DNSSEC:** compare `dig +cd` (checking disabled) with a normal query. If `+cd` works, validation is the issue (expired signatures, bad DS, unsupported algorithm).
6. **Transport and size:** retry with `+tcp` and `+bufsize=1232`. Failures only for large answers point to fragmentation or blocked TCP/53 (D49).
7. **Network:** packet capture on the resolver for queries without responses, ECMP path issues, asymmetric routing through firewalls, and stateful device session exhaustion for UDP.
8. **Recent changes:** delegation or NS changes, firewall updates, software upgrades.

**Resolution examples:** remove or fix the bad authoritative server, restore transfers, refresh DS, correct EDNS/MTU, take the faulty anycast node out of service.

**Follow-up questions:** Why do some clients see failures while others do not even when they use the same VIP? How can `+cd` help narrow the problem?



### D48: Name resolution is slow (seconds) for some applications or users. How do you find the delay?

<!-- q: new=true; section=Troubleshooting Scenarios -->

**Answer:** Slow resolution is typically caused by timeouts on **dead servers**, extra queries from **search lists**, **IPv6 (AAAA)** problems, or a resolver that is overloaded or lacks a cache.

**Diagnostic flow:**

1. **Measure at the client** and per server:

```
dig @10.0.0.53 www.example.com | grep 'Query time'
dig @10.0.0.53 www.example.com +trace +stats | tail -n 5
time getent hosts www.example.com
```

2. **Dead or first-listed server:** if the first nameserver in the list is down, every lookup waits for the timeout (often 1-5 seconds) before the second is tried. Fix by removing it, ordering by health, or using an anycast VIP. On Linux `options rotate` and shorter `timeout` help but do not cure it.
3. **Search suffix expansion and ndots:** a short or external name may produce several failing queries first. Capture queries with `tcpdump -ni any port 53` and look for repeated NXDOMAIN.
4. **A/AAAA race:** if AAAA queries are dropped by a firewall or ALG, the application waits for a timeout before using the A answer. Test `dig AAAA` separately and check for glibc `single-request` behaviour issues.
5. **Resolver performance:** check cache hit ratio, upstream latency (forwarder or ISP), recursion depth, and DNSSEC validation failures causing retries.
6. **Reverse lookups by applications:** services such as SSH (`UseDNS`), web servers and log analysers perform PTR lookups for each connection; a missing reverse zone adds seconds per connection.
7. **Path issues:** MTU/fragmentation, VPN hairpin to a distant resolver, security proxy DNS inspection adding latency.
8. **Cold cache vs warm cache:** repeat the query; the first fast-second pattern suggests upstream recursion cost.

**Follow-up questions:** Why can a firewall silently dropping only AAAA queries produce multi-second delays? How would you prove the delay is DNS and not the application?



### D49: Large DNS responses fail but small ones work. Explain the cause and how you prove and fix it (TCP/53, EDNS and fragmentation).

<!-- q: new=true; section=Troubleshooting Scenarios -->

**Answer:** Large answers, such as big TXT records, DNSSEC-signed responses, long CNAME chains or many A records, may exceed the path MTU or the client's advertised UDP buffer. Then either **IP fragments** are dropped or the server sets the **TC (truncated)** bit and the client must retry over **TCP port 53**. If a firewall permits only UDP/53, the TCP retry fails, so only names with large answers break.

**Prove it:**

```
dig @10.0.0.53 bigtxt.example.com TXT +bufsize=4096          # may fail or hang if fragments dropped
dig @10.0.0.53 bigtxt.example.com TXT +bufsize=1232          # smaller advertised size
dig @10.0.0.53 bigtxt.example.com TXT +tcp                   # works if TCP/53 is open
dig @10.0.0.53 bigtxt.example.com TXT +ignore +bufsize=512   # observe TC bit and truncation
```

Capture packets on both sides to see whether fragments or SYNs arrive.

**Fixes:**

- Permit **TCP/53** (and UDP/53) between clients, resolvers and authoritative servers. DNS has used TCP since the beginning, and the standards require it.
- Follow the **DNS Flag Day 2020** guidance: set the EDNS buffer size to about **1232 bytes** on servers and resolvers so responses avoid fragmentation on common MTUs.
- Do not let security devices block fragments blindly, or "inspect" and rewrite DNS with legacy limits (some older firewall DNS inspection features enforced a 512-byte maximum).
- Reduce answer size: remove unneeded records, use ECDSA algorithms for DNSSEC (smaller signatures than RSA), split a huge TXT set.
- Check path MTU through VPN and tunnels (GRE/IPsec overhead) and cloud overlay networks.

**Considerations:** DoT and DoH always use TCP-based transports, which avoids UDP fragmentation but needs port 853 or HTTPS egress permitted.

**Follow-up questions:** Why does DNSSEC make this problem more common? Why is a firewall rule that allows only UDP/53 considered a misconfiguration?
