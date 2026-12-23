const apiOrigin = import.meta.env.PROD ? "" : "http://127.0.0.1:5000";
import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [loading, setLoading] = useState(true);
  const [term, setTerm] = useState("");
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");
  const [projects, setProjects] = useState([]);

  const [studentName, setStudentName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [technologyUsed, setTechnologyUsed] = useState("");
  const [guideName, setGuideName] = useState("");
  const [projectStatus, setProjectStatus] = useState("proposed");
  const [submissionDate, setSubmissionDate] = useState("");
  
  const visible = projects.filter(project =>
    (!stage || project.projectStatus === stage) &&
    [project.studentName, project.projectTitle, project.registrationNumber,
      project.guideName, project.technologyUsed].some(value =>
        String(value ?? "").toLowerCase().includes(term.trim().toLowerCase()))
  );

  async function request(url, options) {
    setError("");
    const response = await fetch(url, options);
    if (!response.ok) throw new Error("Request failed");
    return response;
  }

  function reportFailure() {
    setError("Could not reach the project service or save this change. Check the API and try again.");
  }

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = () => {
    request(apiOrigin + "/projects")
      .then((res) => res.json())
      .then((data) => setProjects(data)).catch(reportFailure).finally(() => setLoading(false));
  };

 
  const handleSubmit = (e) => {
    e.preventDefault();

    const newProject = {
      studentName,
      registrationNumber,
      projectTitle,
      technologyUsed,
      guideName,
      projectStatus,
      submissionDate,
    };

    request(apiOrigin + "/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProject),
    })
      .then((res) => res.json())
      .then(() => {
        fetchProjects(); 
        setStudentName("");
        setRegistrationNumber("");
        setProjectTitle("");
        setTechnologyUsed("");
        setGuideName("");
        setProjectStatus("proposed");
        setSubmissionDate("");
      }).catch(reportFailure);
  };

  const handleStatusChange = (id, newStatus) => {
    request(`${apiOrigin}/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectStatus: newStatus }),
    }).then(() => fetchProjects()).catch(reportFailure);
  };

 
  const handleDelete = (id) => {
    if (!window.confirm("Delete this project permanently?")) return;
    request(`${apiOrigin}/projects/${id}`, {
      method: "DELETE",
    }).then(() => fetchProjects()).catch(reportFailure);
  };

  return (
    <div className="App">
      <header>
        <small>ACADEMIC PROJECTS</small>
        <h1>Project tracker</h1>
        <p>{projects.length} submissions · {projects.filter(p => p.projectStatus === "completed").length} completed</p>
      </header>
      {error && <p role="alert">{error} <button onClick={fetchProjects}>Retry</button></p>}

      <details className="composer">
        <summary>＋ New project</summary>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          aria-label="Student Name" placeholder="Student Name" value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          required
        />
        <input
          type="text"
          aria-label="Registration Number" placeholder="Registration Number" value={registrationNumber}
          onChange={(e) => setRegistrationNumber(e.target.value)}
          required
        />
        <input
          type="text"
          aria-label="Project Title" placeholder="Project Title" value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          required
        />
        <input
          type="text"
          aria-label="Technology Used" placeholder="Technology Used" value={technologyUsed}
          onChange={(e) => setTechnologyUsed(e.target.value)}
          required
        />
        <input
          type="text"
          aria-label="Guide Name" placeholder="Guide Name" value={guideName}
          onChange={(e) => setGuideName(e.target.value)}
          required
        />
        <select
          aria-label="New project status" value={projectStatus}
          onChange={(e) => setProjectStatus(e.target.value)}
        >
          <option value="proposed">Proposed</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
        <input
          type="date" aria-label="Submission date"
          value={submissionDate}
          onChange={(e) => setSubmissionDate(e.target.value)}
          required
        />
        <button type="submit">Add Project</button>
      </form>
      </details>

      <nav className="stages" aria-label="Project stage">
        {["proposed", "ongoing", "completed"].map(key =>
          <button key={key} type="button" aria-pressed={stage === key} onClick={() => setStage(stage === key ? "" : key)}>
            <i className={key}/>{key} <b>{projects.filter(row => row.projectStatus === key).length}</b>
          </button>)}
      </nav>
      <h2>Submission schedule</h2>
      <section className="filters">
        <input aria-label="Find projects" type="search" value={term}
          placeholder="Student, project or guide" onChange={e => setTerm(e.target.value)} />
        <select aria-label="Filter by status" value={stage} onChange={e => setStage(e.target.value)}>
          <option value="">All stages</option><option value="proposed">Proposed</option>
          <option value="ongoing">Ongoing</option><option value="completed">Completed</option>
        </select>
        <span role="status">{visible.length} results</span>
      </section>
      <div className="records">
      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>Student Name</th>
            <th>Reg. Number</th>
            <th>Project Title</th>
            <th>Technology</th>
            <th>Guide</th>
            <th>Status</th>
            <th>Submission Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {loading && <tr><td colSpan={8} role="status">Loading projects…</td></tr>}
          {!loading && !error && !visible.length && <tr><td colSpan={8}>No matching projects. Clear the filters or add a submission.</td></tr>}
          {[...visible].sort((a,b) => String(a.submissionDate).localeCompare(String(b.submissionDate))).map((project) => (
            <tr key={project._id} className={project.projectStatus}>
              <td data-label="Student">{project.studentName}</td>
              <td data-label="Reg. number">{project.registrationNumber}</td>
              <td data-label="Project">{project.projectTitle}</td>
              <td data-label="Technology">{project.technologyUsed}</td>
              <td data-label="Guide">{project.guideName}</td>
              <td data-label="Stage">
                <select
                  aria-label={"Status of " + project.projectTitle} value={project.projectStatus}
                  onChange={(e) =>
                    handleStatusChange(project._id, e.target.value)
                  }
                >
                  <option value="proposed">Proposed</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>
              </td>
              <td data-label="Submission">{project.submissionDate}</td>
              <td data-label="Action">
                <button onClick={() => handleDelete(project._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

export default App;
