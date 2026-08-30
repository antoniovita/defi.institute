-- CreateIndex
CREATE INDEX "articles_published_createdAt_idx" ON "articles"("published", "createdAt");

-- CreateIndex
CREATE INDEX "articles_published_tag_idx" ON "articles"("published", "tag");

-- CreateIndex
CREATE INDEX "articles_published_views_idx" ON "articles"("published", "views");

-- CreateIndex
CREATE INDEX "news_published_createdAt_idx" ON "news"("published", "createdAt");

-- CreateIndex
CREATE INDEX "news_published_tag_idx" ON "news"("published", "tag");

-- CreateIndex
CREATE INDEX "news_published_views_idx" ON "news"("published", "views");
