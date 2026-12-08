/* Assignment form validation helpers */

import { isValidDateString } from "./dates";

export function validateAssignment({ title, course, dueDate }) {
  const errors = {};

  if (!title || !title.trim()) {
    errors.title = "Please enter an assignment title.";
  }

  if (!course || !course.trim()) {
    errors.course = "Please enter a course name.";
  }

  if (!dueDate) {
    errors.dueDate = "Please select a due date.";
  } else if (!isValidDateString(dueDate)) {
    errors.dueDate = "Please enter a valid due date.";
  }

  return errors;
}

export function hasValidationErrors(errors) {
  return Object.keys(errors).length > 0;
}
