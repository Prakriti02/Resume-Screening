import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";
import pdf from "pdf-parse";
import { pipeline } from "@xenova/transformers";

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

let vectorStore = [];
let resumeText = "";
let embedder;

// ================= LOAD LOCAL EMBEDDING MODEL =================
(async () => {
  console.log("Loading embedding model...");
  embedder = await pipeline(
    "feature-extraction",
    "Xenova/all-MiniLM-L6-v2"
  );
  console.log("Embedding model loaded ✅");
})();

// ================= EMBEDDING FUNCTION =================
async function getEmbedding(text) {
  const output = await embedder(text, {
    pooling: "mean",
    normalize: true,
  });

  return Array.from(output.data);
}

// ================= COSINE SIMILARITY =================
function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dot / (normA * normB);
}

// ================= CHUNKING =================
function chunkText(text, size = 400) {
  const words = text.split(" ");
  const chunks = [];

  for (let i = 0; i < words.length; i += size) {
    chunks.push(words.slice(i, i + size).join(" "));
  }

  return chunks;
}

// ================= MATCH SCORE =================
function extractSkills(text) {
  const skills = [
    "react",
    "node",
    "postgresql",
    "aws",
    "docker",
    "kubernetes",
    "typescript",
    "python",
    "java",
  ];

  return skills.filter(skill =>
    text.toLowerCase().includes(skill)
  );
}

// ================= HEALTH CHECK =================
app.get("/", (req, res) => {
  res.send("FREE RAG Resume Backend Running 🚀");
});

// ================= UPLOAD ROUTE =================
app.post(
  "/upload",
  upload.fields([{ name: "resume" }, { name: "jd" }]),
  async (req, res) => {
    try {
      const resumeFile = req.files["resume"][0];
      const jdFile = req.files["jd"][0];

      const resumeData = await pdf(
        fs.readFileSync(resumeFile.path)
      );
      const jdData = await pdf(
        fs.readFileSync(jdFile.path)
      );

      resumeText = resumeData.text;
      const jdText = jdData.text;

      fs.unlinkSync(resumeFile.path);
      fs.unlinkSync(jdFile.path);

      // Build vector store
      vectorStore = [];
      const chunks = chunkText(resumeText);

      for (let chunk of chunks) {
        const embedding = await getEmbedding(chunk);
        vectorStore.push({ chunk, embedding });
      }

      // Match score
      const resumeSkills = extractSkills(resumeText);
      const jdSkills = extractSkills(jdText);

      const matched = jdSkills.filter(skill =>
        resumeSkills.includes(skill)
      );

      const missing = jdSkills.filter(skill =>
        !resumeSkills.includes(skill)
      );

      const matchScore = Math.round(
        (matched.length / (jdSkills.length || 1)) * 100
      );

      res.json({
        matchScore,
        strengths: matched,
        gaps: missing,
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Upload failed" });
    }
  }
);

// ================= RAG CHAT ROUTE =================
app.post("/chat", async (req, res) => {
  try {
    const { question } = req.body;

    if (!resumeText) {
      return res.status(400).json({
        error: "Upload resume first",
      });
    }

    const queryEmbedding = await getEmbedding(question);

    const scored = vectorStore.map(item => ({
      chunk: item.chunk,
      score: cosineSimilarity(queryEmbedding, item.embedding),
    }));

    scored.sort((a, b) => b.score - a.score);

    const topChunks = scored.slice(0, 3);

    const context = topChunks.map(c => c.chunk).join(" ");

    // 🔥 Smart line filtering
    const sentences = context.split(/[\.\n]/);

    const filtered = sentences.filter(sentence =>
      sentence.toLowerCase().includes(question.toLowerCase())
    );

    let answer;

    if (filtered.length > 0) {
      answer = filtered.join(". ");
    } else {
      answer = topChunks[0].chunk;
    }

    res.json({ answer });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Chat failed" });
  }
});

// ================= START SERVER =================
app.listen(8000, () =>
  console.log("Server running on port 8000 🚀")
);