// src/types/flight.ts

export interface FlightPrice {
  raw: number;
  formatted: string;
}

export interface FlightCarrier {
  name: string;
  code: string;
}

export interface FlightLeg {
  id: string;
  origin: {
    displayCode: string;
    // ... other properties
  };
  destination: {
    displayCode: string;
    // ... other properties
  };
  departure: string; // ISO date string
  arrival: string; // ISO date string
  durationInMinutes: number;
  flightNumber: string;
  carriers: {
    marketing: FlightCarrier[];
    // operating?: FlightCarrier[]; // Optional
  };
  stops: number;
  // ... other properties
}

export interface FlightItinerary {
  id: string;
  price: FlightPrice;
  legs: FlightLeg[];
  // isSelfTransfer?: boolean;
  // isProtectedSelfTransfer?: boolean;
  // ... other properties
}

// For search parameters
export interface SearchParams {
  origin: string;
  destination: string;
  departureDate: string; // YYYY-MM-DD
  returnDate?: string; // YYYY-MM-DD, optional for one-way
  adults: number;
  children: number;
  infants: number;
  cabinClass: "economy" | "premium" | "business" | "first";
}
