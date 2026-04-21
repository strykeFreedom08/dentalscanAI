import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";

/**
 * CHALLENGE: NOTIFICATION SYSTEM
 * 
 * Your goal is to implement a robust notification logic.
 * 1. When a scan is "completed", create a record in the Notification table.
 * 2. Return a success status to the client.
 * 3. Bonus: Handle potential errors (e.g., database connection issues).
 */

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { scanId, status, userId } = body as {
      scanId?: string;
      status?: string;
      userId?: string;
    };

    if (!scanId || !status) {
      return NextResponse.json({ error: "Missing scanId or status" }, { status: 400 });
    }

    if (status === "completed") {
      const notification = await prisma.notification.create({
        data: {
          userId: userId ?? "clinic-1",
          title: "Scan completed",
          message: `Scan ${scanId} was completed and is ready for review.`,
          read: false,
        },
      });

      return NextResponse.json({ ok: true, notification });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Notification API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
