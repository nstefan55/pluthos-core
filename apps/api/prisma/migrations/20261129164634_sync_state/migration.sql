-- CreateTable
CREATE TABLE "sync_state" (
    "user_id" UUID NOT NULL,
    "counter" BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT "sync_state_pkey" PRIMARY KEY ("user_id")
);

-- AddForeignKey
ALTER TABLE "sync_state" ADD CONSTRAINT "sync_state_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
