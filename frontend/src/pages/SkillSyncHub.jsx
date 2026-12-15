import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getResumes } from "../services/api";
import SkillVisualizations from "../components/SkillVisualizations";
import {
  ROLE_PRESETS,
  SAMPLE_RESUME_TEXT,
  analyzeSkillGap,
  deleteAnalysisFromHistory,
  loadAnalysisHistory,
  resumeObjectToText,
  saveAnalysisToHistory
} from "../utils/skillGapEngine";

const TABS = [
  { id: "compare", label: "Skill Gap & Charts", icon: "📊", path: "/skill-gap" },
  { id: "recommendations", label: "Recommendations", icon: "🎓", path: "/recommendations" },
  { id: "history", label: "Analysis History", icon: "🕘", path: "/history" }
];

function pathToTab(pathname) {
  if (pathname.startsWith("/recommendations")) return "recommendations";
  if (pathname.startsWith("/history")) return "history";
  return "compare";
}

export default function SkillSyncHub() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = pathToTab(location.pathname);

  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [resumeText, setResumeText] = useState(SAMPLE_RESUME_TEXT);
  const [selectedPresetId, setSelectedPresetId] = useState(ROLE_PRESETS[0].id);
  const [roleTitle, setRoleTitle] = useState(ROLE_PRESETS[0].title);
  const [jobDescription, setJobDescription] = useState(ROLE_PRESETS[0].jd);

  const [history, setHistory] = useState(() => loadAnalysisHistory());
  const [currentAnalysis, setCurrentAnalysis] = useState(() => {
    const saved = loadAnalysisHistory();
    if (saved.length > 0) return saved[0];
    return analyzeSkillGap({
      resumeText: SAMPLE_RESUME_TEXT,
      jobDescription: ROLE_PRESETS[0].jd,
      roleTitle: ROLE_PRESETS[0].title
    });
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    getResumes()
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.resumes || [];
        setResumes(list);
      })
      .catch(() => {
        // Offline or unauthenticated — manual/sample mode still works
      });
  }, []);

  const handleSelectSavedResume = (e) => {
    const id = e.target.value;
    setSelectedResumeId(id);
    if (!id) return;
    const found = resumes.find((r) => r._id === id);
    if (found) {
      setResumeText(resumeObjectToText(found));
    }
  };

  const handlePresetChange = (preset) => {
    setSelectedPresetId(preset.id);
    setRoleTitle(preset.title);
    setJobDescription(preset.jd);
  };

  const handleRunAnalysis = (e) => {
    e.preventDefault();
    const result = analyzeSkillGap({
      resumeText,
      jobDescription,
      roleTitle
    });
    setCurrentAnalysis(result);
    const updatedHistory = saveAnalysisToHistory(result);
    setHistory(updatedHistory);
    navigate("/skill-gap");
  };

  const handleLoadFromHistory = (item) => {
    setCurrentAnalysis(item);
    setRoleTitle(item.roleTitle);
    navigate("/skill-gap");
  };

  const handleDeleteHistory = (id) => {
    const next = deleteAnalysisFromHistory(id);
    setHistory(next);
  };

  return (
    <div className="skillsync-page">
      <div className="parser-hero">
        <div className="parser-hero-badge">
          <span>⚡</span> SkillSync AI · Skill Gap &amp; Career Insights
        </div>
        <h1>Skill Gap Analyzer &amp; Career Insights</h1>
        <p style={{ color: "var(--text-muted)", maxWidth: "680px", margin: "0.5rem auto 0" }}>
          Compare your resume against any target role, visualize skill gaps, get targeted course
          &amp; project recommendations, and track your analysis history.
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="skillsync-tabs" role="tablist" aria-label="SkillSync AI Modules">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`skillsync-tab ${activeTab === tab.id ? "is-active" : ""}`}
            onClick={() => navigate(tab.path)}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Input Panel (shown on Compare tab) */}
      {activeTab === "compare" && (
        <form className="skillsync-input-card" onSubmit={handleRunAnalysis}>
          <div className="skillsync-input-grid">
            <div className="skillsync-field-col">
              <div className="skillsync-field-head">
                <label htmlFor="skillsync-resume-select">Your Resume Content</label>
                {resumes.length > 0 && (
                  <select
                    id="skillsync-resume-select"
                    value={selectedResumeId}
                    onChange={handleSelectSavedResume}
                    className="skillsync-select"
                  >
                    <option value="">-- Load Saved Resume --</option>
                    {resumes.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.title || r.personalInfo?.fullName || "Untitled Resume"}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <textarea
                rows={7}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume text or skills here..."
                className="skillsync-textarea"
                required
              />
            </div>

            <div className="skillsync-field-col">
              <div className="skillsync-field-head">
                <label htmlFor="skillsync-role-title">Target Job Description</label>
                <div className="skillsync-preset-row">
                  {ROLE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`skillsync-preset-pill ${
                        selectedPresetId === preset.id ? "active" : ""
                      }`}
                      onClick={() => handlePresetChange(preset)}
                    >
                      {preset.title.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>
              <input
                id="skillsync-role-title"
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Target Role Title (e.g. Full-Stack Engineer)"
                className="skillsync-input"
              />
              <textarea
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target job description here..."
                className="skillsync-textarea"
                required
              />
            </div>
          </div>

          <div className="skillsync-actions-row" style={{ marginTop: "1.15rem", paddingTop: "1rem", borderTop: "1px solid var(--border)", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              ⚡ Compares your resume skills &amp; experience against the target role
            </span>
            <button type="submit" className="skillsync-primary-btn">
              Analyze Skill Gap →
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: Skill Comparison & Visualizations */}
      {activeTab === "compare" && currentAnalysis && (
        <div className="skillsync-section">
          <SkillVisualizations analysis={currentAnalysis} />

          <div className="skillsync-buckets-grid">
            <div className="skillsync-card">
              <h3 className="bucket-title bucket-matched">
                ✅ Matched Skills ({currentAnalysis.matchedSkills.length})
              </h3>
              <div className="skillsync-chip-list">
                {currentAnalysis.matchedSkills.length === 0 ? (
                  <p className="skillsync-empty-text">No exact matches detected yet.</p>
                ) : (
                  currentAnalysis.matchedSkills.map((s) => (
                    <span key={s.name} className="skill-chip chip-matched">
                      {s.name}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="skillsync-card">
              <h3 className="bucket-title bucket-partial">
                🟡 Partial / Adjacent ({currentAnalysis.partialSkills.length})
              </h3>
              <div className="skillsync-chip-list">
                {currentAnalysis.partialSkills.length === 0 ? (
                  <p className="skillsync-empty-text">No adjacent skills flagged.</p>
                ) : (
                  currentAnalysis.partialSkills.map((s) => (
                    <span key={s.name} className="skill-chip chip-partial" title={`Matched via ${s.matchedVia}`}>
                      {s.name} <small>(via {s.matchedVia})</small>
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="skillsync-card">
              <h3 className="bucket-title bucket-missing">
                ❌ Missing Skills ({currentAnalysis.missingSkills.length})
              </h3>
              <div className="skillsync-chip-list">
                {currentAnalysis.missingSkills.length === 0 ? (
                  <p className="skillsync-empty-text">Great! All target skills are covered.</p>
                ) : (
                  currentAnalysis.missingSkills.map((s) => (
                    <span key={s.name} className="skill-chip chip-missing">
                      {s.name} <small>({s.priority})</small>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Course & Project Recommendations */}
      {activeTab === "recommendations" && currentAnalysis && (
        <div className="skillsync-section">
          {currentAnalysis.recommendations.length === 0 ? (
            <div className="skillsync-card">
              <p className="skillsync-empty-text">
                No missing skills detected for {currentAnalysis.roleTitle}. You're ready to apply!
              </p>
            </div>
          ) : (
            <div className="skillsync-rec-grid">
              {currentAnalysis.recommendations.map((rec) => (
                <div key={rec.skill} className="skillsync-card skillsync-rec-card">
                  <div className="skillsync-card-head">
                    <span className="skillsync-cat-tag">{rec.category}</span>
                    <span className="skillsync-priority-tag">{rec.priority}</span>
                  </div>
                  <h3>{rec.skill}</h3>
                  <p className="skillsync-rec-course">{rec.courseTitle}</p>
                  <p className="skillsync-rec-project">
                    <strong>Portfolio Idea:</strong> {rec.projectIdea}
                  </p>
                  <div className="skillsync-rec-links">
                    <a href={rec.courseUrl} target="_blank" rel="noreferrer" className="skillsync-link-btn">
                      Find Courses ↗
                    </a>
                    <a href={rec.docsUrl} target="_blank" rel="noreferrer" className="skillsync-link-btn secondary">
                      Official Docs ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Analysis History */}
      {activeTab === "history" && (
        <div className="skillsync-section">
          {history.length === 0 ? (
            <div className="skillsync-card">
              <p className="skillsync-empty-text">
                No saved analyses yet. Run an analysis on the Skill Gap tab to save your first snapshot!
              </p>
            </div>
          ) : (
            <div className="skillsync-history-list">
              {history.map((item) => (
                <div key={item.id} className="skillsync-card skillsync-history-row">
                  <div>
                    <h3>{item.roleTitle}</h3>
                    <p className="skillsync-muted-label">
                      {new Date(item.createdAt).toLocaleString()} • {item.matchedSkills.length}/
                      {item.totalRequired} matched • {item.missingSkills.length} missing
                    </p>
                  </div>
                  <div className="skillsync-history-actions">
                    <span className="skillsync-score-pill">{item.matchPercentage}% Match</span>
                    <button
                      type="button"
                      className="skillsync-link-btn"
                      onClick={() => handleLoadFromHistory(item)}
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      className="skillsync-link-btn danger"
                      onClick={() => handleDeleteHistory(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
