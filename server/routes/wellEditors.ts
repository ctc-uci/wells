// Contains CRUD routes for the well_editors table.

import { keysToCamel } from "@/common/utils";
import express from "express";
import { db } from "@/db/db-pgp";
import { verifyRole } from "@/middleware";

const wellEditorsRouter = express.Router();
wellEditorsRouter.use(express.json());

// ----- GET -----

// Get all editors by well ID
wellEditorsRouter.get("/:well_id", async (req, res) => {
  try {
    const editors = await db.query(`
        SELECT * FROM wells_editors AS we
        INNER JOIN wells_user AS wu
            ON wu.id = we.user_id
        WHERE we.well_id = $1
        ORDER BY wu.first_name DESC, wu.last_name DESC;`, 
        [req.params.well_id]);       // change order by if needed

    res.status(200).json(keysToCamel(editors));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Get all wells by editor user ID
wellEditorsRouter.get("/:editor_user_id", async (req, res) => {
  try {
    const wells = await db.query(`
        SELECT * FROM wells_tracker AS wt
        INNER JOIN wells_editor AS we
            ON we.well_id = wt.id
        WHERE we.user_id = $1
        ORDER BY wt.well_number ASC;`, 
        [req.params.editor_user_id])     // change order by if needed

    res.status(200).json(keysToCamel(wells));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// ----- POST -----

// TODO: should i put user id and well id into parameters or body?

// Post editor by user ID & well ID (admin only)
wellEditorsRouter.post("/admin", verifyRole("admin"), async (req, res) => {
  try {
    const { well_id, editor_user_id } = req.body;
    const assigned_by = req.user.id

    const editor = await db.query(`
        INSERT INTO well_editors (well_id, user_id, assigned_by)
        VALUES ($1, $2, $3) 
        RETURNING *`,
        [well_id, editor_user_id, assigned_by]);

    res.status(201).json(keysToCamel(editor));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// ----- DELETE -----

// Delete an editor by user ID & well ID (admin only)
wellEditorsRouter.delete("/admin", verifyRole("admin"), async (req, res) => {
  try {
    const { well_id, editor_user_id } = req.body;

    const editor = await db.query(`
        DELETE FROM well_editors 
        WHERE user_id = $1 
        AND well_id = $2;`, 
        [editor_user_id, well_id]);
    
    res.status(200).json(keysToCamel(editor));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

export { wellEditorsRouter };
