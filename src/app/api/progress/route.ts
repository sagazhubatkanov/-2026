import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { progress } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const allProgress = await db.select().from(progress);
    return NextResponse.json(allProgress);
  } catch (error) {
    console.error("Error fetching progress:", error);
    return NextResponse.json({ error: "Failed to fetch progress" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { questionId, isCompleted, notes, selfTestScore } = body;

    const existing = await db
      .select()
      .from(progress)
      .where(eq(progress.questionId, questionId));

    if (existing.length > 0) {
      const updated = await db
        .update(progress)
        .set({
          isCompleted: isCompleted ?? existing[0].isCompleted,
          notes: notes ?? existing[0].notes,
          selfTestScore: selfTestScore ?? existing[0].selfTestScore,
          completedAt: isCompleted ? new Date() : existing[0].completedAt,
          updatedAt: new Date(),
        })
        .where(eq(progress.questionId, questionId))
        .returning();
      return NextResponse.json(updated[0]);
    } else {
      const created = await db
        .insert(progress)
        .values({
          questionId,
          isCompleted: isCompleted ?? false,
          notes: notes ?? "",
          selfTestScore: selfTestScore ?? null,
          completedAt: isCompleted ? new Date() : null,
        })
        .returning();
      return NextResponse.json(created[0]);
    }
  } catch (error) {
    console.error("Error saving progress:", error);
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}
