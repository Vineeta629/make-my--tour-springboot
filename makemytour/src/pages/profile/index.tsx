import React, { useEffect, useState } from "react";
import {
  User,
  Phone,
  Mail,
  Edit2,
  MapPin,
  Calendar,
  CreditCard,
  X,
  Check,
  LogOut,
  Plane,
  Building2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Sliders,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import { clearUser, setUser } from "@/store";
import { editprofile, getuserbyemail, saveUserPreferences } from "@/api";
import CancellationDialog from "@/components/CancellationDialog";
import RefundHistory from "@/components/RefundHistory";
const index = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.user.user);
  const router = useRouter();

  const logout = () => {
    dispatch(clearUser());
    router.push("/");
  };
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<"bookings" | "refunds">("bookings");
  const [selectedBookingToCancel, setSelectedBookingToCancel] = useState<any>(null);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isEditingPrefs, setIsEditingPrefs] = useState(false);
  const [seatPref, setSeatPref] = useState(user?.preferences?.seatPreference || "WINDOW");
  const [roomPref, setRoomPref] = useState(user?.preferences?.roomPreference || "DELUXE");

  useEffect(() => {
    if (user) {
      setUserData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phoneNumber: user.phoneNumber || "",
        bookings: user.bookings || [],
      });
      setSeatPref(user?.preferences?.seatPreference || "WINDOW");
      setRoomPref(user?.preferences?.roomPreference || "DELUXE");
    }
  }, [user]);

  const handleSavePrefs = async () => {
    if (!user?.id) return;
    try {
      const updatedPrefs = await saveUserPreferences(user.id, {
        seatPreference: seatPref,
        roomPreference: roomPref,
        mealPreference: user?.preferences?.mealPreference || "ANY",
      });
      dispatch(setUser({ ...user, preferences: updatedPrefs }));
      setIsEditingPrefs(false);
    } catch (err) {
      console.error("Failed to save preferences:", err);
      alert("Failed to save travel preferences.");
    }
  };
  const [userData, setUserData] = useState({
    firstName: user?.firstName ? user?.firstName : "",
    lastName: user?.lastName ? user?.lastName : "",
    email: user?.email ? user?.email : "",
    phoneNumber: user?.phoneNumber ? user?.phoneNumber : "",
    bookings: [
      {
        type: "Flight",
        bookingId: "F123456",
        date: "2024-03-25",
        quantity: 2,
        totalPrice: 12499,
        details: {
          from: "Delhi",
          to: "Mumbai",
          airline: "IndiGo",
        },
      },
      {
        type: "Hotel",
        bookingId: "H789012",
        date: "2024-04-15",
        quantity: 1,
        totalPrice: 8999,
        details: {
          name: "Taj Palace",
          location: "Goa",
          nights: 3,
        },
      },
    ],
  });

  const [editForm, setEditForm] = useState({ ...userData });
  const handleSave = async () => {
    try {
      const data = await editprofile(
        user?.id,
        userData.firstName,
        userData.lastName,
        userData.email,
        userData.phoneNumber
      );
      dispatch(setUser(data));
      setIsEditing(false);
    } catch (error) {
      setUserData(editForm);
      setIsEditing(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };
  const handleEditFormChange = (field: any, value: any) => {
    setUserData((prevState) => ({
      ...prevState,
      [field]: value, // Update the specific field dynamically
    }));
  };
  return (
    <div className="min-h-screen bg-gray-50 pt-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Profile Section */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold">Profile</h2>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-red-600 flex items-center space-x-1 hover:text-red-700"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={userData.firstName}
                      onChange={(e) => handleEditFormChange("firstName", e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={userData.lastName}
                      onChange={(e) => handleEditFormChange("lastName", e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={userData.email}
                      onChange={(e) => handleEditFormChange("email", e.target.value)}

                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={userData.phoneNumber}
                      onChange={(e) => handleEditFormChange("phoneNumber", e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={handleSave}
                      className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setEditForm({ ...user });
                      }}
                      className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="font-medium">
                        {user?.firstName} {user?.lastName}
                      </p>
                      {/* <p className="text-sm text-gray-500">{userData.role}</p> */}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-gray-500" />
                    <p>{user?.email}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-500" />
                    <p>{user?.phoneNumber}</p>
                  </div>
                  <button
                    className="w-full mt-4 flex items-center justify-center space-x-2 text-red-600 hover:text-red-700"
                    onClick={logout}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>

            {/* Travel Preferences Card */}
            <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-bold flex items-center">
                  <Sparkles className="w-4 h-4 text-purple-600 mr-2" />
                  Travel Preferences
                </h3>
                {!isEditingPrefs ? (
                  <button
                    onClick={() => setIsEditingPrefs(true)}
                    className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center space-x-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                ) : (
                  <button
                    onClick={handleSavePrefs}
                    className="text-xs text-green-600 hover:text-green-700 font-bold flex items-center space-x-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                )}
              </div>

              {isEditingPrefs ? (
                <div className="space-y-3 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Flight Seat Preference
                    </label>
                    <select
                      value={seatPref}
                      onChange={(e) => setSeatPref(e.target.value)}
                      className="w-full border rounded-lg px-2 py-1.5 text-xs bg-white"
                    >
                      <option value="WINDOW">Window Seat</option>
                      <option value="AISLE">Aisle Seat</option>
                      <option value="EXTRA_LEGROOM">Extra Legroom</option>
                      <option value="FRONT">Front Row</option>
                      <option value="ANY">Any Seat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Hotel Room Preference
                    </label>
                    <select
                      value={roomPref}
                      onChange={(e) => setRoomPref(e.target.value)}
                      className="w-full border rounded-lg px-2 py-1.5 text-xs bg-white"
                    >
                      <option value="STANDARD">Standard Room</option>
                      <option value="DELUXE">Deluxe Room</option>
                      <option value="SUITE">Executive Suite</option>
                      <option value="KING_BED">King Bed</option>
                      <option value="HIGH_FLOOR">High Floor</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-gray-100">
                    <span className="text-gray-500">Seat Preference:</span>
                    <span className="font-semibold text-blue-800 bg-blue-50 px-2 py-0.5 rounded">
                      {user?.preferences?.seatPreference || "Window Seat"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-gray-500">Room Preference:</span>
                    <span className="font-semibold text-green-800 bg-green-50 px-2 py-0.5 rounded">
                      {user?.preferences?.roomPreference || "Deluxe Room"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bookings & Refunds Section */}
          <div className="md:col-span-2">
            {/* Tab navigation */}
            <div className="flex space-x-2 mb-4 bg-gray-200 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab("bookings")}
                className={`flex-1 py-2 rounded-lg font-semibold text-sm transition-all ${
                  activeTab === "bookings"
                    ? "bg-white text-gray-900 shadow"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                My Bookings ({user?.bookings?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab("refunds")}
                className={`flex-1 py-2 rounded-lg font-semibold text-sm transition-all flex items-center justify-center space-x-1.5 ${
                  activeTab === "refunds"
                    ? "bg-white text-gray-900 shadow"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Cancellations & Refunds</span>
              </button>
            </div>

            {activeTab === "refunds" ? (
              <RefundHistory userId={user?.id} />
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-6">My Bookings</h2>
                {(!user?.bookings || user.bookings.length === 0) ? (
                  <p className="text-gray-500 py-8 text-center">No bookings found.</p>
                ) : (
                  <div className="space-y-6">
                    {user?.bookings.map((booking: any, index: any) => {
                      const isCancelled = booking?.status?.toUpperCase() === "CANCELLED";
                      return (
                        <div
                          key={index}
                          className={`border rounded-lg p-4 transition-shadow ${
                            isCancelled
                              ? "bg-gray-50 border-gray-300 opacity-90"
                              : "hover:shadow-md border-gray-200"
                          }`}
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-3">
                              {booking?.type === "Flight" ? (
                                <div className={`p-2 rounded-lg ${isCancelled ? "bg-gray-200" : "bg-blue-100"}`}>
                                  <Plane className={`w-6 h-6 ${isCancelled ? "text-gray-500" : "text-blue-600"}`} />
                                </div>
                              ) : (
                                <div className={`p-2 rounded-lg ${isCancelled ? "bg-gray-200" : "bg-green-100"}`}>
                                  <Building2 className={`w-6 h-6 ${isCancelled ? "text-gray-500" : "text-green-600"}`} />
                                </div>
                              )}
                              <div>
                                <div className="flex items-center space-x-2">
                                  <h3 className="font-semibold">{booking?.type}</h3>
                                  {isCancelled ? (
                                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-700">
                                      CANCELLED
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-700">
                                      CONFIRMED
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-500">
                                  Booking ID: {booking?.id || booking?.bookingId}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">
                                ₹ {Number(booking?.totalPrice || 0).toLocaleString("en-IN")}
                              </p>
                              <p className="text-sm text-gray-500">{booking?.type}</p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(booking?.date)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <MapPin className="w-4 h-4" />
                              <span>{booking?.type}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <CreditCard className="w-4 h-4" />
                              <span>{isCancelled ? "Refund Initiated" : "Paid"}</span>
                            </div>
                          </div>

                          {(booking?.selectedSeats?.length > 0 || booking?.selectedRoomType) && (
                            <div className="flex flex-wrap gap-2 mt-2.5">
                              {booking?.selectedSeats?.length > 0 && (
                                <span className="inline-flex items-center text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
                                  <Plane className="w-3 h-3 mr-1" />
                                  Seat(s): {booking.selectedSeats.join(", ")}
                                </span>
                              )}
                              {booking?.selectedRoomType && (
                                <span className="inline-flex items-center text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-md">
                                  <Building2 className="w-3 h-3 mr-1" />
                                  Room: {booking.selectedRoomType}
                                </span>
                              )}
                            </div>
                          )}

                          {isCancelled && booking?.refundAmount != null && (
                            <div className="mt-3 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex flex-wrap justify-between items-center gap-2">
                              <span>
                                Cancelled: {booking?.cancellationReason || "User request"}
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="font-medium text-red-700">
                                  Deduction: ₹{Number(
                                    booking?.cancellationFee ??
                                      Math.max(0, Number(booking?.totalPrice || 0) - Number(booking.refundAmount || 0))
                                  ).toLocaleString("en-IN")}
                                </span>
                                <span className="font-bold text-green-700">
                                  Refund: ₹{Number(booking.refundAmount).toLocaleString("en-IN")}
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="flex gap-2 mt-4">
                            {booking?.type === "Flight" && !isCancelled && (
                              <button
                                onClick={() =>
                                  router.push(
                                    `/flight-status?flightId=${encodeURIComponent(
                                      booking?.bookingId
                                    )}`
                                  )
                                }
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors text-sm"
                              >
                                Track Flight
                              </button>
                            )}

                            {!isCancelled && (
                              <button
                                onClick={() => {
                                  setSelectedBookingToCancel(booking);
                                  setIsCancelDialogOpen(true);
                                }}
                                className="flex-1 border border-red-300 hover:bg-red-50 text-red-600 font-semibold py-2 rounded-lg transition-colors text-sm"
                              >
                                Cancel Booking
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cancellation Dialog */}
      {selectedBookingToCancel && (
        <CancellationDialog
          booking={selectedBookingToCancel}
          userId={user?.id}
          isOpen={isCancelDialogOpen}
          onClose={() => {
            setIsCancelDialogOpen(false);
            setSelectedBookingToCancel(null);
          }}
          onSuccess={async (refund: any) => {
            if (user?.email) {
              try {
                const refreshed = await getuserbyemail(user.email);
                if (refreshed) {
                  dispatch(setUser(refreshed));
                }
              } catch (e) {
                const updatedBookings = user.bookings?.map((b: any) => {
                  const bRef = b.id || b.bookingId;
                  if (bRef === refund.bookingReference) {
                    return { ...b, status: "CANCELLED", refundAmount: refund.refundAmount, cancellationFee: refund.cancellationFee };
                  }
                  return b;
                });
                dispatch(setUser({ ...user, bookings: updatedBookings }));
              }
            }
            setActiveTab("refunds");
          }}
        />
      )}
    </div>
  );
};

export default index;