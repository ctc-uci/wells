import { keysToCamel } from "@/common/utils";
import { db } from "@/db/db-pgp";
import { Router } from "express";

export const wellUsersRouter = Router();

// Get all users
wellUsersRouter.get("/", async (req, res) => {
  try {
    const users = await db.query(`SELECT * FROM wells_user ORDER BY id ASC`);

    res.status(200).json(keysToCamel(users));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Get a user by firebase_uid
wellUsersRouter.get("/firebase/:firebaseUid", async (req, res) => {
  try {
    const { firebaseUid } = req.params;

    const user = await db.query(
      "SELECT * FROM wells_user WHERE firebase_uid = $1",
      [firebaseUid]
    );

    res.status(200).json(keysToCamel(user));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Get a user by ID
wellUsersRouter.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const user = await db.query("SELECT * FROM wells_user WHERE id = $1", [id]);

    res.status(200).json(keysToCamel(user));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Delete a user by ID
wellUsersRouter.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const user = await db.query(
      "DELETE FROM wells_user WHERE id = $1 RETURNING *",
      [id]
    );

    res.status(200).json(keysToCamel(user));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Create user
wellUsersRouter.post("/create", async (req, res) => {
  try {
    const { firebaseUid, email, role, firstName, lastName, status, createdBy } =
      req.body;

    const user = await db.query(
      `INSERT INTO wells_user
        (firebase_uid, email, role, first_name, last_name, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [firebaseUid, email, role, firstName, lastName, status, createdBy]
    );

    res.status(200).json(keysToCamel(user));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Update a user by ID
wellUsersRouter.put("/update", async (req, res) => {
  try {
    const { id, firebaseUid, email, role, firstName, lastName, status } =
      req.body;

    const user = await db.query(
      `UPDATE wells_user
       SET firebase_uid = COALESCE($1, firebase_uid),
           email = COALESCE($2, email),
           role = COALESCE($3, role),
           first_name = COALESCE($4, first_name),
           last_name = COALESCE($5, last_name),
           status = COALESCE($6, status)
       WHERE id = $7 RETURNING *`,
      [firebaseUid, email, role, firstName, lastName, status, id]
    );

    res.status(200).json(keysToCamel(user));
  } catch (err) {
    res.status(400).send(err.message);
  }
});
