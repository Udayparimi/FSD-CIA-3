import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  // holds the list of projects
  const [projects, setProjects] = useState([]);

  // holds the form input values
  const [studentName, setStudentName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [technologyUsed, setTechnologyUsed] = useState("");
  const [guideName, setGuideName] = useState("");
  const [projectStatus, setProjectStatus] = useState("proposed");
  const [submissionDate, setSubmissionDate] = useState("");

  // load all projects when the page opens
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = () => {
    fetch("http://localhost:5000/projects")
      .then((res) => res.json())
      .then((data) => setProjects(data));
  };

  // when the form is submitted, add a new project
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

    fetch("http://localhost:5000/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProject),
    })
      .then((res) => res.json())
      .then(() => {
        fetchProjects(); // refresh the list
        // clear the form
        setStudentName("");
        setRegistrationNumber("");
        setProjectTitle("");
        setTechnologyUsed("");
        setGuideName("");
        setProjectStatus("proposed");
        setSubmissionDate("");
      });
  };

  // change the status of a project
  const handleStatusChange = (id, newStatus) => {
    fetch(`http://localhost:5000/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectStatus: newStatus }),
    }).then(() => fetchProjects());
  };

  // delete a project
  const handleDelete = (id) => {
    fetch(`http://localhost:5000/projects/${id}`, {
      method: "DELETE",
    }).then(() => fetchProjects());
  };

  return (
    <div className="App">
      <h1>Student Project Tracker</h1>

      <h2>Add New Project</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Student Name"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Registration Number"
          value={registrationNumber}
          onChange={(e) => setRegistrationNumber(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Project Title"
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Technology Used"
          value={technologyUsed}
          onChange={(e) => setTechnologyUsed(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Guide Name"
          value={guideName}
          onChange={(e) => setGuideName(e.target.value)}
          required
        />
        <select
          value={projectStatus}
          onChange={(e) => setProjectStatus(e.target.value)}
        >
          <option value="proposed">Proposed</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
        <input
          type="date"
          value={submissionDate}
          onChange={(e) => setSubmissionDate(e.target.value)}
          required
        />
        <button type="submit">Add Project</button>
      </form>

      <h2>All Projects</h2>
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
          {projects.map((project) => (
            <tr key={project._id}>
              <td>{project.studentName}</td>
              <td>{project.registrationNumber}</td>
              <td>{project.projectTitle}</td>
              <td>{project.technologyUsed}</td>
              <td>{project.guideName}</td>
              <td>
                <select
                  value={project.projectStatus}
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
  );
}

export default App;
