import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb } from "./lib/db.js";
import { verifySession } from "./lib/session.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "POST") {
    return res.status(403).json({ error: "RSVPs are closed" });
  }

  if (req.method === "GET") {
    if (!verifySession(req)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const sql = getDb();
    const rows = await sql`SELECT * FROM rsvps ORDER BY created_at DESC`;
    return res.status(200).json(rows);
  }

  if (req.method === "DELETE") {
    if (!verifySession(req)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const id = Number(req.query.id);
    if (!id || isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const sql = getDb();
    await sql`DELETE FROM rsvps WHERE id = ${id}`;
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
