-- CreateTable
CREATE TABLE "MapMessage" (
    "id" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "cardStyle" TEXT NOT NULL DEFAULT 'gold',
    "emoji" TEXT NOT NULL DEFAULT '✉️',
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MapMessage_pkey" PRIMARY KEY ("id")
);
