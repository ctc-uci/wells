import { keysToCamel } from "@/common/utils"; 
import express from "express"; 
import { db } from "@/db/db-pgp"; 

const auditLogsRouter = express.Router(); 
auditLogsRouter.use(express.json()); 

/******* CREATE routes *******/
// creates an audit entry
auditLogsRouter.post("/", async (req, res) => {

});

/******* READ routes *******/
// reads all audit entries
auditLogsRouter.get("/", async (req, res) => {

});

// reads a singular audit entry
auditLogsRouter.get("/", async (req, res) => {

});

/******* UPDATE routes *******/


/******* DELETE routes *******/