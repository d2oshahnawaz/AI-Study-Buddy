import { useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import ReactMarkdown from "react-markdown";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);

  const [summary, setSummary] = useState("");
  const [quiz, setQuiz] = useState("");
  const [flashcards, setFlashcards] = useState("");
  const [keywords, setKeywords] = useState("");

  const [loading, setLoading] = useState(false);

  const API_URL = "https://ai-study-buddy-api-ht7r.onrender.com";

  const getFormData = () => {
    const formData = new FormData();
    formData.append("file", file);
    return formData;
  };

  const cleanMarkdown = (text) => {
    return text
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/#/g, "")
      .replace(/`/g, "");
  };

  const generateSummary = async () => {
    if (!file) {
      alert("Please select a PDF");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/summarize`,
        getFormData()
      );

      if (response.data.error) {
        alert(response.data.error);
        return;
      }

      setSummary(response.data.summary || "");
    } catch (error) {
      console.error(error);
      alert("Failed to generate summary");
    } finally {
      setLoading(false);
    }
  };

  const generateQuiz = async () => {
    if (!file) {
      alert("Please select a PDF");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/quiz`,
        getFormData()
      );

      if (response.data.error) {
        alert(response.data.error);
        return;
      }

      setQuiz(response.data.quiz || "");
    } catch (error) {
      console.error(error);
      alert("Failed to generate quiz");
    } finally {
      setLoading(false);
    }
  };

  const generateFlashcards = async () => {
    if (!file) {
      alert("Please select a PDF");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/flashcards`,
        getFormData()
      );

      if (response.data.error) {
        alert(response.data.error);
        return;
      }

      setFlashcards(response.data.flashcards || "");
    } catch (error) {
      console.error(error);
      alert("Failed to generate flashcards");
    } finally {
      setLoading(false);
    }
  };

  const generateKeywords = async () => {
    if (!file) {
      alert("Please select a PDF");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/keywords`,
        getFormData()
      );

      if (response.data.error) {
        alert(response.data.error);
        return;
      }

      setKeywords(response.data.keywords || "");
    } catch (error) {
      console.error(error);
      alert("Failed to generate keywords");
    } finally {
      setLoading(false);
    }
  };

  const copySummary = () => {
    const text = cleanMarkdown(summary);

    navigator.clipboard.writeText(text);

    alert("Summary copied successfully!");
  };

  const downloadPDF = () => {
  const pdf = new jsPDF("p", "mm", "a4");

  const titleMatch = summary.match(/^#\s(.+)$/m);

  const documentTitle =
    titleMatch?.[1] ||
    file?.name.replace(".pdf", "") ||
    "Study Notes";

  pdf.setProperties({
    title: documentTitle,
    author: "AI Study Buddy",
    creator: "AI Study Buddy",
    subject: "Study Notes",
  });

  const PAGE_WIDTH = 210;
  const PAGE_HEIGHT = 297;
  const MARGIN = 20;
  const CONTENT_WIDTH = 170;

  let y = 20;

  // Document Title
  pdf.setFont("times", "bold");
  pdf.setFontSize(22);

  pdf.text(
    documentTitle,
    PAGE_WIDTH / 2,
    y,
    { align: "center" }
  );

  y += 10;

  // Date
  pdf.setFont("times", "italic");
  pdf.setFontSize(10);

  pdf.text(
    new Date().toLocaleDateString(),
    PAGE_WIDTH / 2,
    y,
    { align: "center" }
  );

  y += 6;

  pdf.setDrawColor(0, 102, 204);
  pdf.line(20, y, 190, y);

  y += 12;

  const lines = summary.split("\n");

  lines.forEach((line) => {
    const cleanLine = line
      .replace(/^#+\s*/, "")
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/`/g, "")
      .trim();

    if (!cleanLine) {
      y += 4;
      return;
    }

    // H1
    if (line.startsWith("# ")) {
      pdf.setFont("times", "bold");
      pdf.setFontSize(18);

      pdf.text(
        cleanLine,
        PAGE_WIDTH / 2,
        y,
        { align: "center" }
      );

      y += 12;
    }

    // H2
    else if (line.startsWith("## ")) {
      pdf.setFont("times", "bold");
      pdf.setFontSize(15);

      pdf.text(cleanLine, MARGIN, y);

      y += 10;
    }

    // H3
    else if (line.startsWith("### ")) {
      pdf.setFont("times", "bolditalic");
      pdf.setFontSize(13);

      pdf.text(cleanLine, MARGIN, y);

      y += 8;
    }

    // Bullet Point
    else if (
      cleanLine.startsWith("-") ||
      cleanLine.startsWith("•")
    ) {
      pdf.setFont("times", "normal");
      pdf.setFontSize(12);

      const wrapped =
        pdf.splitTextToSize(
          "• " +
            cleanLine.replace(
              /^[-•]\s*/,
              ""
            ),
          CONTENT_WIDTH
        );

      pdf.text(
        wrapped,
        MARGIN + 5,
        y
      );

      y += wrapped.length * 6 + 3;
    }

    // Normal Paragraph
    else {
      pdf.setFont("times", "normal");
      pdf.setFontSize(12);

      const wrapped =
        pdf.splitTextToSize(
          cleanLine,
          CONTENT_WIDTH
        );

      pdf.text(
        wrapped,
        MARGIN,
        y
      );

      y += wrapped.length * 6 + 4;
    }

    if (y > 270) {
      pdf.addPage();
      y = 20;
    }
  });

  // Footer
  const totalPages =
    pdf.internal.getNumberOfPages();

  for (
    let i = 1;
    i <= totalPages;
    i++
  ) {
    pdf.setPage(i);

    pdf.setFontSize(10);
    pdf.setFont("times", "italic");

    pdf.text(
      `Page ${i} of ${totalPages}`,
      PAGE_WIDTH / 2,
      290,
      { align: "center" }
    );
  }

  pdf.save(`${documentTitle}.pdf`);
};

  const clearAll = () => {
    setSummary("");
    setQuiz("");
    setFlashcards("");
    setKeywords("");
    setFile(null);

    const fileInput =
      document.getElementById("pdfFile");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  return (
    <div className="app-container">
      <h1 className="title">
        📚 AI Study Buddy
      </h1>

      <p className="subtitle">
        Summarize PDFs • Generate Quizzes •
        Create Flashcards • Extract Keywords
      </p>

      <input
        id="pdfFile"
        className="file-input"
        type="file"
        accept=".pdf"
        onChange={(e) =>
          setFile(e.target.files[0])
        }
      />

      {file && (
        <p
          style={{
            color: "#94a3b8",
            marginTop: "15px"
          }}
        >
          Selected File: {file.name}
        </p>
      )}

      <div className="button-group">
        <button onClick={generateSummary}>
          📄 Summary
        </button>

        <button onClick={generateQuiz}>
          📝 Quiz
        </button>

        <button onClick={generateFlashcards}>
          🧠 Flashcards
        </button>

        <button onClick={generateKeywords}>
          🔑 Keywords
        </button>

        <button
          className="clear-btn"
          onClick={clearAll}
        >
          🗑 Clear
        </button>
      </div>

      {loading && (
        <h3 className="loading">
          ⏳ Generating AI Content...
        </h3>
      )}

      {summary && (
        <>
          <h2 className="section-title">
            📄 Summary
          </h2>

          <div className="action-buttons">
            <button
              className="copy-btn"
              onClick={copySummary}
            >
              📋 Copy
            </button>

            <button
              className="download-btn"
              onClick={downloadPDF}
            >
              ⬇ Download PDF
            </button>
          </div>

          <div className="result-box summary-box">
            <ReactMarkdown>
              {summary}
            </ReactMarkdown>
          </div>
        </>
      )}

      {quiz && (
        <>
          <h2 className="section-title">
            📝 Quiz
          </h2>

          <div className="result-box quiz-box">
            <ReactMarkdown>
              {quiz}
            </ReactMarkdown>
          </div>
        </>
      )}

      {flashcards && (
        <>
          <h2 className="section-title">
            🧠 Flashcards
          </h2>

          <div className="result-box flashcard-box">
            <ReactMarkdown>
              {flashcards}
            </ReactMarkdown>
          </div>
        </>
      )}

      {keywords && (
        <>
          <h2 className="section-title">
            🔑 Keywords
          </h2>

          <div className="result-box keyword-box">
            <ReactMarkdown>
              {keywords}
            </ReactMarkdown>
          </div>
        </>
      )}
    </div>
  );
}

export default App;