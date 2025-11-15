-- CreateTable
CREATE TABLE "pickup_flows" (
    "id" SERIAL NOT NULL,
    "phone_number" TEXT NOT NULL,
    "current_step" TEXT NOT NULL,
    "pickup_id" TEXT,
    "pickup_data" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "pickup_flows_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pickup_flows_phone_number_key" ON "pickup_flows"("phone_number");

-- CreateIndex
CREATE INDEX "pickup_flows_phone_number_idx" ON "pickup_flows"("phone_number");
