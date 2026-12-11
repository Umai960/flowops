/**
 * The move buttons on a Kanban card. Each is either a tick (forward) or a back arrow.
 * Rules are the same as before; only the look changed (tick instead of "Send to ...").
 */
const STATUS_OPTIONS = [
  ["DRAFT", "To Do"],
  ["DOING", "In Progress"],
  ["REVIEW", "Review"],
  ["DONE", "Done"],
];

export function statusLabel(status) {
  return STATUS_OPTIONS.find(([value]) => value === status)?.[1] ?? status;
}

const statusMove = (status, forward) => ({
  key: `status-${status}`,
  forward,
  label: statusLabel(status),
  path: "status",
  body: { status, targetPosition: 1 },
});

export function taskMoveButtons(task, user) {
  if (!task) return [];
  const isRdd = task.departmentName?.toUpperCase() === "RDD";
  const isManager = user?.role === "MANAGER" || user?.role === "ADMIN";
  const isAssignee = task.assigneeId != null && task.assigneeId === user?.userId;
  const staffBlockedFromDone = user?.role === "STAFF" && !task.generalTask;

  const index = STATUS_OPTIONS.findIndex(([status]) => status === task.status);
  const adjacent = [];
  if (index > 0) adjacent.push(statusMove(STATUS_OPTIONS[index - 1][0], false));
  if (index >= 0 && index < STATUS_OPTIONS.length - 1) {
    const next = STATUS_OPTIONS[index + 1][0];
    if (!(staffBlockedFromDone && next === "DONE")) adjacent.push(statusMove(next, true));
  }
  if (!isRdd) return adjacent;

  const rdd = [];
  if (task.status === "DRAFT" && isAssignee) rdd.push(statusMove("DOING", true));
  if (task.status === "DOING" && isAssignee) rdd.push(statusMove("DRAFT", false), statusMove("REVIEW", true));
  if (task.status === "REVIEW" && (isManager || isAssignee)) rdd.push({ key: "return", forward: false, label: "Return to Work", path: "review-action", body: { action: "RETURN" } });
  if (task.status === "REVIEW" && isManager) rdd.push({ key: "approve", forward: true, label: "Approve", path: "review-action", body: { action: "APPROVE" } });
  return rdd.length ? rdd : adjacent;
}
