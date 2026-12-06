import { useRouter } from "next/router";
import {
  Star,
  MapPin,
  School as Pool,
  UtensilsCrossed,
  Wine,
  Power,
  ChevronRight,
  Camera,
  Image,
  CreditCard,
  Ticket,
  Plane,
  Home,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  gethotel,
  handlehotelbooking,
  createPriceFreeze,
  getPriceFreeze,
  getReviewSummary,
} from "@/api";
interface Hotel {
  id: string; // Unique identifier for the hotel
  hotelName: string; // Name of the hotel
  location: string; // Location of the hotel
  pricePerNight: number; // Price per night
  availableRooms: number; // Number of available rooms
  amenities: string; // Amenities provided (comma-separated string or change to string[])
}
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDispatch, useSelector } from "react-redux";
import SignupDialog from "@/components/SignupDialog";
import Loader from "@/components/Loader";
import { setUser } from "@/store";
import HotelRoomGrid, { RoomTypeItem } from "@/components/HotelRoomGrid";
import ReviewsSection from "@/components/ReviewsSection";
const BookHotelPage = () => {
  const [quantity, setQuantity] = useState(1);
  const router = useRouter();
  const { id } = router.query; // Access the hotel ID from the URL
  const [hotels, sethotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useSelector((state: any) => state.user.user);
  const [open, setopem] = useState(false);
  const [priceFreeze, setPriceFreeze] = useState<any>(null);
  const [freezeLoading, setFreezeLoading] = useState(false);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomTypeItem | null>(null);
  const [reviewSummary, setReviewSummary] = useState<{ averageRating: number; totalCount: number }>({
    averageRating: 0,
    totalCount: 0,
  });
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const dispatch = useDispatch();
  useEffect(() => {
  if (!id) return;

  const fetchhotels = async () => {
    try {
      const data = await gethotel();

      const filteredData = data.filter(
        (hotel: any) => hotel.id === id
      );

      sethotels(filteredData);

      if (filteredData.length > 0) {
        const revSum = await getReviewSummary("HOTEL", filteredData[0].id).catch(() => null);
        if (revSum) {
          setReviewSummary({
            averageRating: revSum.averageRating || 0,
            totalCount: revSum.totalCount || 0,
          });
        }
      }

      if (user?.id && filteredData.length > 0) {
        const freeze = await getPriceFreeze(
          user.id,
          "HOTEL",
          filteredData[0].id
        );

        setPriceFreeze(freeze?.lockedPrice != null ? freeze : null);
      } else {
        setPriceFreeze(null);
      }
    } catch (error) {
      console.error(
        "Error fetching hotels or price freeze:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  fetchhotels();
}, [id, user?.id]);

  if (loading) {
    return <Loader />;
  }
  if (!hotels || hotels.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center max-w-md shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Hotel Not Found</h2>
          <p className="text-sm text-gray-600 mb-4">
            No hotel data is available for the requested ID.
          </p>
          <Button onClick={() => router.push("/")} className="bg-blue-600 text-white">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }
  const hotel = hotels[0];
  const hotelData = {
    name: "Magnum Resorts- Near Candolim Beach",
    rating: 3,
    maxRating: 5,
    propertyPhotos: 91,
    guestPhotos: 386,
    description:
      "One of the best hotels in North Goa, operating since 2001 catering to international and domestic individual and group travelers.",
    amenities: [
      { icon: <Pool className="w-5 h-5" />, name: "Swimming Pool" },
      { icon: <UtensilsCrossed className="w-5 h-5" />, name: "Restaurant" },
      { icon: <Wine className="w-5 h-5" />, name: "Bar" },
      { icon: <Power className="w-5 h-5" />, name: "Power Backup" },
    ],
    room: {
      type: "Standard Room",
      capacity: "Fits 2 Adults",
      features: [
        "No meals included",
        "10% off on food & beverage services",
        "Complimentary welcome drinks on arrival",
        "Non-Refundable",
      ],
      originalPrice: 8999,
      discountedPrice: 664,
      taxes: 527,
    },
    location: {
      area: "Candolim",
      distance: "7 minutes walk to Candolim Beach",
    },
    reviews: {
      rating: 3.8,
      count: 784,
      text: "Very Good",
    },
  };
  const maxRoomsAllowed = selectedRoomType
    ? Math.min(hotel.availableRooms, Math.max(1, selectedRoomType.availableCount))
    : hotel.availableRooms;

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const value = Number.parseInt(e.target.value);
    setQuantity(
      isNaN(value) ? 1 : Math.max(1, Math.min(value, maxRoomsAllowed))
    );
  };

  const effectivePrice = priceFreeze?.lockedPrice ?? hotel?.pricePerNight;
  const roomUpgradeDifferential = (selectedRoomType?.priceDifference || 0) * quantity;
  const totalPrice = (effectivePrice ?? 0) * quantity;

  const totalTaxes = hotelData?.room.taxes * quantity;
  const totalDiscounts = 0;
  const grandTotal = Math.max(0, totalPrice + totalTaxes - totalDiscounts + roomUpgradeDifferential);
  const handleFreezePrice = async () => {
  if (!user?.id) {
    alert("Please log in to freeze the price.");
    return;
  }

  if (!hotel?.id) {
    alert("Hotel details are not available.");
    return;
  }

  try {
    setFreezeLoading(true);

    const freeze = await createPriceFreeze(
      user.id,
      "HOTEL",
      hotel.id,
      hotel.pricePerNight,
      15
    );

    setPriceFreeze(freeze);
    alert("Hotel price frozen for 15 minutes!");
  } catch (error: any) {
    console.error("Hotel price freeze error:", error);
    alert(
      error?.response?.data?.message ||
      "Unable to freeze hotel price. Please try again."
    );
  } finally {
    setFreezeLoading(false);
  }
};
  const handlebooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      alert("Please log in to continue booking.");
      return;
    }
    if (!hotel?.id) {
      alert("Hotel details not found. Please refresh and try again.");
      return;
    }
    try {
      setBookingInProgress(true);
      const data = await handlehotelbooking(
        user.id,
        hotel.id,
        quantity,
        grandTotal,
        selectedRoomType?.typeId || "STD"
      );
      const updateuser = {
        ...user,
        bookings: [...(user.bookings || []), data],
      };
      dispatch(setUser(updateuser));
      setopem(false);
      setQuantity(1);
      router.push("/profile");
    } catch (error: any) {
      console.error("Hotel booking failed:", error);
      alert(typeof error === "string" ? error : error?.message || "Hotel booking failed");
    } finally {
      setBookingInProgress(false);
    }
  };
  const HotelContent = () => (
    <DialogContent className="sm:max-w-[600px] bg-white max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="text-2xl font-bold flex items-center">
          <Home className="w-6 h-6 mr-2" />
          Hotel Booking Details
        </DialogTitle>
      </DialogHeader>
      <div className="grid gap-6 mt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Hotel Name */}
          <div className="space-y-2">
            <Label htmlFor="hotelName" className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              Hotel Name
            </Label>
            <Input id="hotelName" value={hotel.hotelName} readOnly />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location" className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              Location
            </Label>
            <Input id="location" value={hotel.location} readOnly />
          </div>
          {/* Price Per Night */}
          <div className="space-y-2">
            <Label htmlFor="pricePerNight" className="flex items-center">
              <Ticket className="w-4 h-4 mr-2" />
              Price Per Night
            </Label>
            <Input
              id="pricePerNight"
              value={`₹ ${hotel.pricePerNight}`}
              readOnly
            />
          </div>

          {/* Available Rooms */}
          <div className="space-y-2">
            <Label htmlFor="availableRooms" className="flex items-center">
              <Ticket className="w-4 h-4 mr-2" />
              Available Rooms
            </Label>
            <Input id="availableRooms" value={hotel.availableRooms} readOnly />
          </div>

          {/* Number of Rooms to Book */}
          <div className="space-y-2">
            <Label htmlFor="quantity" className="flex items-center">
              <Ticket className="w-4 h-4 mr-2" />
              Number of Rooms to Book
            </Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={hotel.availableRooms}
              value={quantity}
              onChange={handleQuantityChange}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="roomType" className="flex items-center">
              <Home className="w-4 h-4 mr-2" />
              Selected Room Category
            </Label>
            <Input
              id="roomType"
              value={selectedRoomType ? `${selectedRoomType.typeName} (${selectedRoomType.capacity})` : "Standard Room"}
              readOnly
              className="bg-gray-50 font-semibold"
            />
          </div>
        </div>
        <div className="bg-gray-100 rounded-lg p-4">
          <h3 className="text-lg font-bold mb-4 flex items-center">
            <CreditCard className="w-5 h-5 mr-2" />
            Fare Summary
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Base Fare</span>
              <span className="font-medium">
                ₹ {totalPrice.toLocaleString()}
              </span>
            </div>
            {roomUpgradeDifferential > 0 && (
              <div className="flex justify-between items-center text-purple-700">
                <span className="font-medium">Room Upgrade ({selectedRoomType?.typeName})</span>
                <span className="font-semibold">+ ₹ {roomUpgradeDifferential.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Taxes and Extracharges</span>
              <span className="font-medium">
                ₹ {totalTaxes.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center text-green-600">
              <span className="font-medium">Discounts</span>
              <span className="font-medium">
                - ₹ {Math.abs(totalDiscounts).toLocaleString()}
              </span>
            </div>
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-lg">Total Amount</span>
                <span className="font-bold text-lg">
                  ₹ {grandTotal.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 mb-4 border border-blue-200 rounded-lg p-4">
  <h3 className="font-semibold text-blue-700">
    🔒 Lock This Hotel Price
  </h3>

  {priceFreeze ? (
    <p className="text-sm text-green-600 mt-2">
      Price locked at ₹{" "}
      {priceFreeze.lockedPrice.toLocaleString("en-IN")}
    </p>
  ) : (
    <>
      <p className="text-sm text-gray-600 mt-2">
        Freeze the current hotel price for 15 minutes.
      </p>

      <Button
        className="w-full mt-3 bg-blue-600 text-white"
        onClick={handleFreezePrice}
        disabled={freezeLoading}
      >
        {freezeLoading
          ? "Freezing Price..."
          : "Freeze Price for 15 Minutes"}
      </Button>
    </>
  )}
</div>
      <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5" onClick={handlebooking} disabled={bookingInProgress}>
        {bookingInProgress ? "Processing Booking..." : "Proceed to Payment"}
      </Button>
    </DialogContent>
  );
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center space-x-2 text-sm">
            <a href="/" className="text-blue-500">
              Home
            </a>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <a href="/" className="text-blue-500">
              {hotel?.location}
            </a>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">{hotel?.hotelName}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Hotel Title & Rating */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">{hotel.hotelName}</h1>
              <div className="flex items-center space-x-1">
                {[...Array(hotelData.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-5 h-5 text-yellow-400 fill-current"
                  />
                ))}
                {[...Array(hotelData.maxRating - hotelData.rating)].map(
                  (_, i) => (
                    <Star key={i} className="w-5 h-5 text-gray-300" />
                  )
                )}
              </div>
            </div>

            {/* Image Gallery */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="col-span-2 relative group cursor-pointer">
                <img
                  src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800"
                  alt="Hotel Main"
                  className="w-full h-80 object-cover rounded-lg"
                />
                <div className="absolute bottom-4 left-4 bg-white/90 px-3 py-1 rounded-full flex items-center space-x-1">
                  <Camera className="w-4 h-4" />
                  <span className="text-sm">
                    +{hotelData.propertyPhotos} Property Photos
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="relative group cursor-pointer">
                  <img
                    src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800"
                    alt="Hotel Room"
                    className="w-full h-[152px] object-cover rounded-lg"
                  />
                </div>
                <div className="relative group cursor-pointer">
                  <img
                    src="https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800"
                    alt="Hotel Amenity"
                    className="w-full h-[152px] object-cover rounded-lg"
                  />
                  <div className="absolute bottom-4 left-4 bg-white/90 px-3 py-1 rounded-full flex items-center space-x-1">
                    <Image className="w-4 h-4" />
                    <span className="text-sm">
                      +{hotelData.guestPhotos} Guest Photos
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
              <h2 className="text-base font-bold text-gray-900 mb-2">About {hotel.hotelName}</h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Located in {hotel.location}, {hotel.hotelName} offers comfortable stays with curated hospitality and key amenities: {hotel.amenities || "Essential traveler facilities"}.
              </p>
            </div>

            {/* Amenities */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Amenities</h2>
              <div className="flex flex-wrap gap-6">
                {hotelData.amenities.map((amenity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-2 text-gray-600"
                  >
                    {amenity.icon}
                    <span>{amenity.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Task 4: Interactive Room Category Selection Grid */}
            {hotel?.id && (
              <div className="mb-8">
                <HotelRoomGrid
                  hotelId={hotel.id}
                  selectedRoomTypeId={selectedRoomType?.typeId || ""}
                  onSelectRoomType={(rt) => {
                    setSelectedRoomType(rt);
                    if (rt.availableCount > 0 && quantity > rt.availableCount) {
                      setQuantity(rt.availableCount);
                    }
                  }}
                  preferredRoomType={user?.preferences?.roomPreference}
                />
              </div>
            )}

            {/* Task 5: Reviews and Ratings */}
            {hotel?.id && (
              <div className="mb-8">
                <ReviewsSection
                  targetType="HOTEL"
                  targetId={hotel.id}
                  targetName={hotel.hotelName}
                />
              </div>
            )}
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-semibold">
                  {selectedRoomType ? selectedRoomType.typeName : hotelData.room.type}
                </h3>
              </div>
              <p className="text-gray-600 mb-4">
                {selectedRoomType ? selectedRoomType.capacity : hotelData.room.capacity}
              </p>

              <ul className="space-y-3 mb-6">
                {(selectedRoomType?.amenities?.length ? selectedRoomType.amenities : hotelData.room.features).map((feature, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">{feature}</span>
                  </li>
                ))}
              </ul>
              <div className="mb-6">
                {/* Price Per Night */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-800 font-semibold">
                    Base Room Rate:
                  </span>
                  <span className="text-lg font-medium text-gray-800">
                    ₹ {totalPrice}
                  </span>
                </div>

                {roomUpgradeDifferential > 0 && (
                  <div className="flex items-center justify-between mb-2 text-purple-700">
                    <span className="font-semibold">
                      Room Upgrade ({selectedRoomType?.typeName}):
                    </span>
                    <span className="text-base font-bold">
                      + ₹ {roomUpgradeDifferential.toLocaleString()}
                    </span>
                  </div>
                )}

                {/* Available Rooms */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-800 font-semibold">
                    Available Rooms:
                  </span>
                  <span className="text-lg font-medium text-gray-800">
                    {hotel.availableRooms}
                  </span>
                </div>

                {/* Amenities */}
                <div>
                  <h4 className="text-gray-800 font-semibold mb-2">
                    Amenities:
                  </h4>
                  <p className="text-gray-600">{hotel.amenities}</p>
                </div>
              </div>
              <div className="space-y-1.5 mb-6 border-t pt-4">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Includes taxes &amp; fees</span>
                  <span>₹ {totalTaxes.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex items-center justify-between text-2xl font-bold text-gray-900">
                  <span>Total</span>
                  <span>₹ {grandTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>
              <Dialog open={open} onOpenChange={setopem}>
                <DialogTrigger asChild>
                  <button className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors">
                    BOOK THIS NOW
                  </button>
                </DialogTrigger>
                {user ? (
                  <HotelContent />
                ) : (
                  <DialogContent className="bg-white">
                    <DialogHeader>
                      <DialogTitle>Login Required</DialogTitle>
                    </DialogHeader>
                    <p>Please log in to continue with your booking.</p>
                    <SignupDialog
                      trigger={
                        <Button className="w-full">Log In / Sign Up</Button>
                      }
                    />
                  </DialogContent>
                )}
              </Dialog>
            </div>

            {/* Rating Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-blue-600 text-white text-2xl font-bold w-14 h-14 rounded-lg flex items-center justify-center">
                    {reviewSummary.averageRating > 0 ? reviewSummary.averageRating.toFixed(1) : "—"}
                  </div>
                  <div>
                    <div className="font-semibold text-base text-gray-900">
                      {reviewSummary.totalCount > 0 ? "Guest Rating" : "No Reviews Yet"}
                    </div>
                    <div className="text-sm text-gray-500">
                      ({reviewSummary.totalCount} verified review{reviewSummary.totalCount === 1 ? "" : "s"})
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Location Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Location</span>
                  <h3 className="font-semibold text-base text-gray-900 mt-0.5 flex items-center">
                    <MapPin className="w-4 h-4 mr-1.5 text-red-500" />
                    {hotel.location}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookHotelPage;