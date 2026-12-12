import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AssignmentForm from "../components/AssignmentForm";

describe("AssignmentForm", () => {
  it("shows inline validation errors for empty and whitespace-only inputs", async () => {
    const user = userEvent.setup();
    const onAddAssignment = vi.fn();

    render(<AssignmentForm onAddAssignment={onAddAssignment} />);

    await user.type(screen.getByLabelText(/assignment title/i), "   ");
    await user.type(screen.getByLabelText(/course/i), "  ");
    await user.click(screen.getByRole("button", { name: /\+ add assignment/i }));

    expect(onAddAssignment).not.toHaveBeenCalled();
    expect(
      screen.getByText("Please enter an assignment title.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Please enter a course name.")
    ).toBeInTheDocument();
    expect(screen.getByText("Please select a due date.")).toBeInTheDocument();
  });

  it("clears field errors as the user types", async () => {
    const user = userEvent.setup();
    render(<AssignmentForm onAddAssignment={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: /\+ add assignment/i }));
    expect(
      screen.getByText("Please enter an assignment title.")
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/assignment title/i), "Essay");
    expect(
      screen.queryByText("Please enter an assignment title.")
    ).not.toBeInTheDocument();
  });

  it("submits trimmed assignment data including past due dates and resets the form", async () => {
    const user = userEvent.setup();
    const onAddAssignment = vi.fn();

    render(<AssignmentForm onAddAssignment={onAddAssignment} />);

    const titleInput = screen.getByLabelText(/assignment title/i);
    const courseInput = screen.getByLabelText(/course/i);
    const dueDateInput = screen.getByLabelText(/due date/i);
    const prioritySelect = screen.getByLabelText(/priority/i);

    await user.type(titleInput, "  Lab Report  ");
    await user.type(courseInput, "  Biology 101  ");
    await user.type(dueDateInput, "2020-05-10");
    await user.selectOptions(prioritySelect, "High");
    await user.click(screen.getByRole("button", { name: /\+ add assignment/i }));

    expect(onAddAssignment).toHaveBeenCalledTimes(1);
    expect(onAddAssignment).toHaveBeenCalledWith(
      expect.objectContaining({
        id: expect.any(String),
        title: "Lab Report",
        course: "Biology 101",
        dueDate: "2020-05-10",
        priority: "High",
        completed: false,
      })
    );

    expect(titleInput).toHaveValue("");
    expect(courseInput).toHaveValue("");
    expect(dueDateInput).toHaveValue("");
    expect(prioritySelect).toHaveValue("Medium");
  });
});
