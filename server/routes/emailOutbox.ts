import { keysToCamel } from "@/common/utils";
import { db } from "@/db/db-pgp";
import express from "express";

const EmailOutboxRouter = express.Router();
EmailOutboxRouter.use(express.json());

// Reading all emails
EmailOutboxRouter.get("/", async (req, res) => {
    try {
        const email = await db.query(
            "SELECT * FROM email_outbox ORDER BY id ASC"
        );
        res.status(200).json(keysToCamel(email));
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Reading an email
EmailOutboxRouter.get("/:id", async (req, res) => {
    try {
        const emailId = req.params.id;
        const email = await db.query(
            "SELECT * FROM email_outbox WHERE id = $1 ORDER BY id ASC",
            [emailId]
        );
        
        if (!email.length) {
            res.status(404).json({ error: "Email not found" });
            return;
        }

        res.status(200).json(keysToCamel(email[0]));
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Create an email
EmailOutboxRouter.post("/", async (req, res) => {
    try {
        const { well_id, to_email, subject, body, status, error, sent_by } = req.body ?? {};

        const email = await db.query(
            `INSERT INTO email_outbox (well_id, to_email, subject, body, status, error, sent_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [well_id ?? null, to_email, subject, body, status, error ?? null, sent_by ?? null]
        );

        res.status(201).json(keysToCamel(email[0]));
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Updating an email
EmailOutboxRouter.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { well_id, to_email, subject, body, status, error } =
            req.body ?? {};

        const email = await db.query(
            `UPDATE email_outbox
             SET well_id = $2, subject = $3, body = $4, status = $5,
                 to_email = $6, error = $7
             WHERE id = $1
             RETURNING *`,
            [id, well_id ?? null, subject, body, status,
                to_email, error ?? null]
        );

        if (email.length === 0) {
            res.status(404).json({ error: "Email not found" });
            return;
        }

        res.status(200).json(keysToCamel(email[0]));
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Deleting an email
EmailOutboxRouter.delete("/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const email = await db.query(`
            DELETE FROM email_outbox WHERE id = $1 RETURNING *`,
            [id]
        );

        if (email.length === 0) {
            res.status(404).json({ error: "Email not found" });
            return;
        }

        res.status(200).send();
    } catch (err) {
        res.status(500).send(err.message);
    }
});

export { EmailOutboxRouter }