CREATE TABLE `blocks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`blockNumber` varchar(10) NOT NULL,
	`blockName` varchar(100),
	`hasData` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `blocks_id` PRIMARY KEY(`id`),
	CONSTRAINT `blocks_blockNumber_unique` UNIQUE(`blockNumber`)
);
--> statement-breakpoint
CREATE TABLE `houseTypes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`blockNumber` varchar(10) NOT NULL,
	`streetName` varchar(100) NOT NULL,
	`type` varchar(10) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `houseTypes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `houses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`block` varchar(10) NOT NULL,
	`street` varchar(100) NOT NULL,
	`type` varchar(10) NOT NULL,
	`door` varchar(10) NOT NULL,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`accuracy` decimal(8,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `houses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `streets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`blockNumber` varchar(10) NOT NULL,
	`streetName` varchar(100) NOT NULL,
	`streetCode` varchar(10),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `streets_id` PRIMARY KEY(`id`)
);
