import { keysToCamel } from "@/common/utils"; 
import express from "express"; 
import { db } from "@/db/db-pgp"; 

const commLogsRouter = express.Router(); 
commLogsRouter.use(express.json()); 

/******* CREATE routes *******/
// creates a communication log entry
commLogsRouter.post("/", async (req, res) => {
    try {
        const entry = await db.query(`
            INSERT INTO comms_log (
                
            )
        `);
    } catch (err) { 
        console.log(); 
    }
});


/******* READ routes *******/
// reads all communication log entries 
commLogsRouter.get("/", async (req, res) => {

});

// reads singular communication log entry
commLogsRouter.get("/", async (req, res) => {

});


/******* UPDATE routes *******/
// updates existing communication log entry
commLogsRouter.put("/", async (req, res) => {

});

/******* DELETE routes *******/
// deletes communication log entry
commLogsRouter.delete("/", async (req, res) => {

});