"""
Rich seed data for demos: curriculum-aligned topics, wiki entries, logs, and plans.

Study-focused: each topic includes a full study guide (overview, key points, drills, resources).
"""

from __future__ import annotations

# (title, category, difficulty, rehearsal) — rehearsal anchors the key_points line
_TOPIC_RAW: list[tuple[str, str, str, str]] = [
    (
        "Client–Server Architecture",
        "fundamentals",
        "beginner",
        "Rehearse: request/response path, who owns state, failure domains. Draw browser → API → DB.",
    ),
    (
        "HTTP and HTTPS",
        "fundamentals",
        "beginner",
        "Drill verbs + idempotency, safe vs unsafe methods, TLS handshake story, common status codes.",
    ),
    (
        "DNS (Domain Name System)",
        "fundamentals",
        "beginner",
        "Trace resolver chain: stub → recursive → authoritative; TTL and caching implications.",
    ),
    (
        "Latency vs Throughput",
        "fundamentals",
        "beginner",
        "Practice explaining p99 vs average; when optimizing one hurts the other.",
    ),
    (
        "Vertical vs Horizontal Scaling",
        "fundamentals",
        "beginner",
        "Memorize trade-offs: simpler ops vs elastic scale; stateful service pitfalls.",
    ),
    (
        "CAP Theorem and Trade-offs",
        "fundamentals",
        "beginner",
        "Be honest: CP vs AP examples; '2 of 3' nuance in real partitions.",
    ),
    (
        "SQL vs NoSQL Foundations",
        "databases",
        "beginner",
        "Flashcards: ACID, joins, schema vs flexible documents; pick based on access patterns.",
    ),
    (
        "Load Balancers",
        "scalability",
        "intermediate",
        "Compare algorithms (round robin, least conn, consistent hashing for caches).",
    ),
    (
        "Caching Strategies",
        "scalability",
        "intermediate",
        "Recite cache-aside vs read-through vs write-through vs write-behind; stampede mitigation.",
    ),
    (
        "CDN (Content Delivery Network)",
        "scalability",
        "intermediate",
        "Sketch edge POP → origin; cache keys, purge, dynamic vs static split.",
    ),
    (
        "Database Indexing",
        "databases",
        "intermediate",
        "Explain B-tree vs hash, covering indexes, write amplification, selective indexes.",
    ),
    (
        "Message Queues and Async Processing",
        "scalability",
        "intermediate",
        "Reliability: at-least-once vs exactly-once; dead-letter queues; backpressure.",
    ),
    (
        "API Design: REST vs GraphQL",
        "architecture",
        "intermediate",
        "Trade-offs: over/under-fetching, versioning, pagination, N+1 in GraphQL.",
    ),
    (
        "Monolith vs Microservices",
        "architecture",
        "intermediate",
        "When to start monolith; extraction triggers; distributed tracing need.",
    ),
    (
        "Database Replication",
        "databases",
        "intermediate",
        "Leader/follower lag, read-your-writes, failover, split-brain risks.",
    ),
    (
        "Database Sharding",
        "databases",
        "advanced",
        "Choose shard key, hotspot avoidance, resharding story, cross-shard queries pain.",
    ),
    (
        "Event-Driven Architecture",
        "architecture",
        "advanced",
        "Outbox pattern, idempotent consumers, ordering guarantees, saga vs choreography.",
    ),
    (
        "Rate Limiting",
        "scalability",
        "advanced",
        "Token bucket vs leaky bucket; where to enforce (edge, API GW, service).",
    ),
    (
        "Fault Tolerance and Resilience",
        "architecture",
        "advanced",
        "Timeouts, retries with jitter, circuit breakers, bulkheads, graceful degradation.",
    ),
    (
        "Distributed Systems Basics",
        "architecture",
        "advanced",
        "Clocks, partial failures, network partitions; why 'distributed is hard'.",
    ),
    (
        "Consistency Models",
        "databases",
        "advanced",
        "Linearizable vs sequential vs causal vs eventual; latency implications.",
    ),
    (
        "Data Partitioning Strategies",
        "databases",
        "advanced",
        "Horizontal vs vertical; hot partitions; rebalancing workflows.",
    ),
    (
        "Observability: Logs, Metrics, Traces",
        "architecture",
        "advanced",
        "Golden signals, RED/USE, sampling, correlation IDs across services.",
    ),
    (
        "Security: AuthN, AuthZ, Encryption",
        "fundamentals",
        "advanced",
        "JWT trade-offs, OAuth2/OIDC flow, RBAC/ABAC, TLS everywhere, secrets hygiene.",
    ),
    (
        "Requirements: Functional vs Non-Functional",
        "architecture",
        "advanced",
        "Practice scoping: latency SLOs, availability, consistency, cost, compliance.",
    ),
    (
        "Capacity Estimation and Back-of-the-Envelope",
        "scalability",
        "advanced",
        "QPS, storage, bandwidth; round aggressively; state assumptions aloud.",
    ),
    (
        "End-to-End Architecture Communication",
        "architecture",
        "advanced",
        "Narrate APIs, data model, scaling plan, failure modes in 45 minutes.",
    ),
    (
        "Bottleneck Identification",
        "scalability",
        "advanced",
        "DB CPU, lock contention, fan-out, cold starts—tie each to measurement.",
    ),
    (
        "Cost vs Performance Trade-offs",
        "architecture",
        "advanced",
        "When to pay for managed services, reserved capacity, caching spend.",
    ),
]


def _expand_topic(title: str, category: str, difficulty: str, rehearsal: str) -> dict[str, str]:
    cat_label = category.replace("_", " ").title()
    diff_label = difficulty.title()
    return {
        "title": title,
        "category": category,
        "difficulty": difficulty,
        "study_overview": (
            f"This topic—{title}—is part of your system design curriculum under **{cat_label}** "
            f"at a **{diff_label}** level. "
            "Use this guide before you log a study session: skim the overview, drill the key points, "
            "then run the practice block. In interviews, connect every concept to latency, availability, "
            "consistency, or cost."
        ),
        "key_points": (
            f"• Interview rehearsal: {rehearsal}\n"
            "• Name at least one real system where this shows up (product you use or a public case study).\n"
            "• List trade-offs: what gets better, what gets worse, and when you would NOT use this approach.\n"
            "• Tie to observability: what metric or log would prove this part is healthy or failing?"
        ),
        "how_to_study": (
            "1) **Read (15–25 min)** — one solid article or book section; write 5 unknown terms and define them.\n"
            "2) **Diagram (15 min)** — sketch how this fits in client → edge → app → data; label trust boundaries.\n"
            "3) **Active recall (10 min)** — explain the topic aloud in 90 seconds without notes; record gaps.\n"
            "4) **Q&A (10 min)** — write 3 likely interview questions and bullet answers.\n"
            "5) **Log it** — add a Study log with time, confidence (1–5), and one concrete follow-up task."
        ),
        "suggested_resources": (
            "• *System Design Primer* (GitHub) — search within the repo for this topic.\n"
            "• *Designing Data-Intensive Applications* — for storage, replication, partitioning, streams.\n"
            "• ByteByteGo / freeCodeCamp / GeeksforGeeks — diagram-heavy explanations.\n"
            "• Official docs for the stack you use (AWS/GCP/Azure) when the topic maps to a product (LB, CDN, DNS)."
        ),
    }


SEED_TOPICS: list[dict[str, str]] = [_expand_topic(*row) for row in _TOPIC_RAW]

# Deep wiki rows (concept_name -> fields). Tailored for active recall + interviews.
SEED_KNOWLEDGE: list[dict[str, str]] = [
    {
        "concept_name": "Client–Server Model",
        "definition": (
            "Clients initiate work; servers provide resources or computation. The boundary defines "
            "trust zones, network hops, and where you validate input. Most web and mobile apps are "
            "client–server with optional intermediaries (CDN, API gateway)."
        ),
        "real_world_analogy": (
            "A restaurant: you (client) order; kitchen (server) prepares; waiters (network) carry messages. "
            "If the kitchen is slow, caching pre-made dishes at the counter is like a CDN."
        ),
        "when_to_use": (
            "Default model for interactive systems. Prefer thin clients when you need centralized policy, "
            "updates, and data control."
        ),
        "pros": "Centralized logic; easier patching; clear ownership of data.",
        "cons": "Network latency; server becomes SPOF without redundancy; auth every hop matters.",
        "example_systems": "Gmail web UI + Gmail API; mobile banking apps; most SaaS dashboards.",
        "related_concepts": "HTTP, load balancers, API gateways, stateless services.",
    },
    {
        "concept_name": "HTTP / HTTPS Essentials",
        "definition": (
            "HTTP is an application protocol for hypermedia. HTTPS wraps HTTP with TLS for confidentiality "
            "and integrity. Methods express intent; status codes communicate outcomes; headers carry metadata."
        ),
        "real_world_analogy": "Registered mail vs postcard: HTTPS is the sealed envelope.",
        "when_to_use": "Public APIs, browser traffic, service-to-service when TLS is mandated.",
        "pros": "Ubiquitous tooling; cache-friendly for GET; easy to debug with proxies.",
        "cons": "Head-of-line blocking in HTTP/1.1; misuse of verbs; large payloads without compression.",
        "example_systems": "REST APIs, static sites behind CDNs, gRPC-gateway translated HTTP.",
        "related_concepts": "REST, GraphQL over HTTP, WebSockets (different upgrade path).",
    },
    {
        "concept_name": "DNS Resolution Flow",
        "definition": (
            "Hierarchical name system mapping hostnames to records (A/AAAA/CNAME). Resolvers cache answers "
            "based on TTL. Misconfiguration or stale TTL causes subtle outages."
        ),
        "real_world_analogy": "Phone book chain: you ask local desk (stub), they ask regional, then authority.",
        "when_to_use": "Every user-facing hostname; also service discovery patterns in some stacks.",
        "pros": "Human-readable names; geo routing via GeoDNS; easy failover with low TTL (trade-offs).",
        "cons": "Cache poisoning risks mitigated by DNSSEC; propagation delays; debugging is indirect.",
        "example_systems": "Route 53, Cloudflare DNS, corporate split-horizon DNS.",
        "related_concepts": "CDN routing, health checks, anycast.",
    },
    {
        "concept_name": "Latency vs Throughput",
        "definition": (
            "Latency is time to complete one unit of work (often p95/p99). Throughput is work per time. "
            "Optimizing throughput with batching can hurt latency; vice versa with aggressive parallelism."
        ),
        "real_world_analogy": "Highway: latency is your trip time; throughput is cars per hour.",
        "when_to_use": "Set SLOs explicitly; pick optimizations matching product needs (interactive vs batch).",
        "pros": "Clear vocabulary for trade-off discussions with PMs and customers.",
        "cons": "Easy to chase averages and hide tail latency—always inspect percentiles.",
        "example_systems": "Payment auth (latency-sensitive); log ingestion (throughput-sensitive).",
        "related_concepts": "Queuing theory, thread pools, autoscaling metrics.",
    },
    {
        "concept_name": "Scaling Strategies",
        "definition": (
            "Vertical scaling upgrades one machine; horizontal scaling adds nodes. Cloud-native systems favor "
            "horizontal scale with stateless tiers and externalized state."
        ),
        "real_world_analogy": "Bigger truck vs more trucks delivering packages.",
        "when_to_use": "Start vertical for dev; production web tiers usually horizontal behind LB.",
        "pros": "Horizontal gives elasticity; vertical is simpler operationally at small scale.",
        "cons": "Horizontal needs session stickiness or shared state design; vertical hits HW ceilings.",
        "example_systems": "Kubernetes HPA; RDS read replicas; Redis cluster.",
        "related_concepts": "Load balancing, sharding, autoscaling, CAP.",
    },
    {
        "concept_name": "CAP Theorem (Practical)",
        "definition": (
            "During a partition, you cannot have both strong linearizable consistency and full availability. "
            "Real systems choose per-operation guarantees and degrade gracefully."
        ),
        "real_world_analogy": (
            "Two ATMs on opposite islands when the bridge is out—you cannot both stay available "
            "and show the same balance without communication."
        ),
        "when_to_use": "Explain Dynamo-style (AP) vs Spanner-style (CP) stories in interviews.",
        "pros": "Frames realistic compromises instead of buzzwords.",
        "cons": "Oversimplified—latency and operational complexity also dominate.",
        "example_systems": "Cassandra (tune consistency per read/write); ZooKeeper (CP coordination).",
        "related_concepts": "PACELC, eventual consistency, quorum reads/writes.",
    },
    {
        "concept_name": "Load Balancing",
        "definition": (
            "Distributes traffic across healthy backends. Layer 4 vs 7, health checks, connection draining, "
            "and TLS termination choices affect security and performance."
        ),
        "real_world_analogy": "Multiple cashiers with a queue manager directing customers.",
        "when_to_use": "Any multi-instance service; also for zero-downtime deploys with rolling updates.",
        "pros": "Higher availability; better utilization; SSL offload option.",
        "cons": "Stateful sessions need stickiness or shared session store; misconfigured health checks flap.",
        "example_systems": "AWS ALB/NLB, Envoy, nginx, HAProxy.",
        "related_concepts": "Consistent hashing, service mesh, autoscaling groups.",
    },
    {
        "concept_name": "Caching (Patterns and Pitfalls)",
        "definition": (
            "Store hot data closer to consumers to cut latency and load. Understand invalidation, TTL strategy, "
            "and thundering herds."
        ),
        "real_world_analogy": "Desk sticky notes vs walking to the filing cabinet each time.",
        "when_to_use": "Read-heavy workloads; derived data; rate limit counters with TTL.",
        "pros": "Huge win when locality matters; protects databases.",
        "cons": "Stale reads; complexity in invalidation; memory cost; security (cache keys).",
        "example_systems": "Redis, Memcached, CDN edge caches, browser caches.",
        "related_concepts": "Cache-aside, singleflight, write-through, TTL jitter.",
    },
    {
        "concept_name": "CDN",
        "definition": (
            "Geographically distributed caches and edge logic to serve static and some dynamic content closer to users."
        ),
        "real_world_analogy": "Local warehouse vs central factory for popular goods.",
        "when_to_use": "Global user base; large static assets; edge auth/WAF integration.",
        "pros": "Lower latency; DDoS absorption; offloads origin.",
        "cons": "Invalidation complexity; dynamic personalization harder; cost at scale.",
        "example_systems": "CloudFront, Fastly, Cloudflare.",
        "related_concepts": "DNS, HTTP caching headers, edge compute.",
    },
    {
        "concept_name": "Database Indexing",
        "definition": (
            "Auxiliary structures speeding lookups at write cost. Choose columns matching filter/join predicates; "
            "watch cardinality and write amplification."
        ),
        "real_world_analogy": "Book index vs reading every page.",
        "when_to_use": "High-selectivity predicates; sorting/pagination; foreign keys often indexed.",
        "pros": "Dramatic read speedups; can enable covering indexes to avoid table hits.",
        "cons": "Slower writes; more disk; wrong indexes confuse planner.",
        "example_systems": "Postgres B-tree, MySQL InnoDB secondary indexes.",
        "related_concepts": "Explain plans, composite indexes, partitioning.",
    },
    {
        "concept_name": "Message Queues",
        "definition": (
            "Decouple producers and consumers with durable buffers. Enables async workflows, spikes absorption, "
            "and retry policies."
        ),
        "real_world_analogy": "Mailbox vs phone call—async inbox you process when ready.",
        "when_to_use": "Background jobs, fan-out notifications, integrating slow third parties.",
        "pros": "Resilience to bursts; clearer failure handling with DLQs.",
        "cons": "Eventual processing; ordering challenges; operational overhead.",
        "example_systems": "Kafka, RabbitMQ, SQS, NATS.",
        "related_concepts": "Idempotency, outbox pattern, saga, backpressure.",
    },
    {
        "concept_name": "Microservices vs Monolith",
        "definition": (
            "Monolith: one deployable with in-process calls. Microservices: independent deploys, network calls, "
            "bounded contexts. Migration is incremental."
        ),
        "real_world_analogy": "One big warehouse vs specialized shops with delivery between them.",
        "when_to_use": "Start monolith until team/org scale forces boundaries; extract hot paths first.",
        "pros": "Microservices enable independent scaling and ownership.",
        "cons": "Distributed tracing, versioning, data consistency harder; latency tax.",
        "example_systems": "Shopify early monolith; Uber/Netflix service meshes at scale.",
        "related_concepts": "DDD, API gateways, contract testing, feature flags.",
    },
    {
        "concept_name": "Observability",
        "definition": (
            "Logs (events), metrics (aggregates), traces (request paths). Instrument first-party code; correlate with "
            "trace IDs across services."
        ),
        "real_world_analogy": "Black box, speedometer, and GPS together for a flight.",
        "when_to_use": "Any multi-service system; define SLOs and burn rate alerts.",
        "pros": "Faster MTTR; data-driven capacity planning.",
        "cons": "Cost at volume; cardinality explosion; privacy in logs.",
        "example_systems": "OpenTelemetry, Prometheus, Grafana, ELK, Datadog.",
        "related_concepts": "SRE golden signals, sampling, structured logging.",
    },
    {
        "concept_name": "Interview Execution Checklist",
        "definition": (
            "Clarify requirements and constraints; estimate scale; sketch high-level components; deep dive on data "
            "model and hot paths; discuss failure modes and trade-offs; summarize risks and next steps."
        ),
        "real_world_analogy": "Architecture design review compressed to 45 minutes with a friendly panel.",
        "when_to_use": "Every mock interview; time-box sections to avoid rabbit holes.",
        "pros": "Repeatable structure reduces panic; interviewers can steer you if you show a plan.",
        "cons": "Rigid scripts can ignore novel prompts—stay adaptable.",
        "example_systems": "FAANG-style system design loops; startup architecture interviews.",
        "related_concepts": "Trade-off matrices, SLAs/SLOs/SLIs, cost modeling.",
    },
]
