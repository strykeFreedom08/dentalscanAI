import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";

export async function GET() {
  return NextResponse.json(
    {
      ok: false,
      route: "api/scans",
      message: "Use POST to create a scan.",
    },
    { status: 405 }
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { images, status } = body as {
      images?: string[];
      status?: "pending" | "completed" | "failed";
    };

    const scan = await prisma.scan.create({
      data: {
        status: status ?? "pending",
        images: Array.isArray(images) ? images.join(",") : "",
      },
    });

    if (scan.status === "completed") {
      await prisma.notification.create({
        data: {
          userId: "clinic-1",
          title: "Scan completed",
          message: `Scan ${scan.id} was completed and is ready for review.`,
          read: false,
        },
      });
    }

    return NextResponse.json({ ok: true, scanId: scan.id });
  } catch (err) {
    console.error("Scans API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

