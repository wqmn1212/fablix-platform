import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin1234";
  const memberPassword = process.env.SEED_MEMBER_PASSWORD ?? "member1234";

  const admin = await prisma.user.upsert({
    where: { email: "admin@fablix.io" },
    update: {},
    create: {
      email: "admin@fablix.io",
      passwordHash: await bcrypt.hash(adminPassword, 10),
      name: "Fablix Admin",
      role: "MASTER",
    },
  });

  const member = await prisma.user.upsert({
    where: { email: "client@example.com" },
    update: {},
    create: {
      email: "client@example.com",
      passwordHash: await bcrypt.hash(memberPassword, 10),
      name: "김바이어",
      phone: "010-1234-5678",
      companyName: "샘플 벤더 주식회사",
      businessRegNo: "123-45-67890",
      clientCategory: "MANUFACTURING",
      role: "MEMBER",
    },
  });

  const supplier = await prisma.supplier.upsert({
    where: { id: "seed-supplier-1" },
    update: {},
    create: {
      id: "seed-supplier-1",
      factoryName: "Shenzhen Precision Manufacturing Co.",
      location: "Shenzhen, China",
      category: "가전 / Home Appliances",
      rating: 4.6,
      defectRate: 0.8,
      contactInfo: "sales@szprecision.example",
    },
  });

  const inquiry = await prisma.inquiry.upsert({
    where: { id: "seed-inquiry-1" },
    update: {},
    create: {
      id: "seed-inquiry-1",
      userId: member.id,
      inquiryType: "TYPE_A",
      title: "휴대용 미니 가습기 신규 제작",
      status: "SUPPLIER_MATCHING",
      targetQty: 3000,
      targetAnnualQty: 20000,
      targetPrice: 8000,
      material: "ABS + PC",
      color: "화이트 / 민트",
      surfaceFinish: "무광 코팅",
      certifications: "KC,CE",
      ndaRequired: true,
      assignedOperatorId: admin.id,
      milestones: {
        create: [
          { title: "샘플 완료", targetDate: new Date(Date.now() + 14 * 86400000) },
          { title: "양산 시작", targetDate: new Date(Date.now() + 45 * 86400000) },
        ],
      },
      messages: {
        create: [
          {
            senderType: "SYSTEM",
            content: "status_changed:SUPPLIER_MATCHING",
          },
          {
            senderId: admin.id,
            senderType: "OPERATOR",
            content: "안녕하세요, 담당자 배정되었습니다. 도면 검토 중입니다.",
          },
        ],
      },
    },
  });

  console.log({ admin: admin.email, member: member.email, supplier: supplier.factoryName, inquiry: inquiry.title });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
