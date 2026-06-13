import React, { useState } from "react";
import "./App.css";
import Home from "./pages/Home/Home";
import JobBoard from "./pages/JobBoard/JobBoard";

function App() {
  const [page, setPage] = useState("home");

  return (
    <div className="app">
      {page === "home" && <Home onNavigate={setPage} />}
      {page === "jobboard" && <JobBoard onNavigate={setPage} />}
    </div>
  );
}

export default App;
