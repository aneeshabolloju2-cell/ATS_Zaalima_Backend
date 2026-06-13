import "./JobBoard.css";
import { useMemo, useState, useEffect } from "react";

const sampleJobs = [
  {
    id: "1",
    title: "Frontend Engineer",
    company: "Zaalima",
    location: "Remote",
    type: "Full-time",
    salary: "8 - 12 LPA",
    experience: "3+ years",
    description: "Build beautiful UIs with React and modern toolchains.",
    responsibilities: [
      "Develop responsive web applications.",
      "Collaborate with designers and backend engineers.",
      "Optimize performance and accessibility."
    ],
    qualifications: [
      "Strong React and JavaScript knowledge.",
      "Experience with REST APIs and frontend tooling.",
      "Excellent communication and teamwork skills."
    ]
  },
  {
    id: "2",
    title: "Backend Engineer",
    company: "Tech Corp",
    location: "Bangalore",
    type: "Full-time",
    salary: "10 - 18 LPA",
    experience: "4+ years",
    description: "Work on scalable services and data pipelines.",
    responsibilities: [
      "Design and implement backend microservices.",
      "Maintain database reliability and performance.",
      "Integrate systems with third-party APIs."
    ],
    qualifications: [
      "Proficient in Node.js or Python.",
      "Experience with SQL and NoSQL databases.",
      "Strong debugging and architecture design skills."
    ]
  },
  {
    id: "3",
    title: "Product Designer",
    company: "StartUp Labs",
    location: "Mumbai",
    type: "Contract",
    salary: "6 - 9 LPA",
    experience: "2+ years",
    description: "Design delightful user experiences across web and mobile.",
    responsibilities: [
      "Create wireframes, prototypes, and visual designs.",
      "Collaborate with product and engineering teams.",
      "Conduct user research and usability testing."
    ],
    qualifications: [
      "Strong portfolio of product design work.",
      "Experience with Figma or Sketch.",
      "Understanding of UX research methods."
    ]
  }
];

function JobCard({ job, onClick }) {
  return (
    <div className="job-card" onClick={() => onClick(job)}>
      <div className="job-top">
        <h3>{job.title}</h3>
        <div className="company">{job.company}</div>
      </div>
      <div className="job-meta">
        <span>{job.location}</span>
        <span>{job.type}</span>
        <span>{job.salary}</span>
      </div>
      <p className="job-desc">{job.description}</p>
    </div>
  );
}

function JobDetail({ job, onBack }) {
  return (
    <div className="job-detail">
      <button className="detail-back" onClick={onBack}>
        ← Back to listings
      </button>
      <div className="detail-header">
        <h2>{job.title}</h2>
        <div className="detail-company">{job.company}</div>
      </div>
      <div className="detail-meta">
        <span>{job.location}</span>
        <span>{job.type}</span>
        <span>{job.salary}</span>
        <span>{job.experience}</span>
      </div>
      <p className="detail-description">{job.description}</p>
      <div className="detail-section">
        <h3>Responsibilities</h3>
        <ul>
          {job.responsibilities.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="detail-section">
        <h3>Qualifications</h3>
        <ul>
          {job.qualifications.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
      <button className="apply-button">Apply Now</button>
    </div>
  );
}

export default function JobBoard({ onNavigate = () => {} }) {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [experience, setExperience] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [selectedJob, setSelectedJob] = useState(null);

  const jobs = useMemo(() => sampleJobs, []);

  // debounce the query input to avoid filtering on every keystroke
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => clearTimeout(t);
  }, [query]);

  const filtered = jobs.filter((j) => {
    const q = debouncedQuery.toLowerCase();
    if (q && !(`${j.title} ${j.company} ${j.description}`.toLowerCase().includes(q))) return false;
    if (location && !j.location.toLowerCase().includes(location.toLowerCase())) return false;
    if (typeFilter && j.type !== typeFilter) return false;
    if (experience && !j.experience.toLowerCase().includes(experience.toLowerCase())) return false;
    return true;
  });

  function escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function highlight(text, q) {
    if (!q) return escapeHtml(text);
    const safe = escapeHtml(text);
    const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
    return safe.replace(re, "<mark>$1</mark>");
  }

  return (
    <div className="jobboard-page">
      <header className="jb-header"> 
        <div className="jb-heading">
          <span className="section-label">Job Board</span>
          <h1>Explore top roles from trusted employers</h1>
          <p className="section-description">
            Browse curated listings with smart filters and quick search to find your next opportunity faster.
          </p>
        </div>
        <button className="back-button" onClick={() => onNavigate("home")}>Back</button>
      </header>

      {selectedJob ? (
        <JobDetail job={selectedJob} onBack={() => setSelectedJob(null)} />
      ) : (
        <>
          <div className="jb-search-row">
            <div className="search-pill">
              <svg className="search-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21 21l-4.35-4.35" stroke="#0f3864" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><circle cx="11" cy="11" r="6" stroke="#0f3864" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
              <input
                className="search-input"
                placeholder="Search title, company, or description"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button className="clear-small" onClick={() => { setQuery(""); setDebouncedQuery(""); }} title="Clear query">✕</button>
            </div>
            <div className="jb-controls">
              <input
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="">All types</option>
                <option value="Full-time">Full-time</option>
                <option value="Contract">Contract</option>
                <option value="Part-time">Part-time</option>
              </select>
              <select value={experience} onChange={(e) => setExperience(e.target.value)}>
                <option value="">Any experience</option>
                <option value="2+ years">2+ years</option>
                <option value="3+ years">3+ years</option>
                <option value="4+ years">4+ years</option>
              </select>
              <button className="clear-button" onClick={() => { setQuery(""); setDebouncedQuery(""); setLocation(""); setTypeFilter(""); setExperience(""); }}>
                Clear
              </button>
            </div>
          </div>

          <div className="jb-controls-info" style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div>{filtered.length} job{filtered.length !== 1 ? 's' : ''} found</div>
            {(query || location || typeFilter || experience) && (
              <span className="looking-badge" title="Actively searching">🔍</span>
            )}
            <span className="looking-text" style={{ marginLeft: 'auto', fontSize: '0.9rem' }}>
              {filtered.length === 0 && (query || location || typeFilter || experience) ? '(Searching...)' : ''}
            </span>
          </div>

          <div className="jb-list">
            {filtered.length === 0 && <div className="no-results">No jobs found.</div>}
            {filtered.map((job) => (
              <JobCard key={job.id} job={job} onClick={setSelectedJob} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

