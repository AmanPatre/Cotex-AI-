-- CreateTable
CREATE TABLE "Artifacts" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,

    CONSTRAINT "Artifacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Files" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "artifactId" TEXT NOT NULL,

    CONSTRAINT "Files_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Files_artifactId_idx" ON "Files"("artifactId");

-- AddForeignKey
ALTER TABLE "Files" ADD CONSTRAINT "Files_artifactId_fkey" FOREIGN KEY ("artifactId") REFERENCES "Artifacts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
