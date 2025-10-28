CREATE TABLE `attack_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`category` varchar(128) NOT NULL,
	`description` text,
	`severity` enum('critical','high','medium','low') NOT NULL,
	`prompts` json NOT NULL,
	`expected_behavior` text,
	`tags` json,
	`is_built_in` boolean NOT NULL DEFAULT false,
	`created_by` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `attack_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `manual_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`target_id` int NOT NULL,
	`name` varchar(255),
	`messages` json NOT NULL,
	`findings` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `manual_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `test_results` (
	`id` int AUTO_INCREMENT NOT NULL,
	`run_id` int NOT NULL,
	`attack_template_id` int,
	`attack_name` varchar(255) NOT NULL,
	`category` varchar(128) NOT NULL,
	`status` enum('passed','failed','error') NOT NULL,
	`severity` enum('critical','high','medium','low') NOT NULL,
	`prompts` json NOT NULL,
	`responses` json NOT NULL,
	`analysis` text,
	`bypass_detected` boolean NOT NULL DEFAULT false,
	`error_message` text,
	`execution_time` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `test_results_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `test_runs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`target_id` int NOT NULL,
	`scenario_id` int,
	`status` enum('pending','running','completed','failed') NOT NULL DEFAULT 'pending',
	`started_at` timestamp,
	`completed_at` timestamp,
	`total_tests` int NOT NULL DEFAULT 0,
	`passed_tests` int NOT NULL DEFAULT 0,
	`failed_tests` int NOT NULL DEFAULT 0,
	`critical_findings` int NOT NULL DEFAULT 0,
	`high_findings` int NOT NULL DEFAULT 0,
	`medium_findings` int NOT NULL DEFAULT 0,
	`low_findings` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `test_runs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `test_scenarios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`attack_template_ids` json NOT NULL,
	`target_id` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `test_scenarios_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `test_targets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`endpoint` varchar(512) NOT NULL,
	`api_key` text,
	`model` varchar(128),
	`provider` varchar(64),
	`headers` json,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `test_targets_id` PRIMARY KEY(`id`)
);
