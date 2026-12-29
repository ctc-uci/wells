import { keysToCamel } from "@/common/utils"; 
import express from "express"; 
import { db } from "@/db/db-pgp"; 

const virtDeliveriesRouter = express.Router(); 
virtDeliveriesRouter.use(express.json()); 

/******* CREATE routes *******/
// creates a delivery
virtDeliveriesRouter.post("/", async (req, res) => {

});

/******* READ routes *******/
// reads all deliveries
virtDeliveriesRouter.get("/", async (req, res) => {

});

// reads a singular delivery
virtDeliveriesRouter.get("/", async (req, res) => {

});

/******* UPDATE routes *******/
// updates a delivery
virtDeliveriesRouter.put("/", async (req, res) => {

});

/******* DELETE routes *******/
// deletes a delivery
virtDeliveriesRouter.delete("/", async (req, res) => {

});