<div align="center">

# 🧠 PAM — Personal AI Memory

**A local-first AI memory system that turns your notes, documents, and files into a searchable, connected knowledge base — retrieved and answered by a local LLM.**

![Status](https://img.shields.io/badge/status-V2.1.0-success)
![Python](https://img.shields.io/badge/python-3.11%20%7C%203.12%20%7C%203.13-blue)
![Local First](https://img.shields.io/badge/design-local--first%20%7C%20private-informational)

</div>

---

## Demo

https://github.com/user-attachments/assets/307948e1-76ef-4140-8311-2b71e279fb1b

PAM answers a question from four garden notes using a model on the laptop, cites its source, and shows the passage it used.

*The notes are fictional. The answer took about 35 seconds, and most of that wait is cut.*

[Read the case study](https://portfolio-nine-sepia-69.vercel.app/work/pam-personal-ai-memory)

## How to use it

You need [Ollama](https://ollama.com) running, and the project installed as shown in [Local Setup](#local-setup).

1. Download the two local models:

   ```bash
   ollama pull qwen3:8b
   ollama pull nomic-embed-text
   ```

2. Install the web app parts, build the interface and start it:

   ```bash
   pip install -e ".[intelligence,gui]"
   cd frontend
   npm install
   npm run build
   cd ..
   pam-gui
   ```

3. Open `http://127.0.0.1:8000`.
4. Go to **Ingest** and drop in your files.
5. Go to **Ask PAM**, type a question and click **Ask**.
6. Read the answer, then open its source to see the exact passage it came from. If your files don't contain enough evidence, PAM is designed to say so instead of guessing.

## Current Release

**PAM V2.1.0** (released — tag `v2.1.0`) builds on the V2.0 generation
system with **conversation sessions** and a **human-approved personal-memory
lifecycle**: explicit per-conversation memory extraction, candidate review,
durable versioned memories, a Memory Review UI, and memory-backed question
answering over approved memories with provenance.

**Previous release:** **PAM V2.0** (tag `v2.0.0`) added the async generation
system described below. **PAM V1.1.0** (tag `v1.1.0`) focused on
**reliability, source management, ingestion safety, CLI usability, and
truthful status** — not on retrieval-quality improvements. The document
retrieval pipeline stays frozen (see [Retrieval Status](#retrieval-status));
memory retrieval is a separate lexical seam that does not modify it.

### V2 capabilities (verified)

- **Generation jobs** — async `POST /generation` with progress, cancellation,
  and DONE/FAILED/CANCELLED lifecycle (`GenerationExecutor`).
- **Study material** — flashcards, multiple-choice quizzes, structured Markdown
  reports, PPTX presentations, AI-enriched mind maps.
- **SDXL image generation** — local SDXL (768×768 default; 512 fallback, 1024
  opt-in) with prompt planning over retrieved evidence; validated on an
  RTX 5060 Laptop GPU (8 GB).
- **Memory scopes** — `all` / `documents` / `topics` / `nodes` restrict what
  generation may use; `topics`/`nodes` resolve through the knowledge graph;
  unknown scopes fail closed, never widening to whole-corpus retrieval.
- **Artifacts & provenance** — versioned artifacts (inline or file-backed with
  traversal-safe serving) and per-chunk evidence-set provenance in the GUI
  Library.
- **Multimodal ingestion** — images (OCR/vision/EXIF/diagrams), audio
  transcription, video ingestion alongside the existing document pipeline.

### V2.1 capabilities (verified)

- **Conversation sessions** — persistent conversations with immutable,
  server-sequenced messages (`user` clients submit; `assistant` messages are
  created by PAM after QA runs) and per-conversation isolation.
- **Explicit memory extraction** — `POST /api/memories/extract` proposes
  candidates from one conversation's eligible user messages only; assistant-only
  claims and failed generations are excluded, and all privileged fields
  (IDs, timestamps, status, provenance) are server-assigned.
- **Mandatory human approval** — a candidate becomes a durable memory only
  through approve; reject (reason required) is terminal and auditable; there
  is no automatic extraction-to-memory path.
- **Durable versioned memories** — approved memories carry stable logical IDs
  and versions; supersession creates a new version and preserves history
  (no tombstones, no deletion).
- **Memory Review UI** — review queue (pending/approved/rejected filter),
  approve/edit/reject actions, version list, and provenance display.
- **Approved-memory QA** — ACTIVE memories are retrieved with deterministic
  lexical matching (threshold 0.5, top 3) and appended to QA context after
  document evidence; memory citations use `memory:<logical_id>@v<n>` and flow
  into the existing evidence snapshots; a matching memory can rescue an
  otherwise-abstaining query.

### Known V2 limitations

- **SDXL requires a CUDA-enabled PyTorch build** (cu128+ for Blackwell GPUs).
  CPU-only installs fail fast with a clear error instead of generating; no
  silent fallback exists. See `requirements.txt` and `config/default.yaml`
  (`image_generation`).
- **`topics`/`nodes` scopes resolve each KG node to its single persisted
  source** (last-writer-wins on shared labels); multi-source history is not
  represented.
- **`projects` scopes are representable but unsupported** and fail closed.
- **SDXL renders weak/unreliable in-image text** (short words occasionally
  legible); diagrams illustrate structure, not exact labels.
- **V2.0 is released** (tag `v2.0.0`); V2.1.0 (tag `v2.1.0`) is the current
  release; see [`docs/releases/VERSION_2_1_0_FINAL_REPORT.md`](./docs/releases/VERSION_2_1_0_FINAL_REPORT.md).

### Known V2.1 memory limitations

- **Lexical memory retrieval** — approved memories are matched with
  deterministic token overlap (lowercase alphanumeric tokens, no stemming),
  not embeddings or semantic search; memory retrieval never uses BM25/RRF.
- **Conservative matching** — a memory participates only at overlap ≥ 0.5,
  at most 3 memories per answer, ACTIVE versions only; superseded versions
  and rejected candidates are excluded.
- **No automatic extraction** — candidates are proposed only by explicit
  per-conversation extraction; nothing is remembered without human approval.

---

## What PAM Does

PAM is a **local-first** personal AI memory system. It ingests your local files (PDF, DOCX, TXT, Markdown, and code/text — the verified core formats; GitHub and YouTube are supported as explicit opt-in network sources), chunks and embeds them, stores them in a local vector store, and lets you:

- **retrieve** relevant knowledge with hybrid (semantic + keyword) search, and
- **ask grounded questions** against that knowledge with a local LLM.

PAM also holds **conversations** (persistent sessions with immutable,
server-sequenced messages) and learns **durable personal memories** from
them: explicit extraction proposes candidates from your messages, you approve
what PAM may remember in the Memory Review UI, and approved memories
participate in later answers with provenance — still entirely on your machine
through local Ollama.

Everything runs on your machine through a local [Ollama](https://ollama.com) server. PAM is **local-first**: normal local-file processing and local AI inference run on the user's machine. The explicit GitHub and YouTube ingestion commands are network-source operations and may access external services, so the system does not guarantee that no content ever leaves the machine during those opt-in operations.

---

## Core Capabilities

Verified in the current V1.1.0 implementation:

- **Document ingestion** — `pam ingest file <path>` auto-detects and ingests many local formats; typed subcommands (`markdown`, `pdf`, `txt`) and network sources (`github`, `youtube`) are also available.- **Source listing** — `pam sources` lists the sources currently indexed, from durable state (read-only).
- **Source removal** — `pam remove <source>` removes a source's vectors, knowledge-graph nodes/edges, and manifest entries. It never deletes vault notes.
- **Status** — `pam status` shows a concise, truthful overview of current PAM state (read-only).
- **Local retrieval & QA** — hybrid search (`pam search`) and grounded question answering (`pam ask`) over your local knowledge base.
- **Citations / source reporting** — answers are returned with source references from the retrieved results.
- **System-facts fast path** — deterministic answers for "about the tool" questions (version, source count, feature status, and more) without invoking retrieval or the LLM.
- **Ingestion retry & deduplication** — recoverable failures are retried; files already processed are skipped by SHA-256 hash.
- **Safe re-ingestion** — already-ingested sources can be re-ingested without corrupting the index.
- **Secret-bearing source blocking** — local secret/credential files are blocked before any content is read or processed (see [Security](#security)).
- **Bounded QA timeout** — the QA generation call is bounded by a configured timeout (default 120 s) so a single answer cannot hang indefinitely.

Verified in V2.1.0 (API + GUI; see `docs/releases/VERSION_2_1_0_FINAL_REPORT.md`):

- **Conversations** — persistent sessions with immutable, server-sequenced messages and per-conversation isolation.
- **Memory extraction & approval** — explicit per-conversation extraction; candidates are reviewed by a human and only approval creates a durable, versioned memory (atomic local JSON persistence).
- **Memory Review UI** — review queue, approve/edit/reject, version history, and provenance display.
- **Memory-backed QA** — approved ACTIVE memories are retrieved lexically and cited as `memory:<logical_id>@v<n>` evidence alongside document sources; `pam ask` shares the same QA workflow.
---

## Architecture

High-level data flow:

```
Sources (files, URLs)
      │
      ▼
Ingestion (classify → route → extract / analyze)
      │
      ▼
Chunking / Embeddings / Storage (vector store + knowledge graph + manifest)
      │
      ▼
Retrieval (hybrid: semantic + keyword, fused)
      │
      ▼
QA / Citations (grounded answer + system-facts fast path)
      │
      ▼
CLI (pam) / GUI
```

Personal-memory lane (V2.1, additive — the document path above is frozen):

```
Conversation → user message → explicit extraction → candidate
      → human approval → durable versioned memory (ACTIVE)
      → lexical retrieval → QA context → answer + memory evidence
```

**System-facts** is a fast path: questions about the tool itself (version, status, feature flags, source/chunk counts) are answered deterministically from application state — the retrieval, reranker, HyDE, and answerability pipeline is not invoked for those.

The reranker, HyDE, and answerability modules are **implemented but disabled** in the default runtime and are not part of the normal active pipeline (see [Experimental Features](#experimental-features)).

---

## Local Setup

PAM requires:

- **Python 3.11+** (validated on 3.11, 3.12, 3.13)
- **Ollama** running locally with the models you intend to use (default `qwen3:8b` for QA, `nomic-embed-text` for embeddings)
- Git (to clone) and a local filesystem for the project and vault

Clone, create a virtual environment, and install:

```bash
git clone https://github.com/GiridharBM/AI-Memory.git
cd AI-Memory
python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
pip install -e ".[dev,intelligence]"
```

The `intelligence` extras enable OCR (vision model + optional Tesseract), language detection, and related features.

**Ollama context:** the validated local setup uses an **8192-token Ollama context length** (`OLLAMA_CONTEXT_LENGTH=8192`). Local `qwen3:8b` generation can take seconds or longer depending on query complexity and hardware; measured latency is not guaranteed on every machine.

---

## Basic Usage

```bash
pam status          # concise, truthful overview of current state
pam doctor          # verify Ollama, config, and paths
pam ingest file path/to/document.pdf
pam sources         # list indexed sources
pam search "query"  # hybrid retrieval
pam ask "question"  # grounded answer with citations
pam remove <source> # remove one source from the index
pam watch           # watch an inbox folder for new files
pam config          # show resolved configuration
```

Network sources (explicit, opt-in):

```bash
pam ingest github https://github.com/owner/repository
pam ingest youtube https://www.youtube.com/watch?v=VIDEO_ID
```

Conversations and personal memories are managed through the local API and
GUI (no dedicated CLI commands exist for them):

- `pam ask "question"` — grounded answer; shares the QA workflow, so approved
  memories can contribute evidence alongside document sources.
- GUI Conversations page — persistent sessions and conversation QA.
- GUI Memory Review page (`/memory-review`) — review queue, approve/edit/reject,
  version history, provenance.
- `POST /api/memories/extract` — propose candidates from one conversation
  (explicit only); `POST /api/memories/candidates/{id}/approve|reject|edit`;
  `GET /api/memories` and `GET /api/memories/{id}/provenance` for durable
  memories and their provenance.

---

## Source Management

- **`pam sources`** — read-only list of indexed sources (from durable state; it never queries the corpus or launches the LLM).
- **`pam ingest file <path>`** — ingest a source. Duplicate detection (SHA-256) skips files already processed; recoverable failures are retried.
- **`pam remove <source>`** — remove one source's vectors, knowledge-graph entries, and manifest entries. It identifies the source deterministically, refuses ambiguous/unknown sources without deleting anything, and **never deletes vault notes** (notes may contain user-written content). There is no "remove everything" operation.
- **`pam status`** — reports processed/skipped/failed ingests, indexed sources and chunks, and queue state, truthfully (read-only).

---

## QA / Answers

`pam ask "question"`:

1. **System-facts fast path** — if the question is about the tool (version, source count, feature status, QA model, capabilities, status), it is answered deterministically without retrieval or the LLM.
2. Otherwise, **retrieve** the most relevant chunks from your knowledge base (hybrid semantic + keyword search), **build a bounded context**, and have the local LLM **answer from that context only**.
3. The answer includes **source references** from the retrieved results.

If no sufficiently relevant context is retrieved (e.g. the top match falls below the minimum cosine threshold), PAM **abstains** rather than guessing. The QA generation call is bounded by a configured timeout (default 120 s).

Approved personal memories are an **additional evidence source**: ACTIVE
memories matching the question (deterministic lexical overlap ≥ 0.5, at most
3) are appended after document evidence and cited as
`memory:<logical_id>@v<n>`. A matching memory can rescue an otherwise-abstaining
query; an unrelated, rejected, or superseded memory never participates.

---

## Security

PAM blocks local **secret-bearing files** from ingestion before any content is read or processed. This includes `.env` / `.env.*` files, private-key/credential files (`.pem`, `.key`, `.ppk`, `.p12`, `.pfx`), and files named like `credentials`, `secret(s)`, `passwd`, `shadow`, or `htpasswd`. The guard targets local secret files so secret contents never enter the pipeline.

PAM is **local-first**: all LLM, embedding, vision, and audio calls go to your local Ollama server. The only network operations are the two explicit external-source commands (`pam ingest github`, `pam ingest youtube`).

This is a targeted ingestion-safety guard, not a claim of comprehensive general-purpose security.

---

## Testing

PAM has a substantial automated test suite. Verification is reported as a **dated snapshot** rather than a single marketing number. The latest known verification state is documented in the project's testing/release records (`docs/PROJECT_STATUS.md`, `docs/TESTING_AND_VERIFICATION.md`, and the release provenance records in `docs/releases/`).

The most recent verification snapshot (30 December 2026) reflects **2352 tests passed / 2 skipped / 57 deselected / 0 failed** (full `pytest tests/` run on Windows; the 57 deselected are `integration`-marked; the 2 skips are pre-existing platform skips for URL-shaped directory names, not failures). Ruff passes and `mypy app/` reports 0 V2.1 errors apart from 5 known pre-existing `reranker.py` errors. The V2.1.0 release snapshot recorded 2337 passed. The new run was local and was not independently verified against remote GitHub CI (remote CI is not claimed green). The former CLI remove logging-isolation flake was fixed (`ea8a95b — fix: stabilize CLI remove isolation test`). The evaluation dataset-contract tests (`test_eval_dataset.py`) pass (32). The current release state and known test exceptions are maintained in the project's status and release documentation, not as a static badge here.

---

## Retrieval Status

**The document retrieval pipeline is intentionally frozen.**

- Retrieval-improvement experiments were conducted before and around the V1.1 target.
- Further retrieval improvements remain **experimental / deferred**.
- PAM does **not** claim that retrieval is perfect.
- Approved-memory retrieval is a **separate lexical seam** (deterministic token
  overlap over ACTIVE memories only): it does not use embeddings, BM25, RRF,
  or reranking, and it does not modify the frozen document pipeline.

The measured frozen-retrieval evaluation included a notable false-positive rate. Important context: many measured false positives were **content-sufficiency misses** — retrieved text could be topically on-topic but lack the exact fact required to answer a query. This is one reason evidence verification and retrieval improvements remain deferred. Detailed numbers belong in the evaluation/testing documentation, not this README.

PAM is honest about this: local hybrid retrieval returns what it returns, and QA abstains when retrieved context is insufficient.

---

## Experimental Features

These are **implemented, but disabled** in the V1.1.0 default runtime. They are not part of the normal active pipeline because the project did not establish that they met production quality/latency guardrails. They are not broken and not removed:

| Feature | Status | Notes |
|---|---|---|
| **CrossEncoder reranker** | implemented, disabled | `reranker.enabled = false` |
| **HyDE** (HyDE query expansion) | implemented, disabled | `hyde.enabled = false` |
| **Answerability verifier** (evidence gate) | implemented, disabled | `answerability.enabled = false` |

---

## Known Limitations

An honest, user-facing summary:

1. **Retrieval content sufficiency** — retrieval can return topically relevant chunks that do not contain the exact fact required to answer a query.
2. **Retrieval quality** — the frozen retrieval baseline does not satisfy every desired experimental quality guardrail. This is a known limitation, not a catastrophic failure.
3. **Local LLM latency** — local `qwen3:8b` generation can take seconds or longer depending on query complexity and hardware.
4. **Context configuration** — the validated local setup uses an 8192-token Ollama context.
5. **Storage atomicity** — vector-store and knowledge-graph persistence are not fully transactional across both stores.
6. **Knowledge-graph removal caveat** — shared KG nodes/relationships can require more careful semantics than a simple per-source deletion.
7. **Platform/environment scope** — validated conservatively: Linux (CI), Windows (local development), with macOS designed to be cross-platform but not independently validated in CI.

PAM depends on a running local Ollama runtime; there is no hosted/cloud answer path.

---

## Documentation

- **[`docs/` hub](./docs/README.md)** — navigation for all current and historical documentation.
- **[V2.1.0 final report](./docs/releases/VERSION_2_1_0_FINAL_REPORT.md)** — released V2.1 memory lifecycle and memory-backed QA.
- **[Project status](./docs/PROJECT_STATUS.md)** — canonical current-state document (V1.1.0).
- **[Architecture](./docs/architecture.md)** — system architecture with Mermaid flowcharts.
- **[Getting started](./docs/GETTING_STARTED.md)** — set up PAM from zero.
- **[How to use](./docs/HOW_TO_USE.md)** — command-by-command usage guide.
- **[Implementation guide](./docs/IMPLEMENTATION_GUIDE.md)** — how PAM is implemented.
- **[Known limitations](./docs/KNOWN_LIMITATIONS.md)** — verified limitations and mitigations.
- **[Testing & verification](./docs/TESTING_AND_VERIFICATION.md)** — test results and verification evidence.

---

## License

Licensed under the **MIT License** — see [LICENSE](./LICENSE) for details.