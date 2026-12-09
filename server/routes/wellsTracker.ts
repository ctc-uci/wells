import { keysToCamel } from "@/common/utils";
import express from "express";

const wellsTrackerRouter = express.Router();
wellsTrackerRouter.use(express.json());

wellsTrackerRouter.get("/", async (req, res) => {
  try {
    // Query database
    const data = { message: "Hello, world!" };

    res.status(200).json(keysToCamel(data));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

wellsTrackerRouter.get("/:id", async (req,res) => {
    
});

wellsTrackerRouter.post("/", async (req, res) => {
  try {
    // Destructure req.body

    // Do something with request body
    const data = {};

    res.status(200).json(keysToCamel(data));
  } catch (err) {
    res.status(500).send(err.message);
  }
});



export { wellsTrackerRouter };
