CREATE TABLE `budgets` (
	`bucket` text PRIMARY KEY NOT NULL,
	`hits` integer NOT NULL,
	`until` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `expiry` ON `budgets` (`until`);--> statement-breakpoint
CREATE TABLE `clears` (
	`owner` text NOT NULL,
	`division` integer NOT NULL,
	`alias` text NOT NULL,
	`stars` integer NOT NULL,
	`checks` integer NOT NULL,
	`days` integer NOT NULL,
	`ending` integer NOT NULL,
	`stamp` integer NOT NULL,
	PRIMARY KEY(`owner`, `division`)
);
--> statement-breakpoint
CREATE INDEX `best` ON `clears` (`division`,`stars`,`checks`,`days`,`stamp`);