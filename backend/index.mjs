import {
    S3Client,
    GetObjectCommand,
    PutObjectCommand
} from "@aws-sdk/client-s3";

import { randomUUID } from "node:crypto";

// AWS S3 client
const s3 = new S3Client({});

// Environment variables
const BUCKET_NAME = process.env.BUCKET_NAME;

const OBJECT_KEY = "users.json";

// Read users from S3
async function readUsers() {

    try {

        const result = await s3.send(
            new GetObjectCommand({
                Bucket: BUCKET_NAME,
                Key: OBJECT_KEY
            })
        );

        const body = await result.Body.transformToString();

        return JSON.parse(body);

    } catch (error) {

        if (
            error.name === "NoSuchKey" ||
            error.$metadata?.httpStatusCode === 404
        ) {

            return [];

        }

        throw error;

    }
}

// Save users to S3
async function saveUsers(users) {

    await s3.send(
        new PutObjectCommand({

            Bucket: BUCKET_NAME,

            Key: OBJECT_KEY,

            Body: JSON.stringify(users, null, 2),

            ContentType: "application/json"

        })
    );

}

// API response helper
function createResponse(statusCode, body) {

    return {

        statusCode,

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(body)

    };

}

// Lambda handler
export const handler = async (event) => {

    try {

        const method =
            event.requestContext?.http?.method;

        const path =
            event.rawPath || "/";

        const id =
            event.pathParameters?.id;

        let users = await readUsers();

        // GET ALL USERS
        if (
            method === "GET" &&
            path.endsWith("/users")
        ) {

            return createResponse(200, users);

        }

        // CREATE USER
        if (
            method === "POST" &&
            path.endsWith("/users")
        ) {

            const input = JSON.parse(event.body || "{}");

            if (
                typeof input.name !== "string" ||
                !input.name.trim() ||
                typeof input.email !== "string" ||
                !input.email.trim()
            ) {

                return createResponse(400, {
                    message: "Valid name and email are required."
                });

            }

            const newUser = {

                id: randomUUID(),

                name: input.name.trim(),

                email: input.email.trim(),

                role: input.role === "Admin"
                    ? "Admin"
                    : "User"

            };

            users.push(newUser);

            await saveUsers(users);

            return createResponse(201, newUser);

        }

        // UPDATE USER
        if (
            method === "PUT" &&
            id
        ) {

            const input = JSON.parse(event.body || "{}");

            const index = users.findIndex(
                user => user.id === id
            );

            if (index === -1) {

                return createResponse(404, {
                    message: "User not found."
                });

            }

            users[index] = {

                ...users[index],

                name: typeof input.name === "string"
                    ? input.name.trim()
                    : users[index].name,

                email: typeof input.email === "string"
                    ? input.email.trim()
                    : users[index].email,

                role: input.role === "Admin" ||
                    input.role === "User"
                    ? input.role
                    : users[index].role

            };

            await saveUsers(users);

            return createResponse(200, users[index]);

        }

        // DELETE USER
        if (
            method === "DELETE" &&
            id
        ) {

            const updatedUsers = users.filter(
                user => user.id !== id
            );

            if (
                updatedUsers.length === users.length
            ) {

                return createResponse(404, {
                    message: "User not found."
                });

            }

            await saveUsers(updatedUsers);

            return createResponse(200, {
                message: "User deleted successfully."
            });

        }

        return createResponse(404, {
            message: "Route not found."
        });

    } catch (error) {

        console.error("Lambda error:", error);

        return createResponse(500, {
            message: "Internal server error."
        });

    }

};
