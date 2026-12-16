import { useState } from 'react';
import { api } from '../api/client.js';

export function AtsAnalyzer() {
  const [targetRole, setTargetRole] = useState('Full-Stack Software Engineer');
  const [resumeText, setResumeText] = useState(
    'Built web applications with React, TypeScript, Node.js, Express, REST API, and SQL.'
  );
  const [jobDescription, setJobDescription] = useState(
    'Looking for an engineer experienced in React, TypeScript, Node.js, PostgreSQL, Docker, and CI/CD.'
  );
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleAnalyze(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.analyzeAts({ targetRole, resumeText, jobDescription });
      setResult(data.scan);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="ats-section">
      <div className="ats-header">
        <h2>ATS Resume Keyword Matcher</h2>
        <p className="muted">
          Compare your resume bullet points against any job description to spot missing technical keywords.
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="ats-form">
        <label>
          Target Role
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g., Backend Engineer"
          />
        </label>

        <div className="ats-textareas">
          <label>
            Your Resume Text
            <textarea
              rows={7}
              required
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
          </label>
          <label>
            Job Description
            <textarea
              rows={7}
              required
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </label>
        </div>

        {error && <p className="error-banner">{error}</p>}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Analyzing...' : 'Calculate ATS Match Score'}
        </button>
      </form>

      {result && (
        <div className="ats-result">
          <div className="score-ring">
            <span className="score-val">{result.matchScore}%</span>
            <span className="muted">Keyword Match</span>
          </div>
          <div className="kw-columns">
            <div>
              <h4>Matched Keywords ({result.matchedKeywords.length})</h4>
              <div className="kw-list">
                {result.matchedKeywords.map((kw) => (
                  <span key={kw} className="kw-tag match">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4>Missing Keywords ({result.missingKeywords.length})</h4>
              <div className="kw-list">
                {result.missingKeywords.length === 0 ? (
                  <span className="muted">All detected keywords matched!</span>
                ) : (
                  result.missingKeywords.map((kw) => (
                    <span key={kw} className="kw-tag miss">
                      {kw}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
