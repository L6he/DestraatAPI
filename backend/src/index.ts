import "dotenv/config";
import express from "express";
import cors from "cors";
import swaggerUI from "swagger-ui-express";
import swaggerDoc from "./docs/swagger-autogen.json" with { type: "json" };
import { sync } from "./db.ts";
import appRoutes from "./routes/appRoutes.ts";
import cookieParser from "cookie-parser";

const port = Number(process.env.PORT) || 8080;
const host = "localhost";

const app = express();

const frontendURL = process.env.FRONTEND_URL;

if (!process.env.JWT_SECRET || !frontendURL) {
    throw new Error("JWT secret or frontend URL are not configured.");
}

const allowedOrigins = new Set([
    frontendURL,
    `http://${host}:${port}`,
    `http://127.0.0.1:${port}`,
    "http://localhost:5173",
    "http://localhost:5050",
]);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Request origin not allowed"));
    },
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        return next();
    }
    const origin = req.get("Origin");
    if (!origin || allowedOrigins.has(origin)) {
        return next();
    }
    return res.status(403).send({ error: "Request origin not allowed" });
});

app.use("/docs", swaggerUI.serve, swaggerUI.setup(swaggerDoc));
appRoutes(app);

app.listen(port, async () => {
    if (process.env.SYNC === "true") {
        await sync();
    }
    console.log(`API töötab aadressil http://${host}:${port}`);
});
