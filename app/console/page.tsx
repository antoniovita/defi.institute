import { redirect, notFound } from "next/navigation";
import { Activity, FileText, Newspaper, Users } from "lucide-react";

import { getCurrentUser } from "@/lib/currentUser";
import { getPrisma } from "@/lib/prisma";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { AnimatedTileValue } from "@/components/AnimatedTileValue";

export default async function AdminConsolePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/console");
  if (user.role !== "ADMIN") notFound();

  const prisma = getPrisma();
  const [articleCount, newsCount, publishedArticles, publishedNews] = await Promise.all([
    prisma.article.count(),
    prisma.news.count(),
    prisma.article.count({ where: { published: true } }),
    prisma.news.count({ where: { published: true } }),
  ]);

  const sections = [
    { label: "Articles", total: articleCount, published: publishedArticles, icon: FileText,  href: "/console/articles" },
    { label: "News",     total: newsCount,    published: publishedNews,    icon: Newspaper, href: "/console/news"     },
  ];

  return (
    <main className="flex-1 bg-[#0f0f0f] text-white">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {sections.map((s) => (
            <Card key={s.label} className="p-5" hover>
              <CardHeader label={s.label} href={s.href} />
              <div className="mt-3 flex items-end justify-between">
                <span className="font-mono text-[2rem] font-semibold leading-none tracking-tight text-white">
                  <AnimatedTileValue raw={String(s.total)} />
                </span>
                <div className="flex items-center gap-2 text-[11px] text-neutral-600">
                  <s.icon size={14} className="text-neutral-500" />
                  {s.published}/{s.total} published
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="p-5">
            <CardHeader label="API Health" />
            <div className="mt-3 flex items-center gap-2 text-[13px] text-neutral-400">
              <Activity size={14} className="text-neutral-500" />
              <code className="text-neutral-200">/api/admin/health</code>
            </div>
          </Card>
          <Card className="p-5">
            <CardHeader label="Session" />
            <div className="mt-3 flex items-center gap-2 text-[13px] text-neutral-400">
              <Users size={14} className="text-neutral-500" />
              Role: <span className="text-white">{user.role}</span>
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}

