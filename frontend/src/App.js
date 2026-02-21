import React, { useState } from "react";
import axios from "axios";

function App() {
  const [resume, setResume] = useState(null);
  const [jd, setJd] = useState(null);
  const [result, setResult] = useState(null);
  const [question, setQuestion] = useState("");
  const [chatAnswer, setChatAnswer] = useState("");

  const handleUpload = async () => {
    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("jd", jd);

    const res = await axios.post(
      "http://localhost:8000/upload",
      formData
    );

    setResult(res.data);
  };

  const handleChat = async () => {
    const res = await axios.post(
      "http://localhost:8000/chat",
      { question }
    );
    setChatAnswer(res.data.answer);
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>Resume Screening RAG</h1>

      <h3>Upload Resume (PDF)</h3>
      <input
        type="file"
        onChange={(e) => setResume(e.target.files[0])}
      />

      <h3>Upload Job Description (PDF)</h3>
      <input
        type="file"
        onChange={(e) => setJd(e.target.files[0])}
      />

      <br /><br />
      <button onClick={handleUpload}>
        Analyze Match
      </button>

      {result && (
        <div>
          <h2>Match Score: {result.matchScore}%</h2>
          <h3>Strengths:</h3>
          <p>{result.strengths.join(", ")}</p>
          <h3>Gaps:</h3>
          <p>{result.gaps.join(", ")}</p>
        </div>
      )}

      <hr />

      <h2>Ask About Resume</h2>
      <input
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ask something..."
      />
      <button onClick={handleChat}>Ask</button>

      <p>{chatAnswer}</p>
    </div>
  );
}

export default App;