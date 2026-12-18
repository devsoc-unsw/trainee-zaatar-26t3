import express from "express";
import cors from "cors";
import morgan from "morgan";
import { auth } from "./lib/auth";
import { createServer } from "http";
import userRouter from "./routes/users";
import cohortRouter from "./routes/cohorts";
import inviteRouter from "./routes/invites";
import preferencesRouter from "./routes/preferences";
import memberRouter from "./routes/cohortMember";
import { toNodeHandler } from "better-auth/node";

// Create Express application, WebSocket server and HTTP server
const app = express();
const server = createServer(app);

// Use CORS and logging middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "https://tangles.app"],
    credentials: true,
    optionsSuccessStatus: 200,
  }),
);
app.use(morgan(":method :url :status"));

// Use Better Auth routes
app.all("/api/auth/{*any}", toNodeHandler(auth));

// Use JSON middleware
app.use(express.json());

// Add routers
app.use("/users", userRouter);
app.use("/cohorts", cohortRouter);
app.use("/invites", inviteRouter);
app.use("/cohorts/:cohortId/preferences", preferencesRouter);
app.use("/cohorts/:cohortId/members", memberRouter);

// Start server
const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Listening on http://localhost:${port}`);
});
