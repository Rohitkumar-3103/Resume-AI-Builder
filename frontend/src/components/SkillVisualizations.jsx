import React from "react";

/**
 * SVG & CSS visualizations ported from SkillSync AI and styled with ResumeCraft theme tokens.
 */
export default function SkillVisualizations({ analysis }) {
  if (!analysis) return null;

  const {
    matchPercentage = 0,
    matchedSkills = [],
    partialSkills = [],
    missingSkills = [],
    categoryBreakdown = []
  } = analysis;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (matchPercentage / 100) * circumference;

  const bandColor =
    matchPercentage >= 75
      ? "var(--accent-emerald)"
      : matchPercentage >= 45
      ? "var(--accent-amber)"
      : "#ef4444";

  return (
    <div className="skillsync-viz-grid">
      {/* 1. Readiness Donut Gauge */}
      <div className="skillsync-card skillsync-gauge-card">
        <div className="skillsync-card-head">
          <h3>Overall Skill Match</h3>
          <span className="skillsync-band-pill" style={{ borderColor: bandColor, color: bandColor }}>
            {matchPercentage >= 75 ? "Strong Fit" : matchPercentage >= 45 ? "Developing Fit" : "Needs Upskilling"}
          </span>
        </div>

        <div className="skillsync-donut-wrap">
          <svg width="136" height="136" viewBox="0 0 136 136" aria-label={`Skill match ${matchPercentage}%`}>
            <circle
              cx="68"
              cy="68"
              r={radius}
              fill="none"
              stroke="var(--border)"
              strokeWidth="12"
            />
            <circle
              cx="68"
              cy="68"
              r={radius}
              fill="none"
              stroke={bandColor}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 68 68)"
              style={{ transition: "stroke-dashoffset 0.7s ease" }}
            />
            <text
              x="68"
              y="66"
              textAnchor="middle"
              fill="var(--text-main)"
              fontSize="24"
              fontWeight="800"
            >
              {matchPercentage}%
            </text>
            <text
              x="68"
              y="84"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="11"
              fontWeight="600"
            >
              Match Score
            </text>
          </svg>

          <div className="skillsync-legend">
            <div className="skillsync-legend-row">
              <span className="legend-dot" style={{ background: "var(--accent-emerald)" }} />
              <span>Matched</span>
              <strong>{matchedSkills.length}</strong>
            </div>
            <div className="skillsync-legend-row">
              <span className="legend-dot" style={{ background: "var(--accent-amber)" }} />
              <span>Partial / Adjacent</span>
              <strong>{partialSkills.length}</strong>
            </div>
            <div className="skillsync-legend-row">
              <span className="legend-dot" style={{ background: "#ef4444" }} />
              <span>Missing</span>
              <strong>{missingSkills.length}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Category Coverage Bars */}
      <div className="skillsync-card">
        <div className="skillsync-card-head">
          <h3>Category Coverage</h3>
          <span className="skillsync-muted-label">{categoryBreakdown.length} Skill Areas</span>
        </div>

        <div className="skillsync-bars">
          {categoryBreakdown.map((cat) => (
            <div key={cat.category} className="skillsync-bar-row">
              <div className="skillsync-bar-meta">
                <span>{cat.category}</span>
                <span>
                  {cat.matched}/{cat.total} ({cat.coverage}%)
                </span>
              </div>
              <div className="skillsync-bar-track">
                <div
                  className="skillsync-bar-fill"
                  style={{
                    width: `${cat.coverage}%`,
                    background:
                      cat.coverage >= 75
                        ? "var(--accent-emerald)"
                        : cat.coverage >= 40
                        ? "var(--primary)"
                        : "var(--accent-amber)"
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
