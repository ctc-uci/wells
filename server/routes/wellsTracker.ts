import { keysToCamel } from "@/common/utils";
import { db } from "@/db/db-pgp";
import express from "express";

const wellsTrackerRouter = express.Router();
wellsTrackerRouter.use(express.json());

wellsTrackerRouter.get("/", async (req, res) => {
  try {
    // Query database
    const wells = await db.query(`SELECT * from wells_tracker ORDER BY id ASC`);

    res.status(200).json(keysToCamel(wells));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

wellsTrackerRouter.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const well = await db.query(`SELECT * FROM wells_tracker WHERE id = $1`, [
      id,
    ]);
    if (well.length === 0) {
      return res.status(404).send("Well not found");
    }
    res.status(200).json(keysToCamel(well));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

wellsTrackerRouter.post("/", async (req, res) => {
  try {
    // Destructure req.body

    // Do something with request body
    const {
      well_number,
      name,
      year,
      year_seq,
      date_created,
      village,
      parish,
      subcounty,
      district,
      gps_coord_n,
      gps_coord_e,
      altitude,
      type,
      status,
      construction_date,
      drilled_by,
      dwd_no,
      depth,
    } = req.body;
    const well = await db.query(
      "INSERT INTO wells_tracker (well_number, name, year, year_seq, date_created, village, parish, subcounty, district, gps_coord_n, gps_coord_e, altitude, type, status, construction_date, drilled_by, dwd_no, depth) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18) RETURNING *",
      [
        well_number,
        name,
        year,
        year_seq,
        date_created,
        village,
        parish,
        subcounty,
        district,
        gps_coord_n,
        gps_coord_e,
        altitude,
        type,
        status,
        construction_date,
        drilled_by,
        dwd_no,
        depth,
      ]
    );

    res.status(200).json(keysToCamel(well));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

wellsTrackerRouter.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      well_number,
      name,
      year,
      year_seq,
      date_created,
      village,
      parish,
      subcounty,
      district,
      gps_coord_n,
      gps_coord_e,
      altitude,
      type,
      status,
      construction_date,
      drilled_by,
      dwd_no,
      depth,
    } = req.body;
    const well = await db.query(
      "UPDATE wells_tracker SET well_number = $1, name = $2, year = $3, year_seq = $4, date_created = $5, village = $6, parish = $7, subcounty = $8, district = $9, gps_coord_n = $10, gps_coord_e = $11, altitude = $12, type = $13, status = $14, construction_date = $15, drilled_by = $16, dwd_no = $17, depth = $18 WHERE id = $19 RETURNING *",
      [
        well_number,
        name,
        year,
        year_seq,
        date_created,
        village,
        parish,
        subcounty,
        district,
        gps_coord_n,
        gps_coord_e,
        altitude,
        type,
        status,
        construction_date,
        drilled_by,
        dwd_no,
        depth,
        id,
      ]
    );
    if (well.length === 0) {
      return res.status(404).send("Well not found");
    }
    res.status(200).json(keysToCamel(well));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

wellsTrackerRouter.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const well = await db.query(
      "DELETE FROM wells_tracker WHERE id = $1 RETURNING *",
      [id]
    );
    if (well.length === 0) {
      return res.status(404).send("Well not found");
    }

    res.status(200).json(keysToCamel(well));
  } catch (err) {
    res.status(400).send(err.message);
  }
});

export { wellsTrackerRouter };
