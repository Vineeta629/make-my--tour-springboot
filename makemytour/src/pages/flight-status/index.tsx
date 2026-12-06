import { useEffect, useState, useRef } from "react";
import {
  getFlightStatus,
  getFlightNotifications,
  getflight,
} from "@/api";
import { Plane, Bell, BellRing, Clock, AlertCircle, RefreshCw, X } from "lucide-react";

import { useRouter } from "next/router";


interface FlightStatus {
  id: string;
  flightId: string;
  flightName: string;
  status: string;
  reason: string;
  departureTime: string;
  estimatedDepartureTime: string;
  arrivalTime: string;
  estimatedArrivalTime: string;
  lastUpdated: string;
}
interface FlightNotification {
  id: string;
  flightId: string;
  flightName: string;
  title: string;
  message: string;
  status: string;
  createdAt: string;
  read: boolean;
}

export default function FlightStatusPage() {
  const router = useRouter();

  const [flightId, setFlightId] = useState("");
  const [availableFlights, setAvailableFlights] = useState<any[]>([]);
  const [flightStatuses, setFlightStatuses] = useState<FlightStatus[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] =
  useState(false);
  const notifiedIds = useRef<Set<string>>(new Set());
  const pendingIdsRef = useRef<Set<string>>(new Set());

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getflight()
      .then((data) => setAvailableFlights(data || []))
      .catch((err) => console.error("Could not load available flights list:", err));
  }, []);

  // URL se Flight ID read karna
  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const id = router.query.flightId;

    if (typeof id === "string" && id.trim() !== "") {
      setFlightId(id);

      // URL se aayi flight ko tracked flights mein add karna
      addFlightToTracking(id);
    }
  }, [router.isReady, router.query.flightId]);
  const enableNotifications = async () => {
  if (!("Notification" in window)) {
    setError(
      "This browser does not support notifications."
    );
    return;
  }

  const permission =
    await Notification.requestPermission();

  if (permission === "granted") {
    setNotificationsEnabled(true);

    new Notification(
      "Flight Notifications Enabled",
      {
        body:
          "You will receive important flight status updates.",
      }
    );
  } else {
    setNotificationsEnabled(false);

    setError(
      "Notification permission was not granted."
    );
  }
};
const checkFlightNotifications = async (
  flights: FlightStatus[]
) => {
  if (!notificationsEnabled) {
    return;
  }

  for (const flight of flights) {

    const notifications =
      await getFlightNotifications(
        flight.flightId
      );

    if (!notifications || notifications.length === 0) {
      continue;
    }

    for (const notification of notifications) {

      if (notifiedIds.current.has(notification.id)) {
        continue;
      }

      notifiedIds.current.add(notification.id);

      if ("Notification" in window &&
          Notification.permission === "granted") {

        new Notification(
          notification.title,
          {
            body: notification.message,
          }
        );
      }
    }
  }
};


  // Flight status fetch karna
  const fetchFlightStatus = async (id: string) => {
    if (!id.trim()) {
      return null;
    }

    const data = await getFlightStatus(id.trim());

    return data;
  };


  // Multiple flights mein flight add karna
  const addFlightToTracking = async (id: string) => {
    const trimmedId = id.trim();

    if (!trimmedId) {
      setError("Please enter Flight ID.");
      return;
    }

    // Same flight dobara add na ho
    const alreadyTracked = flightStatuses.some(
      (flight) => flight.flightId === trimmedId
    );

    if (alreadyTracked) {
      setError("This flight is already being tracked.");
      return;
    }

    if (pendingIdsRef.current.has(trimmedId)) {
      return;
    }

    pendingIdsRef.current.add(trimmedId);
    setLoading(true);
    setError("");

    try {
      const data = await fetchFlightStatus(trimmedId);

      if (data) {
        setFlightStatuses((prev) =>
          prev.some((f) => f.flightId === data.flightId) ? prev : [...prev, data]
        );
        setError("");
      } else {
        setError(
          "Flight not found or status could not be fetched."
        );
      }
    } finally {
      pendingIdsRef.current.delete(trimmedId);
      setLoading(false);
    }
  };


  // Track Flight button
  const trackFlight = async () => {
    if (!flightId.trim()) {
      setError("Please enter Flight ID.");
      return;
    }

    await addFlightToTracking(flightId);

    // URL ko update karna
    router.push(
      `/flight-status?flightId=${encodeURIComponent(
        flightId.trim()
      )}`,
      undefined,
      { shallow: true }
    );
  };


  // Flight ko tracking list se remove karna
  const removeFlight = (id: string) => {
    setFlightStatuses((prev) =>
      prev.filter((flight) => flight.flightId !== id)
    );
  };


  // Har 30 seconds mein sabhi tracked flights refresh
  useEffect(() => {
  if (flightStatuses.length === 0) {
    return;
  }

  const interval = setInterval(async () => {

    const updatedFlights = await Promise.all(
      flightStatuses.map(async (flight) => {

        const data = await getFlightStatus(
          flight.flightId
        );

        return data || flight;
      })
    );

    setFlightStatuses(updatedFlights);

    // Check for new notifications
    await checkFlightNotifications(
      updatedFlights
    );

  }, 30000);

  return () => clearInterval(interval);

}, [flightStatuses, notificationsEnabled]);


  // Status ke according background
  const getStatusBackground = (status: string) => {
    switch (status) {
      case "On Time":
        return "bg-green-100 text-green-700";

      case "Boarding":
        return "bg-yellow-100 text-yellow-700";

      case "Departed":
        return "bg-blue-100 text-blue-700";

      case "Landed":
        return "bg-indigo-100 text-indigo-700";

      case "Delayed":
        return "bg-red-100 text-red-700";

      case "Cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };


  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="max-w-5xl mx-auto">
        {/* Heading */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2.5">
              <span className="p-2 bg-blue-600 text-white rounded-lg">
                <Plane className="w-5 h-5" />
              </span>
              <span>Live Flight Status</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Track real-time departures, delays, boarding updates, and arrivals.
            </p>
          </div>
          <span className="inline-flex items-center text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full w-fit">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Auto-refreshes every 30s
          </span>
        </div>

        {/* Search Box */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Quick Select Flight
              </label>
              <select
                value={flightId}
                onChange={(e) => {
                  const chosen = e.target.value;
                  setFlightId(chosen);
                  if (chosen) addFlightToTracking(chosen);
                }}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm bg-white outline-none focus:border-blue-500"
              >
                <option value="">-- Choose a flight to track --</option>
                {availableFlights.map((f: any) => (
                  <option key={f.id || f._id} value={f.id || f._id}>
                    {f.flightName} ({f.from} → {f.to})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Or Enter Flight ID
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={flightId}
                  onChange={(e) => setFlightId(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      trackFlight();
                    }
                  }}
                  placeholder="Enter Flight ID"
                  className="flex-1 border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
                <button
                  onClick={trackFlight}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg disabled:opacity-50 whitespace-nowrap transition-colors"
                >
                  {loading ? "Tracking..." : "Track Flight"}
                </button>
              </div>
            </div>
          </div>

          {/* Notification Section */}
          <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {notificationsEnabled ? (
                <BellRing className="w-5 h-5 text-emerald-600 mt-0.5" />
              ) : (
                <Bell className="w-5 h-5 text-gray-500 mt-0.5" />
              )}
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Browser Flight Alerts
                </p>
                <p className="text-xs text-gray-500">
                  Receive instant notifications on delays, boarding, and landing updates.
                </p>
              </div>
            </div>

            <button
              onClick={enableNotifications}
              disabled={notificationsEnabled}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg disabled:opacity-60 transition-colors w-fit"
            >
              {notificationsEnabled
                ? "Notifications Enabled"
                : "Enable Notifications"}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center mb-6">
            <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mx-auto mb-2" />
            <p className="text-sm text-gray-600">Fetching latest flight status...</p>
          </div>
        )}

        {/* Tracked Flights */}
        {flightStatuses.length > 0 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                Tracked Flights
              </h2>
              <span className="text-xs font-medium text-gray-500">
                {flightStatuses.length} Flight{flightStatuses.length > 1 ? "s" : ""}
              </span>
            </div>

            {flightStatuses.map((flight) => (
              <div
                key={flight.flightId}
                className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
              >
                {/* Header */}
                <div className="p-5 border-b border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {flight.flightName}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5 font-mono">
                        Flight ID: {flight.flightId}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3.5 py-1.5 rounded-full font-semibold text-xs ${getStatusBackground(
                          flight.status
                        )}`}
                      >
                        {flight.status}
                      </span>
                      <button
                        onClick={() => removeFlight(flight.flightId)}
                        title="Stop tracking"
                        className="text-gray-400 hover:text-red-600 p-1 rounded transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Reason */}
                <div className="px-5 py-3.5 bg-slate-50 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status Details
                    </span>
                    <p className="text-sm text-gray-800 mt-0.5">{flight.reason}</p>
                  </div>
                </div>

                {/* Timings */}
                <div className="p-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Departure */}
                    <div className="border border-gray-200 rounded-lg p-4 bg-white">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                        Departure
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Scheduled</p>
                          <p className="font-semibold text-sm text-gray-900 mt-0.5">
                            {flight.departureTime || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Estimated</p>
                          <p className="font-semibold text-sm text-blue-700 mt-0.5">
                            {flight.estimatedDepartureTime || "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Arrival */}
                    <div className="border border-gray-200 rounded-lg p-4 bg-white">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                        Arrival
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Scheduled</p>
                          <p className="font-semibold text-sm text-gray-900 mt-0.5">
                            {flight.arrivalTime || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Estimated</p>
                          <p className="font-semibold text-sm text-blue-700 mt-0.5">
                            {flight.estimatedArrivalTime || "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Last Updated */}
                <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    Last Updated:{" "}
                    {flight.lastUpdated
                      ? new Date(flight.lastUpdated).toLocaleString("en-IN")
                      : "N/A"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && flightStatuses.length === 0 && (
          <div className="bg-white rounded-xl border border-dashed border-gray-300 p-10 text-center">
            <Plane className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-700">
              No flights are currently being tracked
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Select a flight from the dropdown or enter a Flight ID above to monitor live updates.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}