import { keysToCamel } from "@/common/utils"; 
import express from "express"; 
import { db } from "@/db/db-pgp"; 

const commLogsRouter = express.Router(); 
commLogsRouter.use(express.json()); 

/******* CREATE routes *******/
// creates an audit entry


/******* READ routes *******/
// reads all audit entries

// reads a singular audit entry


/******* UPDATE routes *******/


/******* DELETE routes *******/