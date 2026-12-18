import { keysToCamel } from "@/common/utils";
import { db } from "@/db/db-pgp";
import { Router, type Response } from "express";

export const wellsChecklistRouter = Router();

type ChecklistRow = { note: string | null };
type ChecklistBody = { error: string } | { values: unknown[] };

// Keep large IDs as strings so JavaScript does not round them.
function isPositiveId(value: unknown) {
  if (typeof value === "string") {
    return /^[1-9]\d*$/.test(value);
  }

  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

// POST and PUT use the same editable fields in the same order as the SQL parameters.
function parseChecklistBody(body: unknown): ChecklistBody {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { error: "Send a JSON object with the checklist fields." };
  }

  const {
    wellId,
    templateId,
    stepOrder,
    status,
    completedAt = null,
    completedBy = null,
    note = null,
  } = body as Record<string, unknown>;

  if (!isPositiveId(wellId) || !isPositiveId(templateId)) {
    return { error: "wellId and templateId must be positive integer IDs." };
  }
  if (!Number.isInteger(stepOrder)) {
    return { error: "stepOrder must be an integer." };
  }
  if (status !== "Pending" && status !== "Completed" && status !== "Skipped") {
    return { error: "status must be Pending, Completed, or Skipped." };
  }
  if (
    completedAt !== null &&
    (typeof completedAt !== "string" ||
      !/(?:Z|[+-]\d{2}:\d{2})$/i.test(completedAt) ||
      Number.isNaN(Date.parse(completedAt)))
  ) {
    return {
      error:
        "completedAt must be a valid timestamp ending in Z or a UTC offset such as -05:00, or null.",
    };
  }
  if (completedBy !== null && !isPositiveId(completedBy)) {
    return { error: "completedBy must be a positive integer ID or null." };
  }
  if (
    status === "Completed" &&
    (completedAt === null || completedBy === null)
  ) {
    return {
      error: "Completed checklists require completedAt and completedBy.",
    };
  }
  if (note !== null && (typeof note !== "string" || note.includes("\u0000"))) {
    return {
      error: "note must be plain text without null characters or null.",
    };
  }

  return {
    values: [
      wellId,
      templateId,
      stepOrder,
      status,
      completedAt,
      completedBy,
      note,
    ],
  };
}

// Keep note as raw text because keysToCamel treats brace-wrapped strings as arrays.
function checklistToJson({ note, ...fields }: ChecklistRow) {
  return { ...keysToCamel(fields), note };
}

// Map schema errors to HTTP responses and log only the code for unexpected errors.
function sendDatabaseError(res: Response, error: { code?: string }) {
  const code = error?.code;

  if (code === "23505") {
    return res
      .status(409)
      .json({ error: "This well already has that checklist template." });
  }
  if (code === "23503") {
    return res.status(409).json({
      error:
        "Check the referenced well, checklist template, and completing user.",
    });
  }
  // PostgreSQL enforces the numeric ranges and the exact timestamp format.
  if (code?.startsWith("22")) {
    return res.status(400).json({
      error: "Check the ID ranges, stepOrder, and completedAt timestamp.",
    });
  }

  console.error("Wells checklist database operation failed", code);
  return res
    .status(500)
    .json({ error: "Unable to process the checklist request." });
}

// Validate the row ID for each item route before querying PostgreSQL.
wellsChecklistRouter.param("id", (_req, res, next, id: string) => {
  if (!isPositiveId(id)) {
    return res.status(400).json({ error: "id must be a positive integer ID." });
  }
  next();
});

// List checklist rows in ID order, returning an empty array if there are none.
wellsChecklistRouter.get("/", async (_req, res) => {
  try {
    const rows = await db.any<ChecklistRow>(
      "SELECT * FROM wells_checklist ORDER BY id ASC"
    );
    res.status(200).json(rows.map(checklistToJson));
  } catch (error) {
    sendDatabaseError(res, error);
  }
});

// Read a single checklist row by its primary key.
wellsChecklistRouter.get("/:id", async (req, res) => {
  try {
    const row = await db.oneOrNone<ChecklistRow>(
      "SELECT * FROM wells_checklist WHERE id = $1",
      [req.params.id]
    );
    if (!row) {
      return res.status(404).json({ error: "Checklist not found." });
    }
    res.status(200).json(checklistToJson(row));
  } catch (error) {
    sendDatabaseError(res, error);
  }
});

// Create a checklist row and let PostgreSQL record when it was created.
wellsChecklistRouter.post("/", async (req, res) => {
  const body = parseChecklistBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ error: body.error });
  }

  try {
    const row = await db.one<ChecklistRow>(
      `INSERT INTO wells_checklist
        (well_id, template_id, step_order, status, completed_at, completed_by, note, date_created)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
       RETURNING *`,
      body.values
    );
    res.status(201).json(checklistToJson(row));
  } catch (error) {
    sendDatabaseError(res, error);
  }
});

// Replace the editable fields while preserving the row ID and creation timestamp.
wellsChecklistRouter.put("/:id", async (req, res) => {
  const body = parseChecklistBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ error: body.error });
  }

  try {
    const row = await db.oneOrNone<ChecklistRow>(
      `UPDATE wells_checklist
       SET well_id = $1, template_id = $2, step_order = $3, status = $4,
           completed_at = $5, completed_by = $6, note = $7
       WHERE id = $8
       RETURNING *`,
      [...body.values, req.params.id]
    );
    if (!row) {
      return res.status(404).json({ error: "Checklist not found." });
    }
    res.status(200).json(checklistToJson(row));
  } catch (error) {
    sendDatabaseError(res, error);
  }
});

// Remove a checklist row and report whether it existed in the same query.
wellsChecklistRouter.delete("/:id", async (req, res) => {
  try {
    const row = await db.oneOrNone(
      "DELETE FROM wells_checklist WHERE id = $1 RETURNING id",
      [req.params.id]
    );
    if (!row) {
      return res.status(404).json({ error: "Checklist not found." });
    }
    res.status(204).end();
  } catch (error) {
    sendDatabaseError(res, error);
  }
});
