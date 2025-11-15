-- AlterTable
ALTER TABLE "all_call_info" ADD COLUMN     "remarks" TEXT,
ADD COLUMN     "type" VARCHAR(50);

-- AlterTable
ALTER TABLE "groups" ADD COLUMN     "created_by" TEXT;
