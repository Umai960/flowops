import assert from "node:assert/strict";
import test from "node:test";

import { taskMoveButtons } from "../src/components/taskMoves.js";

const summary = (buttons) => buttons.map((b) => `${b.forward ? "✓" : "‹"}${b.label}`);
const staff = { role: "STAFF", userId: 7 };
const hod = { role: "MANAGER", userId: 1 };

test("normal task: tick goes forward one column, ‹ goes back one", () => {
  assert.deepEqual(summary(taskMoveButtons({ status: "DRAFT", departmentName: "PPC" }, hod)), ["✓In Progress"]);
  assert.deepEqual(summary(taskMoveButtons({ status: "DOING", departmentName: "PPC" }, hod)), ["‹To Do", "✓Review"]);
  assert.deepEqual(summary(taskMoveButtons({ status: "DONE", departmentName: "PPC" }, hod)), ["‹Review"]);
});

test("staff cannot tick a normal task into Done, but can for a general task", () => {
  assert.deepEqual(summary(taskMoveButtons({ status: "REVIEW", departmentName: "PPC" }, staff)), ["‹In Progress"]);
  assert.deepEqual(summary(taskMoveButtons({ status: "REVIEW", departmentName: "PPC", generalTask: true }, staff)), ["‹In Progress", "✓Done"]);
});

test("RDD keeps its own flow", () => {
  const mine = { departmentName: "RDD", assigneeId: 7 };
  assert.deepEqual(summary(taskMoveButtons({ ...mine, status: "DRAFT" }, staff)), ["✓In Progress"]);
  assert.deepEqual(summary(taskMoveButtons({ ...mine, status: "DOING" }, staff)), ["‹To Do", "✓Review"]);
  assert.deepEqual(summary(taskMoveButtons({ ...mine, status: "REVIEW" }, hod)), ["‹Return to Work", "✓Approve"]);
  const approve = taskMoveButtons({ ...mine, status: "REVIEW" }, hod).find((b) => b.forward);
  assert.deepEqual([approve.path, approve.body], ["review-action", { action: "APPROVE" }]);
});
