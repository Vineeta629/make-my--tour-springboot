import React, { useEffect, useState } from "react";
import { getFlightSeats } from "@/api";
import { Plane, Check, X, ShieldAlert, Sparkles, AlertCircle } from "lucide-react";

export interface FlightSeatItem {
  seatNumber: string;
  type: "STANDARD" | "PREMIUM" | "EXTRA_LEGROOM";
  additionalPrice: number;
  isBooked?: boolean;
  booked?: boolean;
  bookedByUserId?: string;
}

interface FlightSeatMapProps {
  flightId: string;
  ticketQuantity: number;
  selectedSeats: string[];
  onSeatsChange: (selected: string[], totalSurcharge: number) => void;
  preferredSeatType?: string;
}

export default function FlightSeatMap({
  flightId,
  ticketQuantity,
  selectedSeats,
  onSeatsChange,
  preferredSeatType,
}: FlightSeatMapProps) {
  const [seats, setSeats] = useState<FlightSeatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!flightId) return;
    setLoading(true);
    getFlightSeats(flightId)
      .then((data) => {
        setSeats(data || []);
      })
      .catch((err) => {
        console.error("Failed to load flight seats:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [flightId]);

  // Group seats by row
  const rowsMap: { [row: number]: FlightSeatItem[] } = {};
  seats.forEach((seat) => {
    const rowNum = parseInt(seat.seatNumber);
    if (!rowsMap[rowNum]) rowsMap[rowNum] = [];
    rowsMap[rowNum].push(seat);
  });

  const rowNumbers = Object.keys(rowsMap)
    .map(Number)
    .sort((a, b) => a - b);

  useEffect(() => {
    if (selectedSeats.length > ticketQuantity && seats.length > 0) {
      const trimmed = selectedSeats.slice(0, ticketQuantity);
      onSeatsChange(trimmed, calculateSurcharge(trimmed));
    }
  }, [ticketQuantity, seats]);

  const isSeatBooked = (seat: FlightSeatItem) => Boolean(seat.isBooked || seat.booked);

  const isPreferredMatch = (seat: FlightSeatItem) => {
    if (!preferredSeatType || preferredSeatType === "ANY") return false;
    const col = seat.seatNumber.slice(-1).toUpperCase();
    if (preferredSeatType === "WINDOW") return col === "A" || col === "F";
    if (preferredSeatType === "AISLE") return col === "C" || col === "D";
    if (preferredSeatType === "EXTRA_LEGROOM") return seat.type === "EXTRA_LEGROOM";
    if (preferredSeatType === "FRONT") return parseInt(seat.seatNumber) <= 3;
    return false;
  };

  const handleSeatClick = (seat: FlightSeatItem) => {
    if (isSeatBooked(seat)) return;
    setAlertMsg(null);

    const isAlreadySelected = selectedSeats.includes(seat.seatNumber);

    if (isAlreadySelected) {
      const updated = selectedSeats.filter((s) => s !== seat.seatNumber);
      const surcharge = calculateSurcharge(updated);
      onSeatsChange(updated, surcharge);
    } else {
      if (selectedSeats.length >= ticketQuantity) {
        setAlertMsg(
          `You have already selected ${ticketQuantity} seat(s) for your tickets. Deselect a seat to choose a different one.`
        );
        return;
      }
      const updated = [...selectedSeats, seat.seatNumber];
      const surcharge = calculateSurcharge(updated);
      onSeatsChange(updated, surcharge);
    }
  };

  const calculateSurcharge = (seatNumbers: string[]) => {
    return seatNumbers.reduce((acc, seatNum) => {
      const seatObj = seats.find((s) => s.seatNumber === seatNum);
      return acc + (seatObj ? seatObj.additionalPrice : 0);
    }, 0);
  };

  const currentSurcharge = calculateSurcharge(selectedSeats);

  if (loading) {
    return (
      <div className="p-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
        <Plane className="w-8 h-8 text-blue-500 animate-pulse mx-auto mb-2" />
        <p className="text-sm text-gray-500">Loading flight cabin seat map...</p>
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-xl p-5 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b pb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center">
            <Plane className="w-5 h-5 mr-2 text-blue-600" />
            Interactive Seat Selection
          </h3>
          <p className="text-xs text-gray-500">
            Select {ticketQuantity} seat{ticketQuantity > 1 ? "s" : ""} for your booking
            {preferredSeatType && preferredSeatType !== "ANY" && (
              <span className="ml-2 inline-flex items-center text-blue-600 font-medium">
                <Sparkles className="w-3 h-3 mr-1" />
                Preference: {preferredSeatType}
              </span>
            )}
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-gray-500">Selected Seats: </span>
          <span className="font-bold text-gray-900">
            {selectedSeats.length > 0 ? selectedSeats.join(", ") : "None"}
          </span>
          <span className="text-xs text-gray-500 ml-1">
            ({selectedSeats.length}/{ticketQuantity})
          </span>
          {currentSurcharge > 0 && (
            <p className="text-xs font-semibold text-purple-700">
              Seat Fee: +₹{currentSurcharge.toLocaleString("en-IN")}
            </p>
          )}
        </div>
      </div>

      {alertMsg && (
        <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-lg flex items-center">
          <AlertCircle className="w-4 h-4 mr-1.5 flex-shrink-0 text-amber-600" />
          <span>{alertMsg}</span>
        </div>
      )}

      {/* Seat Map Legend */}
      <div className="flex flex-wrap gap-4 text-xs bg-gray-50 p-3 rounded-lg border">
        <div className="flex items-center space-x-1.5">
          <div className="w-5 h-5 border border-gray-400 bg-white rounded flex items-center justify-center text-[10px] font-medium text-gray-700">
            S
          </div>
          <span className="text-gray-600">Standard (Free)</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <div className="w-5 h-5 border border-amber-400 bg-amber-50 rounded flex items-center justify-center text-[10px] font-bold text-amber-700">
            +₹
          </div>
          <span className="text-gray-600">Extra Legroom (+₹450)</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <div className="w-5 h-5 border border-purple-500 bg-purple-50 rounded flex items-center justify-center text-[10px] font-bold text-purple-700">
            ★
          </div>
          <span className="text-gray-600">Premium Front (+₹850)</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <div className="w-5 h-5 bg-green-600 rounded flex items-center justify-center text-white">
            <Check className="w-3 h-3" />
          </div>
          <span className="text-gray-900 font-semibold">Selected</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <div className="w-5 h-5 bg-gray-300 rounded flex items-center justify-center text-gray-500">
            <X className="w-3 h-3" />
          </div>
          <span className="text-gray-400">Booked</span>
        </div>
      </div>

      {/* Airplane Fuselage View */}
      <div className="max-w-md mx-auto border-2 border-gray-200 rounded-3xl p-4 bg-gray-50/50 shadow-inner">
        {/* Cockpit Front indicator */}
        <div className="text-center py-1.5 mb-4 bg-gray-200 rounded-t-full text-[11px] font-bold uppercase tracking-wider text-gray-600">
          Front / Cockpit
        </div>

        {/* Seat Column Headers */}
        <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-gray-500 mb-2">
          <span>A</span>
          <span>B</span>
          <span>C</span>
          <span className="text-gray-300">|</span>
          <span>D</span>
          <span>E</span>
          <span>F</span>
        </div>

        {/* Rows */}
        <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
          {rowNumbers.map((rowNum) => {
            const rowSeats = rowsMap[rowNum] || [];
            const seatA = rowSeats.find((s) => s.seatNumber.endsWith("A"));
            const seatB = rowSeats.find((s) => s.seatNumber.endsWith("B"));
            const seatC = rowSeats.find((s) => s.seatNumber.endsWith("C"));
            const seatD = rowSeats.find((s) => s.seatNumber.endsWith("D"));
            const seatE = rowSeats.find((s) => s.seatNumber.endsWith("E"));
            const seatF = rowSeats.find((s) => s.seatNumber.endsWith("F"));

            const renderSeatButton = (seat?: FlightSeatItem) => {
              if (!seat) return <div className="w-8 h-8" />;

              const booked = isSeatBooked(seat);
              const isSelected = selectedSeats.includes(seat.seatNumber);
              const preferred = !booked && !isSelected && isPreferredMatch(seat);
              let btnClass = "border bg-white text-gray-800 hover:border-blue-500";

              if (booked) {
                btnClass = "bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed";
              } else if (isSelected) {
                btnClass = "bg-green-600 border-green-700 text-white shadow-md font-bold";
              } else if (seat.type === "PREMIUM") {
                btnClass = "bg-purple-50 border-purple-400 text-purple-900 hover:bg-purple-100 font-semibold";
              } else if (seat.type === "EXTRA_LEGROOM") {
                btnClass = "bg-amber-50 border-amber-400 text-amber-900 hover:bg-amber-100 font-semibold";
              }

              if (preferred) {
                btnClass += " ring-2 ring-blue-400 ring-offset-1";
              }

              return (
                <button
                  type="button"
                  key={seat.seatNumber}
                  disabled={booked}
                  onClick={() => handleSeatClick(seat)}
                  title={`${seat.seatNumber} - ${seat.type} (${
                    seat.additionalPrice > 0 ? `+₹${seat.additionalPrice}` : "Free"
                  })${preferred ? " • Matches Preference" : ""}${booked ? " - Booked" : ""}`}
                  className={`w-8 h-8 rounded-md text-[11px] flex items-center justify-center transition-all ${btnClass}`}
                >
                  {isSelected ? (
                    <Check className="w-3.5 h-3.5 text-white" />
                  ) : booked ? (
                    <X className="w-3.5 h-3.5 text-gray-400" />
                  ) : (
                    seat.seatNumber.replace(/\d+/, "")
                  )}
                </button>
              );
            };

            return (
              <div key={rowNum} className="grid grid-cols-7 gap-1 items-center">
                {renderSeatButton(seatA)}
                {renderSeatButton(seatB)}
                {renderSeatButton(seatC)}
                <span className="text-[10px] text-gray-400 font-mono text-center select-none">
                  {rowNum}
                </span>
                {renderSeatButton(seatD)}
                {renderSeatButton(seatE)}
                {renderSeatButton(seatF)}
              </div>
            );
          })}
        </div>

        <div className="text-center py-1 mt-4 bg-gray-200 rounded-b-lg text-[10px] text-gray-500 font-semibold">
          Rear Cabin / Restrooms
        </div>
      </div>
    </div>
  );
}
