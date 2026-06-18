import { pgTable, serial, text, timestamp, date } from "drizzle-orm/pg-core";

export const jobApplications = pgTable("job_applications", {
  id: serial().primaryKey(),
  company: text().notNull(),
  role: text().notNull(),
  appliedDate: date("applied_date").notNull(),
  status: text().notNull().default("Applied"), // Applied | Interview | Offer | Rejected
  notes: text().default(""),
  followUpDate: date("follow_up_date"),
  jobUrl: text("job_url").default(""),
  location: text().default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type JobApplication = typeof jobApplications.$inferSelect;
export type NewJobApplication = typeof jobApplications.$inferInsert;
