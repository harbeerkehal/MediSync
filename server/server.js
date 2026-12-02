require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const path = require("path");

const app = express();
app.use(express.json());
const PORT = 3000;

const cors = require("cors");
app.use(cors());

const patient_router = require("./routes/patients.js");
const user_router = require("./routes/users.js");
const survey_router = require("./routes/surveys.js");
const appointment_router = require("./routes/appointments.js");
const document_router = require("./routes/documents.js");

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, "public")));

//db config

const config = {
  host: process.env.host,
  port: process.env.port,
  database: process.env.database,
  user: process.env.user,
  password: process.env.password,
  connectionTimeoutMillis: 5000,
  ssl: {
    rejectUnauthorized: process.env.SSL_REJECT_UNAUTHORIZED,
    ca: fs.readFileSync(process.env.SSL_CA_PATH).toString(),
  },
};

const pool = new Pool(config);

pool
  .connect()
  .then((client) => {
    console.log("✅ Successfully connected to YugabyteDB");
    client.release();
  })
  .catch((err) => console.error("❌ Database connection error:", err.stack));

app.use("/patients", patient_router(pool));
app.use("/users", user_router(pool));
app.use("/surveys", survey_router(pool));
app.use("/appointments", appointment_router(pool));
app.use("/documents", document_router());

// Basic route
app.get("/", (req, res) => {
  res.send("Hello, World!");
});

// Starting the server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
