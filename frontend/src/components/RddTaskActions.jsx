import { useState } from "react";
import { apiFetch } from "../api/apiFetch";
import { taskMoveButtons } from "./taskMoves";

/**
 * Move a card without dragging: tick (✓) to move it forward, ‹ to send it back.
 * RDD tasks keep their own flow (Start, Review, Approve / Return).
 */
export default function RddTaskActions({ task, user, onChanged }) {
  const [busy, setBusy] = useState(false);
  const buttons = taskMoveButtons(task, user);
  if (!buttons.length) return null;

  async function submit(button) {
    setBusy(true);
    try {
      const response = await apiFetch(`/api/tasks/${task.id}/${button.path}`, { method: "PUT", body: JSON.stringify(button.body) });
      if (!response.ok) throw new Error();
      await onChanged?.(await response.json());
    } catch {
      /* Parent refresh/error handling remains authoritative. */
    } finally {
      setBusy(false);
    }
  }

  const stop = (event) => event.stopPropagation();
  return (
    <div className="task-step-buttons" onPointerDown={stop} onClick={stop}>
      {buttons.filter((button) => !button.forward).map((button) => (
        <button key={button.key} type="button" className="task-step-back" disabled={busy}
          title={button.path === "status" ? `Back to ${button.label}` : button.label}
          aria-label={button.path === "status" ? `Back to ${button.label}` : button.label}
          onClick={() => void submit(button)}>‹</button>
      ))}
      {buttons.filter((button) => button.forward).map((button) => (
        <button key={button.key} type="button" className="task-step-next" disabled={busy}
          title={button.path === "status" ? `Tick to move to ${button.label}` : button.label}
          onClick={() => void submit(button)}>
          <span className="task-step-tick" aria-hidden="true">✓</span>
          {busy ? "Moving…" : button.label}
        </button>
      ))}
    </div>
  );
}
