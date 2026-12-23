import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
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
    request("http://localhost:5000/projects")
      .then((res) => res.json())
      .then((data) => setProjects(data)).catch(reportFailure);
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

    request("http://localhost:5000/projects", {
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
    request(`http://localhost:5000/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectStatus: newStatus }),
    }).then(() => fetchProjects()).catch(reportFailure);
  };

 
  const handleDelete = (id) => {
    if (!window.confirm("Delete this project permanently?")) return;
    request(`http://localhost:5000/projects/${id}`, {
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

      <h2>Add New Project</h2>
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

      <h2>Submissions</h2>
      <section className="filters">
        <input aria-label="Find projects" type="search" value={term}
          placeholder="Find a student, title, technology or guide" onChange={e => setTerm(e.target.value)} />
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
          {!visible.length && <tr><td colSpan={8}>No matching projects. Check the filters or add a submission.</td></tr>}
          {visible.map((project) => (
            <tr key={project._id}>
              <td>{project.studentName}</td>
              <td>{project.registrationNumber}</td>
              <td>{project.projectTitle}</td>
              <td>{project.technologyUsed}</td>
              <td>{project.guideName}</td>
              <td>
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
              <td>{project.submissionDate}</td>
              <td>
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
