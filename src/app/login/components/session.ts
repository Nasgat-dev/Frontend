// app/session.ts

import "server-only";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

const secret = process.env.SESSION_SECRET!;
if (!secret) throw new Error("SESSION_SECRET is not defined");

type Payload = {
  id_user: string;
  username: string;
  is_admin: boolean;
  service: string;
  exp: number; 
};


export async function createSession(
  id_user: string,
  username: string,
  service: string,
  is_admin: boolean
) {
  const expiresIn = 60 * 60; 
  const payload: Payload = {
    id_user,
    username,
    service,
    is_admin,
    exp: Math.floor(Date.now() / 1000) + expiresIn,
  };

  const token = jwt.sign(payload, secret);

  (await cookies()).set("session", token, {
    httpOnly: true,
    secure: true,
    path: "/",
    maxAge: expiresIn,
    sameSite: "strict",
  });
}

// Get and verify session
export async function getCurrentSession(): Promise<Payload | null> {
  const cookie = (await cookies()).get("session")?.value;
  if (!cookie) return null;

  try {
    const decoded = jwt.verify(cookie, secret) as Payload;
    return decoded;
  } catch (err) {
    // Token expired or invalid
    return null;
  }
}

// Delete session
export async function destroySession() {
  (await cookies()).set("session", "", {
    httpOnly: true,
    secure: true,
    path: "/",
    expires: new Date(0),
    sameSite: "strict",
  });
}
