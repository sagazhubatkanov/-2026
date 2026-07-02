import { NextRequest, NextResponse } from "next/server";
import { scholars } from "@/data/questions";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const scholar = scholars.find((s) => s.slug === slug);

  if (!scholar) {
    return NextResponse.json({ error: "Scholar not found" }, { status: 404 });
  }

  return NextResponse.json(scholar);
}
