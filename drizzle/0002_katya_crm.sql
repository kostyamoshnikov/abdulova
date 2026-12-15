CREATE TABLE `crm_contacts` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`name` text NOT NULL,
	`affiliation` text NOT NULL,
	`email` text,
	`phone` text NOT NULL,
	`phone_key` text,
	`social` text NOT NULL,
	`project` text NOT NULL,
	`stage` text NOT NULL,
	`details` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `crm_contacts_email_unique` ON `crm_contacts` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `crm_contacts_phone_key_unique` ON `crm_contacts` (`phone_key`);--> statement-breakpoint
CREATE INDEX `crm_contacts_updated` ON `crm_contacts` (`updated_at`);--> statement-breakpoint
CREATE TABLE `crm_inquiries` (
	`inquiry_id` text PRIMARY KEY NOT NULL,
	`contact_id` text NOT NULL,
	FOREIGN KEY (`inquiry_id`) REFERENCES `inquiries`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`contact_id`) REFERENCES `crm_contacts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `crm_inquiries_contact` ON `crm_inquiries` (`contact_id`);--> statement-breakpoint
CREATE TABLE `crm_tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`contact_id` text,
	`event_id` text,
	`due` text NOT NULL,
	`done_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`contact_id`) REFERENCES `crm_contacts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `crm_tasks_due` ON `crm_tasks` (`done_at`,`due`);--> statement-breakpoint
CREATE TABLE `crm_touches` (
	`id` text PRIMARY KEY NOT NULL,
	`contact_id` text NOT NULL,
	`channel` text NOT NULL,
	`content` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`contact_id`) REFERENCES `crm_contacts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `crm_touches_timeline` ON `crm_touches` (`contact_id`,`created_at`);