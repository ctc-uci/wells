import { keysToCamel } from "@/common/utils"; 
import express from "express"; 
import { db } from "@/db/db-pgp"; 

const commLogsRouter = express.Router(); 
commLogsRouter.use(express.json()); 

/******* CREATE routes *******/
// creates a communication log entry
commLogsRouter.post("/", async (req, res) => {
    try {
        const {donor, well_id, created_by, step, status, description} = req.body; 
        const commLog = await db.query(`
            INSERT INTO comms_log (donor, well_id, created_by, step, status, description, date_created)
            VALUES ($1, $2, $3, $4, $5, $6, NOW())
            RETURNING *`, 
            [donor, well_id ?? null, created_by, step, status, description ?? null]
        );

        res.status(201).json(keysToCamel(commLog[0])); 
    } catch (err) { 
        res.status(500).send(err.message); 
    }
});


/******* READ routes *******/
// reads all communication log entries 
commLogsRouter.get("/", async (req, res) => {
    try  {
        const commLogs = await db.query(
            `SELECT * from comms_log ORDER BY date_created DESC`
        );

        res.status(200).json(keysToCamel(commLogs)); 
    } catch (err) {
        res.status(500).send(err.message); 
    }
});

// reads singular communication log entry
commLogsRouter.get("/:id", async (req, res) => {
    try {
        const commLog = await db.query(`
            SELECT * FROM comms_log WHERE id = $1`, 
            [req.params.id]
        )

        // sends client-side error if communication log is not found based on id, and returns early
        if (commLog.length === 0) {
            res.status(404).send("Communication log not found."); 
            return; 
        }

        res.status(200).json(keysToCamel(commLog[0]));
    } catch (err) {
        res.status(500).send(err.message); 
    }
});


/******* UPDATE routes *******/
// updates existing communication log entry
commLogsRouter.put("/:id", async (req, res) => {
    try {
        const commLog = await db.query(`
            UPDATE comms_log
            SET donor = COALESCE($1, donor),
                well_id = COALESCE($2, well_id),
                step = COALESCE($3, step),
                status = COALESCE($4, status),
                description = COALESCE($5, description)
            WHERE id = $6
            RETURNING *`, 
            [req.body.donor, req.body.well_id, req.body.step, req.body.status, req.body.description, req.params.id]
        );

        // sends client-side error if communication log is not found based on id, and returns early
        if (commLog.length === 0) { 
            res.status(404).send("Communication log not found."); 
            return; 
        }

        res.status(200).send(keysToCamel(commLog[0])); 
    } catch (err) {
        res.status(500).send(err.message); 
    }


});


/******* DELETE routes *******/
// deletes communication log entry
commLogsRouter.delete("/:id", async (req, res) => {
    try {
        const commLog = await db.query(`
            DELETE FROM comms_log WHERE id = $1 RETURNING *`, 
            [req.params.id]
        );

        if (commLog.length === 0) {
            res.status(404).send("Communication Log not found.");
            return; 
        }

        res.status(200).json(keysToCamel(commLog[0]));
    } catch (err) {
        res.status(500).send(err.message); 
    }
});

export { commLogsRouter }; 