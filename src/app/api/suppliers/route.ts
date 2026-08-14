import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const suppliers = await prisma.supplier.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(suppliers);
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const body = await request.json();
  const { factoryName, location, category, contactInfo, rating, defectRate, notes } = body;

  if (!factoryName || !location || !category) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const supplier = await prisma.supplier.create({
    data: {
      factoryName,
      location,
      category,
      contactInfo,
      notes,
      rating: rating ? Number(rating) : 0,
      defectRate: defectRate ? Number(defectRate) : 0,
    },
  });

  return NextResponse.json(supplier, { status: 201 });
}
