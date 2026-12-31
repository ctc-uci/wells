import { keysToCamel } from "@/common/utils"; 
import express from "express"; 
import { db } from "@/db/db-pgp"; 

const auditLogsRouter = express.Router(); 
auditLogsRouter.use(express.json()); 

/******* CREATE routes *******/
// creates an audit entry
auditLogsRouter.post("/", async (req, res) => {
    try {
        const {created_by, category, action, record_type, record_id, before, after, description} = req.body;
        const auditLog = await db.query(`
            INSERT INTO audit_log (created_by, category, action, record_type, record_id, before, after, description, date_created)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
            RETURNING *`, 
            [created_by, category, action, record_type, record_id, before, after, description]
        );

        res.status(201).json(keysToCamel(auditLog[0])); 
    } catch (err) {
        res.status(500).send(err.message);
    }
});


/******* READ routes *******/
// reads all audit entries
auditLogsRouter.get("/", async (req, res) => {
    try {
        const auditLogs = await db.query(
            `SELECT * FROM audit_log ORDER BY date_created DESC`
        );

        res.status(200).json(keysToCamel(auditLogs)); 
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// reads a singular audit entry
auditLogsRouter.get("/:id", async (req, res) => {
    try {
        const auditLog = await db.query(`
            SELECT * FROM audit_log WHERE id = $1`, 
            [req.params.id]
        );

        if (auditLog.length === 0) {
            res.status(404).send("Audit log not found."); 
            return; 
        }

        res.status(200).json(keysToCamel(auditLog[0]));
    } catch (err) {
        res.status(500).send(err.message);
    }
});


/******* no update or delete routes *******/

export { auditLogsRouter }; 