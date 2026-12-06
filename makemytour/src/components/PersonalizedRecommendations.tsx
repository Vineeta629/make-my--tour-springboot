import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import {
  Compass,
  Plane,
  Building2,
  MapPin,
  ThumbsUp,
  ThumbsDown,
  Info,
  Star,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import {
  getRecommendedFlights,
  getRecommendedHotels,
  getRecommendedDestinations,
  submitRecommendationFeedback,
} from "@/api";
import { Button } from "@/components/ui/button";

interface PersonalizedRecommendationsProps {
  onSelectDestination?: (city: string) => void;
}

export default function PersonalizedRecommendations({
  onSelectDestination,
}: PersonalizedRecommendationsProps) {
  const router = useRouter();
  const user = useSelector((state: any) => state.user.user);
  const [activeTab, setActiveTab] = useState<"flights" | "hotels" | "destinations">("flights");
  const [flightRecs, setFlightRecs] = useState<any[]>([]);
  const [hotelRecs, setHotelRecs] = useState<any[]>([]);
  const [destinationRecs, setDestinationRecs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedTooltipId, setExpandedTooltipId] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const [flights, hotels, destinations] = await Promise.all([
        getRecommendedFlights(user?.id || ""),
        getRecommendedHotels(user?.id || ""),
        getRecommendedDestinations(user?.id || ""),
      ]);
      setFlightRecs(flights || []);
      setHotelRecs(hotels || []);
      setDestinationRecs(destinations || []);
    } catch (err) {
      console.error("Failed to load recommendations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, [user?.id]);

  const handleFeedback = async (
    targetType: "FLIGHT" | "HOTEL" | "DESTINATION",
    targetId: string,
    feedback: "HELPFUL" | "IRRELEVANT"
  ) => {
    if (!user?.id) {
      alert("Please log in to customize and save your recommendation preferences.");
      return;
    }

    try {
      await submitRecommendationFeedback(user.id, targetType, targetId, feedback);

      if (feedback === "IRRELEVANT") {
        if (targetType === "FLIGHT") {
          setFlightRecs((prev) => prev.filter((item) => item.id !== targetId));
        } else if (targetType === "HOTEL") {
          setHotelRecs((prev) => prev.filter((item) => item.id !== targetId));
        } else {
          setDestinationRecs((prev) => prev.filter((item) => item.id !== targetId));
        }
        setFeedbackNotice("Suggestion dismissed. Future recommendations will reflect this.");
      } else {
        const updateList = (list: any[]) =>
          list.map((item) =>
            item.id === targetId ? { ...item, userFeedback: "HELPFUL" } : item
          );
        if (targetType === "FLIGHT") setFlightRecs(updateList);
        else if (targetType === "HOTEL") setHotelRecs(updateList);
        else setDestinationRecs(updateList);
        setFeedbackNotice("Saved! We'll prioritize similar options for you.");
      }

      setTimeout(() => setFeedbackNotice(null), 3000);
    } catch (err) {
      console.error("Failed to submit feedback:", err);
    }
  };

  const currentRecs =
    activeTab === "flights"
      ? flightRecs
      : activeTab === "hotels"
      ? hotelRecs
      : destinationRecs;

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-lg space-y-5 my-8">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-100 pb-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <span className="bg-blue-50 text-blue-600 p-2 rounded-lg border border-blue-100">
              <Compass className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Recommended For You</h2>
              <p className="text-xs text-gray-500">
                Tailored flights, stays, and destinations from your bookings, preferences, and traveler patterns
              </p>
            </div>
          </div>
        </div>

        {/* Tab switchers & Refresh */}
        <div className="flex items-center space-x-2">
          <div className="bg-gray-100 p-1 rounded-lg flex space-x-1">
            <button
              type="button"
              onClick={() => setActiveTab("flights")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                activeTab === "flights"
                  ? "bg-white text-blue-600 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              <span>Flights</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("hotels")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                activeTab === "hotels"
                  ? "bg-white text-blue-600 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Hotels</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("destinations")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                activeTab === "destinations"
                  ? "bg-white text-blue-600 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Destinations</span>
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadRecommendations}
            disabled={loading}
            className="h-8 w-8 p-0 text-gray-600 hover:text-gray-900 border-gray-200"
            title="Refresh recommendations"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {feedbackNotice && (
        <div className="p-2.5 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center">
          <CheckCircle2 className="w-4 h-4 mr-1.5 text-green-600 flex-shrink-0" />
          <span>{feedbackNotice}</span>
        </div>
      )}

      {/* Recommendations Cards Grid */}
      {loading ? (
        <div className="py-10 text-center text-sm text-gray-500">
          <RefreshCw className="w-5 h-5 text-blue-600 animate-spin mx-auto mb-2" />
          Loading personalized recommendations...
        </div>
      ) : currentRecs.length === 0 ? (
        <div className="py-10 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
          <p className="text-sm font-semibold text-gray-700">No suggestions available right now.</p>
          <p className="text-xs text-gray-500 mt-1">
            Book a flight or hotel, or update your travel preferences in your profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentRecs.map((item) => {
            const tooltipOpen = expandedTooltipId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between space-y-3"
              >
                {/* Badge & Rating/Why toggle */}
                <div className="flex justify-between items-center gap-2">
                  <span className="inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {item.badge}
                  </span>

                  <div className="flex items-center space-x-2">
                    {item.averageRating > 0 && (
                      <div className="flex items-center space-x-1 text-amber-500 text-xs font-semibold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="text-gray-800">{item.averageRating}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedTooltipId(tooltipOpen ? null : item.id)}
                      title="Why this recommendation?"
                      className="inline-flex items-center text-[11px] text-blue-600 hover:text-blue-800 font-medium"
                    >
                      <Info className="w-3.5 h-3.5 mr-1" />
                      <span>Why?</span>
                    </button>
                  </div>
                </div>

                {/* Title & Subtitle */}
                <div>
                  <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{item.subtitle}</p>
                </div>

                {/* "Why this recommendation?" Explanation Box */}
                <div
                  className={`rounded-lg p-2.5 text-xs border transition-colors ${
                    tooltipOpen
                      ? "bg-blue-50 border-blue-200 text-blue-900"
                      : "bg-slate-50 border-slate-200 text-slate-700"
                  }`}
                >
                  <span className="font-semibold block text-[11px] text-slate-800 mb-0.5">
                    Why this recommendation?
                  </span>
                  <p className="text-[11px] leading-snug">{item.explanation}</p>
                </div>

                {/* Price & Action Row */}
                <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase tracking-wide">
                      {item.type === "DESTINATION" ? "Fares from" : "Starting from"}
                    </span>
                    <p className="text-base font-bold text-gray-900">
                      ₹{Number(item.price || 0).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                      <button
                        type="button"
                        onClick={() => handleFeedback(item.type, item.id, "HELPFUL")}
                        title="Helpful"
                        className={`p-1.5 transition-colors ${
                          item.userFeedback === "HELPFUL"
                            ? "bg-blue-600 text-white"
                            : "text-gray-500 hover:text-blue-600 hover:bg-gray-100"
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFeedback(item.type, item.id, "IRRELEVANT")}
                        title="Not interested / Irrelevant"
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-gray-100 transition-colors border-l border-gray-200"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        if (item.type === "FLIGHT") {
                          router.push(`/book-flight/${item.id}`);
                        } else if (item.type === "HOTEL") {
                          router.push(`/book-hotel/${item.id}`);
                        } else if (onSelectDestination) {
                          onSelectDestination(item.title);
                        }
                      }}
                      className="h-8 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center space-x-1"
                    >
                      <span>{item.type === "DESTINATION" ? "Explore" : "Book"}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
