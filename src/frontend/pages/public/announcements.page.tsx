import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  getAnnouncementsAction,
  getAnnouncementsEnabledAction,
} from "@/backend/actions/announcement.action";
import AnnouncementsSection from "@/frontend/components/public/announcements/AnnouncementsSection";
import AnnouncementsSkeleton from "@/frontend/components/public/announcements/AnnouncementsSkeleton";

async function AnnouncementsSlot() {
  const [isEnabled, res] = await Promise.all([
    getAnnouncementsEnabledAction(),
    getAnnouncementsAction({ onlyPublished: true, limit: 100 }),
  ]);

  if (!isEnabled) {
    notFound();
  }

  const announcements =
    res.success && res.announcements ? res.announcements : [];

  return <AnnouncementsSection initialAnnouncements={announcements} />;
}

export default function AnnouncementsPage() {
  return (
    <main className="w-full">
      <Suspense fallback={<AnnouncementsSkeleton />}>
        <AnnouncementsSlot />
      </Suspense>
    </main>
  );
}
