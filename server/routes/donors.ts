import { keysToCamel } from "@/common/utils";
import { db } from "@/db/db-pgp";
import express from "express";

const donorsRouter = express.Router();
donorsRouter.use(express.json());

// Get all donors
donorsRouter.get("/", async (req, res) => {
  try {
    const donors = await db.query(`SELECT * FROM donors ORDER BY id ASC`);

    res.status(200).json(keysToCamel(donors));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Get a donor by ID
donorsRouter.get("/:id", async ( req, res) => {
  try {
    const { id } = req.params;

    const donor = await db.query("SELECT * FROM donors WHERE id = $1", [
      id,
    ]);

    if (!donor.length) {
      return res.status(404).send("Donor not found");
    }

    res.status(200).json(keysToCamel(donor));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Add a donor
donorsRouter.post("/create", async ( req, res) => {
  try {
    const { virtuous_id, donor_name, email, phone, address, date_created, created_by } = req.body;

    const new_donor = await db.query(
      `
      INSERT INTO donors (virtuous_id, donor_name, email, phone, address, date_created, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
      `, 
      [virtuous_id, donor_name, email, phone, address, date_created, created_by]);

    res.status(200).json(keysToCamel(new_donor));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Update a donor by ID
donorsRouter.put("/update/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { virtuous_id, donor_name, email, phone, address, date_created, created_by } = req.body;

    const new_donor = await db.query(
      `
      UPDATE donors 
      SET 
        virtuous_id = COALESCE($2, virtuous_id), 
        donor_name = COALESCE($3, donor_name),
        email = COALESCE($4, email),
        phone = COALESCE($5, phone),
        address = COALESCE($6, address),
        date_created = COALESCE($7, date_created),
        created_by = COALESCE($8, created_by)
      WHERE id = $1
      RETURNING *
      `,
      [id, virtuous_id, donor_name, email, phone, address, date_created, created_by]
    );

    res.status(200).json(keysToCamel(new_donor));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Delete a donor by ID
donorsRouter.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const donor = await db.query("DELETE FROM donors WHERE id = $1", [
      id,
    ]);

    res.status(200).json(keysToCamel(donor));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

export { donorsRouter };
