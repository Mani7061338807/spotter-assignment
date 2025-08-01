import { useState } from "react";
import {
  Calendar,
  Search,
  ArrowLeftRight,
  User,
  Plus,
  Minus,
  Plane,
} from "lucide-react";
import axios from "axios";
import {
  formatDisplayDate,
  generateCalendarDays,
  getMonthName,
} from "../utils/calander";

interface PassengerCounts {
  adults: number;
  children: number;
  infants: number;
  infantsOnLap: number;
}

interface FlightLeg {
  departure: {
    airport: string;
    time: string;
    date: string;
  };
  arrival: {
    airport: string;
    time: string;
    date: string;
  };
  duration: string;
  airline: string;
  flightNumber: string;
}

interface FlightResult {
  id: string;
  price: {
    amount: number;
    currency: string;
  };
  legs: FlightLeg[];
  totalDuration: string;
  stops: number;
}

export const GoogleFlightsClone = () => {
  const [tripType, setTripType] = useState<"round" | "one-way">("round");
  const [fromCity, setFromCity] = useState("Darbhanga");
  const [toCity, setToCity] = useState("Mumbai");
  const [departDate, setDepartDate] = useState("Thu, Aug 14");
  const [returnDate, setReturnDate] = useState("Fri, Aug 29");
  const [showCalendar, setShowCalendar] = useState(false);
  const [showPassengers, setShowPassengers] = useState(false);

  const [passengers, setPassengers] = useState<PassengerCounts>({
    adults: 1,
    children: 0,
    infants: 0,
    infantsOnLap: 0,
  });
  const [selectedClass, setSelectedClass] = useState("Economy");

  // Date range selection state
  const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(
    new Date()
  );
  const [selectedEndDate, setSelectedEndDate] = useState<Date | null>(
    new Date()
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartDate, setDragStartDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Flight search states
  const [flightResults, setFlightResults] = useState<FlightResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const updatePassengerCount = (
    type: keyof PassengerCounts,
    increment: boolean
  ) => {
    setPassengers((prev) => ({
      ...prev,
      [type]: increment ? prev[type] + 1 : Math.max(0, prev[type] - 1),
    }));
  };

  const getTotalPassengers = () => {
    return (
      passengers.adults +
      passengers.children +
      passengers.infants +
      passengers.infantsOnLap
    );
  };

  // Date range selection handlers
  const handleDateMouseDown = (date: Date) => {
    if (tripType === "one-way") {
      // For one-way, just select the single date
      setSelectedStartDate(date);
      setSelectedEndDate(null);
      setDepartDate(formatDisplayDate(date));
    } else {
      // For round-trip, start drag selection
      setIsDragging(true);
      setDragStartDate(date);
      setSelectedStartDate(date);
      setSelectedEndDate(null);
    }
  };

  const handleDateMouseEnter = (date: Date) => {
    if (tripType === "round" && isDragging && dragStartDate !== null) {
      const start = dragStartDate < date ? dragStartDate : date;
      const end = dragStartDate < date ? date : dragStartDate;
      setSelectedStartDate(start);
      setSelectedEndDate(end);
    }
  };

  const handleDateMouseUp = () => {
    if (tripType === "round" && isDragging) {
      setIsDragging(false);
      setDragStartDate(null);
      // Update the displayed dates
      if (selectedStartDate) {
        setDepartDate(formatDisplayDate(selectedStartDate));
      }
      if (selectedEndDate) {
        setReturnDate(formatDisplayDate(selectedEndDate));
      }
    }
  };

  const isSameDay = (date1: Date, date2: Date): boolean => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  };

  const isDateInRange = (date: Date): boolean => {
    if (tripType === "one-way") {
      return selectedStartDate ? isSameDay(date, selectedStartDate) : false;
    }

    // For round-trip
    if (!selectedStartDate) return false;
    if (!selectedEndDate) return isSameDay(date, selectedStartDate);
    return date >= selectedStartDate && date <= selectedEndDate;
  };

  const isDateRangeStart = (date: Date): boolean => {
    return selectedStartDate ? isSameDay(date, selectedStartDate) : false;
  };

  const isDateRangeEnd = (date: Date): boolean => {
    return tripType === "round" && selectedEndDate
      ? isSameDay(date, selectedEndDate)
      : false;
  };

  const getDateButtonStyle = (date: Date): string => {
    let baseStyle =
      "w-10 h-10 rounded text-sm relative transition-colors duration-150 ";

    if (tripType === "one-way") {
      // One-way: only highlight the single selected date
      if (isDateRangeStart(date)) {
        baseStyle += "bg-blue-600 text-white ";
      } else {
        baseStyle += "text-white hover:bg-gray-600 ";
      }
    } else {
      // Round-trip: highlight range
      if (isDateRangeStart(date)) {
        baseStyle += "bg-blue-600 text-white ";
      } else if (isDateRangeEnd(date)) {
        baseStyle += "bg-blue-600 text-white ";
      } else if (isDateInRange(date)) {
        baseStyle += "bg-blue-200 text-blue-900 ";
      } else {
        baseStyle += "text-white hover:bg-gray-600 ";
      }
    }

    return baseStyle;
  };

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentMonth((prev) => {
      const newMonth = new Date(prev);
      if (direction === "prev") {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  // Flight search functionality
  const searchFlights = async () => {
    if (!selectedStartDate) {
      setSearchError("Please select a departure date");
      return;
    }

    setIsLoading(true);
    setSearchError(null);
    setHasSearched(true);

    try {
      // Prepare legs data
      const legs = [];

      // Add departure leg
      legs.push({
        destination: getAirportCode(toCity),
        origin: getAirportCode(fromCity),
        date: formatDateForAPI(selectedStartDate),
      });

      // Add return leg if round trip
      if (tripType === "round" && selectedEndDate) {
        legs.push({
          destination: getAirportCode(fromCity),
          origin: getAirportCode(toCity),
          date: formatDateForAPI(selectedEndDate),
        });
      }

      const options = {
        method: "GET",
        url: "https://sky-scrapper.p.rapidapi.com/api/v1/flights/getFlightDetails",
        params: {
          legs: JSON.stringify(legs),
          adults: passengers.adults.toString(),
          children: passengers.children.toString(),
          infants: (passengers.infants + passengers.infantsOnLap).toString(),
          currency: "USD",
          locale: "en-US",
          market: "en-US",
          cabinClass: selectedClass.toLowerCase(),
          countryCode: "US",
        },
        headers: {
          "x-rapidapi-key":
            import.meta.env.VITE_RAPIDAPI_KEY ||
            "73163c7963mshec63672fdda67e6p1a36fcjsn309f2e40b7bd",
          "x-rapidapi-host": "sky-scrapper.p.rapidapi.com",
        },
      };

      const response = await axios.request(options);
      console.log("Flight search results:", response.data);
      setFlightResults(response.data);
    } catch (error) {
      console.error("Flight search error:", error);
      setSearchError("Failed to search flights. Please try again.");
      setFlightResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getAirportCode = (city: string): string => {
    const cityMap: { [key: string]: string } = {
      Mumbai: "BOM",
      Darbhanga: "DBR",
      Delhi: "DEL",
      Bangalore: "BLR",
      Chennai: "MAA",
      Kolkata: "CCU",
    };
    return cityMap[city] || city.substring(0, 3).toUpperCase();
  };

  const formatDateForAPI = (date: Date): string => {
    return date.toISOString().split("T")[0];
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Hero Section */}
      <div className="relative">
        {/* Background Image */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900">
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 1200 600"
            preserveAspectRatio="xMidYMid slice"
          >
            {/* Mountains */}
            <path
              d="M0,400 L200,200 L400,300 L600,150 L800,250 L1000,100 L1200,200 L1200,600 L0,600 Z"
              fill="#4a5568"
            />
            <path
              d="M0,450 L150,300 L350,350 L550,200 L750,300 L950,150 L1200,250 L1200,600 L0,600 Z"
              fill="#2d3748"
            />
            {/* Trees */}
            <polygon points="100,400 120,350 140,400" fill="#1a202c" />
            <polygon points="250,420 270,370 290,420" fill="#1a202c" />
            <polygon points="450,450 470,400 490,450" fill="#1a202c" />
            <polygon points="1050,300 1070,250 1090,300" fill="#1a202c" />
            {/* Airplane */}
            <path d="M600,50 L605,45 L615,48 L608,53 Z" fill="#9ca3af" />
            {/* Person with backpack */}
            <circle cx="700" cy="380" r="8" fill="#ef4444" />
            <rect x="695" y="388" width="10" height="20" fill="#3b82f6" />
            <rect x="692" y="390" width="16" height="12" fill="#eab308" />
            <rect x="688" y="395" width="8" height="15" fill="#22c55e" />
          </svg>
        </div>

        {/* Flights Title */}
        <div className="relative z-10 pt-20 pb-16 text-center">
          <h1 className="text-6xl font-light text-white">Flights</h1>
        </div>

        {/* Search Form */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 pb-20">
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            {/* Trip Type and Passengers Row */}
            <div className="flex items-center gap-6 mb-6">
              <div className="flex items-center gap-2">
                <ArrowLeftRight className="w-5 h-5 text-gray-400" />
                <select
                  value={tripType}
                  onChange={(e) => {
                    setTripType(e.target.value as "round" | "one-way");
                    if (e.target.value === "one-way") {
                      setSelectedEndDate(null);
                    }
                  }}
                  className="bg-gray-700 text-white border border-gray-600 rounded px-3 py-1 outline-none cursor-pointer hover:bg-gray-600 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="round" className="bg-gray-800">
                    Round trip
                  </option>
                  <option value="one-way" className="bg-gray-800">
                    One way
                  </option>
                </select>
              </div>

              <div className="relative">
                <button
                  onClick={() => setShowPassengers(!showPassengers)}
                  className="flex items-center gap-2 text-white hover:bg-gray-700 px-3 py-1 rounded"
                >
                  <User className="w-5 h-5 text-gray-400" />
                  <span>{getTotalPassengers()}</span>
                </button>

                {showPassengers && (
                  <div className="absolute top-full left-0 mt-2 bg-gray-800 rounded-lg p-4 shadow-xl z-20 min-w-[280px]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-white">Adults</span>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() =>
                              updatePassengerCount("adults", false)
                            }
                            disabled={passengers.adults <= 1}
                            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-500"
                          >
                            <Minus className="w-4 h-4 text-white" />
                          </button>
                          <span className="text-white w-8 text-center">
                            {passengers.adults}
                          </span>
                          <button
                            onClick={() => updatePassengerCount("adults", true)}
                            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-500"
                          >
                            <Plus className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-white">Children</span>
                          <p className="text-gray-400 text-sm">Aged 2-11</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() =>
                              updatePassengerCount("children", false)
                            }
                            disabled={passengers.children <= 0}
                            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-500"
                          >
                            <Minus className="w-4 h-4 text-white" />
                          </button>
                          <span className="text-white w-8 text-center">
                            {passengers.children}
                          </span>
                          <button
                            onClick={() =>
                              updatePassengerCount("children", true)
                            }
                            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-500"
                          >
                            <Plus className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-white">Infants</span>
                          <p className="text-gray-400 text-sm">In seat</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() =>
                              updatePassengerCount("infants", false)
                            }
                            disabled={passengers.infants <= 0}
                            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-500"
                          >
                            <Minus className="w-4 h-4 text-white" />
                          </button>
                          <span className="text-white w-8 text-center">
                            {passengers.infants}
                          </span>
                          <button
                            onClick={() =>
                              updatePassengerCount("infants", true)
                            }
                            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-500"
                          >
                            <Plus className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-white">Infants</span>
                          <p className="text-gray-400 text-sm">On lap</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() =>
                              updatePassengerCount("infantsOnLap", false)
                            }
                            disabled={passengers.infantsOnLap <= 0}
                            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-500"
                          >
                            <Minus className="w-4 h-4 text-white" />
                          </button>
                          <span className="text-white w-8 text-center">
                            {passengers.infantsOnLap}
                          </span>
                          <button
                            onClick={() =>
                              updatePassengerCount("infantsOnLap", true)
                            }
                            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-500"
                          >
                            <Plus className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-700 flex justify-between">
                        <button
                          onClick={() => setShowPassengers(false)}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => setShowPassengers(false)}
                          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="bg-transparent text-white border-none outline-none cursor-pointer"
              >
                <option value="Economy" className="bg-gray-800">
                  Economy
                </option>
                <option value="Premium Economy" className="bg-gray-800">
                  Premium Economy
                </option>
                <option value="Business" className="bg-gray-800">
                  Business
                </option>
                <option value="First" className="bg-gray-800">
                  First
                </option>
              </select>
            </div>

            {/* Location and Date Inputs */}
            <div
              className={`grid gap-4 mb-6 ${
                tripType === "round"
                  ? "grid-cols-1 md:grid-cols-4"
                  : "grid-cols-1 md:grid-cols-3"
              }`}
            >
              <div className="md:col-span-2 grid grid-cols-2 gap-4">
                <div className="relative">
                  <input
                    type="text"
                    value={fromCity}
                    onChange={(e) => setFromCity(e.target.value)}
                    className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="From"
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                    <div className="w-3 h-3 border-2 border-gray-400 rounded-full"></div>
                  </div>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={toCity}
                    onChange={(e) => setToCity(e.target.value)}
                    className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="To"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  setShowCalendar(!showCalendar);
                }}
                className="bg-gray-700 text-white rounded-lg px-4 py-3 text-left hover:bg-gray-600 focus:ring-2 focus:ring-blue-500"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <span>{departDate}</span>
                </div>
              </button>

              {tripType === "round" && (
                <button
                  onClick={() => {
                    setShowCalendar(!showCalendar);
                  }}
                  className="bg-gray-700 text-white rounded-lg px-4 py-3 text-left hover:bg-gray-600 focus:ring-2 focus:ring-blue-500"
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span>{returnDate}</span>
                  </div>
                </button>
              )}
            </div>

            {/* Calendar Popup */}
            {showCalendar && (
              <div
                className="mb-6 bg-gray-700 rounded-lg p-6"
                style={{ userSelect: "none" }}
              >
                <div className="flex justify-between items-center mb-4">
                  <div className="flex gap-4">
                    <span className="text-gray-400">
                      {tripType === "round" ? "Round trip" : "One way"}
                    </span>
                    <button
                      className="text-blue-400 hover:text-blue-300"
                      onClick={() => {
                        setSelectedStartDate(null);
                        setSelectedEndDate(null);
                        setDepartDate("Select departure");
                        if (tripType === "round") {
                          setReturnDate("Select return");
                        }
                      }}
                    >
                      Reset
                    </button>
                  </div>
                  <div className="flex gap-4">
                    <button
                      className={`px-4 py-2 rounded ${
                        selectedStartDate
                          ? "bg-blue-600 text-white"
                          : "text-gray-400"
                      }`}
                    >
                      {selectedStartDate
                        ? formatDisplayDate(selectedStartDate)
                        : "Select departure"}
                    </button>
                    {tripType === "round" && (
                      <button
                        className={`px-4 py-2 rounded ${
                          selectedEndDate
                            ? "bg-blue-600 text-white"
                            : "text-gray-400"
                        }`}
                      >
                        {selectedEndDate
                          ? formatDisplayDate(selectedEndDate)
                          : "Select return"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-w-md mx-auto">
                  {/* Month Navigation */}
                  <div className="flex justify-between items-center mb-4">
                    <button
                      onClick={() => navigateMonth("prev")}
                      className="p-2 text-white hover:bg-gray-600 rounded"
                    >
                      ←
                    </button>
                    <h3 className="text-white text-lg font-medium">
                      {getMonthName(currentMonth)}
                    </h3>
                    <button
                      onClick={() => navigateMonth("next")}
                      className="p-2 text-white hover:bg-gray-600 rounded"
                    >
                      →
                    </button>
                  </div>

                  {/* Calendar Grid */}
                  <div onMouseUp={handleDateMouseUp}>
                    <div className="grid grid-cols-7 gap-1 text-center mb-2">
                      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                        (day) => (
                          <div
                            key={day}
                            className="text-gray-400 p-2 text-sm font-medium"
                          >
                            {day}
                          </div>
                        )
                      )}
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {generateCalendarDays(currentMonth).map((date, index) => (
                        <div key={index} className="relative">
                          {date && (
                            <button
                              className={getDateButtonStyle(date)}
                              onMouseDown={() => handleDateMouseDown(date)}
                              onMouseEnter={() => handleDateMouseEnter(date)}
                              onMouseUp={handleDateMouseUp}
                              style={{ userSelect: "none" }}
                            >
                              {date.getDate()}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-600">
                  <div className="text-gray-400 text-sm">
                    {tripType === "round"
                      ? "Select departure and return dates"
                      : "Select departure date"}
                  </div>
                  <button
                    onClick={() => setShowCalendar(false)}
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}

            {/* Search Button */}
            <div className="flex justify-center">
              <button
                onClick={searchFlights}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white px-8 py-3 rounded-full flex items-center gap-2 shadow-lg transition-colors"
              >
                <Search className="w-5 h-5" />
                {isLoading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Flight Results Section */}
      {hasSearched && (
        <div className="bg-gray-50 min-h-screen py-8">
          <div className="max-w-6xl mx-auto px-4">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Flights from {fromCity} to {toCity}
              </h2>
              <p className="text-gray-600">
                {selectedStartDate?.toDateString()}
                {tripType === "round" &&
                  selectedEndDate &&
                  ` - ${selectedEndDate.toDateString()}`}
                {` • ${getTotalPassengers()} passenger${
                  getTotalPassengers() > 1 ? "s" : ""
                } • ${selectedClass}`}
              </p>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600">
                  Searching for the best flights...
                </p>
              </div>
            )}

            {/* Error State */}
            {searchError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex">
                  <div className="text-red-800">
                    <h3 className="text-sm font-medium">Search Error</h3>
                    <p className="text-sm mt-1">{searchError}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Flight Results */}
            {!isLoading && flightResults.length > 0 && (
              <div className="space-y-4">
                {flightResults.map((flight) => (
                  <div
                    key={flight.id}
                    className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6"
                  >
                    <div className="flex items-center justify-between">
                      {/* Flight Details */}
                      <div className="flex-1">
                        <div className="flex items-center gap-8">
                          {/* Departure */}
                          <div className="text-center">
                            <div className="text-2xl font-bold text-gray-900">
                              {flight.legs[0].departure.time}
                            </div>
                            <div className="text-sm text-gray-600">
                              {flight.legs[0].departure.airport}
                            </div>
                          </div>

                          {/* Flight Path */}
                          <div className="flex-1 relative">
                            <div className="flex items-center justify-center">
                              <div className="flex-1 border-t-2 border-gray-300"></div>
                              <div className="mx-4 flex flex-col items-center">
                                <Plane className="w-5 h-5 text-gray-600 transform rotate-90" />
                                <div className="text-xs text-gray-500 mt-1">
                                  {flight.totalDuration}
                                </div>
                                {flight.stops > 0 && (
                                  <div className="text-xs text-gray-500">
                                    {flight.stops} stop
                                    {flight.stops > 1 ? "s" : ""}
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 border-t-2 border-gray-300"></div>
                            </div>
                          </div>

                          {/* Arrival */}
                          <div className="text-center">
                            <div className="text-2xl font-bold text-gray-900">
                              {flight.legs[0].arrival.time}
                            </div>
                            <div className="text-sm text-gray-600">
                              {flight.legs[0].arrival.airport}
                            </div>
                          </div>
                        </div>

                        {/* Airline Info */}
                        <div className="mt-4 flex items-center gap-2">
                          <div className="text-sm text-gray-600">
                            {flight.legs[0].airline} •{" "}
                            {flight.legs[0].flightNumber}
                          </div>
                        </div>
                      </div>

                      {/* Price and Book Button */}
                      <div className="ml-8 text-right">
                        <div className="text-2xl font-bold text-gray-900 mb-2">
                          ₹{flight.price.amount.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600 mb-4">
                          per passenger
                        </div>
                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                          Select
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* No Results */}
            {!isLoading &&
              hasSearched &&
              flightResults.length === 0 &&
              !searchError && (
                <div className="text-center py-12">
                  <Plane className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No flights found
                  </h3>
                  <p className="text-gray-600">
                    Try adjusting your search criteria or dates
                  </p>
                </div>
              )}
          </div>
        </div>
      )}

      {/* Bottom Section - Only show if no search has been made */}
      {!hasSearched && (
        <div className="bg-gray-900 py-12">
          <div className="max-w-5xl mx-auto px-4">
            <h2 className="text-white text-xl mb-4">
              Find cheap flights from {fromCity} to {toCity}
            </h2>
            <div className="flex gap-4">
              <span className="bg-gray-700 text-white px-4 py-2 rounded-full text-sm">
                {fromCity}
              </span>
              <span className="bg-gray-700 text-white px-4 py-2 rounded-full text-sm">
                Patna
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
