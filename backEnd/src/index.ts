import Fastify from 'fastify';
import cors from "@fastify/cors";
import 'dotenv/config';

import { StatusCodes, getReasonPhrase } from "http-status-codes";
import type pino from "pino";

// Use pretty logs in development, JSON logs in production
const logger =
    process.env.NODE_ENV === "production"
        ? true
        : ({
            transport: {
                target: "pino-pretty",
                options: {
                    colorize: true,
                    translateTime: "SYS:standard",
                    ignore: "pid,hostname"
                }
            }
        } as pino.LoggerOptions);

// Create a Fastify instance.
const app = Fastify({ logger });


// Register the CORS plugin
// This makes the API callable from the frontend 
await app.register(cors, { origin: true });

// Health check route
app.get("/health", async(_, reply) => {
    const code = StatusCodes.OK; // 200
    const status = getReasonPhrase(code); // OK
    return reply.code(code).send({
        ok: true, 
        code, 
        status
    });
});

// Root endpoint
app.get("/", async(_, reply) => {
    const code = StatusCodes.OK;
    const status = getReasonPhrase(code) 
    return reply.code(code).send({
        service: "masjid-app-backend",
        code, // 200
        status // OK
    })
});

// Return 204 No Content for favicon 
app.get("/favicon.ico", async (_, reply) => {
    const code = StatusCodes.NO_CONTENT;
    return reply.code(code).send(); 
})


// Choose port 
const PORT = Number(process.env.PORT ?? 8080);


// Start listening on port 
app
    .listen({ port: PORT, host: "0.0.0.0" })
    .then((address) => {
        app.log.info(`### Server running at ${address} ###`);
    })
    .catch((err) => {
        app.log.error(err, "Failed to start server");
        process.exit(1);
    })
