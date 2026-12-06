import { useRouter } from "next/router";

import {
  Plane,
  Luggage,
  Clock,
  Calendar,
  MapPin,
  Gift,
  CreditCard,
  AlertCircle,
  ChevronRight,
  Star,
  Info,
  ArrowRight,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  getflight,
  handleflightbooking,
  createPriceFreeze,
  getPriceFreeze,
} from "@/api";
import { useDispatch, useSelector } from "react-redux";
interface Flight {
  id: string; // Unique identifier for the flight
  flightName: string; // Name of the flight
  from: string; // Departure location
  to: string; // Arrival location
  departureTime: string; // Departure time (ISO 8601 string recommended)
  arrivalTime: string; // Arrival time (ISO 8601 string recommended)
  price: number; // Price of the flight
  availableSeats: number; // Number of available seats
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
import { Users, Ticket } from "lucide-react";
import SignupDialog from "@/components/SignupDialog";
import Loader from "@/components/Loader";
import { setUser } from "@/store";
import FlightSeatMap from "@/components/FlightSeatMap";
import ReviewsSection from "@/components/ReviewsSection";
const BookFlightPage = () => {
  const router = useRouter();
  const { id, passengers } = router.query;
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const lastSyncedQueryRef = useRef<string>("");
  const [open, setopem] = useState(false);
  const user = useSelector((state: any) => state.user.user);
  const [priceFreeze, setPriceFreeze] = useState<any>(null);
  const [freezeLoading, setFreezeLoading] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [seatSurcharge, setSeatSurcharge] = useState(0);
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [selectedPromoCode, setSelectedPromoCode] = useState("");
  const dispatch = useDispatch();
  useEffect(() => {
  if (!id) return;

  const fetchFlights = async () => {
    try {
      const data = await getflight();
      const filteredData = data.filter((flight: any) => flight.id === id);

      setFlights(filteredData);

      // Check existing price freeze
      if (user?.id && filteredData.length > 0) {
        const freeze = await getPriceFreeze(
          user.id,
          "FLIGHT",
          filteredData[0].id
        );

        setPriceFreeze(freeze?.lockedPrice != null ? freeze : null);
      } else {
        setPriceFreeze(null);
      }
    } catch (error) {
      console.error("Error fetching flights or price freeze:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchFlights();
}, [id, user?.id]);

  useEffect(() => {
    if (!router.isReady || flights.length === 0) return;
    const raw = Array.isArray(passengers) ? passengers[0] : passengers;
    const queryKey = `${id ?? ""}:${raw ?? ""}`;
    if (lastSyncedQueryRef.current === queryKey) return;
    lastSyncedQueryRef.current = queryKey;

    const parsed = Number.parseInt(String(raw || "1"), 10);
    if (!isNaN(parsed) && parsed >= 1) {
      const maxSeats = Math.max(1, flights[0].availableSeats || 1);
      setQuantity(Math.min(parsed, maxSeats));
    }
  }, [router.isReady, id, passengers, flights]);

  if (loading) {
    return <Loader />;
  }
  if (flights.length === 0) {
    return <div>No flight data available for this ID.</div>;
  }
  const handleFreezePrice = async () => {
  if (!user?.id) {
    alert("Please log in to freeze the price.");
    return;
  }

  if (!flight?.id) {
    alert("Flight details are not available.");
    return;
  }

  try {
    setFreezeLoading(true);

    const freeze = await createPriceFreeze(
      user.id,
      "FLIGHT",
      flight.id,
      flight.price,
      15
    );

    setPriceFreeze(freeze);
    alert("Flight price frozen for 15 minutes!");
  } catch (error: any) {
    console.error("Price freeze error:", error);

    alert(
      error?.response?.data?.message ||
      "Unable to freeze price. Please try again."
    );
  } finally {
    setFreezeLoading(false);
  }
};
  const flight = flights[0];
  const flightDetails = {
    from: "Bengaluru",
    to: "New Delhi",
    date: "Thursday, Jan 16",
    flightNo: "IX 2747",
    aircraft: "Airbus A320",
    airline: "Air India Express",
    departureTime: "17:55",
    arrivalTime: "20:55",
    duration: "3h 0m",
    departureTerminal: "Bengaluru International Airport, Terminal T2",
    arrivalTerminal: "Indira Gandhi International Airport, Terminal T3",
    cabinBaggage: "7 Kgs / Adult",
    checkInBaggage: "15 Kgs (1 piece only) / Adult",
  };

  const fareSummary = {
    baseFare: 6124,
    taxes: 1374,
    otherServices: 249,
    discounts: -250,
    total: 7497,
  };

  const promoOffers = [
    {
      code: "MMTSECURE",
      description:
        "Get an instant discount of ₹299 on your flight booking and Trip Secure with this coupon!",
      amount: 299,
    },
    {
      code: "SPECIALUPI",
      description:
        "Use this code and get ₹362 instant discount on payments via UPI only!",
      amount: 362,
    },
  ];

  const hotels = [
    {
      name: "Hotel Park Tree",
      rating: 4,
      price: 9000,
      image:
        "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800",
      location: "Near Airport, New Delhi",
    },
    {
      name: "Lemon Tree Premier",
      rating: 4,
      price: 43875,
      image:
        "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800",
      location: "Connaught Place, New Delhi",
    },
    {
      name: "Hotel Kian",
      rating: 4,
      price: 1968,
      image:
        "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800",
      location: "Karol Bagh, New Delhi",
    },
  ];
  const formatDate = (dateString: string): string => {
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    const date = new Date(dateString);
    return date.toLocaleString("en-US", options);
  };

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const value = Number.parseInt(e.target.value);
    setQuantity(
      isNaN(value) ? 1 : Math.max(1, Math.min(value, flight.availableSeats))
    );
  };

  const effectivePrice = priceFreeze?.lockedPrice ?? flight?.price;
  const totalPrice = (effectivePrice ?? 0) * quantity;
  const totalTaxes = (fareSummary?.taxes ?? 0) * quantity;
  const totalOtherServices = (fareSummary?.otherServices ?? 0) * quantity;
  const promoDiscount =
    promoOffers.find((p) => p.code === selectedPromoCode)?.amount || 0;
  const totalDiscounts = Math.abs(fareSummary?.discounts ?? 0) * quantity + promoDiscount;
  const grandTotal = Math.max(
    0,
    totalPrice + totalTaxes + totalOtherServices - totalDiscounts + seatSurcharge
  );

  const handlebooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      alert("Please log in to continue booking.");
      return;
    }
    if (!flight?.id) {
      alert("Flight details not found. Please refresh and try again.");
      return;
    }
    try {
      setBookingInProgress(true);
      const data = await handleflightbooking(
        user.id,
        flight.id,
        quantity,
        grandTotal,
        selectedSeats,
        Boolean(priceFreeze?.lockedPrice != null)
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
      console.error("Flight booking failed:", error);
      alert(typeof error === "string" ? error : error?.message || "Flight booking failed");
    } finally {
      setBookingInProgress(false);
    }
  };
  const BookingContent = () => (
    <DialogContent className="sm:max-w-[600px] bg-white">
      <DialogHeader>
        <DialogTitle className="text-2xl font-bold flex items-center">
          <Plane className="w-6 h-6 mr-2" />
          Flight Booking Details
        </DialogTitle>
      </DialogHeader>
      <div className="grid gap-6 mt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="flightName" className="flex items-center">
              <Plane className="w-4 h-4 mr-2" />
              Flight Name
            </Label>
            <Input id="flightName" value={flight?.flightName} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="from" className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              From
            </Label>
            <Input id="from" value={flight?.from} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="to" className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              To
            </Label>
            <Input id="to" value={flight?.to} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="departureTime" className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              Departure Time
            </Label>
            <Input
              id="departureTime"
              value={new Date(flight.departureTime).toLocaleString()}
              readOnly
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="arrivalTime" className="flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              Arrival Time
            </Label>
            <Input
              id="arrivalTime"
              value={new Date(flight.arrivalTime).toLocaleString()}
              readOnly
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity" className="flex items-center">
              <Ticket className="w-4 h-4 mr-2" />
              Number of Tickets
            </Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={flight.availableSeats}
              value={quantity}
              onChange={handleQuantityChange}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="selectedSeats" className="flex items-center">
              <Plane className="w-4 h-4 mr-2" />
              Assigned Seat(s)
            </Label>
            <Input
              id="selectedSeats"
              value={selectedSeats.length > 0 ? selectedSeats.join(", ") : "Standard Open Seating"}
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
            {seatSurcharge > 0 && (
              <div className="flex justify-between items-center text-purple-700">
                <span className="font-medium">Premium Seat Surcharge</span>
                <span className="font-semibold">+ ₹ {seatSurcharge.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Taxes and Surcharges</span>
              <span className="font-medium">
                ₹ {totalTaxes.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Other Services</span>
              <span className="font-medium">
                ₹ {totalOtherServices.toLocaleString()}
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
      <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5" onClick={handlebooking} disabled={bookingInProgress}>
        {bookingInProgress ? "Processing Booking..." : "Proceed to Payment"}
      </Button>
    </DialogContent>
  );
  return (
    <div className="min-h-screen bg-[#f4f7fa]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Flight Details */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                <div>
                  <div className="flex items-center flex-wrap gap-4 mb-2">
                    <h2 className="text-lg font-bold flex items-center">
                      <span>{flight?.from}</span>
                      <ArrowRight className="w-5 h-5 mx-2" />
                      <span>{flight?.to}</span>
                    </h2>
                    <span className="bg-green-100 text-green-600 text-xs px-3 py-1 rounded-full font-medium">
                      CANCELLATION FEES APPLY
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>{formatDate(flight.departureTime)}</span>
                    <span className="mx-2">•</span>
                    <Clock className="w-4 h-4 mr-2" />
                    <span>Non Stop - {flightDetails.duration}</span>
                  </div>
                </div>
                <button className="text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center">
                  <Info className="w-4 h-4 mr-1" />
                  View Fare Rules
                </button>
              </div>

              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Plane className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="font-semibold">{flight.flightName}</div>
                  <div className="text-sm text-gray-600">
                    {flightDetails.flightNo} • {flightDetails.aircraft}
                  </div>
                </div>
                <div className="ml-auto text-sm">
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full">
                    Economy
                  </span>
                  <span className="ml-2 text-gray-600">MMTSPECIAL</span>
                </div>
              </div>

              <div className="flex flex-wrap md:flex-nowrap justify-between items-start gap-6 border-t pt-6">
                <div>
                  <div className="text-2xl font-bold">
                    {formatDate(flight.departureTime)}
                  </div>
                  <div className="text-sm text-gray-600 mt-1 flex items-start">
                    <MapPin className="w-4 h-4 mr-1 flex-shrink-0 mt-0.5" />
                    {flight.from} International Airport, Terminal T2
                  </div>
                </div>
                <div className="text-center flex-shrink-0">
                  <div className="text-sm text-gray-600 mb-1">
                    {flightDetails.duration}
                  </div>
                  <div className="w-32 h-0.5 bg-gray-300 relative my-2">
                    <div className="absolute -top-2 right-0 w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center">
                      <Plane className="w-3 h-3 text-gray-600" />
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">Non-stop</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">
                    {formatDate(flight.arrivalTime)}
                  </div>
                  <div className="text-sm text-gray-600 mt-1 flex items-start justify-end">
                    <MapPin className="w-4 h-4 mr-1 flex-shrink-0 mt-0.5" />
                    {flight.to} International Airport, Terminal T3
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 mt-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <Luggage className="w-5 h-5 mr-2 text-gray-500" />
                  <span>Cabin Baggage: {flightDetails.cabinBaggage}</span>
                </div>
                <div className="flex items-center">
                  <Luggage className="w-5 h-5 mr-2 text-gray-500" />
                  <span>Check-in Baggage: {flightDetails.checkInBaggage}</span>
                </div>
              </div>
            </div>

            {/* Task 4: Interactive Seat Selection */}
            {flight?.id && (
              <FlightSeatMap
                flightId={flight.id}
                ticketQuantity={quantity}
                selectedSeats={selectedSeats}
                onSeatsChange={(seats, surcharge) => {
                  setSelectedSeats(seats);
                  setSeatSurcharge(surcharge);
                }}
                preferredSeatType={user?.preferences?.seatPreference}
              />
            )}

            {/* Cancellation Policy */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2 text-orange-500" />
                  Cancellation & Date Change Policy
                </h2>
                <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
                  View Policy
                </button>
              </div>
              <div className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Plane className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="font-semibold">BLR-DEL</span>
                  </div>
                  <div className="font-bold text-lg">₹ 4,300</div>
                </div>
                <div className="h-2.5 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 rounded-full"></div>
                <div className="flex justify-between mt-2 text-xs text-gray-600">
                  <span>Now</span>
                  <span>16 Jan, 15:55</span>
                  <span>16 Jan, 17:55</span>
                </div>
              </div>
            </div>

            {/* Hotel Offers */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold flex items-center">
                  <Gift className="w-5 h-5 mr-2 text-red-500" />
                  Book a Flight & unlock these offers
                </h2>
                <span className="bg-red-100 text-red-600 text-xs px-3 py-1 rounded-full font-medium">
                  Flyer Exclusive Deal
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {hotels.map((hotel, index) => (
                  <div
                    key={index}
                    className="bg-white border rounded-xl overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="relative">
                      <img
                        src={hotel.image}
                        alt={hotel.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-3 right-3 bg-white px-2 py-1 rounded-full text-xs font-medium">
                        Best Seller
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg mb-1">
                        {hotel.name}
                      </h3>
                      <div className="flex items-center text-sm text-gray-600 mb-2">
                        <MapPin className="w-4 h-4 mr-1" />
                        {hotel.location}
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-yellow-400">
                          {[...Array(hotel.rating)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">
                            Starting from
                          </div>
                          <div className="font-bold text-lg">
                            ₹ {hotel.price.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Task 5: Reviews and Ratings */}
            {flight?.id && (
              <ReviewsSection
                targetType="FLIGHT"
                targetId={flight.id}
                targetName={flight.flightName}
              />
            )}
          </div>

          {/* Fare Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              <h2 className="text-lg font-bold mb-6 flex items-center">
                <CreditCard className="w-5 h-5 mr-2 text-gray-600" />
                Fare Summary
              </h2>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm text-gray-600 pb-1 border-b border-gray-100">
                  <span>Passengers</span>
                  <span className="font-semibold text-gray-900">
                    {quantity} Traveler{quantity > 1 ? "s" : ""}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    Base Fare ({quantity} × ₹{Number(effectivePrice ?? 0).toLocaleString()})
                  </span>
                  <span className="font-medium">
                    ₹ {totalPrice.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Taxes and Surcharges</span>
                  <span className="font-medium">
                    ₹ {totalTaxes.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Other Services</span>
                  <span className="font-medium">
                    ₹ {totalOtherServices.toLocaleString()}
                  </span>
                </div>
                {seatSurcharge > 0 && (
                  <div className="flex justify-between items-center text-purple-700">
                    <span className="font-medium">Seat Surcharge ({selectedSeats.join(", ")})</span>
                    <span className="font-semibold">+ ₹ {seatSurcharge.toLocaleString()}</span>
                  </div>
                )}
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
              <div className="mt-4 mb-4 border border-blue-200 rounded-lg p-4">
  <h3 className="font-semibold text-blue-700">
    <span className="mr-2">🔒</span>
    Lock This Flight Price
  </h3>

  {priceFreeze ? (
    <p className="text-sm text-green-600 mt-2">
      Price locked at ₹ {priceFreeze.lockedPrice.toLocaleString()}
    </p>
  ) : (
    <>
      <p className="text-sm text-gray-600 mt-2">
        Freeze the current price for 15 minutes.
      </p>

      <Button
        className="w-full mt-3 bg-blue-600 text-white"
        onClick={handleFreezePrice}
        disabled={freezeLoading}
      >
        {freezeLoading ? "Freezing Price..." : "Freeze Price for 15 Minutes"}
      </Button>
    </>
  )}
</div>
              <Dialog open={open} onOpenChange={setopem}>
                <DialogTrigger asChild>
                  <Button className="w-full bg-red-600 text-white">
                    Book Now
                  </Button>
                </DialogTrigger>
                {user ? (
                  <BookingContent />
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
              {/* Promo Codes */}
              <div className="mt-8">
                <div className="bg-[#FFF8E7] p-6 rounded-xl border border-amber-100">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold flex items-center text-gray-900">
                      <Gift className="w-5 h-5 mr-2 text-yellow-600" />
                      PROMO CODES
                    </h3>
                    {selectedPromoCode && (
                      <button
                        type="button"
                        onClick={() => setSelectedPromoCode("")}
                        className="text-xs font-medium text-blue-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="relative mb-4">
                    <input
                      type="text"
                      value={selectedPromoCode}
                      onChange={(e) => setSelectedPromoCode(e.target.value.toUpperCase())}
                      placeholder="Enter promo code (e.g. MMTSECURE)"
                      className="w-full px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                    />
                  </div>
                  {promoOffers.map((offer, index) => {
                    const isChecked = selectedPromoCode === offer.code;
                    return (
                      <label
                        key={index}
                        className={`block bg-white p-4 rounded-lg mb-3 shadow-xs border cursor-pointer transition-colors ${
                          isChecked ? "border-red-500 bg-red-50/30" : "border-transparent"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="promo"
                            checked={isChecked}
                            onChange={() => setSelectedPromoCode(offer.code)}
                            className="mt-1 h-4 w-4 text-red-600 focus:ring-red-500"
                          />
                          <div>
                            <div className="font-semibold text-red-600 text-sm">
                              {offer.code} (Save ₹{offer.amount})
                            </div>
                            <p className="text-xs text-gray-600 mt-1">
                              {offer.description}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookFlightPage;