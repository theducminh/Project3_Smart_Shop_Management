// server.js

import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import http from "http";
import setupSocket from "./socket/index.js";

import { supabase, supabaseAdmin } from "./db.js"; // client Supabase
import registerMiddlewares from "./middlewares/index.js";
import setupSwagger from "./services/swagger.js";

import employeesRoutes from "./routes/employees.js";
import productsRoutes from "./routes/products.js";
import suppliersRoutes from "./routes/suppliers.js";
import customersRoutes from "./routes/customers.js";
import ordersRoutes from "./routes/orders.js";
import orderdetailsRoutes from "./routes/orderdetails.js";
import nlpRoutes from "./routes/nlp.js";
import authRoutes from "./routes/auth.js";
import groupsRoutes from "./routes/groups.js";
import postRoutes from "./routes/post.js"; 
import notificationRoutes from "./routes/notifications.js";
//import groupTaskReviewsRoutes from "./routes/taskReviews.js";
//import groupTasksRoutes from "./routes/tasks.js";
//import notificationRoutes from "./routes/notifications.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// CORS: cho phép mọi origin, method, header
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT","PATCH" , "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Swagger
setupSwagger(app);

// Middleware tùy chỉnh
registerMiddlewares(app);

// Gắn Supabase client vào req để dùng ở route
app.use((req, res, next) => {
  req.supabase = supabase;
  next();
});

// Routes
app.use("/api/employees", employeesRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/suppliers", suppliersRoutes);
app.use("/api/customers", customersRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/orderdetails", orderdetailsRoutes);
app.use("/api/nlp", nlpRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/groups", groupsRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/notifications", notificationRoutes);
//app.use("/api/group-tasks", groupTasksRoutes);
//app.use("/api/group-tasks-reviews", groupTaskReviewsRoutes);


// ========================
// START HTTP + SOCKET
// ========================
const httpServer = http.createServer(app);

// Khởi tạo Socket.IO (tách file)
const io = setupSocket(httpServer);

// truyền io cho toàn app
app.locals.io = io;

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", () => io.close(() => process.exit(0)));
process.on("SIGTERM", () => io.close(() => process.exit(0)));