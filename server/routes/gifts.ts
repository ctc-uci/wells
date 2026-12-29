import { keysToCamel } from "@/common/utils";
import { db } from "@/db/db-pgp";
import express from "express";

const giftsRouter = express.Router();
giftsRouter.use(express.json());

// Get all gifts
giftsRouter.get("/", async (req, res) => {
  try {
    const gifts = await db.query(`SELECT * FROM gifts ORDER BY id ASC`);

    res.status(200).json(keysToCamel(gifts));
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

// Get a gift by ID
giftsRouter.get("/:id", async ( req, res) => {
  try {
    const { id } = req.params;

    const gift = await db.query("SELECT * FROM gifts WHERE id = $1", [
      id,
    ]);

    if (!gift.length) {
      return res.status(404).send("Gift not found");
    }

    res.status(200).json(keysToCamel(gift));
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

// Add a gift
giftsRouter.post("/create", async ( req, res) => {
  try {
    const { virtuousId, donorId, wellId, designation, amount, dateReceived, dateCreated } = req.body;

    const new_gift = await db.query(
      `
      INSERT INTO gifts (virtuous_id, donor_id, well_id, designation, amount, date_received, date_created)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
      `,
      [virtuousId, donorId, wellId, designation, amount, dateReceived, dateCreated]);

    res.status(200).json(keysToCamel(new_gift));
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

// Update a gift by ID
giftsRouter.put("/update/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { virtuousId, donorId, wellId, designation, amount, dateReceived, dateCreated } = req.body;

    const new_gift = await db.query(
      `
      UPDATE gifts
      SET
        virtuous_id = COALESCE($2, virtuous_id),
        donor_id = COALESCE($3, donor_id),
        well_id = COALESCE($4, well_id),
        designation = COALESCE($5, designation),
        amount = COALESCE($6, amount),
        date_received = COALESCE($7, date_received),
        date_created = COALESCE($8, date_created)
      WHERE id = $1
      RETURNING *
      `,
      [id, virtuousId, donorId, wellId, designation, amount, dateReceived, dateCreated]
    );

    if (!new_gift.length) {
      return res.status(404).send("Gift not found");
    }

    res.status(200).json(keysToCamel(new_gift));
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

// Delete a gift by ID
giftsRouter.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const gift = await db.query("DELETE FROM gifts WHERE id = $1 RETURNING *", [
      id,
    ]);

    if (!gift.length) {
      return res.status(404).send("Gift not found");
    }

    res.status(200).json(keysToCamel(gift));
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

export { giftsRouter };
