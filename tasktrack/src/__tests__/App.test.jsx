import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../App";
import { STORAGE_KEY } from "../modules/storage";

const SEED_ASSIGNMENTS = [
  {
    id: "a1",
    title: "React Dashboard",
    course: "Web Development",
    dueDate: "2099-05-15",
    priority: "High",
    completed: false,
  },
  {
    id: "a2",
    title: "SQL Schema Lab",
    course: "Databases",
    dueDate: "2020-03-01",
    priority: "Medium",
    completed: false,
  },
  {
    id: "a3",
    title: "Wireframe Sketches",
    course: "Web Development",
    dueDate: "2020-02-01",
    priority: "Low",
    completed: true,
  },
];

function seedStorage(items = SEED_ASSIGNMENTS) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

describe("TaskTrack App integration", () => {
  it("renders the empty state and zeroed stats when no assignments exist", () => {
    render(<App />);

    expect(screen.getByText("No assignments found")).toBeInTheDocument();
    const summary = screen.getByLabelText("Assignment summary");
    const counts = within(summary)
      .getAllByText("0")
      .map((el) => el.textContent);
    expect(counts).toEqual(["0", "0", "0", "0"]);
  });

  it("adds an assignment, updates stats, and persists to localStorage", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.type(screen.getByLabelText(/assignment title/i), "Final Report");
    await user.type(screen.getByLabelText(/^course$/i), "IS312");
    await user.type(screen.getByLabelText(/due date/i), "2099-11-20");
    await user.selectOptions(screen.getByLabelText(/priority/i), "High");
    await user.click(screen.getByRole("button", { name: /\+ add assignment/i }));

    expect(screen.getByText("Final Report")).toBeInTheDocument();
    expect(
      screen.getByText("IS312", { selector: ".course-name" })
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "IS312" })).toBeInTheDocument();

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored).toHaveLength(1);
    expect(stored[0].title).toBe("Final Report");

    // Simulate a page refresh by unmounting and remounting
    unmount();
    render(<App />);
    expect(screen.getByText("Final Report")).toBeInTheDocument();
  });

  it("edits an assignment, validates blank edits, and cancels with Escape", async () => {
    const user = userEvent.setup();
    seedStorage([SEED_ASSIGNMENTS[0]]);
    render(<App />);

    await user.click(
      screen.getByRole("button", { name: "Edit React Dashboard" })
    );

    const editForm = screen.getByRole("form", {
      name: "Edit React Dashboard",
    });
    const titleInput = within(editForm).getByLabelText(/assignment title/i);

    // Reject whitespace-only title
    await user.clear(titleInput);
    await user.type(titleInput, "   ");
    await user.click(within(editForm).getByRole("button", { name: /save changes/i }));
    expect(
      within(editForm).getByText("Please enter an assignment title.")
    ).toBeInTheDocument();

    // Cancel with Escape restores original card
    await user.keyboard("{Escape}");
    expect(screen.getByText("React Dashboard")).toBeInTheDocument();

    // Re-open edit and save a valid change
    await user.click(
      screen.getByRole("button", { name: "Edit React Dashboard" })
    );
    const editFormAgain = screen.getByRole("form", {
      name: "Edit React Dashboard",
    });
    const titleAgain = within(editFormAgain).getByLabelText(/assignment title/i);
    await user.clear(titleAgain);
    await user.type(titleAgain, "Updated Dashboard");
    await user.click(
      within(editFormAgain).getByRole("button", { name: /save changes/i })
    );

    expect(screen.getByText("Updated Dashboard")).toBeInTheDocument();
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored[0].title).toBe("Updated Dashboard");
  });

  it("toggles completion status and deletes assignments", async () => {
    const user = userEvent.setup();
    seedStorage([SEED_ASSIGNMENTS[1]]);
    render(<App />);

    // Initially pending & overdue
    expect(screen.getByText(/Overdue/i, { selector: ".due-date" })).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Mark SQL Schema Lab as completed" })
    );
    expect(
      screen.getByRole("button", { name: "Mark SQL Schema Lab as pending" })
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(
      screen.getByRole("button", { name: "Delete SQL Schema Lab" })
    );
    expect(screen.queryByText("SQL Schema Lab")).not.toBeInTheDocument();
    expect(screen.getByText("No assignments found")).toBeInTheDocument();
  });

  it("filters by status, course, and search query, and clears active filters", async () => {
    const user = userEvent.setup();
    seedStorage();
    render(<App />);

    const statusSelect = screen.getByLabelText("Filter assignments by status");
    const courseSelect = screen.getByLabelText("Filter assignments by course");
    const searchInput = screen.getByLabelText("Search assignments");

    // Status filter: Overdue
    await user.selectOptions(statusSelect, "Overdue");
    expect(screen.getByText("SQL Schema Lab")).toBeInTheDocument();
    expect(screen.queryByText("React Dashboard")).not.toBeInTheDocument();
    expect(screen.queryByText("Wireframe Sketches")).not.toBeInTheDocument();

    // Reset via Clear button
    await user.click(
      screen.getByRole("button", { name: "Clear search and filters" })
    );
    expect(screen.getByText("React Dashboard")).toBeInTheDocument();
    expect(screen.getByText("SQL Schema Lab")).toBeInTheDocument();
    expect(screen.getByText("Wireframe Sketches")).toBeInTheDocument();

    // Course filter + search query combined
    await user.selectOptions(courseSelect, "Web Development");
    expect(screen.getByText("React Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Wireframe Sketches")).toBeInTheDocument();
    expect(screen.queryByText("SQL Schema Lab")).not.toBeInTheDocument();

    await user.type(searchInput, "wireframe");
    expect(screen.getByText("Wireframe Sketches")).toBeInTheDocument();
    expect(screen.queryByText("React Dashboard")).not.toBeInTheDocument();

    // Unmatched search shows filter-specific empty state
    await user.clear(searchInput);
    await user.type(searchInput, "nonexistent");
    expect(screen.getByText("No matching assignments")).toBeInTheDocument();
  });

  it("shows and dismisses a storage warning when saving to localStorage fails", async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const setItemSpy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });

    render(<App />);

    await user.type(screen.getByLabelText(/assignment title/i), "Essay 1");
    await user.type(screen.getByLabelText(/^course$/i), "English");
    await user.type(screen.getByLabelText(/due date/i), "2099-01-10");
    await user.click(screen.getByRole("button", { name: /\+ add assignment/i }));

    expect(
      screen.getByText(/unable to save changes to browser storage/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(
      screen.queryByText(/unable to save changes to browser storage/i)
    ).not.toBeInTheDocument();

    setItemSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it("updates the active sidebar navigation link on click", async () => {
    const user = userEvent.setup();
    render(<App />);

    const dashboardLink = screen.getByRole("link", { name: /dashboard/i });
    const assignmentsLink = screen.getByRole("link", { name: /assignments/i });

    expect(dashboardLink).toHaveClass("active");
    expect(assignmentsLink).not.toHaveClass("active");

    await user.click(assignmentsLink);
    expect(assignmentsLink).toHaveClass("active");
    expect(assignmentsLink).toHaveAttribute("aria-current", "location");
    expect(dashboardLink).not.toHaveClass("active");
  });
});
