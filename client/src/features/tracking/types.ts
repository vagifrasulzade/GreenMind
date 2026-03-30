export type TrackingTimelineItem = {
  status: string;
  note: string;
  location: string;
  timestamp: string;
};

export type TrackingInfo = {
  trackingNumber: string;
  timeline: TrackingTimelineItem[];
};
