// src/App.tsx
import React, { useState, useEffect } from "react";
import FlightSearchForm from "./components/FlightSearchForm";
import FlightResults from "./components/FlightResults";
import Header from "./components/Header";
import Footer from "./components/Footer";
const GoogleFlightsClone = React.lazy(() =>
  import("./components/GoogleFlight.tsx").then((module) => ({
    default: module.GoogleFlightsClone,
  }))
);
import type { FlightItinerary, SearchParams } from "./types/flight";

const App: React.FC = () => {
  const [flights, setFlights] = useState<FlightItinerary[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchParams, setSearchParams] = useState<SearchParams>({
    origin: "DEL",
    destination: "BLR",
    departureDate: "2023-12-15",
    returnDate: "2023-12-20",
    adults: 1,
    children: 0,
    infants: 0,
    cabinClass: "economy",
  });

  const searchFlights = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        "https://sky-scrapper.p.rapidapi.com/api/v1/flights/searchFlights",
        {
          method: "GET",
          headers: {
            "X-RapidAPI-Key": import.meta.env.VITE_RAPIDAPI_KEY || "api key",
            "X-RapidAPI-Host": "sky-scrapper.p.rapidapi.com",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch flights: ${response.status}`);
      }

      const data = await response.json();
      // Adjust based on actual API response structure
      // Assuming the structure is { data: { itineraries: FlightItinerary[] } }
      setFlights(data.data?.itineraries || []);
    } catch (error) {
      console.error("Error fetching flights:", error);
      // Optionally set an error state to display to the user
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchFlights();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      {/* <main className="flex-grow">
        <div className="bg-gradient-to-r from-blue-500 to-blue-700 py-8">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl font-bold text-white mb-6">
              Compare and book flights
            </h1>
            <FlightSearchForm
              searchParams={searchParams}
              setSearchParams={setSearchParams}
              onSearch={searchFlights}
            />
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <FlightResults flights={flights} />
          )}
        </div>
      </main> */}
      <GoogleFlightsClone />
      <Footer />
    </div>
  );
};

export default App;
