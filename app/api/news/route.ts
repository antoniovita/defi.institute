import { createContentController } from "@/lib/controllers/content.controller";
import { ContentService } from "@/lib/services/content.service";
import { newsAdapter } from "@/lib/services/news.adapter";

const newsService = new ContentService(newsAdapter, "News not found");
const controller = createContentController(newsService, "news");

export async function GET(req: Request) {
  return controller.get(req);
}

export async function POST(req: Request) {
  return controller.post(req);
}

export async function PATCH(req: Request) {
  return controller.patch(req);
}

export async function DELETE(req: Request) {
  return controller.delete(req);
}
