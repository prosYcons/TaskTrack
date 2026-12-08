/*this component allows users to add new assignments */

import { useState } from "react";
import { createAssignmentId } from "../modules/ids";
import {
  hasValidationErrors,
  validateAssignment,
} from "../modules/validation";

function AssignmentForm({ onAddAssignment }) {
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [errors, setErrors] = useState({});

  function clearFieldError(field) {
    if (!errors[field]) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateAssignment({ title, course, dueDate });
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    onAddAssignment({
      id: createAssignmentId(),
      title: title.trim(),
      course: course.trim(),
      dueDate,
      priority,
      completed: false,
    });

    setTitle("");
    setCourse("");
    setDueDate("");
    setPriority("Medium");
    setErrors({});
  }

  return (
    <form className="assignment-form" onSubmit={handleSubmit} noValidate>
      <div className="form-heading">
        <div>
          <h2>Add an assignment</h2>
          <p>Keep track of your upcoming coursework.</p>
        </div>
      </div>

      <label>
        Assignment title
        <input
          type="text"
          placeholder="e.g. Research paper"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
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
          type="text"
          placeholder="e.g. Web Development"
          value={course}
          onChange={(event) => {
            setCourse(event.target.value);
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
            onChange={(event) => {
              setDueDate(event.target.value);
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
            onChange={(event) => setPriority(event.target.value)}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>
      </div>

      <button className="primary-button" type="submit">
        + Add assignment
      </button>
    </form>
  );
}

export default AssignmentForm;
