/*each assignment is displayed in an individual card */

import { useState } from "react";
import { isAssignmentOverdue } from "../modules/dates";
import {
  hasValidationErrors,
  validateAssignment,
} from "../modules/validation";

function AssignmentCard({ assignment, onToggle, onDelete, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(assignment.title);
  const [course, setCourse] = useState(assignment.course);
  const [dueDate, setDueDate] = useState(assignment.dueDate);
  const [priority, setPriority] = useState(assignment.priority);
  const [errors, setErrors] = useState({});

  const isOverdue = isAssignmentOverdue(assignment);

  function clearFieldError(field) {
    if (!errors[field]) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function handleStartEditing() {
    setTitle(assignment.title);
    setCourse(assignment.course);
    setDueDate(assignment.dueDate);
    setPriority(assignment.priority);
    setErrors({});
    setIsEditing(true);
  }

  function handleSave(event) {
    event.preventDefault();

    const validationErrors = validateAssignment({ title, course, dueDate });
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    onUpdate({
      ...assignment,
      title: title.trim(),
      course: course.trim(),
      dueDate,
      priority,
    });

    setErrors({});
    setIsEditing(false);
  }

  function handleCancel() {
    setTitle(assignment.title);
    setCourse(assignment.course);
    setDueDate(assignment.dueDate);
    setPriority(assignment.priority);
    setErrors({});
    setIsEditing(false);
  }

  function handleFormKeyDown(event) {
    if (event.key === "Escape") {
      handleCancel();
    }
  }

  if (isEditing) {
    return (
      <form
        className="assignment-card edit-form"
        onSubmit={handleSave}
        onKeyDown={handleFormKeyDown}
        aria-label={`Edit ${assignment.title}`}
        noValidate
      >
        <label>
          Assignment title
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              clearFieldError("title");
            }}
            aria-invalid={Boolean(errors.title)}
            required
          />
          {errors.title && (
            <span className="field-error" role="alert">
              {errors.title}
            </span>
          )}
        </label>

        <label>
          Course
          <input
            value={course}
            onChange={(e) => {
              setCourse(e.target.value);
              clearFieldError("course");
            }}
            aria-invalid={Boolean(errors.course)}
            required
          />
          {errors.course && (
            <span className="field-error" role="alert">
              {errors.course}
            </span>
          )}
        </label>

        <div className="form-row">
          <label>
            Due date
            <input
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                clearFieldError("dueDate");
              }}
              aria-invalid={Boolean(errors.dueDate)}
              required
            />
            {errors.dueDate && (
              <span className="field-error" role="alert">
                {errors.dueDate}
              </span>
            )}
          </label>

          <label>
            Priority
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </label>
        </div>

        <div className="assignment-actions">
          <button type="submit" className="complete-button">
            Save changes
          </button>
          <button type="button" onClick={handleCancel}>
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <article className={`assignment-card ${assignment.completed ? "completed" : ""}`}>
      <div className="assignment-info">
        <div className="assignment-title-row">
          <h3>{assignment.title}</h3>
          <span className={`priority ${assignment.priority.toLowerCase()}`}>
            {assignment.priority}
          </span>
        </div>

        <p className="course-name">{assignment.course}</p>

        <p className={isOverdue ? "due-date overdue" : "due-date"}>
          Due: {assignment.dueDate}
          {isOverdue && " · Overdue"}
        </p>
      </div>

      <div className="assignment-actions">
        <button
          type="button"
          className="complete-button"
          onClick={() => onToggle(assignment.id)}
          aria-pressed={assignment.completed}
          aria-label={
            assignment.completed
              ? `Mark ${assignment.title} as pending`
              : `Mark ${assignment.title} as completed`
          }
        >
          {assignment.completed ? "Undo" : "Complete"}
        </button>

        <button
          type="button"
          onClick={handleStartEditing}
          aria-label={`Edit ${assignment.title}`}
        >
          Edit
        </button>

        <button
          type="button"
          className="delete-button"
          onClick={() => onDelete(assignment.id)}
          aria-label={`Delete ${assignment.title}`}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export default AssignmentCard;
