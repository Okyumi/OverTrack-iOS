// OverTrack shared data types — mirrors /overtrack/shared/schema.ts

export interface Operator {
  id: number;
  name: string;
  countries: string[];
  transportType: "train" | "bus" | "ferry" | "cruise";
  bookingUrl: string;
  reliabilityRating: number; // 1–5
  logoUrl: string;
}

export interface RouteLeg {
  id: number;
  routeId: number;
  legOrder: number;
  fromCity: string;
  fromCountry: string;
  fromLat: number;
  fromLng: number;
  toCity: string;
  toCountry: string;
  toLat: number;
  toLng: number;
  operatorId: number | null;
  transportType: "train" | "bus" | "ferry" | "cruise";
  durationHours: number;
  distanceKm: number;
  confidence: "verified" | "likely" | "unverified";
  notes: string;
  visaNotes: string;
  borderCrossingNotes: string;
}

export interface Route {
  id: number;
  name: string;
  fromCity: string;
  toCity: string;
  totalLegs: number;
  totalCountries: number;
  totalDistanceKm: number;
  totalDurationHours: number;
  co2SavedKg: number;
  createdAt: string;
}

export interface RouteWithLegs extends Route {
  legs: RouteLeg[];
}

export interface Itinerary {
  id: number;
  routeId: number;
  departureDate: string;
  pace: "fast" | "moderate" | "slow";
  restDays: { city: string; days: number }[];
}

export type TransportType = "train" | "bus" | "ferry" | "cruise";
export type ConfidenceLevel = "verified" | "likely" | "unverified";
export type PaceType = "fast" | "moderate" | "slow";

// Itinerary creation payload
export interface CreateItineraryPayload {
  routeId: number;
  departureDate: string;
  pace: PaceType;
  restDays: { city: string; days: number }[];
}
