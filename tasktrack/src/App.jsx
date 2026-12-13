import { useEffect, useState } from "react";
import AssignmentForm from "./components/AssignmentForm";
import AssignmentList from "./components/AssignmentList";
import PomodoroTimer from "./components/PomodoroTimer";
import { getTodayDateString, isAssignmentOverdue } from "./modules/dates";
import { getAssignments, saveAssignments } from "./modules/storage";
import "./styles/global.css";

function getSectionFromHash() {
  const hash = window.location.hash;
  if (hash === "#assignments") return "assignments";
  if (hash === "#pomodoro") return "pomodoro";
  return "dashboard";
}

function App() {
  const [assignments, setAssignments] = useState(getAssignments);
  const [filter, setFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [activeSection, setActiveSection] = useState(getSectionFromHash);

  useEffect(() => {
    function handleHashChange() {
      setActiveSection(getSectionFromHash());
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  function commitAssignments(nextAssignments) {
    setAssignments(nextAssignments);
    const saved = saveAssignments(nextAssignments);
    setStorageError(!saved);
  }

  function addAssignment(newAssignment) {
    commitAssignments([...assignments, newAssignment]);
  }

  function toggleAssignment(id) {
    commitAssignments(
      assignments.map((assignment) =>
        assignment.id === id
          ? { ...assignment, completed: !assignment.completed }
          : assignment
      )
    );
  }

  function deleteAssignment(id) {
    commitAssignments(
      assignments.filter((assignment) => assignment.id !== id)
    );
  }

  function updateAssignment(updatedAssignment) {
    commitAssignments(
      assignments.map((assignment) =>
        assignment.id === updatedAssignment.id
          ? updatedAssignment
          : assignment
      )
    );
  }

  const today = getTodayDateString();

  const pending = assignments.filter((item) => !item.completed);
  const completed = assignments.filter((item) => item.completed);
  const overdue = assignments.filter((item) => isAssignmentOverdue(item, today));

  const courses = Array.from(
    new Set(assignments.map((item) => item.course.trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const activeCourseFilter =
    courseFilter === "All" || courses.includes(courseFilter)
      ? courseFilter
      : "All";

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const hasActiveFilters =
    filter !== "All" || activeCourseFilter !== "All" || normalizedQuery !== "";

  function resetFilters() {
    setFilter("All");
    setCourseFilter("All");
    setSearchQuery("");
  }

  const filteredAssignments = assignments
    .filter((item) => {
      const matchesStatus =
        filter === "Pending"
          ? !item.completed
          : filter === "Completed"
            ? item.completed
            : filter === "Overdue"
              ? isAssignmentOverdue(item, today)
              : true;

      const matchesCourse =
        activeCourseFilter === "All" ||
        item.course.trim() === activeCourseFilter;

      const matchesSearch =
        !normalizedQuery ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.course.toLowerCase().includes(normalizedQuery);

      return matchesStatus && matchesCourse && matchesSearch;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return (
    <div className="app-container">
      <a href="#dashboard" className="skip-link">
        Skip to main content
      </a>

      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon" aria-hidden="true">✓</span>
          <span>TaskTrack</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <a
            href="#dashboard"
            className={`nav-link ${activeSection === "dashboard" ? "active" : ""}`}
            aria-current={activeSection === "dashboard" ? "location" : undefined}
            onClick={() => setActiveSection("dashboard")}
          >
            <span aria-hidden="true">▦</span> Dashboard
          </a>
          <a
            href="#assignments"
            className={`nav-link ${activeSection === "assignments" ? "active" : ""}`}
            aria-current={activeSection === "assignments" ? "location" : undefined}
            onClick={() => setActiveSection("assignments")}
          >
            <span aria-hidden="true">☷</span> Assignments
          </a>
          <a
            href="#pomodoro"
            className={`nav-link ${activeSection === "pomodoro" ? "active" : ""}`}
            aria-current={activeSection === "pomodoro" ? "location" : undefined}
            onClick={() => setActiveSection("pomodoro")}
          >
            <span aria-hidden="true">◷</span> Pomodoro
          </a>
        </nav>

        <div className="sidebar-bottom">
          <p>Stay organized.</p>
          <span>One task at a time.</span>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <p className="eyebrow">YOUR ACADEMIC WORKSPACE</p>
            <h1>My Dashboard</h1>
          </div>
          <div className="today-label">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <p className="eyebrow">WELCOME TO TASKTRACK</p>
            <h2>Make time for what matters.</h2>
            <p>Organize your assignments and stay on top of your coursework.</p>
          </div>
          <span className="welcome-decoration" aria-hidden="true">✦</span>
        </section>

        {storageError && (
          <div className="storage-warning" role="alert">
            <span>
              Unable to save changes to browser storage. Your updates will stay
              visible during this session, but may not persist after a refresh.
            </span>
            <button
              type="button"
              className="storage-warning-dismiss"
              onClick={() => setStorageError(false)}
            >
              Dismiss
            </button>
          </div>
        )}

        <section className="stats-grid" aria-label="Assignment summary">
          <div className="stat-card">
            <span className="stat-label">Total assignments</span>
            <strong>{assignments.length}</strong>
            <span className="stat-note">All your coursework</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Pending</span>
            <strong>{pending.length}</strong>
            <span className="stat-note">Still to complete</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <strong>{completed.length}</strong>
            <span className="stat-note">Tasks finished</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Overdue</span>
            <strong>{overdue.length}</strong>
            <span className="stat-note">Past their due date</span>
          </div>
        </section>

        <div className="content-grid">
          <section className="assignments-section" id="assignments">
            <div className="section-heading">
              <div>
                <p className="eyebrow">STAY ON TRACK</p>
                <h2>Your assignments</h2>
              </div>
            </div>

            <div className="assignment-controls">
              <input
                type="search"
                className="search-input"
                placeholder="Search by title or course..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search assignments"
              />

              <select
                className="filter-select"
                value={activeCourseFilter}
                onChange={(event) => setCourseFilter(event.target.value)}
                aria-label="Filter assignments by course"
              >
                <option value="All">All courses</option>
                {courses.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>

              <select
                className="filter-select"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                aria-label="Filter assignments by status"
              >
                <option value="All">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Overdue">Overdue</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="clear-filters-button"
                  onClick={resetFilters}
                  aria-label="Clear search and filters"
                >
                  Clear
                </button>
              )}
            </div>

            <p className="sr-only" role="status" aria-live="polite">
              Showing {filteredAssignments.length} of {assignments.length}{" "}
              {assignments.length === 1 ? "assignment" : "assignments"}
            </p>

            <AssignmentList
              assignments={filteredAssignments}
              hasActiveFilters={hasActiveFilters}
              onToggle={toggleAssignment}
              onDelete={deleteAssignment}
              onUpdate={updateAssignment}
            />
          </section>

          <aside className="form-section">
            <AssignmentForm onAddAssignment={addAssignment} />
          </aside>
        </div>

        <PomodoroTimer />

        <footer className="footer">
          TaskTrack · A simpler way to manage your academic workload.
        </footer>
      </main>
    </div>
  );
}

export default App;
