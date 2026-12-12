/*
Contains CRUD routes for the well_editors table.
*/

import { keysToCamel } from "@/common/utils";
import express from "express";
import { db } from "@/db/db-pgp";

const wellEditorsRouter = express.Router();
wellEditorsRouter.use(express.json());

// ----- GET -----

// Get all editors by well ID
wellEditorsRouter.get("/:well_id", async (req, res) => {
  try {
    // query database
    const editors = await db.query(`
        SELECT * FROM wells_editors AS we
        INNER JOIN wells_user AS wu
            ON wu.id = we.user_id
        WHERE we.well_id = $1
        ORDER BY wu.first_name DESC, wu.last_name DESC;
        `, [req.params.well_id]);       // change order by if needed

    // turns keys into camel case -> set to status 200 -> convert the data results into json -> send response
    res.status(200).json(keysToCamel(editors));
  } catch (err) {
    res.status(500).send(err.message);  // send error message with status 500 if anything goes wrong
  }
});

// Get all wells by editor ID
wellEditorsRouter.get("/:editor_user_id", async (req, res) => {
  try {
    const wells = await db.query(`
        SELECT * FROM wells_tracker AS wt
        INNER JOIN wells_editor AS we
            ON we.well_id = wt.id
        WHERE we.user_id = $1
        ORDER BY wt.well_number ASC;
        `, [req.params.editor_user_id])     // change order by if needed

    res.status(200).json(keysToCamel(wells));
  } catch (err) {
    res.status(500).send(err.message);
  }
});


// ----- POST -----

// Post editor to a well
wellEditorsRouter.post("/", async (req, res) => {
  try {
    // Destructure req.body

    // Do something with request body
    const data = {};

    res.status(200).json(keysToCamel(data));
  } catch (err) {
    res.status(500).send(err.message);
  }
});


// ----- DELETE -----

// Delete an editor from a well
wellEditorsRouter.delete("/", async (req, res) => {
  try {
    // Destructure req.body

    // Do something with request body
    const data = {};

    res.status(200).json(keysToCamel(data));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

export { wellEditorsRouter };
