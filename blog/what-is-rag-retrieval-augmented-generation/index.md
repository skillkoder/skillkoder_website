# What Is RAG (Retrieval-Augmented Generation)? Architecture & Common Mistakes

> Large language models know broad public patterns, not your private PDFs, policies or database records. Retrieval-Augmented Generation (RAG) connects a model to trusted external documents at answer time — and understanding its failure points separates a demo from a dependable application.

Canonical page: https://skillkoder.com/blog/what-is-rag-retrieval-augmented-generation/

Published: 2026-12-27 · Updated: 2026-12-27 · Author: SkillKoder

## Why plain LLMs struggle on private data

An LLM generates statistically plausible text from its training weights. It cannot read your company handbook, recent policy updates or product manuals unless you pass relevant excerpts into the prompt. Without grounding, the model either refuses to answer or invents plausible-sounding details.

RAG solves this by splitting the job into two stages: **retrieve** the most relevant source passages first, then **generate** an answer constrained to those passages.

## How a RAG pipeline works step by step

**Standard RAG pipeline flow**

1. **Ingest:** Clean PDFs, docs, web pages or tables
2. **Chunk:** Split text into focused overlapping passages
3. **Embed:** Convert each chunk into a vector
4. **Index:** Store vectors plus metadata in a search index
5. **Retrieve:** Fetch top matching chunks for the user query
6. **Generate:** Answer strictly from retrieved context with citations

Each stage matters. If document parsing drops table headers or chunking cuts a rule in half, even the strongest language model will struggle to answer accurately.

## RAG vs fine-tuning: which one do you need?

| Decision factor | RAG | Fine-tuning |
| --- | --- | --- |
| Best for | Changing knowledge, policies, manuals and cited answers | Tone, format, classification or consistent task behaviour |
| Updating facts | Update the document index without retraining the model | Requires a new training run and evaluation |
| Traceability | Can cite the exact source chunk behind each answer | Cannot directly point to a source passage |
| Access control | Filter retrieved chunks by user permission metadata | All training data is baked into model weights |

> **Practical rule** Start with RAG when the problem is missing or frequently updated facts. Consider fine-tuning only after you have a strong evaluation set showing that prompting and retrieval are not enough for output format or behaviour.

## Five common mistakes beginners make in RAG

- **Blind fixed-size chunking:** Splitting purely by character count breaks headings, tables and conditional clauses. Prefer section-aware chunking with metadata like document title, page and effective date.
- **Vector-only search for exact codes:** Error codes, policy IDs and SKUs often match better with keyword (BM25) search combined with semantic vectors.
- **No abstention rule:** Tell the model explicitly to say 'not found in the provided documents' when retrieved passages do not answer the question.
- **Skipping retrieval evaluation:** Before judging prose quality, measure whether the right source chunk was even retrieved in the top results.
- **Ignoring outdated documents:** Keep version and date metadata so superseded policies do not override current ones.

## How to evaluate a RAG app honestly

Build a small test set of real questions (including questions whose answers are **not** in the documents). Check three things separately: **retrieval relevance** (did the search step fetch the right passage?), **groundedness** (is every claim in the answer supported by the fetched text?), and **abstention** (does the system admit when evidence is missing?).

To understand how RAG connects with external tools and live APIs, read our guide on [Model Context Protocol (MCP) in AI](https://skillkoder.com/blog/mcp-in-ai/). If you are preparing for AI training locally, see [Generative AI training in Hyderabad](https://skillkoder.com/generative-ai-training-in-hyderabad/).

SkillKoder's 3-month live Generative AI course covers embeddings, vector databases, RAG evaluation, LangChain, LangGraph and deployment hands-on. [Explore the Generative AI Course](https://skillkoder.com/generative-ai/)

## Frequently asked questions

### Does RAG completely eliminate hallucinations?

No. RAG reduces unsupported guesses by grounding the prompt in retrieved text, but a model can still misread context or combine unrelated passages. Add citation checks, retrieval evaluation and clear abstention instructions.

### Do I need a GPU to build a beginner RAG project?

Not necessarily. You can call hosted embedding and LLM APIs from Python and run lightweight local vector stores such as FAISS or ChromaDB on a standard laptop.

### What should I learn before RAG?

Basic Python, JSON/API calls, how [prompt engineering](https://skillkoder.com/prompt-engineering/) shapes instructions, and the core idea of [how generative AI works](https://skillkoder.com/blog/what-is-generative-ai/).
