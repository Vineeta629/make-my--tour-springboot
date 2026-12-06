import { getflight, gethotel } from "@/api";

import Loader from "@/components/Loader";

import PersonalizedRecommendations from "@/components/PersonalizedRecommendations";

import { SearchSelect } from "@/components/SearchSelect";

import SignupDialog from "@/components/SignupDialog";

import { Button } from "@/components/ui/button";

import {
  Bus,
  Calendar,
  Car,
  CreditCard,
  HomeIcon,
  Hotel,
  MapPin,
  Plane,
  QrCode,
  Shield,
  Train,
  Umbrella,
  Users,
} from "lucide-react";

import { useRouter } from "next/router";

import { useEffect, useMemo, useState } from "react";

import { useSelector } from "react-redux";

export default function Home() {
  const [bookingtype, setbookingtype] = useState("flights");

  const [from, setfrom] = useState("");

  const [to, setto] = useState("");

  const [date, setdate] = useState("");

  const [travelers, settravelers] = useState(1);

  const [hasSearched, setHasSearched] = useState(false);

  const [searchresults, setsearchresult] = useState<any[]>([]);

  const [hotel, sethotel] = useState<any[]>([]);

  const [loading, setloading] = useState(true);

  const [flight, setflight] = useState<any[]>([]);

  const user = useSelector((state: any) => state.user.user);

  const router = useRouter();

  const flightD = [
    {
      id: 1,
      from: "Delhi",
      to: "Mumbai",
      date: "2025-01-15",
      price: 5000,
    },
    {
      id: 2,
      from: "Mumbai",
      to: "Bengaluru",
      date: "2025-01-16",
      price: 4500,
    },
    {
      id: 3,
      from: "Bengaluru",
      to: "Delhi",
      date: "2025-01-17",
      price: 5500,
    },
    {
      id: 4,
      from: "Delhi",
      to: "Kolkata",
      date: "2025-01-18",
      price: 6000,
    },
  ];

  const hotelData = [
    {
      id: 1,
      name: "Luxury Palace",
      city: "Mumbai",
      price: 15000,
    },
    {
      id: 2,
      name: "Comfort Inn",
      city: "Delhi",
      price: 8000,
    },
    {
      id: 3,
      name: "Seaside Resort",
      city: "Goa",
      price: 12000,
    },
    {
      id: 4,
      name: "Mountain View Hotel",
      city: "Shimla",
      price: 10000,
    },
  ];

  const offers = [
    {
      title: "Domestic Flights",
      description: "Get up to 20% off on domestic flights",
      imageUrl:
        "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800",
    },
    {
      title: "International Hotels",
      description: "Book luxury hotels worldwide",
      imageUrl:
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800",
    },
    {
      title: "Holiday Packages",
      description: "Exclusive deals on holiday packages",
      imageUrl:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800",
    },
  ];

  const collections = [
    {
      title: "Stays in & Around Delhi",
      imageUrl:
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800",
      tag: "TOP 8",
    },
    {
      title: "Stays in & Around Mumbai",
      imageUrl:
        "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800",
      tag: "TOP 8",
    },
    {
      title: "Stays in & Around Bangalore",
      imageUrl:
        "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800",
      tag: "TOP 9",
    },
    {
      title: "Beach Destinations",
      imageUrl:
        "https://images.unsplash.com/photo-1520454974749-611b7248ffdb?auto=format&fit=crop&w=800",
      tag: "TOP 11",
    },
  ];

  const wonders = [
    {
      title: "Shimla's Best Kept Secret",
      imageUrl:
        "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800",
    },
    {
      title: "Tamil Nadu's Charming Hill Town",
      imageUrl:
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800",
    },
    {
      title: "Quaint Little Hill Station in Gujarat",
      imageUrl:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800",
    },
    {
      title: "A pleasant summer retreat",
      imageUrl:
        "https://images.unsplash.com/photo-1593181629936-11c609b8db9b?auto=format&fit=crop&w=800",
    },
  ];

  useEffect(() => {
    const fetchdata = async () => {
      try {
        const data = await gethotel();

        sethotel(data);

        const flightdata = await getflight();

        setflight(flightdata);
      } catch (error) {
        console.error(error);
      } finally {
        setloading(false);
      }
    };

    fetchdata();
  }, [user]);

  const cityOptions = useMemo(() => {
    const cities = new Set<string>();

    flight.forEach((flight) => {
      cities.add(flight.from);
      cities.add(flight.to);
    });

    hotel.forEach((hotel) => {
      cities.add(hotel.location);
    });

    return Array.from(cities).map((city) => ({
      value: city,
      label: city,
    }));
  }, [flight, hotel]);

  const displayedResults = useMemo(() => {
    if (hasSearched) return searchresults;
    return bookingtype === "flights" ? flight : hotel;
  }, [hasSearched, searchresults, bookingtype, flight, hotel]);

  if (loading) {
    return <Loader />;
  }

  const handlesearch = () => {
    setHasSearched(true);
    if (bookingtype === "flights") {
      const results = flight.filter((f) => {
        const matchFrom = !from || f.from?.toLowerCase() === from.toLowerCase();
        const matchTo = !to || f.to?.toLowerCase() === to.toLowerCase();
        const matchSeats = (f.availableSeats ?? 0) >= travelers;
        return matchFrom && matchTo && matchSeats;
      });
      setsearchresult(results);
    } else if (bookingtype === "hotels") {
      const results = hotel.filter((h) => {
        const matchCity = !to || h.location?.toLowerCase().includes(to.toLowerCase());
        const matchRooms = (h.availableRooms ?? 0) >= travelers;
        return matchCity && matchRooms;
      });
      setsearchresult(results);
    }
  };

  const handleResetSearch = () => {
    setfrom("");
    setto("");
    setdate("");
    settravelers(1);
    setHasSearched(false);
    setsearchresult([]);
  };

  const handleExploreDestination = (city: string) => {
    setto(city);
    setHasSearched(true);
    if (bookingtype === "flights") {
      setsearchresult(
        flight.filter((f) => f.to?.toLowerCase().includes(city.toLowerCase()))
      );
    } else {
      setsearchresult(
        hotel.filter((h) => h.location?.toLowerCase().includes(city.toLowerCase()))
      );
    }
    const el = document.getElementById("search-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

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

  const handlebooknow = (id: any) => {
    const count = Math.max(1, travelers || 1);
    if (bookingtype === "flights") {
      router.push(`/book-flight/${id}?passengers=${count}`);
    } else {
      router.push(`/book-hotel/${id}`);
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed bg-no-repeat relative"
      style={{
        backgroundImage:
          'url("https://images.unsplash.com/photo-1464037866556-6812c9d1c72e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2940&q=80")',
      }}
    >
      <div className="min-h-screen bg-slate-900/45">
      <main className="container mx-auto px-4 py-8">

        {/* Navigation */}
        <nav className="bg-white rounded-xl shadow-lg mx-auto max-w-5xl mb-6 p-4 overflow-x-auto">
          <div className="flex justify-between items-center min-w-max space-x-8">

            <NavItem
              icon={<Plane />}
              text="Flights"
              active={bookingtype === "flights"}
              onClick={() => {
                setbookingtype("flights");
                setHasSearched(false);
              }}
            />

            <NavItem
              icon={<Hotel />}
              text="Hotels"
              active={bookingtype === "hotels"}
              onClick={() => {
                setbookingtype("hotels");
                setHasSearched(false);
              }}
            />

            <NavItem
              icon={<Plane />}
              text="Flight Status"
              onClick={() => router.push("/flight-status")}
            />

            <NavItem
              icon={<HomeIcon />}
              text="Homestays"
              onClick={() => {
                setbookingtype("hotels");
                setHasSearched(false);
              }}
            />

            <NavItem
              icon={<Umbrella />}
              text="Holiday"
              onClick={() => {
                const el = document.getElementById("recommendations-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
            />

            <NavItem
              icon={<Train />}
              text="Trains"
            />

            <NavItem
              icon={<Bus />}
              text="Buses"
            />

            <NavItem
              icon={<Car />}
              text="Cabs"
            />

            <NavItem
              icon={<CreditCard />}
              text="Forex"
            />

            <NavItem
              icon={<Shield />}
              text="Insurance"
            />

          </div>
        </nav>


        {/* Search Section */}
        <div id="search-section" className="bg-white rounded-xl shadow-lg mx-auto max-w-5xl p-6">

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">

            {/* From */}
            {bookingtype === "flights" && (
              <div className="col-span-1">
                <SearchSelect
                  options={cityOptions}
                  placeholder="From"
                  value={from}
                  onChange={setfrom}
                  icon={<MapPin className="text-gray-400" />}
                  subtitle="Enter city or airport"
                />
              </div>
            )}


            {/* To / City */}
            <div className="col-span-1">
              <SearchSelect
                options={cityOptions}
                placeholder={
                  bookingtype === "flights"
                    ? "To"
                    : "City"
                }
                value={to}
                onChange={setto}
                icon={<MapPin className="text-gray-400" />}
                subtitle={
                  bookingtype === "flights"
                    ? "Enter city or airport"
                    : "Enter city"
                }
              />
            </div>


            {/* Date */}
            <div className="col-span-1">
              <SearchInput
                icon={<Calendar className="text-gray-400" />}
                placeholder="Date"
                value={date}
                onChange={(
                  e: React.ChangeEvent<HTMLInputElement>
                ) => setdate(e.target.value)}
                subtitle="Select a date"
                type="date"
              />
            </div>


            {/* Travelers */}
            <div className="col-span-1">
              <SearchInput
                icon={<Users className="text-gray-400" />}
                placeholder="Travelers"
                value={travelers.toString()}
                onChange={(
                  e: React.ChangeEvent<HTMLInputElement>
                ) =>
                  settravelers(
                    Math.max(1, parseInt(e.target.value, 10) || 1)
                  )
                }
                subtitle="Number of travelers"
                type="number"
              />
            </div>


            {/* SEARCH BUTTON */}
            <Button
              className="col-span-1 h-full"
              onClick={handlesearch}
            >
              SEARCH
            </Button>

          </div>


          {/* Search / Available Results */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-lg font-bold text-gray-900">
                {hasSearched
                  ? `Search Results (${displayedResults.length})`
                  : bookingtype === "flights"
                  ? `Available Flights (${displayedResults.length})`
                  : `Available Hotels (${displayedResults.length})`}
              </h2>
              {hasSearched && (
                <button
                  type="button"
                  onClick={handleResetSearch}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Clear filters &amp; show all
                </button>
              )}
            </div>

            {displayedResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayedResults.map((result) => (
                  <div
                    key={result.id}
                    className="bg-white rounded-xl shadow-xs hover:shadow-md transition-shadow p-4 border border-gray-200 flex flex-col justify-between"
                  >
                    {bookingtype === "flights" ? (
                      <>
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <p className="font-bold text-base text-gray-900">
                              {result.flightName}
                            </p>
                            {result.increasePercent > 0 && (
                              <span className="text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                                +{result.increasePercent}% Dynamic
                              </span>
                            )}
                          </div>

                          <h3 className="font-semibold text-sm text-blue-700 mb-2">
                            {result.from} → {result.to}
                          </h3>

                          <p className="text-xs text-gray-600">
                            <span className="font-medium text-gray-700">Departure:</span>{" "}
                            {formatDate(result.departureTime)}
                          </p>
                          <p className="text-xs text-gray-600 mt-0.5">
                            <span className="font-medium text-gray-700">Arrival:</span>{" "}
                            {formatDate(result.arrivalTime)}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {result.availableSeats} seats available
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-gray-100">
                          <div className="flex items-baseline justify-between mb-3">
                            <span className="text-xs text-gray-500">Fare per seat</span>
                            <p className="text-lg font-bold text-gray-900">
                              ₹{Number(result.price || 0).toLocaleString("en-IN")}
                            </p>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                              onClick={() => handlebooknow(result.id)}
                            >
                              Book Now
                            </Button>
                            <Button
                              variant="outline"
                              className="text-xs font-semibold border-gray-300"
                              onClick={() =>
                                router.push(
                                  `/flight-status?flightId=${encodeURIComponent(result.id)}`
                                )
                              }
                            >
                              Track Status
                            </Button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h3 className="font-bold text-base text-gray-900">
                              {result.hotelName}
                            </h3>
                            {result.increasePercent > 0 && (
                              <span className="text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                                +{result.increasePercent}% Dynamic
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-blue-700 font-semibold flex items-center mb-1.5">
                            <MapPin className="w-3.5 h-3.5 mr-1" />
                            {result.location}
                          </p>
                          <p className="text-xs text-gray-500 line-clamp-2">
                            {result.amenities}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {result.availableRooms} rooms available
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-gray-100">
                          <div className="flex items-baseline justify-between mb-3">
                            <span className="text-xs text-gray-500">Per night</span>
                            <p className="text-lg font-bold text-gray-900">
                              ₹{Number(result.pricePerNight || 0).toLocaleString("en-IN")}
                            </p>
                          </div>

                          <Button
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                            onClick={() => handlebooknow(result.id)}
                          >
                            Book Now
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                <p className="text-sm font-medium text-gray-600">
                  No {bookingtype} matched your selected criteria.
                </p>
                {hasSearched && (
                  <button
                    type="button"
                    onClick={handleResetSearch}
                    className="mt-2 text-xs text-blue-600 font-semibold hover:underline"
                  >
                    Show all {bookingtype}
                  </button>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Personalized Recommendations Section */}
        <div id="recommendations-section" className="max-w-5xl mx-auto">
          <PersonalizedRecommendations onSelectDestination={handleExploreDestination} />
        </div>

        {/* Offers / Collections / Wonders */}
        <div className="max-w-7xl mx-auto px-4">

          {/* Offers Section */}
          <section className="my-16">

            <h2 className="text-2xl font-bold mb-8 text-white">
              Best Offers
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

              {offers.map((offer, index) => (
                <OfferCard
                  key={index}
                  {...offer}
                  onAction={() => {
                    if (offer.title.toLowerCase().includes("hotel")) {
                      setbookingtype("hotels");
                    } else {
                      setbookingtype("flights");
                    }
                    const el = document.getElementById("search-section");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                />
              ))}

            </div>

          </section>


          {/* Collections Section */}
          <section className="my-16">

            <div className="flex justify-between items-center mb-8">

              <h2 className="text-2xl font-bold text-white">
                Handpicked Collections for You
              </h2>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

              {collections.map(
                (collection, index) => (
                  <CollectionCard
                    key={index}
                    {...collection}
                  />
                )
              )}

            </div>

          </section>


          {/* Wonders Section */}
          <section className="my-16">

            <div className="flex justify-between items-center mb-8">

              <h2 className="text-2xl font-bold text-white">
                Unlock Lesser-Known{" "}
                <span></span> Wonders of India
              </h2>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

              {wonders.map(
                (wonder, index) => (
                  <WonderCard
                    key={index}
                    {...wonder}
                  />
                )
              )}

            </div>

          </section>


          {/* Download App */}
          <DownloadApp />

        </div>

      </main>
      </div>
    </div>
  );
}


/* =========================
   OFFER CARD
========================= */

const OfferCard = ({
  title,
  description,
  imageUrl,
  onAction,
}: any) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">

      <img
        src={imageUrl}
        alt={title}
        className="w-full h-48 object-cover"
      />

      <div className="p-4">

        <h3 className="font-semibold text-lg mb-2">
          {title}
        </h3>

        <p className="text-gray-600 text-sm">
          {description}
        </p>

        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-semibold"
        >
          Explore Deals
        </button>

      </div>

    </div>
  );
};


/* =========================
   COLLECTION CARD
========================= */

const CollectionCard = ({
  title,
  imageUrl,
  tag,
}: any) => {
  return (
    <div className="relative group cursor-pointer overflow-hidden rounded-lg">

      <img
        src={imageUrl}
        alt={title}
        className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-110"
      />

      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/70">

        <div className="absolute top-4 left-4">

          <span className="bg-white text-black text-sm font-semibold px-2 py-1 rounded">
            {tag}
          </span>

        </div>

        <div className="absolute bottom-4 left-4 right-4">

          <h3 className="text-white text-lg font-semibold">
            {title}
          </h3>

        </div>

      </div>

    </div>
  );
};


/* =========================
   DOWNLOAD APP
========================= */

const DownloadApp = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md max-w-7xl mx-auto my-12">

      <div className="flex flex-col md:flex-row items-center justify-between">

        <div className="mb-6 md:mb-0">

          <h3 className="text-xl font-bold mb-2">
            Download App Now!
          </h3>

          <p className="text-gray-600 mb-4">
            Get India's #1 travel super app with best deals on flights
          </p>

          <div className="flex space-x-4">

            <img
              src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg"
              alt="App Store"
              className="h-10"
            />

            <img
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
              alt="Play Store"
              className="h-10"
            />

          </div>

        </div>

        <div className="flex items-center space-x-4">

          <QrCode className="w-24 h-24" />

          <p className="text-sm text-gray-600">
            Scan QR code to download the app
          </p>

        </div>

      </div>

    </div>
  );
};


/* =========================
   WONDER CARD
========================= */

const WonderCard = ({
  title,
  imageUrl,
}: any) => {
  return (
    <div className="relative group cursor-pointer overflow-hidden rounded-lg">

      <img
        src={imageUrl}
        alt={title}
        className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-110"
      />

      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/70">

        <div className="absolute bottom-4 left-4 right-4">

          <h3 className="text-white text-lg font-semibold">
            {title}
          </h3>

        </div>

      </div>

    </div>
  );
};


/* =========================
   NAV ITEM
========================= */

function NavItem({
  icon,
  text,
  active = false,
  onClick,
}: any) {
  return (
    <button
      className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
        active
          ? "text-blue-500"
          : "text-gray-600 hover:text-blue-500"
      }`}
      onClick={onClick}
    >
      {icon}

      <span className="text-sm mt-1 whitespace-nowrap">
        {text}
      </span>
    </button>
  );
}


/* =========================
   SEARCH INPUT
========================= */

function SearchInput({
  icon,
  placeholder,
  value,
  onChange,
  subtitle,
  type = "text",
}: any) {
  return (
    <div className="border rounded-lg p-3 hover:border-blue-500 cursor-pointer h-full">

      <div className="flex items-center space-x-2">

        {icon}

        <div className="flex-1 min-w-0">

          <div className="text-sm text-gray-500 truncate">
            {placeholder}
          </div>

          <input
            type={type}
            value={value}
            onChange={onChange}
            className="font-semibold w-full bg-transparent outline-none"
            placeholder={placeholder}
          />

          <div className="text-xs text-gray-400 truncate">
            {subtitle}
          </div>

        </div>

      </div>

    </div>
  );
}