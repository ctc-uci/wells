import { keysToCamel } from "@/common/utils";
import express from "express";
import { db } from "@/db/db-pgp";


const wellsInspectionRouter = express.Router();
wellsInspectionRouter.use(express.json());

wellsInspectionRouter.get("/", async (req, res) => {
  try {
    // Query database
    const inspection = await db.query(`SELECT * from wells_inspection ORDER BY id ASC`);

    res.status(200).json(keysToCamel(inspection));
  } catch (err) {
    res.status(500).send(err.message);
  }
});


wellsInspectionRouter.get("/:id", async (req,res) => {
    try {
      const {id} = req.params;

      const inspection = await db.query(`SELECT * FROM wells_inspection WHERE id = $1`, [id,]);
      if (inspection.length === 0) {
        return res.status(404).send("Inspection not found");
      }
      res.status(200).json(keysToCamel(inspection));
    }
    
    catch (err) {
      res.status(400).send(err.message);
    }
});


wellsInspectionRouter.post("/", async (req, res) => {
  try {
    // Destructure req.body
    const {well_id, condition, functionality, flow_of_water, quality_of_water, clear_drainage, fencing, repair_history, inspected_at, inspected_by, rehab_needed, estimated_users, water_members, other_comments, user_comments, date_created, created_by} = req.body;

    // Do something with request body
    const inspection = await db.query(
      'INSERT INTO wells_inspection (well_id, condition, functionality, flow_of_water, quality_of_water, clear_drainage, fencing, repair_history, inspected_at, inspected_by, rehab_needed, estimated_users, water_members, other_comments, user_comments, date_created, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) RETURNING *',
      [well_id, condition, functionality, flow_of_water, quality_of_water, clear_drainage, fencing, repair_history, inspected_at, inspected_by, rehab_needed, estimated_users, water_members, other_comments, user_comments, date_created, created_by] 
    );

    res.status(200).json(keysToCamel(inspection));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

wellsInspectionRouter.put('/:id', async (req, res) => {
  try {
    const {id} = req.params;
    const {well_id, condition, functionality, flow_of_water, quality_of_water, clear_drainage, fencing, repair_history, inspected_at, inspected_by, rehab_needed, estimated_users, water_members, other_comments, user_comments, date_created, created_by} = req.body;
    const inspection = await db.query(
      'UPDATE wells_inspection SET well_id = $1, condition = $2, functionality = $3, flow_of_water = $4, quality_of_water = $5, clear_drainage = $6, fencing = $7, repair_history = $8, inspected_at = $9, inspected_by = $10, rehab_needed = $11, estimated_users = $12, water_members = $13, other_comments = $14, user_comments = $15, date_created = $16, created_by = $17 WHERE id = $18 RETURNING *',
      [well_id, condition, functionality, flow_of_water, quality_of_water, clear_drainage, fencing, repair_history, inspected_at, inspected_by, rehab_needed, estimated_users, water_members, other_comments, user_comments, date_created, created_by, id]
    )
    if (inspection.length === 0) {
      return res.status(404).send("Inspection not found");
    }
    res.status(200).json(keysToCamel(inspection));

  }
  catch (err) {
    res.status(400).send(err.message);
  }
})

wellsInspectionRouter.delete('/:id', async (req, res) => {
  try {
    const {id} = req.params;
    const inspection = await db.query('DELETE FROM wells_inspection WHERE id = $1 RETURNING *', [id]);
    if (inspection.length === 0) {
      return res.status(404).send("Inspection not found");
    }

    res.status(200).json(keysToCamel(inspection));
  }
  catch (err) {
    res.status(400).send(err.message);
  }
})

export { wellsInspectionRouter };
