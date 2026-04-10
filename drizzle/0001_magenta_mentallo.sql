CREATE TABLE `assignments` (
	`id` varchar(64) NOT NULL,
	`classId` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL DEFAULT (''),
	`dueDate` varchar(16) NOT NULL,
	`submissions` json NOT NULL DEFAULT ('{}'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `assignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `boardItems` (
	`id` varchar(64) NOT NULL,
	`teacherId` int NOT NULL,
	`classId` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`steps` json NOT NULL DEFAULT ('[]'),
	`date` varchar(16) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `boardItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `calendarEvents` (
	`id` varchar(64) NOT NULL,
	`teacherId` int NOT NULL,
	`classId` varchar(64) NOT NULL DEFAULT '',
	`title` varchar(255) NOT NULL,
	`date` varchar(16) NOT NULL,
	`type` enum('assignment','quiz','holiday','event','reminder') NOT NULL DEFAULT 'event',
	`color` varchar(32) NOT NULL DEFAULT '#3b82f6',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `calendarEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `classes` (
	`id` varchar(64) NOT NULL,
	`teacherId` int NOT NULL,
	`name` varchar(64) NOT NULL,
	`subject` varchar(64) NOT NULL DEFAULT '',
	`color` varchar(32) NOT NULL DEFAULT '#3b82f6',
	`totalPoints` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `classes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notes` (
	`id` varchar(64) NOT NULL,
	`teacherId` int NOT NULL,
	`classId` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` text NOT NULL DEFAULT (''),
	`date` varchar(16) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `quizzes` (
	`id` varchar(64) NOT NULL,
	`classId` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`date` varchar(16) NOT NULL,
	`maxScore` int NOT NULL DEFAULT 100,
	`scores` json NOT NULL DEFAULT ('{}'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `quizzes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `seatingPlans` (
	`id` varchar(64) NOT NULL,
	`classId` varchar(64) NOT NULL,
	`name` varchar(128) NOT NULL,
	`rows` int NOT NULL,
	`cols` int NOT NULL,
	`seats` json NOT NULL DEFAULT ('[]'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `seatingPlans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `students` (
	`id` varchar(64) NOT NULL,
	`classId` varchar(64) NOT NULL,
	`name` varchar(64) NOT NULL,
	`number` int NOT NULL,
	`trafficLight` enum('green','yellow','red','none') NOT NULL DEFAULT 'none',
	`points` int NOT NULL DEFAULT 0,
	`scoreHistory` json NOT NULL DEFAULT ('[]'),
	`notes` text NOT NULL DEFAULT (''),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `students_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `teachers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`username` varchar(64) NOT NULL,
	`displayName` text NOT NULL,
	`passwordHash` varchar(255) NOT NULL,
	`role` enum('admin','teacher') NOT NULL DEFAULT 'teacher',
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp,
	CONSTRAINT `teachers_id` PRIMARY KEY(`id`),
	CONSTRAINT `teachers_username_unique` UNIQUE(`username`)
);
--> statement-breakpoint
CREATE TABLE `templates` (
	`id` varchar(64) NOT NULL,
	`teacherId` int NOT NULL,
	`name` varchar(128) NOT NULL,
	`description` text NOT NULL DEFAULT (''),
	`defaultDueDays` int NOT NULL DEFAULT 3,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `topics` (
	`id` varchar(64) NOT NULL,
	`classId` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL DEFAULT (''),
	`status` enum('not_started','in_progress','completed') NOT NULL DEFAULT 'not_started',
	`priority` enum('high','medium','low') NOT NULL DEFAULT 'medium',
	`targetDate` varchar(16) NOT NULL DEFAULT '',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `topics_id` PRIMARY KEY(`id`)
);
