export const STUDIO_EMAIL = 'agent.ai.dev.studio@gmail.com';

export type NodeTone = 'blue' | 'yellow' | 'teal' | 'pink' | 'green' | 'orange';

export interface LabNode {
  id: string;
  short: string;
  title: string;
  subtitle: string;
  category: string;
  tone: NodeTone;
  description: string;
  input: string;
  output: string;
  durationMs: number;
  traceDetail: string;
}

export interface LabPreset {
  id: 'support' | 'ops' | 'intel';
  tabLabel: string;
  label: string;
  headline: string;
  summary: string;
  runLabel: string;
  codeFile: string;
  code: string;
  nodes: LabNode[];
}

export const labPresets: LabPreset[] = [
  {
    id: 'support',
    tabLabel: 'Support AI',
    label: 'SUPPORT COPILOT / RAG + TOOLS',
    headline: 'Resolve tickets. Know when to hand over.',
    summary: 'Grounds every answer in approved sources, takes action through business APIs, and routes sensitive cases with full context.',
    runLabel: 'Run ticket simulation',
    codeFile: 'support_agent.py',
    code: `from typing import TypedDict
from langgraph.graph import StateGraph, END

class TicketState(TypedDict):
    query: str
    context: list[str]
    plan: dict
    approved: bool

async def retrieve(state: TicketState):
    docs = await hybrid_search(
        state["query"], filters={"acl": user_scope()}
    )
    return {"context": rerank(docs, top_k=5)}

async def policy_gate(state: TicketState):
    score = await evaluate_grounding(state)
    return {"approved": score >= 0.86}

graph = StateGraph(TicketState)
graph.add_node("retrieve", retrieve)
graph.add_node("policy_gate", policy_gate)
graph.set_entry_point("retrieve")
graph.add_edge("retrieve", "policy_gate")
graph.add_conditional_edges(
    "policy_gate",
    route_resolution,
    {"auto": "reply", "review": "human_handoff"}
)`,
    nodes: [
      {
        id: 'ingress', short: '01 / INGRESS', title: 'Ticket intake', subtitle: 'Zendesk · Webhook', category: 'EVENT', tone: 'blue',
        description: 'Normalizes incoming tickets, authenticates the customer, and attaches account and order metadata.',
        input: 'ticket.webhook', output: 'Typed TicketState',
        durationMs: 118, traceDetail: 'Verified signature · enriched customer tier · priority normal',
      },
      {
        id: 'planner', short: '02 / AGENT', title: 'Policy planner', subtitle: 'LangGraph · Router', category: 'ORCHESTRATOR', tone: 'yellow',
        description: 'Breaks the request into retrieval and action steps, selecting tools under explicit policy constraints.',
        input: 'TicketState', output: 'Plan + tool calls',
        durationMs: 340, traceDetail: 'Intent: refund_status · 2-step plan · max 4 tool calls',
      },
      {
        id: 'retriever', short: '03A / RAG', title: 'Policy retrieval', subtitle: 'Hybrid · Rerank', category: 'KNOWLEDGE', tone: 'teal',
        description: 'Combines vector and keyword search with ACL filters, then reranks passages for grounded generation.',
        input: 'Policy query', output: '5 cited passages',
        durationMs: 410, traceDetail: 'Vector + BM25 search · 5 passages above 0.91 rerank score',
      },
      {
        id: 'tools', short: '03B / TOOLS', title: 'Commerce API', subtitle: 'Orders · CRM', category: 'TOOL USE', tone: 'pink',
        description: 'Executes read-only lookups first, with idempotent writes isolated behind approval boundaries.',
        input: 'order_id, customer_id', output: 'Live order state',
        durationMs: 280, traceDetail: 'GET /orders/8841 · 200 OK · idempotency scope verified',
      },
      {
        id: 'guardrail', short: '04 / EVAL', title: 'Grounding gate', subtitle: 'Citations · Policy', category: 'GUARDRAIL', tone: 'green',
        description: 'Checks citation support, refund policy constraints, and confidence thresholds before any reply leaves.',
        input: 'Draft + evidence', output: 'Allow / Escalate',
        durationMs: 190, traceDetail: 'Grounding 0.97 · policy pass · PII redaction verified',
      },
      {
        id: 'action', short: '05 / ACTION', title: 'Resolve / route', subtitle: 'Reply · Handoff', category: 'OUTCOME', tone: 'orange',
        description: 'Posts a cited answer or opens a human handoff containing the transcript, evidence, and attempted actions.',
        input: 'Approved action', output: 'Reply + audit event',
        durationMs: 95, traceDetail: 'Draft response attached to ticket · full trace persisted',
      },
    ],
  },
  {
    id: 'ops',
    tabLabel: 'Ops Agent',
    label: 'DOCUMENT OPS / EXTRACTION + APPROVALS',
    headline: 'Turn messy documents into clean operations.',
    summary: 'Extracts, validates, and reconciles documents across inboxes and business systems—keeping people at the approval points that matter.',
    runLabel: 'Run document pipeline',
    codeFile: 'invoice_workflow.py',
    code: `from pydantic import BaseModel, Field

class Invoice(BaseModel):
    vendor_id: str
    total: Decimal = Field(gt=0)
    currency: str = Field(pattern=r"^[A-Z]{3}$")
    line_items: list[LineItem]

@workflow.step(retries=3, backoff="exponential")
async def process_document(event: InboxEvent):
    raw = await extract_structured(event.file, schema=Invoice)
    po = await erp.purchase_orders.get(raw.po_number)

    checks = reconcile(raw, po, tolerance=Decimal("0.02"))
    if checks.requires_approval:
        return await approvals.request(
            assignee="finance_ops", payload=checks.diff
        )
    return await erp.invoices.post(raw, idempotency_key=event.id)`,
    nodes: [
      {
        id: 'ingress', short: '01 / INTAKE', title: 'Inbox monitor', subtitle: 'Email · S3 · Drive', category: 'EVENT', tone: 'blue',
        description: 'Watches shared inboxes and storage folders, deduplicates files, and converts pages into machine-readable input.',
        input: 'PDF / email event', output: 'Normalized document',
        durationMs: 210, traceDetail: 'sha256 dedupe pass · 3 pages rasterized · OCR confidence 0.98',
      },
      {
        id: 'planner', short: '02 / SCHEMA', title: 'Extractor', subtitle: 'Vision + Pydantic', category: 'STRUCTURING', tone: 'yellow',
        description: 'Uses schema-constrained extraction so every field arrives typed, validated, and ready for downstream checks.',
        input: 'Page images', output: 'Invoice schema',
        durationMs: 620, traceDetail: '14/14 required fields extracted · schema validation passed',
      },
      {
        id: 'retriever', short: '03A / CONTEXT', title: 'Vendor rules', subtitle: 'Contracts · RAG', category: 'KNOWLEDGE', tone: 'teal',
        description: 'Retrieves supplier-specific payment terms, tax rules, and contract thresholds for accurate reconciliation.',
        input: 'Vendor + region', output: 'Contract terms',
        durationMs: 265, traceDetail: 'Matched vendor master V-204 · net-30 · tax rule EU-RC',
      },
      {
        id: 'tools', short: '03B / MATCH', title: 'ERP matching', subtitle: 'PO · Receipt · Ledger', category: 'INTEGRATION', tone: 'pink',
        description: 'Matches purchase orders and goods receipts through ERP APIs and flags discrepancies with exact line-level context.',
        input: 'Invoice + PO #', output: 'Match report',
        durationMs: 380, traceDetail: 'PO-99218 matched · variance $0.00 · duplicate check clear',
      },
      {
        id: 'guardrail', short: '04 / HITL', title: 'Approval gate', subtitle: 'Thresholds · Roles', category: 'GOVERNANCE', tone: 'green',
        description: 'Routes exceptions and high-value items to role-based approvers while letting clean matches proceed automatically.',
        input: 'Match report', output: 'Signed decision',
        durationMs: 140, traceDetail: 'Auto-approval eligible · value below threshold · audit signed',
      },
      {
        id: 'action', short: '05 / WRITE', title: 'ERP posting', subtitle: 'Idempotent write', category: 'OUTCOME', tone: 'orange',
        description: 'Writes validated entries using idempotency keys and records a replayable audit event for every state transition.',
        input: 'Approved invoice', output: 'ERP entry ID',
        durationMs: 165, traceDetail: 'POST /journal-entries · idempotency key locked · committed',
      },
    ],
  },
  {
    id: 'intel',
    tabLabel: 'Data Intel',
    label: 'RESEARCH AGENT / SCRAPING + SYNTHESIS',
    headline: 'From open web signals to cited decisions.',
    summary: 'Collects public web data respectfully, structures it into a searchable knowledge layer, and delivers evidence-backed briefs.',
    runLabel: 'Run research cycle',
    codeFile: 'signal_research.py',
    code: `async def research_cycle(topic: str) -> ResearchBrief:
    sources = await source_registry.active_for(topic)
    pages = await crawl_pool.fetch(
        sources,
        obey_robots=True,
        rate_limit_per_domain=0.5,
    )

    docs = await pipeline.clean_and_chunk(pages)
    await vector_store.upsert(docs, namespace=topic)

    findings = await agent.synthesize(
        query=topic,
        tools=[semantic_search, entity_diff],
        require_citations=True,
    )
    return await verifier.publish_if_supported(findings)`,
    nodes: [
      {
        id: 'ingress', short: '01 / SOURCES', title: 'Source registry', subtitle: 'RSS · Public web', category: 'DISCOVERY', tone: 'blue',
        description: 'Maintains approved domains, crawl policies, update cadences, and per-domain rate limits.',
        input: 'Topic watchlist', output: 'Prioritized URLs',
        durationMs: 125, traceDetail: '38 approved domains · robots.txt checked · delta queue ready',
      },
      {
        id: 'planner', short: '02 / AGENT', title: 'Research plan', subtitle: 'Queries · Budget', category: 'ORCHESTRATOR', tone: 'yellow',
        description: 'Plans targeted research queries and allocates crawl and model budgets to the highest-value evidence gaps.',
        input: 'Research topic', output: 'Fetch plan',
        durationMs: 290, traceDetail: '6 sub-queries · source diversity target >= 4 domains',
      },
      {
        id: 'retriever', short: '03A / INDEX', title: 'Knowledge index', subtitle: 'Hybrid · Dedupe', category: 'RAG LAYER', tone: 'teal',
        description: 'Chunks cleaned content with document provenance, deduplicates near-identical pages, and indexes metadata.',
        input: 'Clean documents', output: 'Searchable chunks',
        durationMs: 360, traceDetail: '412 chunks indexed · 27 duplicates merged · provenance retained',
      },
      {
        id: 'tools', short: '03B / CRAWL', title: 'Scraper pool', subtitle: 'Playwright · HTTP', category: 'EXTRACTION', tone: 'pink',
        description: 'Combines fast HTTP fetches with browser rendering only where needed, with retries and structured parsers.',
        input: 'Fetch plan', output: 'Clean page set',
        durationMs: 890, traceDetail: '64 pages fetched · 3 rendered in browser · 0 rate-limit errors',
      },
      {
        id: 'guardrail', short: '04 / VERIFY', title: 'Claim verifier', subtitle: 'Citations · Diff', category: 'GUARDRAIL', tone: 'green',
        description: 'Checks each material claim against retrieved evidence and flags conflicting or stale reports.',
        input: 'Draft findings', output: 'Verified claims',
        durationMs: 230, traceDetail: '11/11 claims linked to primary sources · 2 stale claims dropped',
      },
      {
        id: 'action', short: '05 / DELIVERY', title: 'Brief delivery', subtitle: 'Slack · Email · API', category: 'OUTCOME', tone: 'orange',
        description: 'Publishes structured briefs with inline citations and change deltas to Slack, email, or your internal API.',
        input: 'Verified brief', output: 'Digest + webhook',
        durationMs: 88, traceDetail: 'Digest posted to #market-signals · JSON payload delivered',
      },
    ],
  },
];

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  deliverables: string[];
  stack: string[];
  timeline: string;
  outcome: string;
}

export const services: ServiceItem[] = [
  {
    id: 'agents',
    number: '01',
    title: 'Agentic AI Development',
    shortTitle: 'Agentic AI & AI Agents',
    tagline: 'Autonomous where it helps. Controlled where it counts.',
    description: 'Purpose-built AI agents and multi-agent systems that reason over tasks, call tools, coordinate workflows, and escalate with context—not black boxes that improvise in production.',
    deliverables: ['Tool-using & multi-agent architectures', 'Human-in-the-loop approval flows', 'MCP servers and internal tool adapters', 'Tracing, eval suites, and cost guardrails'],
    stack: ['Python', 'LangGraph', 'OpenAI / Anthropic', 'MCP', 'Temporal'],
    timeline: 'Typical pilot: 3–5 weeks',
    outcome: 'A supervised digital operator that completes multi-step work reliably and leaves an audit trail.',
  },
  {
    id: 'chatbots',
    number: '02',
    title: 'Custom Chatbots',
    shortTitle: 'Custom Chatbots',
    tagline: 'Conversations connected to your actual business logic.',
    description: 'Customer-facing and internal assistants that understand intent, retrieve live account context, execute supported actions, and hand off seamlessly to your team.',
    deliverables: ['Web, WhatsApp, Slack, and Teams interfaces', 'Voice and multimodal interfaces where useful', 'CRM and helpdesk context integration', 'Tone, safety, and escalation guardrails'],
    stack: ['TypeScript', 'Next.js', 'FastAPI', 'WebSockets', 'Twilio'],
    timeline: 'Typical launch: 3–6 weeks',
    outcome: 'Faster answers and fewer repetitive conversations without sacrificing brand or customer trust.',
  },
  {
    id: 'rag',
    number: '03',
    title: 'RAG Systems',
    shortTitle: 'RAG Systems',
    tagline: 'Answers grounded in the documents you trust.',
    description: 'Production retrieval-augmented generation pipelines with clean ingestion, permission-aware retrieval, reranking, verifiable citations, and measurable answer quality.',
    deliverables: ['Document ingestion, OCR, and chunking pipelines', 'Hybrid vector + keyword retrieval and reranking', 'ACL-aware search and source citations', 'Retrieval benchmarks and hallucination evals'],
    stack: ['pgvector', 'Qdrant', 'Elasticsearch', 'Unstructured', 'Ragas'],
    timeline: 'Typical launch: 4–7 weeks',
    outcome: 'A searchable knowledge layer your team can cite, audit, and trust.',
  },
  {
    id: 'automation',
    number: '04',
    title: 'Workflow & Business Automation',
    shortTitle: 'Workflow Automation',
    tagline: 'Remove the copy-paste work hiding between your tools.',
    description: 'End-to-end automation for document-heavy, repetitive, and multi-system operations—combining deterministic Python logic with AI judgment at the right steps.',
    deliverables: ['Document extraction and reconciliation', 'Approvals, notifications, and exception queues', 'Back-office ERP, CRM, and billing automation', 'Observability, retries, and dead-letter handling'],
    stack: ['Python', 'Temporal', 'Celery', 'n8n', 'PostgreSQL'],
    timeline: 'Typical rollout: 3–8 weeks',
    outcome: 'Lower manual handling time, fewer handoff errors, and operations that scale without headcount bloat.',
  },
  {
    id: 'python-ml',
    number: '05',
    title: 'Python Development & ML',
    shortTitle: 'Python & Machine Learning',
    tagline: 'The engineering backbone beneath intelligent products.',
    description: 'High-performance Python services, APIs, data pipelines, and applied machine learning systems built to be maintained by real engineering teams.',
    deliverables: ['FastAPI microservices and async backends', 'Predictive ML and recommendation systems', 'ETL/ELT and real-time data pipelines', 'Model serving, caching, and performance tuning'],
    stack: ['FastAPI', 'PyTorch', 'scikit-learn', 'Polars', 'Docker'],
    timeline: 'Scoped per milestone',
    outcome: 'Production-grade software with clean interfaces, tests, and predictable performance.',
  },
  {
    id: 'scraping-api',
    number: '06',
    title: 'Web Scraping & API Integration',
    shortTitle: 'Scraping & API Integration',
    tagline: 'Clean external data. Connected internal systems.',
    description: 'Resilient data collection and system-to-system connectivity: compliant public web crawlers, structured extraction pipelines, and robust third-party API integrations.',
    deliverables: ['Playwright and HTTP crawler fleets', 'Anti-fragile parsers, proxies, and schema validation', 'REST, GraphQL, and webhook integrations', 'Scheduled syncs and real-time event pipelines'],
    stack: ['Playwright', 'Scrapy', 'httpx', 'Pydantic', 'Redis'],
    timeline: 'Typical setup: 2–6 weeks',
    outcome: 'Fresh, structured external intelligence and systems that finally talk to each other.',
  },
];

export interface Blueprint {
  id: string;
  index: string;
  sector: string;
  title: string;
  subtitle: string;
  summary: string;
  challenge: string;
  solution: string;
  flow: { label: string; sub: string; tone: NodeTone }[];
  metrics: { value: string; label: string }[];
  stack: string[];
  accent: string;
  logs: string[];
}

export const blueprints: Blueprint[] = [
  {
    id: 'support-copilot',
    index: 'A',
    sector: 'CUSTOMER OPERATIONS',
    title: 'Support Resolution Copilot',
    subtitle: 'RAG + action-taking AI agent',
    summary: 'A grounded support layer that reads policies, checks live orders, drafts cited resolutions, and hands complex cases to humans with a complete timeline.',
    challenge: 'Support teams bounce between helpdesks, policy docs, and order dashboards. Generic bots guess; rule-based bots stall on real customer nuance.',
    solution: 'We combine permission-aware hybrid retrieval with a state-machine agent that separates read actions from write actions and enforces grounding checks before sending.',
    flow: [
      { label: 'Ticket + context', sub: 'Helpdesk webhook', tone: 'blue' },
      { label: 'Policy RAG', sub: 'Hybrid + rerank', tone: 'teal' },
      { label: 'Order tools', sub: 'Typed API calls', tone: 'pink' },
      { label: 'Grounding gate', sub: 'Citations + rules', tone: 'green' },
      { label: 'Reply or handoff', sub: 'Full audit trail', tone: 'orange' },
    ],
    metrics: [
      { value: '<2.5s', label: 'Target p95 first response' },
      { value: '100%', label: 'Replies with trace log' },
      { value: '4–6 wk', label: 'Typical pilot window' },
    ],
    stack: ['Python', 'LangGraph', 'pgvector', 'FastAPI', 'Zendesk API', 'OpenTelemetry'],
    accent: '#ffd97d',
    logs: ['09:41:02  ticket.ingested  id=8841', '09:41:02  retrieval.top_k     5 docs / score .91', '09:41:03  tool.orders.get     status=shipped', '09:41:04  grounding.check     pass (.97)', '09:41:04  handoff.ready       context_bundle=true'],
  },
  {
    id: 'document-engine',
    index: 'B',
    sector: 'FINANCE & BACK OFFICE',
    title: 'Document Operations Engine',
    subtitle: 'Python pipeline + human approvals',
    summary: 'An automated document factory that turns inbound PDFs and emails into validated ERP transactions with exception-only human review.',
    challenge: 'Invoices, claims, and onboarding packs arrive in inconsistent formats. Manual re-keying slows teams down and creates costly reconciliation errors.',
    solution: 'We pair schema-constrained extraction with deterministic validation, contract-aware RAG lookups, and idempotent ERP writes—so AI extracts and software verifies.',
    flow: [
      { label: 'Inbox / storage', sub: 'Watch + dedupe', tone: 'blue' },
      { label: 'OCR + schema', sub: 'Pydantic typed', tone: 'yellow' },
      { label: '3-way match', sub: 'ERP + contract', tone: 'pink' },
      { label: 'Exception desk', sub: 'Human approval', tone: 'green' },
      { label: 'ERP ledger', sub: 'Idempotent post', tone: 'orange' },
    ],
    metrics: [
      { value: '14/14', label: 'Schema fields verified' },
      { value: '100%', label: 'Events in audit log' },
      { value: '5–7 wk', label: 'Typical first rollout' },
    ],
    stack: ['Python', 'Temporal', 'Pydantic', 'PostgreSQL', 'OCR / Vision LLM', 'NetSuite / Xero API'],
    accent: '#c6a1ce',
    logs: ['14:08:11  doc.received        pages=3 dedupe=clean', '14:08:12  schema.validated     14 fields · $12,480.00', '14:08:13  po.matched           PO-99218 variance=0', '14:08:13  policy.route         auto_approve', '14:08:14  erp.committed        entry=JE-48102'],
  },
  {
    id: 'signal-graph',
    index: 'C',
    sector: 'STRATEGY & MARKET INTEL',
    title: 'Market Signal Graph',
    subtitle: 'Web scraping + research agent',
    summary: 'A continuous intelligence pipeline that monitors public sources, extracts structured changes, and delivers cited briefs when signals actually move.',
    challenge: 'Analysts lose hours checking fragmented websites, PDFs, and portals—then struggle to prove where a market claim came from.',
    solution: 'We build polite, resilient crawlers paired with entity resolution and a citation-first research agent that compares deltas instead of re-summarizing noise.',
    flow: [
      { label: 'Source registry', sub: 'Policies + limits', tone: 'blue' },
      { label: 'Scraper fleet', sub: 'HTTP + Playwright', tone: 'pink' },
      { label: 'Entity graph', sub: 'Dedupe + link', tone: 'teal' },
      { label: 'Research agent', sub: 'Delta synthesis', tone: 'yellow' },
      { label: 'Cited briefing', sub: 'Slack + API', tone: 'orange' },
    ],
    metrics: [
      { value: '40+', label: 'Scalable source targets' },
      { value: 'Hourly', label: 'Configurable cadence' },
      { value: '4–6 wk', label: 'Typical first rollout' },
    ],
    stack: ['Scrapy', 'Playwright', 'Polars', 'Qdrant', 'Neo4j / Postgres', 'Slack API'],
    accent: '#8ab2d1',
    logs: ['06:00:01  sources.scheduled   42 active / robots ok', '06:03:18  crawl.complete       138 pages · 4 retries', '06:03:26  entities.resolved    17 updates · 91 dupes', '06:03:41  claims.verified      9 cited / 2 dropped', '06:03:42  brief.delivered      slack + webhook 200'],
  },
];

export const processSteps = [
  {
    id: 'frame',
    phase: 'Frame',
    duration: 'Days 1–5',
    title: 'Find the workflow worth automating.',
    body: 'We map the current process, failure modes, data boundaries, and unit economics before choosing models or frameworks.',
    artifacts: ['Workflow & system map', 'Success metric baseline', 'Risk and autonomy boundaries'],
  },
  {
    id: 'architect',
    phase: 'Architect',
    duration: 'Week 1–2',
    title: 'Design the smallest system that proves value.',
    body: 'You get a concrete technical architecture, evaluation dataset plan, integration contract, and production cost model.',
    artifacts: ['Reference architecture', 'Golden eval set', 'Integration & security spec'],
  },
  {
    id: 'build',
    phase: 'Build + eval',
    duration: 'Week 2–6',
    title: 'Ship in weekly slices against real data.',
    body: 'We build production code in your repository, wire observability from day one, and test edge cases continuously—not just in a demo prompt.',
    artifacts: ['Production codebase', 'Automated eval & CI suite', 'Weekly staging demos'],
  },
  {
    id: 'scale',
    phase: 'Deploy + scale',
    duration: 'Ongoing',
    title: 'Launch safely, then expand what works.',
    body: 'We handle rollout, fallback paths, latency and cost tuning, and team handover so your engineers can own and extend the system.',
    artifacts: ['Deployment & runbooks', 'Monitoring dashboards', 'Team enablement & handoff'],
  },
];

export const stackGroups = [
  {
    id: 'ai',
    label: 'AI & Agents',
    summary: 'Model-agnostic orchestration with structured outputs, tool contracts, and evaluation loops.',
    items: ['OpenAI', 'Anthropic', 'Open-weight LLMs', 'LangGraph', 'LlamaIndex', 'PydanticAI', 'MCP', 'Instructor', 'Langfuse', 'Promptfoo', 'LiteLLM', 'vLLM'],
  },
  {
    id: 'rag',
    label: 'Data & RAG',
    summary: 'Retrieval stacks designed around permissions, freshness, citations, and measurable recall.',
    items: ['PostgreSQL', 'pgvector', 'Qdrant', 'Weaviate', 'Elasticsearch', 'Redis', 'Polars', 'DuckDB', 'Unstructured', 'Rerankers', 'GraphRAG', 'Cross-encoders'],
  },
  {
    id: 'backend',
    label: 'Python & Cloud',
    summary: 'Production backends and infrastructure that your team can deploy, monitor, and extend.',
    items: ['Python', 'FastAPI', 'Django', 'PyTorch', 'Temporal', 'Celery', 'Docker', 'Kubernetes', 'AWS', 'GCP', 'Pytest', 'Pydantic'],
  },
  {
    id: 'integration',
    label: 'Web & Automation',
    summary: 'Frontends, crawlers, queues, and connectors that bring AI into everyday operations.',
    items: ['Next.js', 'TypeScript', 'Playwright', 'Scrapy', 'httpx', 'n8n', 'REST & GraphQL', 'Webhooks', 'Stripe', 'HubSpot', 'Slack API', 'BullMQ'],
  },
];

export const faqs = [
  {
    q: 'Can you work with our existing codebase and cloud?',
    a: 'Yes. Most engagements extend an existing Python, TypeScript, or hybrid stack. We work in your repository and cloud environment where practical, follow your CI/CD and review practices, and leave clean documentation behind.',
  },
  {
    q: 'How do you keep AI agents reliable in production?',
    a: 'We narrow autonomy deliberately: typed tool schemas, deterministic state machines for critical transitions, permission boundaries, human approval checkpoints, offline eval suites, and full trace logging. The model handles ambiguity; software enforces invariants.',
  },
  {
    q: 'What happens to our data and intellectual property?',
    a: 'We design around least-privilege access, environment isolation, secret management, and model providers with appropriate data-processing terms. Code and project-specific deliverables are yours; open-source dependencies remain under their respective licenses.',
  },
  {
    q: 'How are engagements structured and priced?',
    a: 'We typically start with a short architecture or pilot sprint to de-risk data and integration unknowns, followed by a fixed-scope production build or an ongoing engineering pod. Use the planner below to shape a brief and we will respond with a concrete milestone plan.',
  },
];
