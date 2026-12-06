import React, { useEffect, useState } from "react";
import { getHotelRooms } from "@/api";
import { Home, Users, Check, Sparkles, Bed, Wifi, Coffee, AlertCircle } from "lucide-react";

export interface RoomTypeItem {
  typeId: string;
  typeName: string;
  description: string;
  priceDifference: number;
  capacity: string;
  imageUrl?: string;
  availableCount: number;
  amenities: string[];
}

interface HotelRoomGridProps {
  hotelId: string;
  selectedRoomTypeId: string;
  onSelectRoomType: (roomType: RoomTypeItem) => void;
  preferredRoomType?: string;
}

export default function HotelRoomGrid({
  hotelId,
  selectedRoomTypeId,
  onSelectRoomType,
  preferredRoomType,
}: HotelRoomGridProps) {
  const [roomTypes, setRoomTypes] = useState<RoomTypeItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hotelId) return;
    setLoading(true);
    getHotelRooms(hotelId)
      .then((data) => {
        setRoomTypes(data || []);
        // Pre-select if not selected
        if (data && data.length > 0 && !selectedRoomTypeId) {
          onSelectRoomType(data[0]);
        }
      })
      .catch((err) => {
        console.error("Failed to load hotel room types:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [hotelId]);

  if (loading) {
    return (
      <div className="p-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
        <Home className="w-8 h-8 text-green-500 animate-pulse mx-auto mb-2" />
        <p className="text-sm text-gray-500">Loading hotel room categories & upgrade options...</p>
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-xl p-5 space-y-4 shadow-sm">
      <div className="flex justify-between items-center border-b pb-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center">
            <Bed className="w-5 h-5 mr-2 text-green-600" />
            Select Room Category
          </h3>
          <p className="text-xs text-gray-500">
            Choose your preferred room type with exclusive features and upgrade pricing
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roomTypes.map((room) => {
          const isSelected = selectedRoomTypeId === room.typeId;
          const matchesPref =
            preferredRoomType &&
            (room.typeName.toLowerCase().includes(preferredRoomType.toLowerCase()) ||
              room.typeId.toLowerCase().includes(preferredRoomType.toLowerCase()));

          return (
            <div
              key={room.typeId}
              onClick={() => onSelectRoomType(room)}
              className={`border-2 rounded-xl overflow-hidden cursor-pointer transition-all flex flex-col justify-between ${
                isSelected
                  ? "border-green-600 bg-green-50/20 shadow-md ring-2 ring-green-600/20"
                  : "border-gray-200 hover:border-gray-300 bg-white"
              }`}
            >
              {/* Room Image preview */}
              <div className="relative h-40 w-full overflow-hidden bg-gray-100">
                <img
                  src={
                    room.imageUrl ||
                    "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800"
                  }
                  alt={room.typeName}
                  className="w-full h-full object-cover transition-transform hover:scale-105"
                  onError={(e: any) => {
                    e.target.src =
                      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800";
                  }}
                />
                {matchesPref && (
                  <span className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center shadow">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Matches Preference
                  </span>
                )}
                <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded flex items-center">
                  <Users className="w-3 h-3 mr-1" />
                  {room.capacity}
                </span>
              </div>

              {/* Room Details */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-bold text-gray-900 text-base">{room.typeName}</h4>
                    {isSelected && (
                      <span className="bg-green-600 text-white p-1 rounded-full">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{room.description}</p>
                </div>

                {/* Amenities pills */}
                {room.amenities && room.amenities.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {room.amenities.slice(0, 4).map((amenity, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md font-medium"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                )}

                {/* Pricing and Action */}
                <div className="border-t pt-3 flex justify-between items-center mt-2">
                  <div>
                    {room.priceDifference > 0 ? (
                      <div>
                        <span className="text-xs text-gray-500">Upgrade Price</span>
                        <p className="font-bold text-sm text-purple-700">
                          +₹{room.priceDifference.toLocaleString("en-IN")}{" "}
                          <span className="text-[10px] font-normal text-gray-500">/ night</span>
                        </p>
                      </div>
                    ) : (
                      <span className="inline-block px-2 py-1 rounded bg-green-100 text-green-800 text-xs font-semibold">
                        Base Room Included
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all ${
                      isSelected
                        ? "bg-green-600 text-white shadow"
                        : "border border-gray-300 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {isSelected ? "Selected" : "Choose"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
