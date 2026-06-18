CREATE TABLE "job_applications" (
	"id" serial PRIMARY KEY,
	"company" text NOT NULL,
	"role" text NOT NULL,
	"applied_date" date NOT NULL,
	"status" text DEFAULT 'Applied' NOT NULL,
	"notes" text DEFAULT '',
	"follow_up_date" date,
	"job_url" text DEFAULT '',
	"location" text DEFAULT '',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
