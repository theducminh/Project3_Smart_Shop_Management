import express from "express";
import { handleQuery } from "../controllers/nlpController.js";

const route = express.Router();
route.post("/", handleQuery);
export default route;
