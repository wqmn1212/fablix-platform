import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession, isAdminRole } from "@/lib/authz";
import { inquiryBaseSchema } from "@/lib/validation";

export async function GET() {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const admin = isAdminRole(session.user.role);

  const inquiries = await prisma.inquiry.findMany({
    where: admin ? {} : { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, companyName: true, email: true } },
      _count: { select: { files: true, quotes: true, messages: true } },
    },
  });

  return NextResponse.json(inquiries);
}

export async function POST(request: Request) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = inquiryBaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", issues: parsed.error.issues }, { status: 400 });
  }

  const { files, ...data } = parsed.data;

  const inquiry = await prisma.inquiry.create({
    data: {
      ...data,
      userId: session.user.id,
      files: files?.length
        ? {
            create: files.map((f) => ({
              fileUrl: f.fileUrl,
              fileName: f.fileName,
              fileType: f.fileType,
            })),
          }
        : undefined,
    },
    include: { files: true },
  });

  return NextResponse.json(inquiry, { status: 201 });
}
