
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand
} from "@aws-sdk/client-s3";

import { randomUUID } from "node:crypto";

const s3 = new S3Client({});

const BUCKET_NAME = process.env.BUCKET_NAME;
const DATA_KEY = process.env.DATA_KEY || "users.json";

function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS"
    },
    body: JSON.stringify(body)
  };
}

async function readUsers() {
  try {
    const result = await s3.send(
      new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: DATA_KEY
      })
    );

    const content = await result.Body.transformToString();

    return JSON.parse(content);
  } catch (error) {
    if (
      error.name === "NoSuchKey" ||
      error.name === "NotFound" ||
      error.$metadata?.httpStatusCode === 404
    ) {
      return [];
    }

    throw error;
  }
}

async function saveUsers(users) {
  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: DATA_KEY,
      Body: JSON.stringify(users, null, 2),
      ContentType: "application/json"
    })
  );
}

function parseBody(event) {
  if (!event.body) {
    return {};
  }

  return JSON.parse(
    event.isBase64Encoded
      ? Buffer.from(event.body, "base64").toString("utf8")
      : event.body
  );
}

export const handler = async (event) => {
  try {
    if (!BUCKET_NAME) {
      return response(500, {
        message: "S3 bucket configuration is missing."
      });
    }

    const method = event.requestContext?.http?.method;
    const path = event.rawPath || "/";
    const userId = event.pathParameters?.id;

    if (method === "OPTIONS") {
      return response(200, { message: "CORS preflight successful." });
    }

    // VIEW USERS
    if (method === "GET" && path === "/users") {
      const users = await readUsers();

      return response(200, users);
    }

    // ADD USER
    if (method === "POST" && path === "/users") {
      const body = parseBody(event);

      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim();
      const role = String(body.role || "User").trim();

      if (!name || !email) {
        return response(400, {
          message: "Name and email are required."
        });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return response(400, {
          message: "Please enter a valid email address."
        });
      }

      const users = await readUsers();

      const emailExists = users.some(
        user => user.email.toLowerCase() === email.toLowerCase()
      );

      if (emailExists) {
        return response(409, {
          message: "This email address already exists."
        });
      }

      const newUser = {
        id: randomUUID(),
        name,
        email,
        role
      };

      users.push(newUser);

      await saveUsers(users);

      return response(201, {
        message: "User added successfully.",
        user: newUser
      });
    }

    // EDIT USER
    if (method === "PUT" && path.startsWith("/users/") && userId) {
      const body = parseBody(event);

      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim();
      const role = String(body.role || "User").trim();

      if (!name || !email) {
        return response(400, {
          message: "Name and email are required."
        });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return response(400, {
          message: "Please enter a valid email address."
        });
      }

      const users = await readUsers();

      const userIndex = users.findIndex(
        user => user.id === userId
      );

      if (userIndex === -1) {
        return response(404, {
          message: "User not found."
        });
      }

      const duplicateEmail = users.some(
        user =>
          user.id !== userId &&
          user.email.toLowerCase() === email.toLowerCase()
      );

      if (duplicateEmail) {
        return response(409, {
          message: "This email address is already used by another user."
        });
      }

      users[userIndex] = {
        ...users[userIndex],
        name,
        email,
        role
      };

      await saveUsers(users);

      return response(200, {
        message: "User updated successfully.",
        user: users[userIndex]
      });
    }

    // DELETE USER
    if (method === "DELETE" && path.startsWith("/users/") && userId) {
      const users = await readUsers();

      const updatedUsers = users.filter(
        user => user.id !== userId
      );

      if (updatedUsers.length === users.length) {
        return response(404, {
          message: "User not found."
        });
      }

      await saveUsers(updatedUsers);

      return response(200, {
        message: "User deleted successfully."
      });
    }

    return response(404, {
      message: "Route not found."
    });

  } catch (error) {
    console.error("Backend error:", error);

    return response(500, {
      message: "An internal server error occurred."
    });
  }
};
