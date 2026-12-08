/* This module is responsible for handling all storage operations */
export const STORAGE_KEY = "tasktrack_assignments";

const VALID_PRIORITIES = new Set(["Low", "Medium", "High"]);

function normalizeAssignment(item) {
  if (!item || typeof item !== "object") {
    return null;
  }

  const { id, title, course, dueDate, priority, completed } = item;

  if (
    typeof id !== "string" ||
    !id.trim() ||
    typeof title !== "string" ||
    !title.trim() ||
    typeof course !== "string" ||
    !course.trim() ||
    typeof dueDate !== "string" ||
    !dueDate.trim()
  ) {
    return null;
  }

  return {
    id,
    title: title.trim(),
    course: course.trim(),
    dueDate: dueDate.trim(),
    priority: VALID_PRIORITIES.has(priority) ? priority : "Medium",
    completed: Boolean(completed),
  };
}

export function getAssignments() {
  try {
    const savedAssignments = localStorage.getItem(STORAGE_KEY);
    if (!savedAssignments) {
      return [];
    }

    const parsed = JSON.parse(savedAssignments);
    if (!Array.isArray(parsed)) {
      console.warn(
        "Stored assignments data is not an array; falling back to an empty list."
      );
      return [];
    }

    return parsed.map(normalizeAssignment).filter(Boolean);
  } catch (error) {
    console.error("Error retrieving assignments from localStorage:", error);
    return [];
  }
}

export function saveAssignments(assignments) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
    return true;
  } catch (error) {
    console.error("Error saving assignments to localStorage:", error);
    return false;
  }
}