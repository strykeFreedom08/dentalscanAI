import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";

/**
 * CHALLENGE: MESSAGING SYSTEM
 * 
 * Your goal is to build a basic communication channel between the Patient and Dentist.
 * 1. Implement the POST handler to save a new message into a Thread.
 * 2. Implement the GET handler to retrieve message history for a given thread.
 * 3. Focus on data integrity and proper relations.
 */

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const threadId = searchParams.get("threadId");

  if (!threadId) {
    return NextResponse.json({ error: "Missing threadId" }, { status: 400 });
  }

  const thread = await prisma.thread.findUnique({
    where: { id: threadId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  if (!thread) {
    return NextResponse.json({ error: "Thread not found" }, { status: 404 });
  }

  return NextResponse.json({ threadId: thread.id, messages: thread.messages });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      threadId,
      patientId,
      content,
      sender,
    }: {
      threadId?: string;
      patientId?: string;
      content?: string;
      sender?: "patient" | "dentist";
    } = body;

    const trimmed = (content ?? "").trim();
    if (!trimmed) {
      return NextResponse.json({ error: "Missing content" }, { status: 400 });
    }
    if (sender !== "patient" && sender !== "dentist") {
      return NextResponse.json({ error: "Invalid sender" }, { status: 400 });
    }

    let thread =
      threadId
        ? await prisma.thread.findUnique({ where: { id: threadId } })
        : null;

    if (!thread) {
      const pid = (patientId ?? "").trim() || "patient-1";
      thread = await prisma.thread.create({ data: { patientId: pid } });
    }

    const message = await prisma.message.create({
      data: {
        threadId: thread.id,
        content: trimmed,
        sender,
      },
    });

    return NextResponse.json({ ok: true, threadId: thread.id, message });
  } catch (err) {
    console.error("Messaging API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
