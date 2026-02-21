import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [resume, setResume] = useState(null);
  const [jd, setJd] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const uploadFiles = async () => {
    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("jd", jd);

    const res = await axios.post("http://localhost:8000", formData);
    setAnalysis(res.data);
  };

  const askQuestion = async () => {
    const res = await axios.post("http://localhost:8000", { question });
    setAnswer(res.data.answer);
  };

  return (
    <div style={{ padding: 30, fontFamily: "Arial" }}>
      <h2>Resume Screening Tool</h2>

      <input type="file" onChange={(e) => setResume(e.target.files[0])} />
      <input type="file" onChange={(e) => setJd(e.target.files[0])} />
      <button onClick={uploadFiles}>Analyze</button>

      {analysis && (
        <div>
          <h3>Match Score: {analysis.matchScore}%</h3>
          <h4>Strengths:</h4>
          <ul>{analysis.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
          <h4>Gaps:</h4>
          <ul>{analysis.gaps.map((g, i) => <li key={i}>{g}</li>)}</ul>
        </div>
      )}

      <h3>Ask About Candidate</h3>
      <input value={question} onChange={(e) => setQuestion(e.target.value)} />
      <button onClick={askQuestion}>Ask</button>
      <p><strong>Answer:</strong> {answer}</p>
    </div>
  );
}

export default App;