// Contains CRUD routes for the well_editors table.

import { keysToCamel } from "@/common/utils";
import express from "express";
import { db } from "@/db/db-pgp";
import { verifyRole } from "@/middleware";
import { admin } from "@/config/firebase";

const wellEditorsRouter = express.Router();

// ----- GET -----

// Get all editors by well ID
wellEditorsRouter.get("/well/:wellId", async (req, res) => {
  try {
    const editors = await db.query(`
        SELECT wu.* FROM well_editors AS we
        INNER JOIN wells_user AS wu
            ON wu.id = we.user_id
        WHERE we.well_id = $1
        ORDER BY wu.first_name ASC, wu.last_name ASC;`, 
        [req.params.wellId]);       // change order by if needed

    res.status(200).json(keysToCamel(editors));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Get all wells by editor user ID
wellEditorsRouter.get("/editor/:userId", async (req, res) => {
  try {
    const wells = await db.query(`
        SELECT wt.* FROM wells_tracker AS wt
        INNER JOIN well_editors AS we
            ON we.well_id = wt.id
        WHERE we.user_id = $1
        ORDER BY wt.well_number ASC;`, 
        [req.params.userId])     // change order by if needed

    res.status(200).json(keysToCamel(wells));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// ----- POST -----

// Post editor by user ID & well ID (admin only)
wellEditorsRouter.post("/well/:wellId/editor/:userId", verifyRole(["Admin", "Super Admin"]), async (req, res) => {
  try {
    const decoded_token = 
        res.locals.decodedToken ??
        (await admin.auth().verifyIdToken(req.cookies.accessToken));

    const [assigner] = await db.query(
        `SELECT id FROM wells_user WHERE firebase_uid = $1;`,
        [decoded_token.uid]
    );

    if (!assigner) return res.status(403).send("Assigner not found in wells_user");

    const assigned_by = assigner.id;

    const editor = await db.query(`
        INSERT INTO well_editors (well_id, user_id, assigned_by)
        VALUES ($1, $2, $3) 
        RETURNING *`,
        [req.params.wellId, req.params.userId, assigned_by]);

    res.status(201).json(keysToCamel(editor));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// ----- DELETE -----

// Delete an editor by user ID & well ID (admin only)
wellEditorsRouter.delete("/well/:wellId/editor/:userId", verifyRole(["Admin", "Super Admin"]), async (req, res) => {
  try {
    const deleted = await db.query(`
        DELETE FROM well_editors 
        WHERE user_id = $1 
        AND well_id = $2
        RETURNING *;`, 
        [req.params.userId, req.params.wellId]);

    if (deleted.length === 0) return res.status(404).send("Editor assignment not found");
    
    res.status(200).json(keysToCamel(deleted));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

export { wellEditorsRouter };
