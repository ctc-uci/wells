import { keysToCamel } from "@/common/utils"; 
import express from "express"; 
import { db } from "@/db/db-pgp"; 

const virtDeliveriesRouter = express.Router(); 
virtDeliveriesRouter.use(express.json()); 

/******* CREATE routes *******/
// creates a delivery


/******* READ routes *******/
// reads all deliveries

// reads a singular delivery


/******* UPDATE routes *******/
// updates a delivery


/******* DELETE routes *******/
// deletes a delivery