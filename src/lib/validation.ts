import { z } from "zod";

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  phone: z.string().min(1),
  companyName: z.string().min(1),
  businessRegNo: z.string().min(1),
  clientCategory: z.enum(["MANUFACTURING", "SOURCING"]),
  signNda: z.boolean().optional(),
});

export type SignupInput = z.infer<typeof signupSchema>;

export const inquiryBaseSchema = z.object({
  inquiryType: z.enum(["TYPE_A", "TYPE_B"]),
  title: z.string().min(1),
  targetQty: z.coerce.number().int().positive().optional(),
  targetAnnualQty: z.coerce.number().int().positive().optional(),
  targetPrice: z.coerce.number().positive().optional(),
  ndaRequired: z.boolean().optional(),
  // Type A
  material: z.string().optional(),
  color: z.string().optional(),
  surfaceFinish: z.string().optional(),
  certifications: z.string().optional(),
  // Type B
  referenceLinks: z.string().optional(),
  customization: z.string().optional(),
  files: z
    .array(
      z.object({
        fileName: z.string(),
        fileUrl: z.string(),
        fileType: z.enum([
          "CAD_3D",
          "CAD_2D",
          "BOM",
          "IMAGE",
          "VIDEO",
          "CONTRACT",
          "QC_REPORT",
          "OTHER",
        ]),
      }),
    )
    .optional(),
});

export const quoteCalcSchema = z.object({
  inquiryId: z.string().min(1),
  factoryCostRmb: z.coerce.number().positive(),
  exchangeRate: z.coerce.number().positive(),
  dutyRatePct: z.coerce.number().min(0),
  unitFreight: z.coerce.number().min(0),
  marginPct: z.coerce.number().min(0).max(0.95),
  quantity: z.coerce.number().int().positive(),
  supplierId: z.string().optional(),
});
