ALTER TABLE `Doctor` ADD COLUMN `licenseNumber` VARCHAR(191) NULL;

UPDATE `Doctor`
SET `licenseNumber` = CONCAT('LEGACY-', `id`)
WHERE `licenseNumber` IS NULL;

ALTER TABLE `Doctor` MODIFY `licenseNumber` VARCHAR(191) NOT NULL;
CREATE UNIQUE INDEX `Doctor_licenseNumber_key` ON `Doctor`(`licenseNumber`);
