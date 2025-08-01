// src/components/FlightResults.tsx
import React, { useState } from "react";
import { type FlightItinerary } from "../types/flight";

interface FlightResultsProps {
  flights: FlightItinerary[];
}

const FlightResults: React.FC<FlightResultsProps> = ({ flights }) => {
  const [sortBy, setSortBy] = useState<"price" | "duration" | "departure">(
    "price"
  );

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const calculateDuration = (departure: string, arrival: string): string => {
    const dep = new Date(departure);
    const arr = new Date(arrival);
    const diff = arr.getTime() - dep.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  // Sort flights based on selected criteria
  const sortedFlights = [...flights].sort((a, b) => {
    if (sortBy === "price") {
      return a.price.raw - b.price.raw;
    } else if (sortBy === "duration") {
      // Compare durationInMinutes from the first leg
      const aDuration = a.legs[0]?.durationInMinutes || 0;
      const bDuration = b.legs[0]?.durationInMinutes || 0;
      return aDuration - bDuration;
    } else if (sortBy === "departure") {
      const aDep = a.legs[0]?.departure
        ? new Date(a.legs[0].departure).getTime()
        : 0;
      const bDep = b.legs[0]?.departure
        ? new Date(b.legs[0].departure).getTime()
        : 0;
      return aDep - bDep;
    }
    return 0;
  });

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">
          {flights.length > 0
            ? `Flights from ${
                flights[0]?.legs[0]?.origin?.displayCode || "N/A"
              } to ${flights[0]?.legs[0]?.destination?.displayCode || "N/A"}`
            : "Flight Search Results"}
        </h2>

        <div className="flex items-center mt-2 md:mt-0">
          <span className="text-sm text-gray-600 mr-2">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "price" | "duration" | "departure")
            }
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="price">Price</option>
            <option value="duration">Duration</option>
            <option value="departure">Departure time</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {sortedFlights.length > 0 ? (
          sortedFlights.map((flight, index) => {
            const leg = flight.legs[0]; // Assuming first leg for display
            if (!leg) return null; // Handle missing leg data

            return (
              <div
                key={`${flight.id}-${index}`}
                className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-4">
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                        <div className="ml-4">
                          <div className="font-semibold text-gray-900">
                            {leg.carriers.marketing[0]?.name || "N/A"}
                          </div>
                          <div className="text-sm text-gray-500">
                            {leg.carriers.marketing[0]?.code || "N/A"}{" "}
                            {leg.flightNumber}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-2xl font-bold text-gray-900">
                            {formatTime(leg.departure)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatDate(leg.departure)}
                          </div>
                          <div className="text-sm text-gray-700 mt-1">
                            {leg.origin.displayCode}
                          </div>
                        </div>

                        <div className="flex flex-col items-center mx-4">
                          <div className="text-sm text-gray-500">
                            {calculateDuration(leg.departure, leg.arrival)}
                          </div>
                          <div className="w-24 h-px bg-gray-300 my-1"></div>
                          <div className="text-xs text-gray-500">
                            {leg.stops === 0
                              ? "Direct"
                              : `${leg.stops} stop${leg.stops > 1 ? "s" : ""}`}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-2xl font-bold text-gray-900">
                            {formatTime(leg.arrival)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatDate(leg.arrival)}
                          </div>
                          <div className="text-sm text-gray-700 mt-1">
                            {leg.destination.displayCode}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 lg:mt-0 lg:ml-8 flex flex-col items-end">
                      <div className="text-3xl font-bold text-gray-900">
                        {flight.price.formatted}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        per traveler
                      </div>
                      <button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg">
                        Select
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-6 py-3 text-sm text-gray-600 border-t border-gray-200">
                  <div className="flex items-center">
                    <svg
                      className="w-4 h-4 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>Baggage fees may apply</span>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">No flights found</div>
            <p className="text-gray-600">Try adjusting your search criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FlightResults;
