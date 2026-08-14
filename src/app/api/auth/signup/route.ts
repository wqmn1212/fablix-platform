import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const { email, password, name, phone, companyName, businessRegNo, clientCategory, signNda } =
    parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "email_in_use" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name,
      phone,
      companyName,
      businessRegNo,
      clientCategory,
      role: "MEMBER",
      ...(signNda
        ? {
            ndas: {
              create: {
                signedName: name,
              },
            },
          }
        : {}),
    },
  });

  return NextResponse.json({ id: user.id, email: user.email });
}
