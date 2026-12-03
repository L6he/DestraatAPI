import "dotenv/config";
import express from "express"; // npm i --save-dev @types/express
import cors from "cors"; //npm i --save-dev @types/cors
import swaggerUI from "swagger-ui-express"; //npm i --save-dev @types/swagger-ui-express
import swaggerDoc from "./docs/swagger-autogen.json" with {type: "json"};
import { sync } from "./db.ts"; // Getting weirder by the second!!
import appRoutes from "./routes/appRoutes.ts";
import cookieParser from "cookie-parser";

const port = Number(process.env.PORT || 8080);
const host = "localhost";
const isLocal = !host || host === "localhost" || host === "127.0.0.1";

const app = express();

const frontendURL = process.env.FRONTEND_URL;

if (!process.env.JWT_SECRET || !frontendURL) {
    throw new Error ("JWT secret or frontend URL are not configured.");
    //siis jookseb kokku
}

app.use(cors({
    origin: frontendURL,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

const swaggerConfig = {
    ...swaggerDoc,
    host: isLocal ? `localhost:${port}` : host,
    schemes: [isLocal ? "http" : "https"],
};

app.use((req,res,next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        return next();
    }
    const origin = req.get("Origin");
    if (origin !== frontendURL) {
        return res.status(403).send({error: "Request origin not allowed"});
    }
    next();
});

app.use("/docs", swaggerUI.serve, swaggerUI.setup(swaggerConfig));
appRoutes(app);

app.listen(port, async()=> {
    if (process.env.SYNC === "true") {
        await sync();
    }
    console.log(`API töötab aadressil http://${host}:${port}`);
});
