import { keysToCamel } from "@/common/utils";
import { db } from "@/db/db-pgp";
import { Router, type Response } from "express";

export const checklistTemplatesRouter = Router();
export const checklistTemplateRouter = checklistTemplatesRouter;

export const CHECKLIST_PROGRAM_TYPES = [
  "New",
  "Restored",
  "Unmaintained",
  "Healthy Village",
] as const;

export type ChecklistProgramType =
  (typeof CHECKLIST_PROGRAM_TYPES)[number];

export type ChecklistTemplateRow = {
  id: string | number;
  program_type: ChecklistProgramType;
  step_key: string;
  step_order: number;
  label: string;
  active: boolean;
};

export type ChecklistTemplateBody =
  | { error: string }
  | {
      values: [ChecklistProgramType, string, number, string, boolean];
    };

function isChecklistProgramType(value: unknown): value is ChecklistProgramType {
  return (
    typeof value === "string" &&
    CHECKLIST_PROGRAM_TYPES.includes(value as ChecklistProgramType)
  );
}

function isPositiveId(value: unknown) {
  if (typeof value === "string") {
    return /^[1-9]\d*$/.test(value);
  }

  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function parseTemplateBody(body: unknown): ChecklistTemplateBody {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { error: "Send a JSON object with the template fields." };
  }

  const record = body as Record<string, unknown>;
  const programType = record.programType ?? record.program_type;
  const stepKey = record.stepKey ?? record.step_key;
  const stepOrder = record.stepOrder ?? record.step_order;
  const label = record.label;
  const active = record.active ?? true;

  if (!isChecklistProgramType(programType)) {
    return {
      error:
        "programType must be New, Restored, Unmaintained, or Healthy Village.",
    };
  }
  if (
    typeof stepKey !== "string" ||
    stepKey.length === 0 ||
    stepKey.length > 70 ||
    stepKey.includes("\u0000")
  ) {
    return { error: "stepKey must be 1-70 characters of plain text." };
  }
  if (
    !Number.isInteger(stepOrder) ||
    (stepOrder as number) < -2147483648 ||
    (stepOrder as number) > 2147483647
  ) {
    return { error: "stepOrder must be an integer." };
  }
  if (
    typeof label !== "string" ||
    label.length === 0 ||
    label.length > 200 ||
    label.includes("\u0000")
  ) {
    return { error: "label must be 1-200 characters of plain text." };
  }
  if (typeof active !== "boolean") {
    return { error: "active must be a boolean." };
  }

  return {
    values: [
      programType as ChecklistProgramType,
      stepKey,
      stepOrder as number,
      label,
      active,
    ],
  };
}

function templateToJson(row: ChecklistTemplateRow) {
  return keysToCamel(row);
}

function sendDatabaseError(res: Response, error: { code?: string }) {
  const code = error?.code;

  if (code === "23505") {
    return res.status(409).json({
      error: "A template with that program type and step key or order exists.",
    });
  }
  if (code === "23503") {
    return res.status(409).json({ error: "The template has an invalid reference." });
  }
  if (code?.startsWith("22")) {
    return res
      .status(400)
      .json({ error: "Check the template ID and field values." });
  }

  console.error("Checklist template database operation failed", code);
  return res
    .status(500)
    .json({ error: "Unable to process the checklist template request." });
}

checklistTemplatesRouter.param("id", (_req, res, next, id: string) => {
  if (!isPositiveId(id)) {
    return res.status(400).json({ error: "id must be a positive integer ID." });
  }
  next();
});

checklistTemplatesRouter.get("/", async (_req, res) => {
  try {
    const rows = await db.any<ChecklistTemplateRow>(
      "SELECT * FROM checklist_templates ORDER BY id ASC"
    );
    res.status(200).json(rows.map(templateToJson));
  } catch (error) {
    sendDatabaseError(res, error);
  }
});

checklistTemplatesRouter.get("/:id", async (req, res) => {
  try {
    const row = await db.oneOrNone<ChecklistTemplateRow>(
      "SELECT * FROM checklist_templates WHERE id = $1",
      [req.params.id]
    );
    if (!row) {
      return res.status(404).json({ error: "Checklist template not found." });
    }
    res.status(200).json(templateToJson(row));
  } catch (error) {
    sendDatabaseError(res, error);
  }
});

checklistTemplatesRouter.post("/", async (req, res) => {
  const body = parseTemplateBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ error: body.error });
  }

  try {
    const row = await db.one<ChecklistTemplateRow>(
      `INSERT INTO checklist_templates
        (program_type, step_key, step_order, label, active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      body.values
    );
    res.status(201).json(templateToJson(row));
  } catch (error) {
    sendDatabaseError(res, error);
  }
});

checklistTemplatesRouter.put("/:id", async (req, res) => {
  const body = parseTemplateBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ error: body.error });
  }

  try {
    const row = await db.oneOrNone<ChecklistTemplateRow>(
      `UPDATE checklist_templates
       SET program_type = $1, step_key = $2, step_order = $3, label = $4, active = $5
       WHERE id = $6
       RETURNING *`,
      [...body.values, req.params.id]
    );
    if (!row) {
      return res.status(404).json({ error: "Checklist template not found." });
    }
    res.status(200).json(templateToJson(row));
  } catch (error) {
    sendDatabaseError(res, error);
  }
});

checklistTemplatesRouter.delete("/:id", async (req, res) => {
  try {
    const row = await db.oneOrNone(
      "DELETE FROM checklist_templates WHERE id = $1 RETURNING id",
      [req.params.id]
    );
    if (!row) {
      return res.status(404).json({ error: "Checklist template not found." });
    }
    res.status(204).end();
  } catch (error) {
    sendDatabaseError(res, error);
  }
});