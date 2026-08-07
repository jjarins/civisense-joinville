"use client";

import dynamic from "next/dynamic";

import { MapSkeleton } from "@/components/map/MapSkeleton";

export interface LocationPickerProps {
  latitude: number;
  longitude: number;
  selected: boolean;
  onChange: (latitude: number, longitude: number) => void;
}

const PickerMap = dynamic(() => import("@/components/map/PickerMap"), {
  ssr: false,
  loading: () => <MapSkeleton compact />,
});

export function LocationPickerMap(props: LocationPickerProps) {
  return <PickerMap {...props} />;
}
