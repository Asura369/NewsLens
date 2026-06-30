import express from "express";
import path from "path";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import OpenAI from "openai";
import { searchTrustedSources, TRUSTED_SOURCES, TrustedSource } from "./src/trustedSources.js";

// Load environment variables in development
import dotenv from "dotenv";
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Simple in-memory cache to store analysis results and avoid redundant API calls
const analysisCache = new Map<string, any>();

// Helper to calculate SHA-256 hash of text
function getArticleHash(text: string): string {
  return crypto.createHash("sha256").update(text.trim()).digest("hex");
}

// Lazy-initialization of LLM client (DeepSeek via OpenAI-compatible SDK)
let llmClient: OpenAI | null = null;
function getLLMClient(): OpenAI {
  if (!llmClient) {
    const apiKey = process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("DEEPSEEK_API_KEY (or OPENAI_API_KEY) is not defined in environment variables");
    }
    const baseURL = process.env.LLM_BASE_URL || "https://api.deepseek.com";
    llmClient = new OpenAI({ apiKey, baseURL });
  }
  return llmClient;
}

// Helper: safely parse JSON from LLM responses (handles markdown code fences)
function parseLLMJSON(raw: string | null | undefined): any {
  if (!raw) return {};
  let cleaned = raw.trim();
  // Strip markdown code fences if present
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch) cleaned = fenceMatch[1];
  try {
    return JSON.parse(cleaned);
  } catch {
    return {};
  }
}

// API endpoint to check health
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!(process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY),
    trustedSourcesCount: TRUSTED_SOURCES.length,
  });
});

// API endpoint to retrieve pre-seeded trusted sources
app.get("/api/trusted-sources", (req, res) => {
  res.json(TRUSTED_SOURCES);
});

// Primary news analysis endpoint
app.post("/api/analyze", async (req: express.Request, res: express.Response) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== "string" || text.trim().length < 50) {
      res.status(400).json({
        error: "Invalid input. Please provide article text containing at least 50 characters."
      });
      return;
    }

    const articleHash = getArticleHash(text);
    if (analysisCache.has(articleHash)) {
      console.log(`[Cache Hit] Serving analysis for hash: ${articleHash}`);
      res.json({ ...analysisCache.get(articleHash), cached: true });
      return;
    }

    // Check if LLM API key exists
    if (!process.env.DEEPSEEK_API_KEY && !process.env.OPENAI_API_KEY) {
      console.warn("[Demo Mode] No LLM API key found. Using simulated pipeline.");
      const simulatedResult = generateSimulatedAnalysis(text);
      analysisCache.set(articleHash, simulatedResult);
      res.json({ ...simulatedResult, demoMode: true });
      return;
    }

    const ai = getLLMClient();
    const model = process.env.LLM_MODEL || "deepseek-v4-flash";

    console.log(`[Analysis Start] Running multi-agent LLM pipeline (model: ${model}) for article size: ${text.length} chars`);

    // Step 1 & 2: Run ClaimExtractor and BiasClassifier in parallel
    const [extractorResponse, classifierResponse] = await Promise.all([
      ai.chat.completions.create({
        model,
        messages: [
          { role: "system", content: "You are a meticulous fact extractor. Given a news article, extract up to 5 verifiable factual claims. Ignore opinions, predictions, and emotional fluff. You MUST respond with ONLY a valid JSON object, no other text." },
          { role: "user", content: `Article text:\n${text}\n\nRespond with a JSON object with a single key "claims" which is a list of strings. Example: {"claims": ["Claim one.", "Claim two."]}` }
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
      }),

      ai.chat.completions.create({
        model,
        messages: [
          { role: "system", content: "You are a media bias analyst. Classify the political bias of the article into one of: \"left\", \"center-left\", \"center\", \"center-right\", \"right\". Also list emotional/loaded words used (up to 6), and provide a confidence score (0.0 to 1.0). You MUST respond with ONLY a valid JSON object." },
          { role: "user", content: `Article text:\n${text}\n\nOutput a JSON object with keys: "bias", "confidence", "emotional_words".` }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      })
    ]);

    // Parse extracted claims and bias data
    let claimsData: { claims: string[] } = { claims: [] };
    let biasData: { bias: string; confidence: number; emotional_words: string[] } = {
      bias: "center",
      confidence: 0.5,
      emotional_words: []
    };

    try {
      claimsData = parseLLMJSON(extractorResponse.choices[0]?.message?.content);
    } catch (e) {
      console.error("Failed to parse claims JSON", e);
    }

    try {
      biasData = parseLLMJSON(classifierResponse.choices[0]?.message?.content);
    } catch (e) {
      console.error("Failed to parse bias JSON", e);
    }

    console.log(`[Extracted Claims] Count: ${claimsData.claims?.length || 0}`);
    console.log(`[Bias Classifier] Result: ${biasData.bias} (${biasData.confidence})`);

    // Ensure we have some claims, even if extractor returned empty
    const extractedClaims = (claimsData.claims && claimsData.claims.length > 0)
      ? claimsData.claims.slice(0, 5)
      : [text.slice(0, 100) + "..."];

    // Step 3 & 4: Run RAG Search and FactChecker for each claim in parallel
    const claimAnalysisPromises = extractedClaims.map(async (claimText) => {
      // Retrieve matched snippets from pre-seeded sources
      const retrievedSources = searchTrustedSources(claimText, 3);
      
      const sourcesText = retrievedSources.length > 0
        ? retrievedSources.map((src, idx) => `[Source ${idx + 1}] (${src.source_name}): "${src.text}"`).join("\n")
        : "No direct relevant snippets found in the database. Rely on general verified knowledge.";

      // Run FactChecker Agent
      const checkerResponse = await ai.chat.completions.create({
        model,
        messages: [
          { role: "system", content: "You are a fact-checker. Determine the truthfulness of the claim into exactly one of: \"true\", \"mostly-true\", \"mixed\", \"mostly-false\", \"false\", or \"unverifiable\". Provide a clear, brief explanation of the verdict. You MUST respond with ONLY a valid JSON object." },
          { role: "user", content: `Claim to check: "${claimText}"\n\nRetrieved Trusted Sources Context:\n${sourcesText}\n\nOutput a JSON object with keys: "verdict", "explanation".` }
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
      });

      const factCheck = parseLLMJSON(checkerResponse.choices[0]?.message?.content);

      return {
        text: claimText,
        verdict: factCheck.verdict || "unverifiable",
        explanation: factCheck.explanation || "No database sources or clear verification available.",
        sources: retrievedSources.map(s => ({ text: s.text, url: s.url, name: s.source_name }))
      };
    });

    const analyzedClaims = await Promise.all(claimAnalysisPromises);

    // Step 5: ELI5 Generator
    const claimsVerdictSummary = analyzedClaims
      .map((c, i) => `Claim ${i + 1}: "${c.text}" -> Verdict: ${c.verdict}. Reason: ${c.explanation}`)
      .join("\n");

    const eli5Response = await ai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: "You are an educator who simplifies complex news into plain, objective language for a 10-year-old child. Write: 1) A clear 3-sentence summary of the news article (keeping it simple and neutral). 2) A separate paragraph titled \"What's really going on\" explaining the underlying situation neutrally, without political spin or bias. You MUST respond with ONLY a valid JSON object." },
        { role: "user", content: `Article Text:\n${text}\n\nDetected Bias context: ${biasData.bias}\nFactual checks context:\n${claimsVerdictSummary}\n\nOutput a JSON object with keys: "short_summary", "eli5".` }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const summaryData = parseLLMJSON(eli5Response.choices[0]?.message?.content);

    const finalResult = {
      bias: {
        label: biasData.bias.toLowerCase().trim(),
        confidence: biasData.confidence,
        emotional_words: biasData.emotional_words
      },
      claims: analyzedClaims,
      summary: {
        short: summaryData.short_summary || "Summarization pending.",
        eli5: summaryData.eli5 || "Explanation pending."
      }
    };

    analysisCache.set(articleHash, finalResult);
    res.json(finalResult);

  } catch (error: any) {
    console.error("Error in news analysis pipeline:", error);
    res.status(500).json({
      error: "An error occurred during multi-agent analysis.",
      details: error.message || error
    });
  }
});

// Simulated fallback analysis function when no LLM API key is configured
function generateSimulatedAnalysis(text: string) {
  const lowercase = text.toLowerCase();
  
  let detectedTopic = "General News";
  let biasLabel = "center";
  let confidence = 0.82;
  let emotionalWords = ["significant", "report", "claims"];
  let claimsList: any[] = [];
  let shortSummary = "";
  let eli5Text = "";

  if (lowercase.includes("climate") || lowercase.includes("hottest") || lowercase.includes("temperature")) {
    detectedTopic = "Climate Change";
    biasLabel = lowercase.includes("crisis") || lowercase.includes("alarm") ? "left" : "center";
    confidence = 0.88;
    emotionalWords = lowercase.includes("crisis") ? ["catastrophe", "critical", "alarming", "fossil"] : ["average", "scientific", "measurement"];
    
    // Matched sources
    const src1 = TRUSTED_SOURCES[0]; // NASA/NOAA
    const src2 = TRUSTED_SOURCES[9]; // Paris Agreement
    const src3 = TRUSTED_SOURCES[13]; // Consensus
    
    claimsList = [
      {
        text: "Global temperatures are reaching record-breaking highs.",
        verdict: "true",
        explanation: "Independent analysis from NOAA and NASA confirms recent years, including 2024 and 2025, are the warmest on instrumental record.",
        sources: [
          { text: src1.text, url: src1.url, name: src1.source_name },
          { text: src3.text, url: src3.url, name: src3.source_name }
        ]
      },
      {
        text: "The Paris Agreement requires absolute zero carbon emissions by 2025.",
        verdict: "false",
        explanation: "The Paris Agreement aims to limit warming to well below 2°C, preferably 1.5°C, through emissions reductions, but does not mandate absolute zero emissions by 2025.",
        sources: [
          { text: src2.text, url: src2.url, name: src2.source_name }
        ]
      }
    ];

    shortSummary = "Scientists and international groups continue to monitor global temperatures, which have reached historically high levels. The Paris Agreement serves as the main international structure for nations to pledge carbon reduction plans. Factual evidence heavily aligns with international observations regarding greenhouse gas trends.";
    eli5Text = "Our planet Earth is wrapped in a giant blanket of gases that traps heat from the sun. Because humans have been burning coal, oil, and gas to run cars and power plants, the blanket has gotten a little too thick, making the weather warmer overall. Scientists all around the world are working with governments to find ways to make clean energy so we can keep the planet safe and healthy.";

  } else if (lowercase.includes("inflation") || lowercase.includes("interest rate") || lowercase.includes("federal reserve")) {
    detectedTopic = "Economic Policy";
    biasLabel = lowercase.includes("biden") || lowercase.includes("democrat") ? "center-left" : lowercase.includes("disaster") || lowercase.includes("ruined") ? "right" : "center";
    confidence = 0.85;
    emotionalWords = ["soaring", "painful", "struggle", "skyrocketing"];
    
    const srcFed = TRUSTED_SOURCES[5]; // Fed rates
    const srcBls = TRUSTED_SOURCES[1]; // BLS Inflation
    
    claimsList = [
      {
        text: "Inflation has reached an all-time record high of over 20% in recent years.",
        verdict: "mostly-false",
        explanation: "While inflation spiked significantly in 2022 due to supply chain challenges, it peaked at 9.1% (a 40-year high, not an all-time record), and has since cooled to around 2.5% in late 2024.",
        sources: [
          { text: srcBls.text, url: srcBls.url, name: srcBls.source_name }
        ]
      },
      {
        text: "The Federal Reserve raised interest rates in 2023 to curb inflation.",
        verdict: "true",
        explanation: "The Federal Reserve increased the benchmark rate to a 22-year high range of 5.25%-5.50% in July 2023 specifically to slow down spending and reduce inflation.",
        sources: [
          { text: srcFed.text, url: srcFed.url, name: srcFed.source_name }
        ]
      }
    ];

    shortSummary = "Economic reports detail how inflation spiked in 2022 but has steadily fallen back to more stable rates in 2024. In response to inflation, the Federal Reserve kept interest rates high before starting cuts in late 2024. Observers remain divided on how these federal changes will affect voters' perception of the economy.";
    eli5Text = "Imagine if your favorite candy bar suddenly cost twice as much, but you didn't get any extra pocket money—that's called inflation! To stop things from getting too expensive, a group of financial experts called 'The Federal Reserve' made it harder for people to borrow money, which slowed down spending. Now, prices are growing much slower, and things are slowly going back to normal.";

  } else if (lowercase.includes("health") || lowercase.includes("covid") || lowercase.includes("vaccine")) {
    detectedTopic = "Public Health";
    biasLabel = "center-left";
    confidence = 0.79;
    emotionalWords = ["mandatory", "unproven", "critical", "outbreak"];
    
    const srcWho = TRUSTED_SOURCES[3]; // WHO covid
    const srcCdc = TRUSTED_SOURCES[10]; // CDC vaccine safety
    
    claimsList = [
      {
        text: "COVID-19 is still officially classified as a global emergency.",
        verdict: "false",
        explanation: "The World Health Organization (WHO) officially ended the global emergency declaration for COVID-19 on May 5, 2023.",
        sources: [
          { text: srcWho.text, url: srcWho.url, name: srcWho.source_name }
        ]
      },
      {
        text: "Vaccines are released to the public without safety testing.",
        verdict: "false",
        explanation: "Vaccines undergo highly structured clinical trials with tens of thousands of participants and are continuously checked for safety by national regulators like the FDA.",
        sources: [
          { text: srcCdc.text, url: srcCdc.url, name: srcCdc.source_name }
        ]
      }
    ];

    shortSummary = "International healthcare groups confirm that the emergency phase of the pandemic is over, though virus monitoring continues. Public health structures prioritize rigorous testing for preventative treatments like vaccines. Media outlets sometimes use loaded terms to spark debate on mandates.";
    eli5Text = "When a brand new virus made a lot of people sick, doctors and scientists worked super fast to make defensive shields called vaccines. Just like how toys get checked to make sure they are safe before you play with them, vaccines are tested on lots of volunteers to make sure they protect us without hurting us. Because of these shields, we don't have to stay in emergency mode anymore!";

  } else {
    // General default fallback
    detectedTopic = "Policy & General News";
    biasLabel = "center";
    confidence = 0.75;
    emotionalWords = ["unprecedented", "controversial", "critical"];
    
    claimsList = [
      {
        text: "The article claims there is a consensus on this topic.",
        verdict: "mixed",
        explanation: "Factual databases indicate significant consensus among scientists or official institutions, though popular debate in social media remains active.",
        sources: [
          { text: TRUSTED_SOURCES[13].text, url: TRUSTED_SOURCES[13].url, name: TRUSTED_SOURCES[13].source_name }
        ]
      },
      {
        text: "The actions discussed were passed instantly without debate.",
        verdict: "mostly-false",
        explanation: "Major regulatory frameworks (such as the CHIPS Act or EU AI Act) went through extensive congressional or parliamentary negotiations over several months.",
        sources: [
          { text: TRUSTED_SOURCES[14].text, url: TRUSTED_SOURCES[14].url, name: TRUSTED_SOURCES[14].source_name },
          { text: TRUSTED_SOURCES[12].text, url: TRUSTED_SOURCES[12].url, name: TRUSTED_SOURCES[12].source_name }
        ]
      }
    ];

    shortSummary = "The submitted article discusses developments in public policy and modern regulations. Major global standards are undergoing updates as governments try to balance new technologies and financial requirements. Independent fact-check databases confirm key foundational facts while disputing speculative details.";
    eli5Text = "When big rules are made for a country, lots of people gather in a room to argue and decide what is best. Sometimes, people write stories that sound a little scary or overly exciting to get your attention. It's always a good idea to slow down, look at the official charts, and ask: 'What are the real numbers behind this?'";
  }

  return {
    bias: {
      label: biasLabel,
      confidence,
      emotional_words: emotionalWords
    },
    claims: claimsList,
    summary: {
      short: shortSummary,
      eli5: eli5Text
    }
  };
}

// Vite Dev vs. Production static assets delivery setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
