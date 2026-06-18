import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { db } from "../../db/index.js";
import { jobApplications } from "../../db/schema.js";
import { eq, desc, sql } from "drizzle-orm";

const JobSchema = z.object({
  company: z.string().min(1, "Company is required"),
  role: z.string().min(1, "Role is required"),
  appliedDate: z.string().min(1, "Applied date is required"),
  status: z.enum(["Applied", "Interview", "Offer", "Rejected"]),
  notes: z.string().optional(),
  followUpDate: z.string().optional().nullable(),
  jobUrl: z.string().optional(),
  location: z.string().optional(),
});

export const getJobs = createServerFn({ method: "GET" }).handler(async () => {
  return db
    .select()
    .from(jobApplications)
    .orderBy(desc(jobApplications.createdAt));
});

export const getJobStats = createServerFn({ method: "GET" }).handler(async () => {
  const all = await db.select().from(jobApplications);
  const total = all.length;
  const byStatus = {
    Applied: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
  };
  for (const job of all) {
    if (job.status in byStatus) {
      byStatus[job.status as keyof typeof byStatus]++;
    }
  }
  const today = new Date().toISOString().split("T")[0];
  const upcoming = all
    .filter((j) => j.followUpDate && j.followUpDate >= today && j.status !== "Rejected" && j.status !== "Offer")
    .sort((a, b) => (a.followUpDate! > b.followUpDate! ? 1 : -1))
    .slice(0, 5);

  const responseRate =
    total > 0
      ? Math.round(((byStatus.Interview + byStatus.Offer + byStatus.Rejected) / total) * 100)
      : 0;

  return { total, byStatus, upcoming, responseRate };
});

export const createJob = createServerFn({ method: "POST" })
  .inputValidator(JobSchema)
  .handler(async ({ data }) => {
    const [job] = await db
      .insert(jobApplications)
      .values({
        company: data.company,
        role: data.role,
        appliedDate: data.appliedDate,
        status: data.status,
        notes: data.notes ?? "",
        followUpDate: data.followUpDate ?? null,
        jobUrl: data.jobUrl ?? "",
        location: data.location ?? "",
      })
      .returning();
    return job;
  });

export const updateJob = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number() }).merge(JobSchema))
  .handler(async ({ data }) => {
    const { id, ...values } = data;
    const [job] = await db
      .update(jobApplications)
      .set({
        ...values,
        notes: values.notes ?? "",
        followUpDate: values.followUpDate ?? null,
        jobUrl: values.jobUrl ?? "",
        location: values.location ?? "",
        updatedAt: new Date(),
      })
      .where(eq(jobApplications.id, id))
      .returning();
    return job;
  });

export const deleteJob = createServerFn({ method: "POST" })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await db.delete(jobApplications).where(eq(jobApplications.id, data.id));
    return { success: true };
  });
