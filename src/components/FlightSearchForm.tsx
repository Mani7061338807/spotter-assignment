// src/components/FlightSearchForm.tsx
import React, { useState } from "react";
import { type SearchParams } from "../types/flight";

interface FlightSearchFormProps {
  searchParams: SearchParams;
  setSearchParams: React.Dispatch<React.SetStateAction<SearchParams>>;
  onSearch: () => void;
}

const FlightSearchForm: React.FC<FlightSearchFormProps> = ({
  searchParams,
  setSearchParams,
  onSearch,
}) => {
  const [tripType, setTripType] = useState<
    "round-trip" | "one-way" | "multi-city"
  >("round-trip");
  const [passengers, setPassengers] = useState({
    adults: searchParams.adults,
    children: searchParams.children,
    infants: searchParams.infants,
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setSearchParams((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePassengerChange = (
    type: keyof typeof passengers,
    value: string
  ) => {
    const numValue = Math.max(0, parseInt(value) || 0);
    setPassengers((prev) => ({
      ...prev,
      [type]: numValue,
    }));

    setSearchParams((prev) => ({
      ...prev,
      [type]: numValue,
    }));
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex border-b mb-6">
        <button
          className={`pb-3 px-4 font-medium ${
            tripType === "round-trip"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500"
          }`}
          onClick={() => setTripType("round-trip")}
        >
          Round trip
        </button>
        <button
          className={`pb-3 px-4 font-medium ${
            tripType === "one-way"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500"
          }`}
          onClick={() => setTripType("one-way")}
        >
          One way
        </button>
        <button
          className={`pb-3 px-4 font-medium ${
            tripType === "multi-city"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500"
          }`}
          onClick={() => setTripType("multi-city")}
        >
          Multi-city
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            From
          </label>
          <input
            type="text"
            name="origin"
            value={searchParams.origin}
            onChange={handleInputChange}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="City or airport"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            To
          </label>
          <input
            type="text"
            name="destination"
            value={searchParams.destination}
            onChange={handleInputChange}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="City or airport"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Departure
          </label>
          <input
            type="date"
            name="departureDate"
            value={searchParams.departureDate}
            onChange={handleInputChange}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {tripType === "round-trip" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Return
            </label>
            <input
              type="date"
              name="returnDate"
              value={searchParams.returnDate || ""}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Passengers
          </label>
          <div className="flex space-x-2">
            <div className="flex-1">
              <select
                value={passengers.adults}
                onChange={(e) =>
                  handlePassengerChange("adults", e.target.value)
                }
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <option key={num} value={num}>
                    {num} Adult{num > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <select
                value={passengers.children}
                onChange={(e) =>
                  handlePassengerChange("children", e.target.value)
                }
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                  <option key={num} value={num}>
                    {num} Child{num > 1 ? "ren" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cabin class
          </label>
          <select
            name="cabinClass"
            value={searchParams.cabinClass}
            onChange={handleInputChange}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="economy">Economy</option>
            <option value="premium">Premium economy</option>
            <option value="business">Business</option>
            <option value="first">First</option>
          </select>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="direct-flights"
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label
            htmlFor="direct-flights"
            className="ml-2 text-sm text-gray-700"
          >
            Direct flights only
          </label>
        </div>

        <button
          onClick={onSearch}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg flex items-center"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          Search flights
        </button>
      </div>
    </div>
  );
};

export default FlightSearchForm;
