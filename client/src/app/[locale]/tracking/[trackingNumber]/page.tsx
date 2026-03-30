"use client";

import { useEffect, useState } from "react";
import Container from "@/components/layout/Container";
import { api } from "@/lib/axios";
import { useScopedI18n } from "@/i18n/provider";

export default function TrackingPage({ params }: { params: { trackingNumber: string } }) {
  const tt = useScopedI18n("trackingPage");
  const [tracking, setTracking] = useState<{
    trackingNumber: string;
    timeline: Array<{ status: string; note: string }>;
  } | null>(null);
  useEffect(() => {
    api.get(`/tracking/${params.trackingNumber}`).then((res) => setTracking(res.data));
  }, [params.trackingNumber]);

  if (!tracking) return <Container><div className="py-10">{tt.t("loading")}</div></Container>;
  return (
    <Container>
      <div className="py-10">
        <h1 className="text-3xl font-bold">{tt.t("title", { trackingNumber: tracking.trackingNumber })}</h1>
        <div className="mt-4 space-y-2 rounded bg-white p-4">
          {tracking.timeline.length === 0 ? <p className="text-sm text-gray-600">{tt.t("empty")}</p> : null}
          {tracking.timeline.map((entry: { status: string; note: string }, idx: number) => (
            <div key={idx} className="border-l-2 border-green-500 pl-3">
              <p className="font-medium">{entry.status}</p>
              <p className="text-sm text-gray-600">{entry.note}</p>
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}
