-- AlterTable
ALTER TABLE "all_call_info" ADD COLUMN     "QRC" TEXT,
ADD COLUMN     "reason" TEXT;

-- AlterTable
ALTER TABLE "call_request" ADD COLUMN     "QRC" TEXT;
