CREATE TABLE `practice_briefs` (
	`id` text PRIMARY KEY NOT NULL,
	`uid` text NOT NULL,
	`email` text NOT NULL,
	`topic` text NOT NULL,
	`message` text NOT NULL,
	`reply` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `practice_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`program` text NOT NULL,
	`uid` text NOT NULL,
	`email` text NOT NULL,
	`status` text NOT NULL,
	`amount` integer,
	`attempt` text,
	`invoice` text,
	`created` integer NOT NULL,
	`updated` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `practice_orders_invoice_unique` ON `practice_orders` (`invoice`);--> statement-breakpoint
CREATE TABLE `practice_programs` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`schedule` text NOT NULL,
	`materials` text NOT NULL,
	`capacity` integer NOT NULL,
	`active` integer NOT NULL,
	`created` integer NOT NULL
);
