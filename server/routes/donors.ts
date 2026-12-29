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
    console.error(err);
    res.status(500).send("Internal server error");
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
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

// Add a donor
donorsRouter.post("/create", async ( req, res) => {
  try {
    const { virtuousId, donorName, email, phone, address, dateCreated, createdBy } = req.body;

    const new_donor = await db.query(
      `
      INSERT INTO donors (virtuous_id, donor_name, email, phone, address, date_created, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
      `,
      [virtuousId, donorName, email, phone, address, dateCreated, createdBy]);

    res.status(200).json(keysToCamel(new_donor));
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

// Update a donor by ID
donorsRouter.put("/update/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { virtuousId, donorName, email, phone, address, dateCreated, createdBy } = req.body;
    const emailProvided = "email" in req.body;
    const phoneProvided = "phone" in req.body;
    const addressProvided = "address" in req.body;
    const createdByProvided = "createdBy" in req.body;

    const new_donor = await db.query(
      `
      UPDATE donors
      SET
        virtuous_id = COALESCE($2, virtuous_id),
        donor_name = COALESCE($3, donor_name),
        email = CASE WHEN $9 THEN $4 ELSE email END,
        phone = CASE WHEN $10 THEN $5 ELSE phone END,
        address = CASE WHEN $11 THEN $6 ELSE address END,
        date_created = COALESCE($7, date_created),
        created_by = CASE WHEN $12 THEN $8 ELSE created_by END
      WHERE id = $1
      RETURNING *
      `,
      [
        id,
        virtuousId,
        donorName,
        email,
        phone,
        address,
        dateCreated,
        createdBy,
        emailProvided,
        phoneProvided,
        addressProvided,
        createdByProvided,
      ]
    );

    if (!new_donor.length) {
      return res.status(404).send("Donor not found");
    }

    res.status(200).json(keysToCamel(new_donor));
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

// Delete a donor by ID
donorsRouter.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const donor = await db.query("DELETE FROM donors WHERE id = $1 RETURNING *", [
      id,
    ]);

    if (!donor.length) {
      return res.status(404).send("Donor not found");
    }

    res.status(200).json(keysToCamel(donor));
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

export { donorsRouter };
