"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  
} from "@/components/ui/table";


import { Textarea } from "@/components/ui/textarea";
import FlightList from "@/components/Flights/Flightlist";
import {
  addflight,
  addhotel,
  editflight,
  edithotel,
  getuserbyemail,
  getPricingRules,
  addPricingRule,
  updatePricingRule,
  getPriceHistory,
  getAllRefunds,
  updateRefundStatus,
} from "@/api";
import HotelList from "@/components/Hotel/Hotel";
import AdminReviewsModeration from "@/components/AdminReviewsModeration";
const mockFlights = [
  {
    _id: "1",
    flightName: "AirOne 101",
    from: "New York",
    to: "London",
    departureTime: "2023-07-01T08:00",
    arrivalTime: "2023-07-01T20:00",
    price: 500,
    availableSeats: 150,
  },
  {
    _id: "2",
    flightName: "SkyHigh 202",
    from: "Paris",
    to: "Tokyo",
    departureTime: "2023-07-02T10:00",
    arrivalTime: "2023-07-03T06:00",
    price: 800,
    availableSeats: 200,
  },
  {
    _id: "3",
    flightName: "EagleWings 303",
    from: "Los Angeles",
    to: "Sydney",
    departureTime: "2023-07-03T22:00",
    arrivalTime: "2023-07-05T06:00",
    price: 1200,
    availableSeats: 180,
  },
];

const mockHotels = [
  {
    _id: "1",
    hotelName: "Luxury Palace",
    location: "Paris, France",
    pricePerNight: 300,
    availableRooms: 50,
    amenities: "Wi-Fi, Pool, Spa, Restaurant",
  },
  {
    _id: "2",
    hotelName: "Seaside Resort",
    location: "Bali, Indonesia",
    pricePerNight: 200,
    availableRooms: 100,
    amenities: "Beach Access, Wi-Fi, Restaurant, Water Sports",
  },
  {
    _id: "3",
    hotelName: "Mountain Lodge",
    location: "Aspen, Colorado",
    pricePerNight: 250,
    availableRooms: 30,
    amenities: "Ski-in/Ski-out, Fireplace, Hot Tub, Restaurant",
  },
];
interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  phoneNumber: string;
}

function UserSearch() {
  const [email, setEmail] = useState("");
  const [user, setUser] = useState<User | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await getuserbyemail(email);
    const mockUser: User = data;
    setUser(mockUser);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex-1">
          <Label htmlFor="email" className="sr-only">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="Search user by email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <Button type="submit">Search</Button>
      </form>
      {user && (
        <div className="border p-4 rounded-md">
          <h3 className="font-bold mb-2">User Details</h3>
          <p>
            <strong>Name:</strong> {user.firstName} {user.lastName}
          </p>
          <p>
            <strong>Email:</strong> {user.email}
          </p>
          <p>
            <strong>Role:</strong> {user.role}
          </p>
          <p>
            <strong>Phone:</strong> {user.phoneNumber}
          </p>
        </div>
      )}
    </div>
  );
}

interface Hotel {
  id?: string;
  hotelName: string;
  location: string;
  pricePerNight: number;
  availableRooms: number;
  amenities: string;
}

function AddEditHotel({ hotel }: { hotel: Hotel | null }) {
  const [formData, setFormData] = useState<Hotel>({
    hotelName: "",
    location: "",
    pricePerNight: 0,
    availableRooms: 0,
    amenities: "",
  });

  useEffect(() => {
    if (hotel) {
      setFormData(hotel);
    } else {
      setFormData({
        hotelName: "",
        location: "",
        pricePerNight: 0,
        availableRooms: 0,
        amenities: "",
      });
    }
  }, [hotel]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hotel) {
      await edithotel(
        hotel.id,
        formData.hotelName,
        formData.location,
        formData.pricePerNight,
        formData.availableRooms,
        formData.amenities
      );
      return;
    }
    await addhotel(
      formData.hotelName,
      formData.location,
      formData.pricePerNight,
      formData.availableRooms,
      formData.amenities
    );
    if (!hotel) {
      setFormData({
        hotelName: "",
        location: "",
        pricePerNight: 0,
        availableRooms: 0,
        amenities: "",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-semibold mb-2">
        {hotel ? "Edit Hotel" : "Add New Hotel"}
      </h3>
      <div>
        <Label htmlFor="hotelName">Hotel Name</Label>
        <Input
          id="hotelName"
          name="hotelName"
          value={formData.hotelName}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          name="location"
          value={formData.location}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="pricePerNight">Price Per Night</Label>
        <Input
          id="pricePerNight"
          name="pricePerNight"
          type="number"
          value={formData.pricePerNight}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="availableRooms">Available Rooms</Label>
        <Input
          id="availableRooms"
          name="availableRooms"
          type="number"
          value={formData.availableRooms}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="amenities">Amenities</Label>
        <Textarea
          id="amenities"
          name="amenities"
          value={formData.amenities}
          onChange={handleChange}
          required
        />
      </div>
      <Button type="submit">{hotel ? "Update Hotel" : "Add Hotel"}</Button>
    </form>
  );
}

interface Flight {
  id?: string;
  flightName: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  availableSeats: number;
}

function AddEditFlight({ flight }: { flight: Flight | null }) {
  const [formData, setFormData] = useState<Flight>({
    flightName: "",
    from: "",
    to: "",
    departureTime: "",
    arrivalTime: "",
    price: 0,
    availableSeats: 0,
  });

  useEffect(() => {
    if (flight) {
      setFormData(flight);
    } else {
      setFormData({
        flightName: "",
        from: "",
        to: "",
        departureTime: "",
        arrivalTime: "",
        price: 0,
        availableSeats: 0,
      });
    }
  }, [flight]);
3
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically send this data to your backend
    console.log("Submitting flight data:", formData);
    if (flight) {
      await editflight(
        flight?.id,
        formData.flightName,
        formData.from,
        formData.to,
        formData.departureTime,
        formData.arrivalTime,
        formData.price,
        formData.availableSeats
      );
      return;
    }
    await addflight(
      formData.flightName,
      formData.from,
      formData.to,
      formData.departureTime,
      formData.arrivalTime,
      formData.price,
      formData.availableSeats
    );
    if (!flight) {
      setFormData({
        flightName: "",
        from: "",
        to: "",
        departureTime: "",
        arrivalTime: "",
        price: 0,
        availableSeats: 0,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-semibold mb-2">
        {flight ? "Edit Flight" : "Add New Flight"}
      </h3>
      <div>
        <Label htmlFor="flightName">Flight Name</Label>
        <Input
          id="flightName"
          name="flightName"
          value={formData.flightName}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="from">From</Label>
        <Input
          id="from"
          name="from"
          value={formData.from}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="to">To</Label>
        <Input
          id="to"
          name="to"
          value={formData.to}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="departureTime">Departure Time</Label>
        <Input
          id="departureTime"
          name="departureTime"
          type="datetime-local"
          value={formData.departureTime}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="arrivalTime">Arrival Time</Label>
        <Input
          id="arrivalTime"
          name="arrivalTime"
          type="datetime-local"
          value={formData.arrivalTime}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="price">Price</Label>
        <Input
          id="price"
          name="price"
          type="number"
          value={formData.price}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="availableSeats">Available Seats</Label>
        <Input
          id="availableSeats"
          name="availableSeats"
          type="number"
          value={formData.availableSeats}
          onChange={handleChange}
          required
        />
      </div>
      <Button type="submit">{flight ? "Update Flight" : "Add Flight"}</Button>
    </form>
  );
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("flights");
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [pricingRules, setPricingRules] = useState<any[]>([]);
const [pricingType, setPricingType] = useState("FLIGHT");
const [targetId, setTargetId] = useState("ALL");
const [demandIncrease, setDemandIncrease] = useState(0);
const [seasonalIncrease, setSeasonalIncrease] = useState(0);
const [pricingReason, setPricingReason] = useState("");
const [pricingLoading, setPricingLoading] = useState(false);
const [historyType, setHistoryType] = useState("FLIGHT");
const [historyTargetId, setHistoryTargetId] = useState("");
const [priceHistory, setPriceHistory] = useState<any[]>([]);

  // Task 3: Refund Management State
  const [adminRefunds, setAdminRefunds] = useState<any[]>([]);
  const [adminRefundFilter, setAdminRefundFilter] = useState("ALL");
  const [adminRefundLoading, setAdminRefundLoading] = useState(false);

  const fetchAdminRefunds = async (status = adminRefundFilter) => {
    try {
      setAdminRefundLoading(true);
      const data = await getAllRefunds(status);
      setAdminRefunds(data || []);
    } catch (error) {
      console.error("Error fetching refunds:", error);
    } finally {
      setAdminRefundLoading(false);
    }
  };

  const handleUpdateRefundStatus = async (refundId: string, newStatus: string) => {
    try {
      setAdminRefundLoading(true);
      await updateRefundStatus(refundId, newStatus);
      await fetchAdminRefunds();
      alert(`Refund status updated to ${newStatus}`);
    } catch (error: any) {
      console.error("Failed to update refund status:", error);
      alert(`Failed to update status: ${error}`);
    } finally {
      setAdminRefundLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "refunds") {
      fetchAdminRefunds();
    }
  }, [activeTab, adminRefundFilter]);
const fetchPricingRules = async () => {
  try {
    const rules = await getPricingRules();
    setPricingRules(rules);
  } catch (error) {
    console.error("Error fetching pricing rules:", error);
  }
};
useEffect(() => {
  fetchPricingRules();
}, []);
const fetchPriceHistory = async () => {
  try {
    if (!historyTargetId.trim()) {
      alert("Please enter a Flight/Hotel ID");
      return;
    }

    const history = await getPriceHistory(
      historyType,
      historyTargetId.trim()
    );

    setPriceHistory(history);
  } catch (error) {
    console.error("Error fetching price history:", error);
    alert("Failed to fetch price history");
  }
};
const handleAddPricingRule = async () => {
  try {
    setPricingLoading(true);

    const newRule = {
      type: pricingType,
      targetId: targetId.trim() || "ALL",
      demandIncreasePercent: demandIncrease,
      seasonalIncreasePercent: seasonalIncrease,
      active: true,
      reason: pricingReason,
    };

    await addPricingRule(newRule);
    await fetchPricingRules();

    alert("Pricing rule added successfully!");

    setTargetId("ALL");
    setDemandIncrease(0);
    setSeasonalIncrease(0);
    setPricingReason("");
  } catch (error) {
    console.error("Error adding pricing rule:", error);
    alert("Failed to add pricing rule. Please try again.");
  } finally {
    setPricingLoading(false);
  }
};


const handleTogglePricingRule = async (rule: any) => {
  try {
    setPricingLoading(true);

    await updatePricingRule(rule.id, !rule.active);

    await fetchPricingRules();

    alert(
      !rule.active
        ? "Pricing rule activated successfully!"
        : "Pricing rule deactivated successfully!"
    );
  } catch (error) {
    console.error("Error updating pricing rule:", error);
    alert("Failed to update pricing rule.");
  } finally {
    setPricingLoading(false);
  }
};



  return (
    <div className="container mx-auto p-4 bg-white max-w-full">
      <h1 className="text-3xl font-bold mb-6 ">Admin Dashboard</h1>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1 h-auto text-black">
          <TabsTrigger value="flights">Flights</TabsTrigger>
          <TabsTrigger value="hotels">Hotels</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="pricing">Dynamic Pricing</TabsTrigger>
          <TabsTrigger value="refunds">Refunds & Cancellations</TabsTrigger>
          <TabsTrigger value="moderation">Review Moderation</TabsTrigger>
        </TabsList>
        <TabsContent value="flights">
          <Card>
            <CardHeader>
              <CardTitle>Manage Flights</CardTitle>
              <CardDescription>
                Add, edit, or remove flights from the system.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <FlightList onSelect={setSelectedFlight} />
                <AddEditFlight flight={selectedFlight} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="hotels">
          <Card>
            <CardHeader>
              <CardTitle>Manage Hotels</CardTitle>
              <CardDescription>
                Add, edit, or remove hotels from the system.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <HotelList onSelect={setSelectedHotel} />
                <AddEditHotel hotel={selectedHotel} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="pricing" className="space-y-4">
  <Card>
    <CardHeader>
      <CardTitle>Dynamic Pricing Rules</CardTitle>
      <CardDescription>
        Manage demand-based and seasonal price increases for flights and hotels.
      </CardDescription>
    </CardHeader>

    <CardContent className="space-y-4">
  <div className="space-y-2">
    <Label>Pricing Type</Label>
    <select
      className="w-full border rounded-md p-2"
      value={pricingType}
      onChange={(e) => setPricingType(e.target.value)}
    >
      <option value="FLIGHT">Flight</option>
      <option value="HOTEL">Hotel</option>
    </select>
  </div>

  <div className="space-y-2">
    <Label>Target ID (ALL for every flight/hotel)</Label>
    <Input
      value={targetId}
      onChange={(e) => setTargetId(e.target.value)}
      placeholder="ALL"
    />
  </div>

  <div className="space-y-2">
    <Label>Demand Increase (%)</Label>
    <Input
      type="number"
      min="0"
      value={demandIncrease}
      onChange={(e) => setDemandIncrease(Number(e.target.value))}
    />
  </div>

  <div className="space-y-2">
    <Label>Seasonal Increase (%)</Label>
    <Input
      type="number"
      min="0"
      value={seasonalIncrease}
      onChange={(e) => setSeasonalIncrease(Number(e.target.value))}
    />
  </div>

  <div className="space-y-2">
    <Label>Reason</Label>
    <Textarea
      value={pricingReason}
      onChange={(e) => setPricingReason(e.target.value)}
      placeholder="Example: Holiday season"
    />
  </div>
  <Button
  onClick={handleAddPricingRule}
  disabled={pricingLoading}
  className="w-full"
>
  {pricingLoading ? "Saving..." : "Add Pricing Rule"}
</Button>
</CardContent>
  </Card>
  <Card>
  <CardHeader>
    <CardTitle>Saved Pricing Rules</CardTitle>
  </CardHeader>

  <CardContent>
    {pricingRules.length === 0 ? (
      <p className="text-sm text-muted-foreground">
        No pricing rules found.
      </p>
    ) : (
      <div className="space-y-3">
        {pricingRules.map((rule) => (
          <div key={rule.id} className="border rounded-md p-3 space-y-1">
            <p><strong>Type:</strong> {rule.type}</p>
            <p><strong>Target:</strong> {rule.targetId}</p>
            <p><strong>Demand Increase:</strong> {rule.demandIncreasePercent}%</p>
            <p><strong>Seasonal Increase:</strong> {rule.seasonalIncreasePercent}%</p>
            <p><strong>Reason:</strong> {rule.reason}</p>
            <p><strong>Status:</strong> {rule.active ? "Active" : "Inactive"}</p>
            
<Button
  type="button"
  variant={rule.active ? "destructive" : "default"}
  onClick={() => handleTogglePricingRule(rule)}
  disabled={pricingLoading}
>
  {rule.active ? "Deactivate Rule" : "Activate Rule"}
</Button>

          </div>
        ))}
      </div>
    )}
  </CardContent>
</Card>
<Card>
  <CardHeader>
    <CardTitle>Price History</CardTitle>
    <CardDescription>
      View previous price changes for a flight or hotel.
    </CardDescription>
  </CardHeader>

  <CardContent className="space-y-4">
    <div className="space-y-2">
      <Label>Type</Label>
      <select
        className="w-full border rounded-md p-2"
        value={historyType}
        onChange={(e) => setHistoryType(e.target.value)}
      >
        <option value="FLIGHT">Flight</option>
        <option value="HOTEL">Hotel</option>
      </select>
    </div>

    <div className="space-y-2">
      <Label>Flight / Hotel ID</Label>
      <Input
        value={historyTargetId}
        onChange={(e) => setHistoryTargetId(e.target.value)}
        placeholder="Enter Flight or Hotel ID"
      />
    </div>

    <Button onClick={fetchPriceHistory}>
      View Price History
    </Button>

    {priceHistory.length > 0 && (
      <div className="space-y-3">
        {priceHistory.map((entry) => (
          <div key={entry.id} className="border rounded-md p-3 space-y-1">
            <p><strong>Base Price:</strong> ₹{entry.basePrice}</p>
            <p><strong>Dynamic Price:</strong> ₹{entry.dynamicPrice}</p>
            <p><strong>Increase:</strong> {entry.increasePercent}%</p>
            <p><strong>Reason:</strong> {entry.reason}</p>
            <p>
              <strong>Updated At:</strong>{" "}
              {entry.updatedAt
                ? new Date(entry.updatedAt).toLocaleString()
                : "N/A"}
            </p>
          </div>
        ))}
      </div>
    )}

    {priceHistory.length === 0 && (
      <p className="text-sm text-muted-foreground">
        No price history loaded yet.
      </p>
    )}
  </CardContent>
</Card>
</TabsContent>
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>Search for users by email.</CardDescription>
            </CardHeader>
            <CardContent>
              <UserSearch />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Task 3: Admin Refunds and Cancellations Management */}
        <TabsContent value="refunds" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <CardTitle>Refund & Cancellation Requests</CardTitle>
                  <CardDescription>
                    Review customer cancellations, examine policies applied, and process refunds.
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-3">
                  <select
                    className="border rounded-md px-3 py-1.5 text-sm bg-white"
                    value={adminRefundFilter}
                    onChange={(e) => setAdminRefundFilter(e.target.value)}
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="PENDING">Pending Only</option>
                    <option value="PROCESSED">Processed Only</option>
                    <option value="COMPLETED">Completed Only</option>
                  </select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchAdminRefunds()}
                    disabled={adminRefundLoading}
                  >
                    {adminRefundLoading ? "Loading..." : "Refresh"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Metric stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="p-3 bg-gray-50 border rounded-lg">
                  <p className="text-xs text-gray-500 font-medium">Total Requests</p>
                  <p className="text-2xl font-bold text-gray-800">{adminRefunds.length}</p>
                </div>
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-xs text-yellow-700 font-medium">Pending Action</p>
                  <p className="text-2xl font-bold text-yellow-800">
                    {adminRefunds.filter((r) => r.status === "PENDING").length}
                  </p>
                </div>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-700 font-medium">Processed</p>
                  <p className="text-2xl font-bold text-blue-800">
                    {adminRefunds.filter((r) => r.status === "PROCESSED").length}
                  </p>
                </div>
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-xs text-green-700 font-medium">Completed</p>
                  <p className="text-2xl font-bold text-green-800">
                    {adminRefunds.filter((r) => r.status === "COMPLETED").length}
                  </p>
                </div>
              </div>

              {adminRefundLoading ? (
                <p className="text-center py-8 text-gray-500">Loading refund records...</p>
              ) : adminRefunds.length === 0 ? (
                <p className="text-center py-8 text-gray-500">No refund requests found for this filter.</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reference</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Booking</TableHead>
                        <TableHead>Amounts</TableHead>
                        <TableHead>Reason & Policy</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {adminRefunds.map((refund) => (
                        <TableRow key={refund.id}>
                          <TableCell className="font-mono text-xs font-bold">
                            {refund.refundReference}
                            <div className="text-[10px] text-gray-400 font-normal">
                              {refund.cancellationDate ? new Date(refund.cancellationDate).toLocaleDateString() : ""}
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="text-xs font-semibold text-gray-900">{refund.userName || "N/A"}</p>
                            <p className="text-[11px] text-gray-500">{refund.userEmail}</p>
                          </TableCell>
                          <TableCell>
                            <span className="inline-block text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 mb-1">
                              {refund.bookingType}
                            </span>
                            <p className="text-xs text-gray-600 font-mono">{refund.bookingReference}</p>
                          </TableCell>
                          <TableCell>
                            <p className="text-xs font-bold text-green-700">
                              ₹{Number(refund.refundAmount || 0).toLocaleString("en-IN")}
                            </p>
                            <p className="text-[10px] text-gray-500">
                              Paid: ₹{Number(refund.originalAmount || 0).toLocaleString("en-IN")} | Fee: ₹{Number(refund.cancellationFee || 0).toLocaleString("en-IN")}
                            </p>
                          </TableCell>
                          <TableCell>
                            <p className="text-xs text-gray-800 font-medium">{refund.reason}</p>
                            <p className="text-[10px] text-blue-700">{refund.policyApplied}</p>
                          </TableCell>
                          <TableCell>
                            {refund.status === "COMPLETED" && (
                              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                                Completed
                              </span>
                            )}
                            {refund.status === "PROCESSED" && (
                              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                                Processed
                              </span>
                            )}
                            {refund.status === "PENDING" && (
                              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                                Pending
                              </span>
                            )}
                            {refund.status === "REJECTED" && (
                              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                                Rejected
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              {refund.status === "PENDING" && (
                                <Button
                                  size="sm"
                                  className="h-7 text-xs bg-blue-600 hover:bg-blue-700 text-white"
                                  onClick={() => handleUpdateRefundStatus(refund.id, "PROCESSED")}
                                >
                                  Process
                                </Button>
                              )}
                              {refund.status === "PROCESSED" && (
                                <Button
                                  size="sm"
                                  className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                                  onClick={() => handleUpdateRefundStatus(refund.id, "COMPLETED")}
                                >
                                  Complete
                                </Button>
                              )}
                              {refund.status === "COMPLETED" && (
                                <span className="text-xs text-gray-400 font-medium">Settled</span>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Task 5: Review Moderation */}
        <TabsContent value="moderation">
          <Card>
            <CardHeader>
              <CardTitle>Review Moderation Queue</CardTitle>
              <CardDescription>
                Moderate reviews flagged by users for inappropriate or abusive content.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AdminReviewsModeration />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}