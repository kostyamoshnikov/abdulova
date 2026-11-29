import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const events = sqliteTable("events", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  startsAt: integer("starts_at").notNull(),
  location: text("location").notNull(),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
}, (table) => [index("events_schedule").on(table.published, table.startsAt)]);

export const inquiries = sqliteTable("inquiries", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  topic: text("topic", { enum: ["project", "speaking", "event"] }).notNull(),
  message: text("message").notNull(),
  eventId: text("event_id").references(() => events.id),
  eventTitle: text("event_title"),
  receivedAt: integer("received_at").notNull(),
  status: text("status", { enum: ["new", "active", "closed"] }).notNull().default("new"),
}, (table) => [index("inquiries_received").on(table.receivedAt)]);

export type EventRow = typeof events.$inferSelect;
export type InquiryRow = typeof inquiries.$inferSelect;

export const castingApplications = sqliteTable("casting_applications", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  contact: text("contact").notNull(),
  role: text("role").notNull(),
  bio: text("bio").notNull(),
  photos: text("photos").notNull(),
  video: text("video").notNull(),
  works: text("works", { mode: "json" }).$type<string[]>().notNull(),
  consentRevision: text("consent_revision").notNull(),
  receivedAt: integer("received_at").notNull(),
  status: text("status", { enum: ["new", "active", "closed"] }).notNull().default("new"),
}, (table) => [index("casting_applications_received").on(table.receivedAt)]);

export type CastingApplication = typeof castingApplications.$inferSelect;
