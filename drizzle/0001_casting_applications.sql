CREATE TABLE `casting_applications` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`contact` text NOT NULL,
	`role` text NOT NULL,
	`bio` text NOT NULL,
	`photos` text NOT NULL,
	`video` text NOT NULL,
	`works` text NOT NULL,
	`consent_revision` text NOT NULL,
	`received_at` integer NOT NULL,
	`status` text DEFAULT 'new' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `casting_applications_received` ON `casting_applications` (`received_at`);