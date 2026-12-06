<!-- (c) 2026 Network Architecture Knowledge Hub. All Rights Reserved. -->
### Q1: Why automate network operations, and what does NetDevOps actually mean?

<!-- q: new=true; section=Automation Fundamentals -->

**Answer:** Manual CLI work does not scale: it is slow, inconsistent between engineers, hard to audit, and the main source of outage-causing typos. **Network automation** replaces repeated hands-on steps with versioned, repeatable code. **NetDevOps** applies software-delivery habits to the network: everything is described as data or code, stored in **Git**, validated automatically, and deployed through a **pipeline** rather than by someone pasting commands.

Main benefits:
- **Consistency**: the same template produces the same config on every device, which removes snowflake devices.
- **Speed and scale**: a change to 500 switches takes the same effort as a change to five.
- **Auditability**: Git history shows who changed what, when and why.
- **Safety**: pre-checks, dry runs and automated post-checks catch mistakes before users do.
- **Engineer time**: toil is replaced by design and improvement work.

What it is not: a tool purchase. Teams that buy a platform but keep editing devices by hand end up with drift between the code and reality.

:::accuracy
Automation does not mean "no CLI skills needed". You still need strong protocol knowledge, because automation only amplifies whatever design and intent you give it, including mistakes.
:::

**Common mistakes:** automating a broken manual process, skipping validation, and giving automation credentials far more privilege than it needs.

### Q2: What is a source of truth, and how do NetBox or Nautobot fit in?

<!-- q: new=true; section=Automation Fundamentals -->

**Answer:** A **source of truth (SoT)** is the authoritative record of what the network *should* look like: devices, interfaces, IP addresses, VLANs, circuits, sites and roles. Automation reads the SoT to build configs and compares live state against it to detect drift.

**NetBox** and **Nautobot** are open-source tools that act as an **IPAM and DCIM** inventory with a **REST API** (and GraphQL), custom fields, tags and webhooks. Nautobot is a fork of NetBox that adds a plugin and job framework and native Git integration; both are widely used.

Typical pattern:
- Intended data (IPs, VLANs, roles) lives in the SoT.
- A script or Ansible dynamic inventory pulls devices and variables from the API.
- Jinja2 templates render configs from that data.
- Operational state is collected separately and compared with intent.

**Python (pynetbox):**
```python
import os
import pynetbox

nb = pynetbox.api(os.environ["NETBOX_URL"], token=os.environ["NETBOX_TOKEN"])
for dev in nb.dcim.devices.filter(site="dc1", role="leaf"):
    print(dev.name, dev.primary_ip)
```

**Design considerations:** decide which system owns each data type (avoid two sources for the same field), validate data on entry, and treat the SoT as intent, not as a scrape of the running network. A scraped inventory just records mistakes.

### Q3: How should Git and code review be used for network changes?

<!-- q: new=true; section=Automation Fundamentals -->

**Answer:** Treat configuration templates, variables, playbooks and Terraform code like application code. **Git** gives history, diffs and rollback; **pull requests (merge requests)** provide **peer review** and a place to run automated checks.

A typical workflow:
- Create a **feature branch** per change; keep the **main branch** protected and deployable.
- Open a PR describing intent, scope, risk and rollback.
- CI runs lint, rendering and policy tests; a second engineer reviews the diff.
- Merge triggers a deployment to staging, then production, with approvals.

```bash
git switch -c change/add-vlan-210
git add group_vars/campus.yml templates/vlans.j2
git commit -m "Add VLAN 210 (guest-iot) to campus access"
git push -u origin change/add-vlan-210
```

Good practices:
- Small, focused commits make review and revert simple.
- Never commit secrets; use pre-commit hooks or secret scanners.
- Use **CODEOWNERS** so security reviews firewall rules and the routing team reviews BGP policy.
- Tag releases so you know exactly what is deployed.

:::accuracy
`git revert` of the code does not undo a change already pushed to devices. Rolling back means re-running the pipeline with the previous version, or a tested device-level rollback.
:::

### Q4: How do YAML, JSON and Jinja2 work together for config generation?

<!-- q: new=true; section=Automation Fundamentals -->

**Answer:** **YAML** and **JSON** hold structured **data** (variables); **Jinja2** is the **template** language that turns data into text config. Separating the two means engineers change data, not logic. YAML is human-friendly (indentation-sensitive, comments allowed); JSON is stricter and is what most APIs speak.

**YAML (vars):**
```yaml
hostname: leaf01
vlans:
  - {id: 10, name: users}
  - {id: 20, name: voice}
```

**Jinja2 (template):**
```jinja
hostname {{ hostname }}
{% for v in vlans %}
vlan {{ v.id }}
 name {{ v.name }}
{% endfor %}
```

**Python (render):**
```python
from jinja2 import Environment, FileSystemLoader, StrictUndefined
import yaml

env = Environment(loader=FileSystemLoader("templates"),
                  undefined=StrictUndefined, trim_blocks=True, lstrip_blocks=True)
data = yaml.safe_load(open("leaf01.yml"))
print(env.get_template("leaf.j2").render(**data))
```

Tips:
- Use **StrictUndefined** so a missing variable fails loudly instead of rendering blank.
- Use `yaml.safe_load`, never `yaml.load` on untrusted input.
- Keep templates logic-light; compute complex values in Python or the SoT.
- Validate data against a **JSON Schema** before rendering.

### Q5: What does idempotency mean in network automation, and how do you achieve it?

<!-- q: new=true; section=Automation Fundamentals -->

**Answer:** An operation is **idempotent** if running it once or many times leaves the system in the same end state, with no extra side effects. For networks, that means "ensure VLAN 10 exists" rather than "append `vlan 10`" blindly.

Why it matters: safe re-runs after partial failure, safe scheduled enforcement, and meaningful "changed" reporting.

Ways to achieve it:
- **Declarative tools**: Terraform and Ansible **resource modules** (for example `cisco.ios.ios_vlans` with `state: merged`) compare desired and current state and act only on differences.
- **Check before change**: read current state, diff, then push only the delta.
- **Config replace or merge with diff**: NAPALM `load_merge_candidate` plus `compare_config`; replace operations on platforms that support them.
- **Idempotent line ordering**: with `ios_config`, specify `parents` and `lines` so Ansible can match existing config.

**Python (check first):**
```python
current = conn.send_command("show running-config | section ^vlan 10")
if "name users" not in current:
    conn.send_config_set(["vlan 10", "name users"])
```

:::accuracy
Raw `send_config_set` is not idempotent by itself. Many CLI commands are additive (for example `ip route`, ACL lines), so repeating them can create duplicates or reorder ACLs. Design for convergence explicitly.
:::

### Q6: What should you automate first, and how do you decide?

<!-- q: new=true; section=Automation Fundamentals -->

**Answer:** Start with work that is **frequent, low risk, well understood and high pain**. Early wins build trust and skills before you automate risky changes.

Good first targets, roughly in order:
- **Read-only tasks**: inventory collection, backups, `show` command gathering, config and version audits, interface error reports.
- **Compliance and reporting**: check NTP, syslog, AAA, SNMP, banners across all devices.
- **Documentation sync**: feed the source of truth from discovery.
- **Low-risk changes**: VLAN add/remove, descriptions, port provisioning, DNS or NTP server updates.
- **Higher-risk changes** (routing policy, firewall rules, upgrades) later, once pre/post checks and rollback exist.

Scoring criteria: frequency, time per run, error rate, blast radius, number of vendors, and availability of an API.

| Candidate | Frequency | Risk | Verdict |
|---|---|---|---|
| Nightly config backup | Daily | None | Do first |
| NTP compliance audit | Weekly | None | Do first |
| Access port provisioning | Daily | Low | Early |
| Core BGP policy change | Rare | High | Later |

**Common mistakes:** choosing a glamorous but rare task, automating before standardizing configs, and skipping the data-quality work that every later step depends on.

### Q7: How do you connect to a device and run commands with Netmiko?

<!-- q: new=true; section=Python and Libraries -->

**Answer:** **Netmiko** is a multi-vendor SSH library built on **Paramiko** that handles prompts, paging and privilege modes. You create a connection with `ConnectHandler`, passing a `device_type` that selects the platform driver.

**Python (Netmiko):**
```python
import os
from netmiko import ConnectHandler

device = {
    "device_type": "cisco_ios",
    "host": "10.0.0.1",
    "username": os.environ["NET_USER"],
    "password": os.environ["NET_PASS"],
    "secret": os.environ.get("NET_ENABLE", ""),
}

with ConnectHandler(**device) as conn:
    conn.enable()
    print(conn.send_command("show ip interface brief"))
    out = conn.send_config_set(["interface Gi0/1", "description uplink"])
    conn.save_config()
```

Key points:
- `send_command` is for **operational** commands; `send_config_set` enters config mode, sends lines and exits.
- Use `use_textfsm=True` to get **structured output** when a template exists.
- `save_config()` writes the config on supported platforms; Junos uses `conn.commit()` instead.
- Tune `read_timeout` for slow commands, and `expect_string` when the prompt is unusual.
- The context manager closes the session even on exceptions.

**Common mistakes:** hard-coded passwords, assuming `send_config_set` validates success (it does not; you must inspect the output for errors), and using `time.sleep` instead of proper timeouts.

### Q8: What is NAPALM and how does it differ from Netmiko?

<!-- q: new=true; section=Python and Libraries -->

**Answer:** **NAPALM** provides a vendor-neutral Python API with **getters** (normalized operational data) and **configuration management** (merge or replace with diff, commit and rollback). **Netmiko** is lower level: it sends CLI text and returns text. NAPALM gives structure and a safer config workflow where the driver supports it.

**Python (NAPALM):**
```python
import os
from napalm import get_network_driver

driver = get_network_driver("ios")
dev = driver(hostname="10.0.0.1",
             username=os.environ["NET_USER"],
             password=os.environ["NET_PASS"])
dev.open()
print(dev.get_facts()["os_version"])
dev.load_merge_candidate(config="ntp server 10.9.9.9")
print(dev.compare_config())
dev.commit_config()      # or dev.discard_config()
dev.close()
```

Key differences:
- NAPALM getters such as `get_facts`, `get_interfaces`, `get_bgp_neighbors` return **normalized dictionaries** across vendors.
- `load_replace_candidate` replaces the whole config; support and mechanism vary by platform (for example configure replace on IOS, rollback on Junos).
- Driver coverage is narrower than Netmiko's; IOS, IOS-XR, NX-OS, EOS and Junos are the main ones.
- Under the hood it often uses SSH, NETCONF or an API depending on the driver.

Use NAPALM for audits and diff-first changes; fall back to Netmiko for commands without a getter.

### Q9: How does Nornir differ from Ansible, and when would you pick it?

<!-- q: new=true; section=Python and Libraries -->

**Answer:** **Nornir** is a pure-Python automation framework: an **inventory**, a **threaded task runner** and **plugins** (Netmiko, NAPALM, Jinja2, requests). You write ordinary Python, so you get real control flow, testing and debugging. **Ansible** is declarative YAML with a huge module ecosystem.

**Python (Nornir):**
```python
from nornir import InitNornir
from nornir_netmiko.tasks import netmiko_send_command
from nornir_utils.plugins.functions import print_result

nr = InitNornir(config_file="config.yaml")
leafs = nr.filter(role="leaf")

result = leafs.run(task=netmiko_send_command,
                   command_string="show version")
print_result(result)
```

Choose Nornir when:
- You need complex logic, loops with conditionals, or custom data processing.
- The team is Python-strong and wants unit tests and IDE tooling.
- Performance and fine control over threads (`num_workers`) matter.

Choose Ansible when:
- Operators who do not code need to read and run playbooks.
- You want ready-made modules, roles, vault and AWX/Automation Platform controls.

Nornir results are objects per host with `failed` and `exception` fields, so partial failures are easy to handle. Many teams use both: Ansible for standard workflows, Python or Nornir for the awkward cases.

### Q10: How do you turn CLI output into structured data? (TextFSM, ntc-templates, Genie)

<!-- q: new=true; section=Python and Libraries -->

**Answer:** CLI output is unstructured text, so you **parse** it into lists and dictionaries. Options:
- **TextFSM** with **ntc-templates**: a community library of regex-state-machine templates, keyed by platform and command. Netmiko uses it through `use_textfsm=True`.
- **Genie parsers** (Cisco pyATS): hundreds of parsers returning rich nested dictionaries, plus a diff engine for before/after state.
- **TTP**: template-based text parser with a simple syntax.
- **Regex**: fine for one-off values, brittle for tables.
- **Better option**: use APIs (RESTCONF, NETCONF, gNMI, eAPI) which return structured data natively.

**Python (Netmiko + ntc-templates):**
```python
rows = conn.send_command("show ip interface brief", use_textfsm=True)
down = [r["interface"] for r in rows if r["status"] != "up"]
```

Gotchas:
- If no template matches, Netmiko returns the **raw string**, not a list; check the type.
- Field names differ between template versions; pin versions and test.
- Software version changes can alter output format and break parsers.
- Truncated or paged output (`terminal length 0`) corrupts parsing.

:::accuracy
Parsing screen output is a fallback. Prefer model-driven interfaces where the platform supports them, since structured responses do not break when a column width changes.
:::

### Q11: How do you handle errors, retries and logging in network scripts?

<!-- q: new=true; section=Python and Libraries -->

**Answer:** Network scripts fail in predictable ways: unreachable hosts, bad credentials, timeouts, and commands the device rejects. Handle each explicitly and record results per device.

**Python (error handling):**
```python
import logging
from netmiko import ConnectHandler
from netmiko.exceptions import (NetmikoTimeoutException,
                                NetmikoAuthenticationException)

logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("netauto")

def run(dev):
    try:
        with ConnectHandler(**dev) as c:
            return c.send_command("show clock")
    except NetmikoTimeoutException:
        log.error("%s timeout", dev["host"])
    except NetmikoAuthenticationException:
        log.error("%s auth failed", dev["host"])
    except Exception:
        log.exception("%s unexpected", dev["host"])
```

Principles:
- **Do not abort the whole run** on one failure; collect successes and failures and produce a summary.
- **Retry** only transient errors (timeouts) with backoff; never retry auth failures repeatedly, because that can lock accounts.
- Scan command output for markers such as `% Invalid input` or `Error`, since the CLI session itself succeeds.
- Log device, action, result and a change ID, but **never log passwords or tokens**.
- Use non-zero exit codes so a CI job fails when devices fail.
- Stop a rollout after a configurable failure threshold.

### Q12: How do you run automation across many devices safely: parallelism and rate limiting?

<!-- q: new=true; section=Python and Libraries -->

**Answer:** Parallelism cuts runtime but increases risk and load. Devices have limited VTY lines, AAA servers have limits, and an API may throttle you. Use **bounded concurrency** and **batching**.

**Python (thread pool):**
```python
from concurrent.futures import ThreadPoolExecutor, as_completed

def task(dev):
    ...  # connect, check, change

with ThreadPoolExecutor(max_workers=10) as pool:
    futures = {pool.submit(task, d): d["host"] for d in devices}
    for f in as_completed(futures):
        host = futures[f]
        try:
            f.result()
        except Exception as e:
            print(host, "failed", e)
```

Guidelines:
- Size workers to the weakest dependency: TACACS+/RADIUS capacity, jump host, VTY limit, or API rate limit.
- For changes, use **waves**: one canary device, then a small group, then the rest, with a **health check between waves** and a failure threshold that halts the run. In Ansible this is `serial`; in Nornir you chunk the host list.
- Honour **HTTP 429** and `Retry-After`; add **exponential backoff with jitter**.
- Never take both members of a redundant pair or an entire fabric down in the same wave; order by topology.
- Use I/O threads for SSH; heavy CPU parsing may need processes.

**Common mistakes:** unbounded threads that exhaust the jump host and 100 percent parallel changes with no halt condition.

### Q13: What are the core Ansible concepts for network automation?

<!-- q: new=true; section=Ansible -->

**Answer:** Ansible is **agentless** and describes desired state in YAML. Core building blocks:
- **Inventory**: hosts and groups, static or dynamic (for example from NetBox).
- **Playbook**: ordered **plays** that map hosts to **tasks**.
- **Modules**: units of work such as `cisco.ios.ios_facts` or `cisco.ios.ios_config`.
- **Variables**: from `group_vars`, `host_vars`, the playbook and extra vars, with defined precedence.
- **Roles**: reusable bundles of tasks, templates, defaults and handlers.
- **Handlers**: tasks run only when notified by a change.
- **Collections**: packaged modules, plugins and roles installed from Galaxy.

Network devices usually cannot run Python, so modules execute on the **control node** and talk to the device over a **connection plugin** such as `network_cli`, `httpapi` or `netconf`.

**YAML (playbook):**
```yaml
- name: Baseline NTP
  hosts: ios_switches
  gather_facts: false
  tasks:
    - name: Ensure NTP server
      cisco.ios.ios_config:
        lines:
          - ntp server 10.9.9.9
      notify: save config
  handlers:
    - name: save config
      cisco.ios.ios_config:
        save_when: modified
```

Set `gather_facts: false` for network plays and use the platform's facts module when needed.

### Q14: How do the network_cli, httpapi and netconf connection types differ?

<!-- q: new=true; section=Ansible -->

**Answer:** Each connection plugin defines how Ansible reaches the device; you set it with `ansible_connection` and pair it with `ansible_network_os`.

| Connection | Transport | Typical use |
|---|---|---|
| `ansible.netcommon.network_cli` | SSH CLI session | IOS, EOS, NX-OS, Junos CLI modules |
| `ansible.netcommon.httpapi` | HTTP(S) API | NX-API, Arista eAPI, FortiOS |
| `ansible.netcommon.netconf` | NETCONF over SSH (port 830) | Junos, IOS XE and others with NETCONF |

**YAML (inventory group_vars):**
```yaml
# ios group
ansible_connection: ansible.netcommon.network_cli
ansible_network_os: cisco.ios.ios
ansible_user: "{{ lookup('env', 'NET_USER') }}"
ansible_password: "{{ lookup('env', 'NET_PASS') }}"
ansible_become: true
ansible_become_method: enable

# nxos via API
# ansible_connection: ansible.netcommon.httpapi
# ansible_network_os: cisco.nxos.nxos
# ansible_httpapi_use_ssl: true
# ansible_httpapi_validate_certs: true
```

Notes:
- `ansible_become_method: enable` handles privileged EXEC.
- With `httpapi`, you validate certificates in production; disabling validation is a lab shortcut only.
- Some collections, such as `fortinet.fortios` and `paloaltonetworks.panos`, use their own connection or module parameters instead.

:::update
Collections replace the old monolithic network modules. Always use fully qualified names (for example `cisco.ios.ios_config`) and pin collection versions in `requirements.yml`.
:::

### Q15: Which Ansible network collections exist and what are resource modules?

<!-- q: new=true; section=Ansible -->

**Answer:** Vendor content is shipped as **collections**:
- `cisco.ios`, `cisco.iosxr`, `cisco.nxos`
- `arista.eos`
- `junipernetworks.junos`
- `fortinet.fortios`
- `paloaltonetworks.panos`
- `ansible.netcommon` (shared connection plugins and generic modules such as `cli_command`, `cli_config`)
- `ansible.utils` and `ansible.netcommon` filters for parsing and IP/data manipulation

Modules come in three styles:
- **Command/config modules** (`ios_command`, `ios_config`): text-based, line-oriented, weaker idempotency.
- **Facts modules** (`ios_facts`): gather device data.
- **Resource modules** (`ios_vlans`, `ios_interfaces`, `ios_l3_interfaces`, `ios_bgp_global`): structured, declarative, with a `state` parameter.

Resource module states: `merged`, `replaced`, `overridden`, `deleted`, `gathered`, `rendered`, `parsed`.

**YAML:**
```yaml
- name: Ensure VLANs
  cisco.ios.ios_vlans:
    config:
      - vlan_id: 10
        name: users
      - vlan_id: 20
        name: voice
    state: merged
```

- `gathered` reads current config into structured data.
- `rendered` produces CLI offline without touching the device, useful in CI.
- `overridden` removes anything not listed; use with great care.

Prefer resource modules for idempotent, reviewable intent.

### Q16: How do you use Ansible check mode, diff, and handlers safely?

<!-- q: new=true; section=Ansible -->

**Answer:** **Check mode** (`--check`) asks modules to report what they *would* change without applying it; **diff mode** (`--diff`) shows the config delta. Together they give a dry run for review.

```bash
ansible-playbook -i inventory.yml site.yml --limit leaf01 --check --diff
```

Caveats:
- Support on network modules varies; text-based modules often compute a diff against the running config but not every module is accurate in check mode.
- Tasks depending on earlier changes may mis-predict, since earlier changes were not applied.
- Use `check_mode: false` on a read-only task that must always run, and `check_mode: true` to force dry run of a risky task.

**Handlers** run once at the end of a play (or on `meta: flush_handlers`) only if a task reported **changed**. Use them for saving config or reloading a service:

**YAML:**
```yaml
tasks:
  - name: Set SNMP location
    cisco.ios.ios_config:
      lines: [snmp-server location DC1]
    notify: write memory
handlers:
  - name: write memory
    cisco.ios.ios_config:
      save_when: always
```

Other safety tools:
- `serial: 1` or a percentage for **rolling** execution, `max_fail_percentage` to halt.
- `--limit` to target canaries.
- `backup: true` on config modules to store pre-change configs.

### Q17: How do you manage secrets in Ansible with Vault?

<!-- q: new=true; section=Ansible -->

**Answer:** **Ansible Vault** encrypts variables or whole files with a password or key, so credentials can live in Git without being readable. Decryption happens at run time on the control node.

```bash
# Encrypt a single value for use in vars
ansible-vault encrypt_string --vault-id prod@prompt 'S3cretValue' --name 'ansible_password'

# Encrypt a whole vars file
ansible-vault encrypt group_vars/all/vault.yml

# Run with the vault password supplied
ansible-playbook site.yml --vault-id prod@prompt
```

Good practice:
- Keep a **plain vars file** referencing a vault variable (for example `ansible_password: "{{ vault_net_password }}"`), so searches still find variable names.
- Use **multiple vault IDs** for separate environments.
- Supply the vault password from a CI secret or a script that fetches it from a secrets manager, not from a file in the repo.
- Use `no_log: true` on tasks that handle secrets so they are not printed.

**Architecture perspective:** Vault is fine for small teams, but at scale prefer a central secrets manager (HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, CyberArk) with **short-lived credentials**, rotation and audit logs. Ansible lookups and controller credential types integrate with these.

### Q18: A playbook shows "changed" on every run, or an Ansible network task fails with a timeout. How do you troubleshoot?

<!-- q: new=true; section=Ansible -->

**Answer:** Start by increasing verbosity: `-vvv` shows the connection and commands; `-vvvv` includes more SSH detail. Set `ANSIBLE_LOG_PATH` for a record.

**Always "changed" (idempotency problem):**
- Text-based `ios_config` lines that the device normalizes differently (abbreviations, reordered lines, hidden defaults) never match the running config. Write lines exactly as the device displays them, or use `parents`, `match`, and `replace` options.
- Use **resource modules** or a template with `--diff` to see the mismatch.
- `command` or `shell`-style tasks are always changed; set `changed_when`.

**Timeouts and connection failures:**
- Check `ansible_command_timeout` and `ansible_connect_timeout` (slow `show tech` or large configs need higher values).
- Verify `ansible_network_os` and connection type match; a wrong value causes prompt-detection hangs.
- Confirm privilege: missing `ansible_become` or enable secret yields prompt confusion.
- Banner or MOTD text and custom prompts may break prompt matching.
- Reach test: SSH manually from the control node, check ACLs on VTY, AAA reachability, and key exchange algorithm compatibility on old devices.
- Persistent connection issues: the `ansible-connection` daemon may hold stale sockets; check `persistent_command_timeout`.

**Common mistakes:** raising timeouts without finding the real hang, and leaving `host_key_checking` disabled everywhere.

### Q19: How does Terraform work, and why is it used for network infrastructure?

<!-- q: new=true; section=Terraform and IaC -->

**Answer:** **Terraform** is a declarative infrastructure-as-code tool. You describe **resources** in HCL; **providers** translate them to API calls. Terraform compares desired config with **state** and a refreshed view of reality, builds a dependency graph, and executes only the differences.

Core workflow:
- `terraform init`: download providers and configure the backend.
- `terraform plan`: show create, change and destroy actions.
- `terraform apply`: execute the plan.
- `terraform destroy`: remove managed resources.

**HCL (AWS VPC networking):**
```hcl
resource "aws_vpc" "main" {
  cidr_block           = "10.20.0.0/16"
  enable_dns_hostnames = true
  tags = { Name = "prod-vpc" }
}

resource "aws_subnet" "app_a" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.20.1.0/24"
  availability_zone = "us-east-1a"
}
```

Why it suits networks:
- Cloud networking (VPCs, route tables, gateways, security groups, Azure VNets) is API-driven and ideal for IaC.
- Providers exist for ACI, F5 BIG-IP, PAN-OS, FortiOS and more.
- The **plan** is a reviewable change preview.
- Reuse through **modules** gives standard landing zones.

It is weaker for classic CLI-based devices, where Ansible or NETCONF tooling is usually a better fit.

### Q20: What is Terraform state, and how do remote state and locking work?

<!-- q: new=true; section=Terraform and IaC -->

**Answer:** **State** maps your configuration to real resources (IDs, attributes) and enables Terraform to compute diffs. Losing or corrupting it causes duplicates or orphaned resources, so it needs care.

Rules:
- Do not keep state on a laptop for shared infrastructure; use a **remote backend** (S3, Azure Blob Storage, GCS, Terraform Cloud/HCP, GitLab).
- Enable **state locking** so two applies cannot run at once.
- Enable **encryption and versioning** on the bucket; state can contain **secrets** in plain text.
- Restrict access tightly (least privilege IAM).

**HCL (S3 backend):**
```hcl
terraform {
  backend "s3" {
    bucket       = "corp-tf-state"
    key          = "network/prod/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

:::update
Newer Terraform releases support native S3 locking with `use_lockfile`. Older setups used a DynamoDB table (`dynamodb_table`) for locking; that approach is deprecated in newer versions. Check your Terraform version.
:::

Other points:
- **Split state** by blast radius (per environment, per layer such as network, security, compute) so a bad apply affects less.
- Use `terraform state list` and `terraform state show` to inspect; use `terraform import` or `import` blocks to adopt existing resources.
- Never edit state by hand unless recovering, and back it up first.

### Q21: How do modules, workspaces and environments help structure network Terraform?

<!-- q: new=true; section=Terraform and IaC -->

**Answer:** A **module** is a reusable group of resources with inputs (variables) and outputs. A network module might create a VPC, subnets, route tables, NAT gateways and flow logs from a few parameters, enforcing company standards.

**HCL (calling a module):**
```hcl
module "vpc_prod" {
  source   = "./modules/vpc"
  name     = "prod"
  cidr     = "10.20.0.0/16"
  az_count = 3
}
```

**Environments** can be separated by:
- **Directories or root modules per environment** (dev, test, prod), each with its own backend key. This is explicit and most popular for production.
- **Workspaces**: multiple state files from the same config. Useful for short-lived copies, but they hide which environment you are in and share backend credentials, so many teams avoid them for prod separation.
- **Separate accounts or subscriptions** per environment, which gives the strongest isolation.

Best practices:
- Version modules (Git tags or a registry) and **pin versions**.
- Keep modules small and opinionated; avoid giant "do everything" modules.
- Pin provider versions in `required_providers` and commit `.terraform.lock.hcl`.
- Use `variable` validation blocks to reject bad CIDRs.
- Keep environment differences in `.tfvars` files, not in code branches.

### Q22: Which Terraform providers exist for ACI, F5, firewalls and cloud networking, and what are the caveats?

<!-- q: new=true; section=Terraform and IaC -->

**Answer:** Common providers:
- **Cloud**: `hashicorp/aws`, `hashicorp/azurerm`, `hashicorp/google` for VPC/VNet, routing, firewalls, load balancers, VPN and transit.
- **Cisco ACI**: `CiscoDevNet/aci` for tenants, VRFs, bridge domains, EPGs and contracts via the APIC.
- **F5 BIG-IP**: `F5Networks/bigip`, typically combined with Application Services (AS3 or Declarative Onboarding) for declarative app config.
- **Palo Alto**: `PaloAltoNetworks/panos` for rules, objects and zones on firewalls and Panorama.
- **Fortinet**: `fortinetdev/fortios`.
- **Others**: Meraki, Infoblox, NSX, Juniper Apstra and more.

**HCL (Azure VNet):**
```hcl
resource "azurerm_virtual_network" "hub" {
  name                = "vnet-hub"
  location            = azurerm_resource_group.net.location
  resource_group_name = azurerm_resource_group.net.name
  address_space       = ["10.0.0.0/16"]
}
```

Caveats:
- Firewall and controller providers often need a **commit** step that is separate from the resource change; understand how the provider handles it.
- Provider coverage lags vendor features; unsupported attributes force workarounds.
- **Rule ordering** on firewalls can create perpetual diffs.
- Mixing manual GUI edits with Terraform creates **drift**, so decide ownership clearly.
- Large rule sets can make plan and apply slow because of per-object API calls.

### Q23: What is configuration drift, and how do you detect and handle it?

<!-- q: new=true; section=Terraform and IaC -->

**Answer:** **Drift** is a difference between the declared intent (code, source of truth) and the actual running state, usually caused by emergency CLI edits, GUI changes, partial failures or out-of-band tools.

**Detection:**
- **Terraform**: `terraform plan` (optionally scheduled, with `-detailed-exitcode`) refreshes state and reports differences; exit code 2 means changes are pending.
- **Ansible**: run playbooks in `--check --diff` mode on a schedule and alert when anything would change.
- **Config backups**: nightly backup then diff against golden or rendered config (Git-based tools such as Oxidized or RANCID style collectors).
- **Compliance tools**: NAPALM `compliance_report`, Batfish, pyATS, or vendor products.

**Shell (scheduled drift check):**
```bash
terraform plan -detailed-exitcode -input=false -lock=false > plan.txt
rc=$?
if [ "$rc" -eq 2 ]; then echo "Drift detected"; fi
```

**Handling:**
- Decide per finding: was the device change correct (update the code) or wrong (reconcile the device)?
- Auto-remediate only low-risk, well-understood items; route others to a ticket.
- Use RBAC and break-glass procedures so manual changes are rare and reconciled afterwards.
- Track drift as a metric; a rising trend signals process problems.

### Q24: How do you safely adopt existing network resources into Terraform, and what happens if a plan shows destroy?

<!-- q: new=true; section=Terraform and IaC -->

**Answer:** **Importing** brings already-existing resources under management without recreating them. Process:
- Write the resource block to match the real resource.
- Import it, either with `terraform import aws_vpc.main vpc-0abc...` or a declarative `import` block (newer versions) that also supports `plan -generate-config-out`.
- Run `plan` and iterate until the diff is empty, so nothing unexpected changes.

**HCL (import block):**
```hcl
import {
  to = aws_vpc.main
  id = "vpc-0abc1234"
}
```

**When a plan shows a destroy or replace:**
- Read why: attributes marked "forces replacement" (for example a subnet CIDR or AZ change) mean destroy then create, which can take down traffic.
- Never apply blindly; save the plan with `terraform plan -out=tfplan`, review, and apply that exact file with `terraform apply tfplan`.
- Protect critical resources with `lifecycle { prevent_destroy = true }` and use `create_before_destroy` where safe.
- Use `ignore_changes` sparingly for attributes managed elsewhere.
- Use `terraform state mv` or `moved` blocks when refactoring so resources are not recreated.

**Common mistakes:** renaming a resource address without `moved`, causing destroy and recreate, and applying a plan generated hours earlier against changed infrastructure.

### Q25: What is NETCONF and how do you use it from Python?

<!-- q: new=true; section=APIs, Models and Telemetry -->

**Answer:** **NETCONF** (RFC 6241) is an XML-based management protocol, normally over **SSH on port 830**. It separates **configuration** from **operational** data, supports multiple **datastores** (running, candidate, startup), **transactional** edits with **commit**, and **locking**. Data structure is defined by **YANG** models.

**Python (ncclient):**
```python
import os
from ncclient import manager

with manager.connect(host="10.0.0.1", port=830,
                     username=os.environ["NET_USER"],
                     password=os.environ["NET_PASS"],
                     hostkey_verify=True,
                     device_params={"name": "default"}) as m:
    cfg = m.get_config(source="running")
    print(cfg.xml[:500])
    for cap in list(m.server_capabilities)[:5]:
        print(cap)
```

Operations: `get`, `get-config`, `edit-config`, `lock`, `unlock`, `commit`, `discard-changes`, `validate`.

Benefits over CLI scraping:
- Structured, schema-checked data.
- Atomic changes with candidate datastore and **confirmed commit**, which auto-reverts if you do not confirm in time.
- Clear error reporting (`rpc-error`).

Gotchas: payloads must use the correct namespace for the model; vendors differ in supported datastores; and `hostkey_verify=False` should be limited to labs.

### Q26: What is RESTCONF, and how does it compare with NETCONF?

<!-- q: new=true; section=APIs, Models and Telemetry -->

**Answer:** **RESTCONF** (RFC 8040) exposes **YANG-modelled** data through HTTP methods, using JSON or XML. It is easier for developers who already know REST, but offers fewer features than NETCONF.

| Aspect | NETCONF | RESTCONF |
|---|---|---|
| Transport | SSH (830) | HTTPS (443) |
| Encoding | XML | JSON or XML |
| Datastores | Running, candidate, startup | Mainly running (unified) |
| Transactions | Lock, commit, confirmed commit | Each request is its own operation |
| Style | RPC | CRUD via GET, POST, PUT, PATCH, DELETE |

**Python (requests):**
```python
import os
import requests

url = "https://10.0.0.1/restconf/data/ietf-interfaces:interfaces"
headers = {"Accept": "application/yang-data+json"}
r = requests.get(url, headers=headers,
                 auth=(os.environ["NET_USER"], os.environ["NET_PASS"]),
                 verify="/etc/ssl/certs/lab-ca.pem", timeout=10)
r.raise_for_status()
for i in r.json()["ietf-interfaces:interfaces"]["interface"]:
    print(i["name"])
```

Notes:
- Resource paths follow the YANG tree; list keys appear in the URL (`interface=GigabitEthernet1`).
- `PUT` replaces the target resource, `PATCH` merges, `POST` creates a child.
- Always set `timeout` and verify TLS certificates.
- Use NETCONF when you need multi-step transactional changes.

### Q27: What are YANG models, and what are the differences between IETF, OpenConfig and native models?

<!-- q: new=true; section=APIs, Models and Telemetry -->

**Answer:** **YANG** (RFC 7950) is a data-modelling language that defines the structure, types and constraints of configuration and state data. It is the schema behind NETCONF, RESTCONF and gNMI: the protocol is the transport; YANG says what the data looks like.

Model families:
- **IETF models** (for example `ietf-interfaces`, `ietf-ip`): standardized but often minimal and vendor-extended.
- **OpenConfig** (for example `openconfig-interfaces`, `openconfig-bgp`): operator-driven, vendor-neutral, strong on telemetry and a common config/state layout.
- **Native (vendor) models** (for example `Cisco-IOS-XE-native`): full feature coverage, but not portable.

Practical points:
- Real multi-vendor portability is limited because platforms implement subsets and **deviations** of OpenConfig; test per platform.
- Models separate **config** (read-write) from **state** (read-only) subtrees.
- Tools: `pyang` for validating and viewing trees (`pyang -f tree`), YANG Suite, and `ncclient` capability exchange to see supported models.

```bash
pyang -f tree ietf-interfaces.yang | head -20
```

Architect view: use OpenConfig where mature (telemetry, interfaces, BGP), native models for gaps, and abstract differences behind your own data model so the rest of automation is not coupled to vendor paths.

### Q28: How does gNMI streaming telemetry work, and how do you use gNMIc?

<!-- q: new=true; section=APIs, Models and Telemetry -->

**Answer:** **gNMI** is a gRPC-based protocol with four main RPCs: **Capabilities**, **Get**, **Set** and **Subscribe**. Data is addressed by **YANG paths** and encoded as JSON, JSON_IETF or protobuf. Instead of polling with SNMP, the device **streams** data to a collector, giving higher resolution and lower overhead.

**Subscription modes:**
- **Stream** with `sample` (periodic), `on_change` (only when a value changes) or `target_defined`.
- **Once** (one snapshot) and **Poll** (client-triggered).

**gNMIc** is an open-source CLI and collector for gNMI.

**Shell (gnmic):**
```bash
gnmic -a 10.0.0.1:57400 -u "$NET_USER" -p "$NET_PASS" --skip-verify \
  subscribe --path "/interfaces/interface/state/counters" \
  --mode stream --stream-mode sample --sample-interval 10s
```

Use `capabilities` first to learn supported models and encodings, then `get` and `set` for one-off reads or changes. gNMIc can export to Prometheus, InfluxDB, Kafka or NATS.

Design points:
- **Dial-in** (collector connects) versus **dial-out** (device pushes) depends on firewalls and scale.
- Use TLS with proper certificates; `--skip-verify` is for labs only.
- Pick `on_change` for state such as BGP session status and `sample` for counters.
- Watch collector load and cardinality in the time-series database.

:::accuracy
Telemetry does not replace alerting logic. It supplies data; you still need thresholds, baselines and correlation in the monitoring platform.
:::

### Q29: What are common REST API gotchas: authentication, pagination, rate limits, and errors?

<!-- q: new=true; section=APIs, Models and Telemetry -->

**Answer:** Most controller and SoT integrations use REST, and the same issues recur.

- **Authentication**: basic auth, API keys, bearer tokens, or session cookies. Tokens **expire**; refresh or re-authenticate on 401 rather than failing the whole run. Store tokens in a secrets manager, never in code.
- **Pagination**: results are split into pages using `limit`/`offset`, cursors, or a `next` link. Forgetting to follow pages silently drops data.
- **Rate limits**: expect **HTTP 429**; honour `Retry-After` and use exponential backoff.
- **TLS**: verify certificates; supply a CA bundle for internal CAs.
- **Idempotency**: `GET`, `PUT` and `DELETE` should be idempotent; `POST` usually is not, so check existence first.
- **Timeouts**: always set them.
- **Async operations**: some controllers return a task ID that you must poll.

**Python (requests):**
```python
import os
import requests

def get_all(url, token):
    s = requests.Session()
    s.headers["Authorization"] = f"Token {token}"
    results = []
    while url:
        r = s.get(url, timeout=15)
        r.raise_for_status()
        body = r.json()
        results.extend(body["results"])
        url = body.get("next")
    return results

devices = get_all("https://netbox.example.net/api/dcim/devices/",
                  os.environ["NETBOX_TOKEN"])
```

Use a `Session` for connection reuse and check `status_code` and error bodies, since some APIs return 200 with an error payload.

### Q30: How do you decide between SNMP, CLI, NETCONF/RESTCONF and gNMI for data collection and change?

<!-- q: new=true; section=APIs, Models and Telemetry -->

**Answer:** Choose per use case and platform support.

| Interface | Strengths | Weaknesses |
|---|---|---|
| **CLI over SSH** | Works everywhere, full feature access | Unstructured text, fragile parsing, slow |
| **SNMP** | Universal monitoring, mature | Poll-based, weak config support, v3 needed for security |
| **NETCONF** | Transactions, candidate datastore, models | XML complexity, uneven vendor support |
| **RESTCONF** | Simple HTTP/JSON | No candidate or commit semantics |
| **gNMI** | Streaming telemetry, efficient, model-based | Requires newer software, collector infrastructure |
| **Vendor REST API** | Rich controller features | Proprietary, varies widely |

Decision guidance:
- **Telemetry at scale**: gNMI streaming (with SNMP as fallback for legacy gear).
- **Transactional config**: NETCONF with confirmed commit, or vendor commit/rollback features.
- **Legacy or odd platforms**: CLI via Netmiko with structured parsing.
- **Controllers (ACI, Meraki, DNA Center, Panorama)**: use their API, because that is the supported control point.

**Design considerations:** a mixed estate is normal. Build an abstraction layer so playbooks and workflows call "get interfaces" or "set NTP" and the driver underneath varies. Record which devices support which interface in the SoT, and plan for lifecycle upgrades that unlock better options.

### Q31: What does a CI/CD pipeline for network changes look like?

<!-- q: new=true; section=CI/CD and Operations -->

**Answer:** A **network CI/CD pipeline** automatically validates and deploys changes committed to Git, with human approval at the right points.

Typical stages:
- **Lint and syntax**: `yamllint`, `ansible-lint`, `terraform fmt -check`, `terraform validate`, `flake8`/`ruff`.
- **Unit and render tests**: render Jinja2 templates with test data; assert expected output; validate data against JSON Schema.
- **Static analysis**: Batfish-style config analysis for reachability, ACL and routing checks without touching devices.
- **Plan or dry run**: `terraform plan`, Ansible `--check --diff`; attach the output to the PR.
- **Approval**: manual gate for production.
- **Deploy**: staged waves, starting with a canary.
- **Post-checks**: verify BGP/OSPF neighbours, interface state, reachability; fail the pipeline and trigger rollback if they fail.

**YAML (GitLab CI):**
```yaml
stages: [lint, test, plan, deploy]

lint:
  stage: lint
  script:
    - yamllint .
    - ansible-lint playbooks/

render:
  stage: test
  script:
    - python tests/render_all.py

deploy_canary:
  stage: deploy
  script:
    - ansible-playbook site.yml --limit canary
  when: manual
  environment: production
```

Use protected branches, protected variables for secrets, and a dedicated runner with network reachability and tightly scoped credentials.

### Q32: How do pre-change and post-change checks work, and where do pyATS and Batfish fit?

<!-- q: new=true; section=CI/CD and Operations -->

**Answer:** **Pre-checks** capture baseline state and confirm the network is healthy before change; **post-checks** confirm the change worked and did no harm. Compare the two snapshots.

What to check:
- Control plane: BGP/OSPF neighbour counts and states, route counts, EVPN/VXLAN peers.
- Data plane: reachability to key prefixes, ping/traceroute probes.
- Interfaces: up/down, error counters, optics levels.
- Platform: CPU, memory, logs since change.
- Application: synthetic tests to critical services.

**pyATS/Genie**: Cisco's test framework (works multi-vendor with parsers) that can learn device features, take snapshots and **diff** them. Its CLI can capture and compare:

```bash
pyats learn ospf --testbed-file testbed.yaml --output pre
# make change
pyats learn ospf --testbed-file testbed.yaml --output post
pyats diff pre post
```

**Batfish** is an offline **network configuration analysis** tool: it ingests device configs, builds a model, and answers questions such as "does traffic A reach B", "which ACL lines are unreachable", "what changes in forwarding between two snapshots". It runs in CI **before** deployment, catching errors in design and policy without touching the network. It models configs, so it does not see runtime faults like a failing optic.

Combine them: Batfish for pre-deployment intent verification, pyATS or similar for live pre/post validation.

### Q33: How do you implement rollback and canary deployments for network changes?

<!-- q: new=true; section=CI/CD and Operations -->

**Answer:** Networks cannot always "undo" cleanly, so design rollback before the change.

**Rollback mechanisms:**
- **Pre-change backup** of running config, plus a tested restore procedure.
- **Platform features**: Junos `commit confirmed`, IOS XE `configure replace ... time` or archive rollback, NX-OS checkpoints and rollback, NETCONF **confirmed commit**.
- **Reverse changes**: the pipeline re-applies the previous Git version.
- **Terraform**: apply the previous commit; remember some resource changes are not reversible (deleted resources lose data).

**Python (NAPALM, auto-revert on failure):**
```python
dev.load_merge_candidate(filename="change.cfg")
diff = dev.compare_config()
dev.commit_config()
if not post_checks_ok(dev):
    dev.rollback()
```

**Canary approach:**
- Apply to one low-risk device or site first.
- Soak for a defined time and run **automated health checks**.
- Expand in waves (for example 1, 10 percent, 50 percent, rest) with a failure threshold that **halts** the rollout.
- Ensure redundant pairs are never changed simultaneously.

**Common mistakes:** a rollback path that depends on the very device or link just changed (use out-of-band access), untested rollback, and treating "config applied" as success without a health check.

### Q34: How do you manage secrets and credentials for automation?

<!-- q: new=true; section=CI/CD and Operations -->

**Answer:** Automation holds powerful credentials, so it is a prime target.

Principles:
- **Never** store secrets in Git, playbooks, container images or logs.
- Use a **secrets manager** (HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, CyberArk) and fetch at run time.
- Prefer **short-lived, dynamically issued** credentials or certificates over long-lived passwords.
- Give automation **dedicated service accounts** with **least privilege**; use AAA command authorization to restrict what pipelines can run.
- Prefer SSH keys, API tokens with scopes, or mutual TLS to shared passwords.
- **Rotate** credentials and revoke on staff or pipeline changes.
- Mask variables in CI and set `no_log: true` in Ansible.
- Audit access and tie device logs back to the pipeline run ID.

**Python (HashiCorp Vault, hvac):**
```python
import os
import hvac

client = hvac.Client(url=os.environ["VAULT_ADDR"], token=os.environ["VAULT_TOKEN"])
secret = client.secrets.kv.v2.read_secret_version(path="network/ios")
password = secret["data"]["data"]["password"]
```

In CI, prefer **workload identity** (OIDC federation to the cloud or Vault) so the pipeline needs no stored static secret.

:::accuracy
Environment variables are better than hard-coding but are not a vault: they can leak through process listings, crash dumps and debug logs. Treat them as a delivery mechanism for secrets that came from a manager.
:::

### Q35: What is event-driven automation, and what is ZTP?

<!-- q: new=true; section=CI/CD and Operations -->

**Answer:** **Event-driven automation** reacts to signals rather than schedules or manual runs. Sources include syslog, SNMP traps, streaming telemetry thresholds, monitoring alerts and webhooks. A rule engine matches events and triggers an action, such as a playbook or script.

Examples:
- Interface flapping alert triggers diagnostic collection and opens a ticket with the output attached.
- Config change syslog triggers a compliance check.
- Cloud route table change event triggers validation.

Tools: **Event-Driven Ansible** (rulebooks with sources and actions), **StackStorm**, webhook-driven CI jobs, and on-box scripting such as **EEM** (Cisco) or event-options (Junos).

**YAML (Event-Driven Ansible rulebook):**
```yaml
- name: React to link down alerts
  hosts: all
  sources:
    - ansible.eda.webhook:
        host: 0.0.0.0
        port: 5000
  rules:
    - name: Collect diagnostics
      condition: event.payload.alert == "link_down"
      action:
        run_playbook:
          name: collect_diag.yml
```

Guardrails: **rate-limit** and dedupe events, restrict auto-remediation to safe actions, and keep a human in the loop for risky ones.

**ZTP (zero-touch provisioning)**: a new device boots, gets an IP and a pointer (DHCP option 66/67 or similar), downloads a script or config plus software image from a server, and joins the network without hands-on work. Secure it with serial-number allowlists, signed images and a staging VLAN.

### Q36: How do you do configuration compliance checking and run changes safely in change windows?

<!-- q: new=true; section=CI/CD and Operations -->

**Answer:** **Compliance** checks verify that devices meet a defined standard (NTP, AAA, logging, SNMPv3, banners, disabled services, CIS-style baselines).

Approaches:
- **Golden config**: render the intended config from the SoT and diff against the backup.
- **Rule-based**: assert that certain lines or sections exist or are absent.
- **NAPALM** `compliance_report` against a YAML validation file.
- Vendor and open-source tools such as Nautobot golden config, Batfish, or pyATS.

**YAML (NAPALM validation file):**
```yaml
- get_facts:
    os_version: "17.9.4"
- get_ntp_servers:
    _mode: strict
    10.9.9.9: {}
```

```python
report = dev.compliance_report("validate.yml")
print(report["complies"])
```

**Safe change windows:**
- Automate **pre-checks** and refuse to start if the network is unhealthy.
- Apply in waves with halt conditions and automated **post-checks**.
- Use confirmed commit or timed rollback.
- Keep **out-of-band access** and a freeze calendar.
- Record the change ID, diff and results automatically for audit.
- Automation shortens the window but does not remove the need for approval, communication and an agreed abort point.

### Q37: Design an automation strategy for a large enterprise network. Where do you start and what is the target architecture?

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** A company with 2,000 devices across campus, WAN and data centres, three vendors and manual CLI changes wants to adopt automation.

**Architecture perspective:** Build in layers, delivering value at each step.
- **Foundation**: a **source of truth** (NetBox/Nautobot) with clean data, an inventory of devices and owners, standardized naming and config baselines.
- **Visibility first**: nightly config backups, state collection, and compliance reports. Read-only work builds trust and exposes data problems.
- **Templating**: Jinja2 and YAML for repeatable configs (access ports, VLANs, standard device roles).
- **Pipeline**: Git, code review, linting, rendering tests, then deploy via Ansible/Nornir/Terraform with pre/post checks.
- **Closed loop**: telemetry and drift detection feeding tickets or event-driven remediation.

**Design considerations:**
- Standardize first: automation of 40 snowflake designs multiplies complexity.
- Pick tools to fit team skills; one primary toolchain beats five.
- Use a self-service layer (ticketing or portal) for common requests, backed by the pipeline.
- Define **guardrails**: protected branches, scoped credentials, blast-radius limits, approvals for high-risk changes.
- Measure: change lead time, failure rate, rollback rate, time saved, drift count.

**Follow-up questions:** How do you handle brownfield devices that do not match templates? Answer: bring them under management gradually, import current state, normalize in waves, and exempt exceptions explicitly.

### Q38: How do you build the business case and drive adoption of network automation across the organization?

<!-- q: new=true; section=Scenarios and Design -->

**Answer:** Frame it as **risk reduction and speed**, not tool adoption.

**ROI components:**
- **Time saved**: tasks per month times minutes saved times loaded cost.
- **Error reduction**: fewer outages from manual mistakes; estimate using past incident costs.
- **Lead time**: faster delivery of requests (days to minutes) supports business projects.
- **Compliance and audit**: automated evidence reduces audit effort.
- **Scale**: growth without proportional headcount.

Be honest about **costs**: training, tooling, platform maintenance, data clean-up and the temporary slowdown while teams learn.

**Adoption approach:**
- Start with a **pilot** with visible, safe wins and publish the numbers.
- Create a small **platform team** or champions who build shared roles, modules and templates.
- Train engineers in Git, YAML and Python basics; pair automation experts with domain experts.
- Make the automated path the **easiest** path (self-service, templates) rather than mandating it.
- Involve security, change management and operations early; map the pipeline approvals to existing change policy.
- Address fear: automation removes toil, and engineers move to design and reliability work.

**Common mistakes:** a big-bang rewrite, no executive sponsor, no ownership of the code after the initial project, and measuring activity (scripts written) instead of outcomes.

### Q39: A scheduled automation run pushed a bad config to many devices. How do you respond, and how do you prevent a repeat?

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** A pipeline pushed an incorrect route-map to 60 edge routers; BGP sessions dropped on several.

**Troubleshooting and response:**
- **Stop the blast**: cancel the running job and disable the schedule or pipeline trigger. Trigger the kill switch if you have one.
- **Assess**: use monitoring and the run logs to list which devices changed and which are impaired.
- **Restore service first**: apply the last known-good config by re-running the previous Git version, platform rollback or restoring backups; prioritize the most critical sites. Use out-of-band access if the production path is down.
- **Communicate** with incident roles, and record the timeline.
- **Verify** with post-checks (neighbours, routes, reachability).

**Root cause review (blameless):**
- Why did review miss it? Was there no policy test?
- Why were all devices changed at once? No canary or wave gate.
- Why did the health check not halt it?

**Preventive controls:**
- **Canary and waves** with automatic halt on failed post-checks.
- Batfish or similar **pre-deployment analysis** of route policy.
- `--check --diff` output attached to PRs and required approvals for protected policy files.
- **Confirmed commit/timed rollback** on risky changes.
- Failure threshold in the runner (stop after N failures).
- Change freeze windows, plus tested rollback drills.

**Common mistakes:** fixing devices by hand while the pipeline is still running, which creates drift and conflicting writes.

### Q40: Design a multi-vendor, multi-cloud network automation workflow for provisioning a new site or VPC with guardrails.

<!-- q: new=true; section=Scenarios and Design -->

**Scenario:** The business requests a new branch with SD-WAN/VPN to AWS and Azure, firewall policy, and IP addressing, delivered in a day with full audit.

**Architecture perspective:** One request, one pipeline, many targets.
- **Intake**: a ticket or portal form creates a structured request (site name, size, role, services). Validate it against a JSON Schema.
- **Allocation**: the pipeline calls the **source of truth** API to reserve prefixes, VLANs and device records, recording the intent in Git or the SoT.
- **Cloud**: **Terraform** modules create the VPC/VNet, route tables, VPN or transit attachments and security groups; remote state with locking, per-environment state files.
- **On-prem**: Ansible or Nornir renders router and switch config from templates; firewall objects and rules go through the firewall provider or API, followed by a commit.
- **ZTP**: the branch device onboards using a serial-number allowlist and fetches its rendered config.
- **Validation**: Batfish/policy checks before deploy; pyATS or probes after (tunnels up, BGP established, reachability).
- **Evidence**: output, diff and approvals attached to the change record automatically.

**Guardrails:**
- Policy as code (for example OPA or Sentinel rules: no `0.0.0.0/0` inbound, approved CIDR ranges only).
- Approval gates for firewall and routing policy; automatic for low-risk items.
- Scoped, short-lived credentials via a secrets manager and OIDC.
- Idempotent steps so the pipeline can resume after partial failure.
- Rollback plan per stage and a defined owner for the resulting code.

**Follow-up questions:** What if the cloud API rate-limits you? Use backoff and reduce parallelism. What if the firewall change fails after the cloud step? Reverse in order, or leave the isolated resources unused until the next run converges.
