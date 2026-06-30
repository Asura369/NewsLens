# NewsLens – AI News Bias Detector & Simplifier

A full-stack AI application that uses a multi-agent LLM pipeline with RAG to analyze news articles for bias, factual accuracy, and clarity.

**How it works:**
1. **ClaimExtractor** — extracts verifiable factual claims from the article
2. **BiasClassifier** — classifies political bias (left / center / right) and identifies emotional language
3. **FactRetriever** — retrieves relevant snippets from a trusted-source knowledge base
4. **FactChecker** — compares each claim against retrieved sources to rate truthfulness
5. **ELI5Generator** — produces a plain-English summary for a general audience

## Run Locally

**Prerequisites:** Node.js 18+

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set your LLM API key in `.env`:
   ```
   DEEPSEEK_API_KEY="your-deepseek-api-key"
   ```
   Alternatively, `OPENAI_API_KEY` works too — the server auto-detects it.
3. Run the app:
   ```bash
   npm run dev
   ```

The app starts at `http://localhost:3000`. No API key? The demo mode still works with pre-seeded analysis.

## Tech Stack

- **Backend:** Express + TypeScript + OpenAI SDK (DeepSeek-compatible)
- **Frontend:** React 19 + Vite + Tailwind CSS + Motion
- **LLM:** DeepSeek v4-flash (default), any OpenAI-compatible model supported
- **RAG:** In-memory cosine similarity search against curated trusted sources

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DEEPSEEK_API_KEY` | Yes* | — | DeepSeek API key |
| `OPENAI_API_KEY` | Yes* | — | Fallback: any OpenAI-compatible key |
| `LLM_MODEL` | No | `deepseek-v4-flash` | Model name to use |
| `LLM_BASE_URL` | No | `https://api.deepseek.com` | Custom API base URL |

\* At least one of `DEEPSEEK_API_KEY` or `OPENAI_API_KEY` is required for live analysis. Without it, demo mode runs on pre-seeded outputs.
