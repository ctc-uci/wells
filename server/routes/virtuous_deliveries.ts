import { keysToCamel } from "@/common/utils";
import express from "express";
import { db } from "@/db/db-pgp";

const virtuousDeliveriesRouter = express.Router();
virtuousDeliveriesRouter.use(express.json());

const isValidId = (id: string) =>
    /^[1-9]\d*$/.test(id) &&
    (id.length < 19 ||
        (id.length === 19 && id <= "9223372036854775807"));

/******* CREATE routes *******/
// creates a delivery
virtuousDeliveriesRouter.post("/", async (req, res) => {
    try {
        const { body } = req;

        if (
            typeof body?.eventType !== "string" ||
            !body.eventType.trim() ||
            body.eventType.length > 70 ||
            typeof body.virtuousId !== "string" ||
            !body.virtuousId.trim() ||
            body.virtuousId.length > 70 ||
            body.payload === null
        ) {
            res.status(400).json({
                error: "Invalid or missing required fields"
            });
            return;
        }

        const result = await db.one(
            `INSERT INTO virtuous_deliveries (event_type, virtuous_id, payload)
             VALUES ($1, $2, $3:json)
             RETURNING *`,
            [body.eventType, body.virtuousId, body.payload]
        );

        res.status(201).json(keysToCamel(result));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

/******* READ routes *******/
// reads all deliveries
virtuousDeliveriesRouter.get("/", async (req, res) => {
    try {
        const result = await db.any(
            `SELECT * FROM virtuous_deliveries ORDER BY id ASC`
        );

        res.status(200).json(result.map(row => keysToCamel(row)));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// reads a singular delivery
virtuousDeliveriesRouter.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            res.status(400).json({ error: "Invalid delivery ID" });
            return;
        }

        const result = await db.oneOrNone(
            `SELECT * FROM virtuous_deliveries WHERE id = $1`,
            [id]
        );

        if (!result) {
            res.status(404).json({ error: "Delivery not found" });
            return;
        }

        res.status(200).json(keysToCamel(result));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

/******* UPDATE routes *******/
// updates a delivery
virtuousDeliveriesRouter.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { body } = req;

        if (!isValidId(id)) {
            res.status(400).json({ error: "Invalid delivery ID" });
            return;
        }

        if (
            typeof body?.eventType !== "string" ||
            !body.eventType.trim() ||
            body.eventType.length > 70 ||
            typeof body.virtuousId !== "string" ||
            !body.virtuousId.trim() ||
            body.virtuousId.length > 70 ||
            body.payload === null ||
            !["Pending", "Delivered", "Failed"].includes(body.status) ||
            !Number.isInteger(body.attempts) ||
            body.attempts < 0 ||
            body.attempts > 2147483647 ||
            (body.lastError !== null &&
                typeof body.lastError !== "string") ||
            (body.deliveredAt !== null &&
                (typeof body.deliveredAt !== "string" ||
                    isNaN(Date.parse(body.deliveredAt))))
        ) {
            res.status(400).json({
                error: "Invalid or missing required fields"
            });
            return;
        }

        const result = await db.oneOrNone(
            `UPDATE virtuous_deliveries
             SET event_type = $1,
                 virtuous_id = $2,
                 payload = $3:json,
                 status = $4,
                 attempts = $5,
                 last_error = $6,
                 delivered_at = $7
             WHERE id = $8
             RETURNING *`,
            [
                body.eventType,
                body.virtuousId,
                body.payload,
                body.status,
                body.attempts,
                body.lastError ?? null,
                body.deliveredAt ?? null,
                id
            ]
        );

        if (!result) {
            res.status(404).json({ error: "Delivery not found" });
            return;
        }

        res.status(200).json(keysToCamel(result));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

/******* DELETE routes *******/
// deletes a delivery
virtuousDeliveriesRouter.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            res.status(400).json({ error: "Invalid delivery ID" });
            return;
        }

        const result = await db.oneOrNone(
            `DELETE FROM virtuous_deliveries
             WHERE id = $1
             RETURNING *`,
            [id]
        );

        if (!result) {
            res.status(404).json({ error: "Delivery not found" });
            return;
        }

        res.status(200).json(keysToCamel(result));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

export { virtuousDeliveriesRouter };