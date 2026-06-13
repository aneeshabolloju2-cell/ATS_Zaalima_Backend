import "./Home.css";
import { useState } from "react";

function Home({ onNavigate = () => {} }) {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = () => {
    console.log("Searching for:", jobTitle, location);
  };

  const features = [
    {
      id: 1,
      title: "AI Resume Parsing",
      description: "Automatically extract skills, education and experience.",
      icon: "📄"
    },
    {
      id: 2,
      title: "Smart Candidate Ranking",
      description: "Match candidates using advanced AI semantic analysis.",
      icon: "⭐"
    },
    {
      id: 3,
      title: "Application Tracking",
      description: "Track applications and recruitment status in real time.",
      icon: "📊"
    }
  ];

  const statistics = [
    { id: 1, number: "1000+", label: "Active Companies" },
    { id: 2, number: "500+", label: "Job Openings" },
    { id: 3, number: "10K+", label: "Successful Placements" },
    { id: 4, number: "95%", label: "Success Rate" }
  ];

  const topCompanies = [
    { id: 1, name: "Google" },
    { id: 2, name: "Microsoft" },
    { id: 3, name: "Amazon" },
    { id: 4, name: "Infosys" },
    { id: 5, name: "TCS" },
    { id: 6, name: "Wipro" },
    { id: 7, name: "Zaalima" }
  ];

  const howItWorks = [
    {
      id: 1,
      step: "Search",
      description: "Enter your role and preferred location to find jobs instantly.",
      icon: "🔎"
    },
    {
      id: 2,
      step: "Match",
      description: "Our AI matches your profile with top hiring opportunities.",
      icon: "🤝"
    },
    {
      id: 3,
      step: "Apply",
      description: "Apply in one click and track your recruitment status in real time.",
      icon: "✅"
    }
  ];

  const testimonials = [
    {
      id: 1,
      name: "Sarah Johnson",
      role: "HR Manager",
      company: "Tech Corp",
      feedback: "ATS Portal has transformed our recruitment process. Saved us 60% time!",
      rating: 5
    },
    {
      id: 2,
      name: "Michael Chen",
      role: "Founder",
      company: "StartUp Labs",
      feedback: "Best hiring platform we've used. Highly recommend!",
      rating: 5
    },
    {
      id: 3,
      name: "Emma Davis",
      role: "Recruiter",
      company: "Global Talents",
      feedback: "The AI matching is incredibly accurate. Worth every penny!",
      rating: 5
    }
  ];

  return (
    <div className="home-page">
      <nav className="navbar">
        <div className="logo">ATS Portal</div>

        <ul className="nav-links">
          <li onClick={() => onNavigate("home")}>Home</li>
          <li onClick={() => onNavigate("jobboard")}>Jobs</li>
          <li>Companies</li>
          <li>About</li>
          <li>Login</li>
          <li>Register</li>
        </ul>
      </nav>

      <section className="hero">
        <h1>AI-Powered Applicant Tracking System</h1>

        <p>
          Find your dream job faster with AI-driven matching, resume analysis, and smart recruitment solutions.
        </p>

        <div className="search-container">
          <input
            type="text"
            placeholder="Search job title"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            className="search-input"
          />
          <input
            type="text"
            placeholder="Search location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="search-input"
          />
          <button onClick={handleSearch} className="search-button">Search</button>
        </div>
      </section>

      <section className="features-section">
        <h2>Why Choose ATS Portal?</h2>
        <div className="features-grid">
          {features.map((feature) => (
            <div key={feature.id} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{ feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="statistics-section">
        <div className="stats-container">
          {statistics.map((stat) => (
            <div key={stat.id} className="stat-card">
              <h3 className="stat-number">{stat.number}</h3>
              <p className="stat-label">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="top-companies-section">
        <h2>Top Hiring Companies</h2>
        <div className="companies-grid">
          {topCompanies.map((company) => (
            <div key={company.id} className="company-card">
              {company.name}
            </div>
          ))}
        </div>
      </section>

      <section className="how-it-works-section">
        <h2>How It Works</h2>
        <div className="how-grid">
          {howItWorks.map((item) => (
            <div key={item.id} className="how-card">
              <div className="how-icon">{item.icon}</div>
              <h3>{item.step}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to Transform Your Recruitment?</h2>
        <p>Join thousands of companies hiring smarter with AI-powered ATS Portal</p>
        <button className="cta-button">Get Started Free</button>
      </section>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>ATS Portal</h4>
            <p>Revolutionizing recruitment with AI-powered solutions.</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li>Home</li>
              <li>Jobs</li>
              <li>Companies</li>
              <li>About</li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Support</h4>
            <ul>
              <li>Help Center</li>
              <li>Contact Us</li>
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Connect</h4>
            <div className="social-links">
              <a href="#">Facebook</a>
              <a href="#">Twitter</a>
              <a href="#">LinkedIn</a>
              <a href="#">Instagram</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 ATS Portal. All rights reserved.</p>
          <p className="output-link">
            Output link: <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer">http://localhost:3000</a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Home;