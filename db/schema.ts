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

export const contacts = sqliteTable("crm_contacts", {
  id: text("id").primaryKey(),
  kind: text("kind", { enum: ["person", "organization"] }).notNull(),
  name: text("name").notNull(),
  affiliation: text("affiliation").notNull(),
  email: text("email").unique(),
  phone: text("phone").notNull(),
  phoneKey: text("phone_key").unique(),
  social: text("social").notNull(),
  project: text("project").notNull(),
  stage: text("stage", { enum: ["new", "contacted", "negotiating", "agreed", "closed"] }).notNull(),
  details: text("details").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
}, t => [index("crm_contacts_updated").on(t.updatedAt)]);

export const inquiryLinks = sqliteTable("crm_inquiries", {
  inquiryId: text("inquiry_id").primaryKey().references(() => inquiries.id),
  contactId: text("contact_id").notNull().references(() => contacts.id),
}, t => [index("crm_inquiries_contact").on(t.contactId)]);

export const touches = sqliteTable("crm_touches", {
  id: text("id").primaryKey(),
  contactId: text("contact_id").notNull().references(() => contacts.id),
  channel: text("channel", { enum: ["email", "call", "chat", "meeting", "note", "stage"] }).notNull(),
  content: text("content").notNull(),
  createdAt: integer("created_at").notNull(),
}, t => [index("crm_touches_timeline").on(t.contactId, t.createdAt)]);

export const tasks = sqliteTable("crm_tasks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  contactId: text("contact_id").references(() => contacts.id),
  // The built-in cinema event can be referenced before it has a saved override.
  eventId: text("event_id"),
  due: text("due").notNull(),
  doneAt: integer("done_at"),
  createdAt: integer("created_at").notNull(),
}, t => [index("crm_tasks_due").on(t.doneAt, t.due)]);

export type Contact = typeof contacts.$inferSelect;
export type Touch = typeof touches.$inferSelect;
export type Task = typeof tasks.$inferSelect;

export const practicePrograms = sqliteTable("practice_programs", {
 id: text("id").primaryKey(),
 title: text("title").notNull(),
 schedule: text("schedule").notNull(),
 materials: text("materials").notNull(),
 capacity: integer("capacity").notNull(),
 active: integer("active").notNull(),
 created: integer("created").notNull()
});
export const practiceOrders = sqliteTable("practice_orders", {
 id: text("id").primaryKey(),
 program: text("program").notNull(),
 uid: text("uid").notNull(),
 email: text("email").notNull(),
 status: text("status").notNull(),
 amount: integer("amount"),
 attempt: text("attempt"),
 invoice: text("invoice").unique(),
 created: integer("created").notNull(),
 updated: integer("updated").notNull()
});
export const practiceBriefs = sqliteTable("practice_briefs", {
 id: text("id").primaryKey(),
 uid: text("uid").notNull(),
 email: text("email").notNull(),
 topic: text("topic").notNull(),
 message: text("message").notNull(),
 reply: text("reply").notNull(),
 created: integer("created").notNull()
});
export const connections = sqliteTable("practice_connections", {
 id: text("id").primaryKey(),
 payload: text("payload").notNull()
});
