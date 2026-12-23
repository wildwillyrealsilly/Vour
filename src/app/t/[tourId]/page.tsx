import { notFound } from "next/navigation";
import { VisitorApp } from "@/components/VisitorApp";
import { getStore, isDemoMode } from "@/lib/store";
import { smsConfigured } from "@/lib/sms";
import { publicTour } from "@/lib/visits";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ tourId: string }> }) {
  const { tourId } = await params;
  const tour = await getStore().getTour(tourId);
  return { title: tour ? `Tour ${tour.address} | Vour` : "Vour" };
}

// The page a visitor reaches by scanning the QR sign at the front door.
export default async function TourPage({ params, searchParams }: {
  params: Promise<{ tourId: string }>; searchParams: Promise<{ preview?: string }>;
}) {
  const { tourId } = await params;
  // Demo mode only: walk through the cards without signing up or being approved.
  const preview = isDemoMode() && (await searchParams).preview === "1";
  const tour = await getStore().getTour(tourId);
  if (!tour) notFound();
  return <VisitorApp tour={publicTour(tour)} demo={isDemoMode() || !smsConfigured()} preview={preview} />;
}
