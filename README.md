
# Resume Screening with Advanced RAG

## Features
- Resume & JD upload
- Skill extraction
- Match scoring
- Strengths & gaps
- RAG chat with memory
- Embedding + cosine similarity retrieval

## Architecture
Upload → Parse → Chunk → Embed → Store → Retrieve → LLM → Answer

## Setup
Backend:
cd backend
npm install
Create .env with OPENAI_API_KEY
npm start

Frontend:
cd frontend
npm install
npm start
