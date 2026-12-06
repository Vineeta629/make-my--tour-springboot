import axios from "axios";

const BACKEND_URL = "https://make-my-tour-springboot-usn1.onrender.com";
export const login = async (email, password) => {
  try {
    const url = `${BACKEND_URL}/user/login?email=${email}&password=${password}`;
    const res = await axios.post(url,{});
    const data = res.data;
    // console.log(data);
    return data;
  } catch (error) {
    throw error;
  }
};

export const signup = async (
  firstName,
  lastName,
  email,
  phoneNumber,
  password,
) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/user/signup`, {
      firstName,
      lastName,
      email,
      phoneNumber,
      password,
    });
    const data = res.data;
    // console.log(data);
    return data;
  } catch (error) {
    throw error;
  }
};

export const getuserbyemail = async (email) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/user/email?email=${email}`);
    const data = res.data;
    return data;
  } catch (error) {
    throw error;
  }
};

export const editprofile = async (
  id,
  firstName,
  lastName,
  email,
  phoneNumber,
) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/user/edit?id=${id}`, {
      firstName,
      lastName,
      email,
      phoneNumber,
    });
    const data = res.data;
    return data;
  } catch (error) {}
};
export const getflight = async () => {
  try {
    const res = await axios.get(`${BACKEND_URL}/flight`);

    return res.data.map((entry) => ({
      ...entry.item,
      id: entry.item?.id || entry.item?._id,
      price: entry.dynamicPrice,
      basePrice: entry.basePrice,
      dynamicPrice: entry.dynamicPrice,
      increasePercent: entry.increasePercent,
      pricingReason: entry.pricingReason,
    }));
  } catch (error) {
    console.error("Error fetching flights:", error);
    throw error;
  }
};
export const addflight = async (
  flightName,
  from,
  to,
  departureTime,
  arrivalTime,
  price,
  availableSeats,
) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/admin/flight`, {
      flightName,
      from,
      to,
      departureTime,
      arrivalTime,
      price,
      availableSeats,
    });
    const data = res.data;
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const editflight = async (
  id,
  flightName,
  from,
  to,
  departureTime,
  arrivalTime,
  price,
  availableSeats,
) => {
  try {
    const res = await axios.put(`${BACKEND_URL}/admin/flight/${id}`, {
      flightName,
      from,
      to,
      departureTime,
      arrivalTime,
      price,
      availableSeats,
    });
    const data = res.data;
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const gethotel = async () => {
  try {
    const res = await axios.get(`${BACKEND_URL}/hotel`);

    return res.data.map((entry) => ({
      ...entry.item,
      id: entry.item?.id || entry.item?._id,
      pricePerNight: entry.dynamicPrice,
      basePrice: entry.basePrice,
      dynamicPrice: entry.dynamicPrice,
      increasePercent: entry.increasePercent,
      pricingReason: entry.pricingReason,
    }));
  } catch (error) {
    console.error("Error fetching hotels:", error);
    throw error;
  }
};
export const addhotel = async (
  hotelName,
  location,
  pricePerNight,
  availableRooms,
  amenities,
) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/admin/hotel`, {
      hotelName,
      location,
      pricePerNight,
      availableRooms,
      amenities,
    });
    const data = res.data;
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const edithotel = async (
  id,
  hotelName,
  location,
  pricePerNight,
  availableRooms,
  amenities,
) => {
  try {
    const res = await axios.put(`${BACKEND_URL}/admin/hotel/${id}`, {
      hotelName,
      location,
      pricePerNight,
      availableRooms,
      amenities,
    });
    const data = res.data;
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const handleflightbooking = async (
  userId,
  flightId,
  seats,
  price,
  selectedSeats = [],
  freezeApplied = false
) => {
  try {
    let url = `${BACKEND_URL}/booking/flight?userId=${encodeURIComponent(userId)}&flightId=${encodeURIComponent(flightId)}&seats=${seats}&price=${price}&freezeApplied=${Boolean(freezeApplied)}`;
    if (selectedSeats && selectedSeats.length > 0) {
      url += `&selectedSeats=${encodeURIComponent(selectedSeats.join(","))}`;
    }
    const res = await axios.post(url);
    const data = res.data;
    return data;
  } catch (error) {
    console.error("Flight booking error:", error);
    throw error.response?.data?.message || error.message || "Flight booking failed";
  }
};

export const handlehotelbooking = async (userId, hotelId, rooms, price, roomTypeId = "") => {
  try {
    let url = `${BACKEND_URL}/booking/hotel?userId=${encodeURIComponent(userId)}&hotelId=${encodeURIComponent(hotelId)}&rooms=${rooms}&price=${price}`;
    if (roomTypeId) {
      url += `&roomTypeId=${encodeURIComponent(roomTypeId)}`;
    }
    const res = await axios.post(url);
    return res.data;
  } catch (error) {
    console.error(
      "Hotel booking error:",
      error.response?.data || error.message
    );
    throw error.response?.data?.message || error.message || "Hotel booking failed";
  }
};

export const getFlightSeats = async (flightId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/flight/${flightId}/seats`);
    return res.data;
  } catch (error) {
    console.error("Error fetching flight seats:", error);
    return [];
  }
};

export const getHotelRooms = async (hotelId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/hotel/${hotelId}/rooms`);
    return res.data;
  } catch (error) {
    console.error("Error fetching hotel rooms:", error);
    return [];
  }
};

export const saveUserPreferences = async (userId, preferences) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/user/${userId}/preferences`, preferences);
    return res.data;
  } catch (error) {
    console.error("Error saving preferences:", error);
    throw error;
  }
};

export const getUserPreferences = async (userId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/user/${userId}/preferences`);
    return res.data;
  } catch (error) {
    console.error("Error fetching preferences:", error);
    return null;
  }
};
export const getFlightStatus = async (flightId) => {
  try {
    const res = await axios.get(
      `${BACKEND_URL}/flight-status/${flightId}`
    );

    return res.data;
  } catch (error) {
    console.error(
      "Error fetching flight status:",
      error.response?.data || error.message
    );

    return null;
  }
};
export const getFlightNotifications = async (flightId) => {
  try {
    const res = await axios.get(
      `${BACKEND_URL}/flight-notifications/${flightId}`
    );

    return res.data;
  } catch (error) {
    console.error(
      "Error fetching flight notifications:",
      error.response?.data || error.message
    );

    return [];
  }
};
export const getPricingRules = async () => {
  try {
    const res = await axios.get(`${BACKEND_URL}/pricing/rules`);
    return res.data;
  } catch (error) {
    console.error("Error fetching pricing rules:", error);
    throw error;
  }
};

export const addPricingRule = async (rule) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/pricing/rules`, rule);
    return res.data;
  } catch (error) {
    console.error("Error adding pricing rule:", error);
    throw error;
  }
};


export const updatePricingRule = async (id, active) => {
  try {
    const res = await axios.put(
      `${BACKEND_URL}/pricing/rules/${id}/status`,
      null,
      {
        params: { active },
      }
    );

    return res.data;
  } catch (error) {
    console.error("Error updating pricing rule:", error);
    throw error;
  }
};


export const getPriceHistory = async (type, targetId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/pricing/history`, {
      params: { type, targetId },
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching price history:", error);
    throw error;
  }
};
export const createPriceFreeze = async (
  userId,
  type,
  targetId,
  currentPrice,
  durationMinutes
) => {
  const res = await axios.post(`${BACKEND_URL}/price-freeze`, null, {
    params: {
      userId,
      type,
      targetId,
      currentPrice,
      durationMinutes,
    },
  });

  return res.data;
};

export const getPriceFreeze = async (userId, type, targetId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/price-freeze`, {
      params: {
        userId,
        type,
        targetId,
      },
    });

    return res.data && res.data.lockedPrice != null ? res.data : null;
  } catch (error) {
    console.error("Error fetching price freeze:", error);
    return null;
  }
};

export const previewRefund = async (bookingType, createdAt, date, originalPrice) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/refund/preview`, {
      params: {
        bookingType,
        createdAt,
        date,
        originalPrice,
      },
    });
    return res.data;
  } catch (error) {
    console.error("Error previewing refund:", error);
    throw error;
  }
};

export const cancelBooking = async (userId, bookingReference, reason, notes) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/refund/cancel`, {
      userId,
      bookingReference,
      reason,
      notes,
    });
    return res.data;
  } catch (error) {
    console.error("Error cancelling booking:", error);
    throw error.response?.data?.error || error.message || "Cancellation failed";
  }
};

export const getUserRefunds = async (userId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/refund/user/${userId}`);
    return res.data;
  } catch (error) {
    console.error("Error fetching user refunds:", error);
    return [];
  }
};

export const getAllRefunds = async (status) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/refund/all`, {
      params: status && status !== "ALL" ? { status } : {},
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching all refunds:", error);
    return [];
  }
};

export const updateRefundStatus = async (refundId, status) => {
  try {
    const res = await axios.put(`${BACKEND_URL}/refund/${refundId}/status`, null, {
      params: { status },
    });
    return res.data;
  } catch (error) {
    console.error("Error updating refund status:", error);
    throw error.response?.data?.error || error.message || "Status update failed";
  }
};

export const getCancellationPolicies = async () => {
  try {
    const res = await axios.get(`${BACKEND_URL}/refund/policies`);
    return res.data;
  } catch (error) {
    console.error("Error fetching cancellation policies:", error);
    return [];
  }
};

export const saveCancellationPolicy = async (policy) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/refund/policies`, policy);
    return res.data;
  } catch (error) {
    console.error("Error saving cancellation policy:", error);
    throw error;
  }
};

// Task 5: Reviews and Ratings APIs
export const createReview = async (reviewData) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/reviews`, reviewData);
    return res.data;
  } catch (error) {
    console.error("Error creating review:", error);
    throw error.response?.data?.error || error.message || "Failed to submit review";
  }
};

export const getReviews = async (targetType, targetId, sortBy = "newest", ratingFilter = 0) => {
  try {
    const params = { sortBy };
    if (ratingFilter && ratingFilter > 0) params.ratingFilter = ratingFilter;
    const res = await axios.get(`${BACKEND_URL}/reviews/${targetType}/${targetId}`, { params });
    return res.data;
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return [];
  }
};

export const getReviewSummary = async (targetType, targetId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/reviews/${targetType}/${targetId}/summary`);
    return res.data;
  } catch (error) {
    console.error("Error fetching review summary:", error);
    return { averageRating: 0, totalCount: 0, breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
  }
};

export const markReviewHelpful = async (reviewId, userId) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/reviews/${reviewId}/helpful?userId=${userId}`);
    return res.data;
  } catch (error) {
    console.error("Error marking review helpful:", error);
    throw error;
  }
};

export const replyToReview = async (reviewId, userId, userName, comment, isAdmin = false) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/reviews/${reviewId}/reply`, {
      userId,
      userName,
      comment,
      isAdmin,
    });
    return res.data;
  } catch (error) {
    console.error("Error replying to review:", error);
    throw error.response?.data?.error || error.message || "Failed to submit reply";
  }
};

export const flagReview = async (reviewId, userId, reason) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/reviews/${reviewId}/flag?userId=${userId}&reason=${encodeURIComponent(reason)}`);
    return res.data;
  } catch (error) {
    console.error("Error flagging review:", error);
    throw error.response?.data?.error || error.message || "Failed to flag review";
  }
};

export const getFlaggedReviews = async () => {
  try {
    const res = await axios.get(`${BACKEND_URL}/reviews/admin/flagged`);
    return res.data;
  } catch (error) {
    console.error("Error fetching flagged reviews:", error);
    return [];
  }
};

export const dismissReviewFlag = async (reviewId) => {
  try {
    const res = await axios.put(`${BACKEND_URL}/reviews/admin/${reviewId}/dismiss`);
    return res.data;
  } catch (error) {
    console.error("Error dismissing flag:", error);
    throw error;
  }
};

export const deleteReview = async (reviewId) => {
  try {
    const res = await axios.delete(`${BACKEND_URL}/reviews/admin/${reviewId}`);
    return res.data;
  } catch (error) {
    console.error("Error deleting review:", error);
    throw error;
  }
};

// Task 6: Personalized Recommendations APIs
export const getRecommendedFlights = async (userId = "") => {
  try {
    const res = await axios.get(`${BACKEND_URL}/recommendations/flights`, {
      params: userId ? { userId } : {},
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching flight recommendations:", error);
    return [];
  }
};

export const getRecommendedHotels = async (userId = "") => {
  try {
    const res = await axios.get(`${BACKEND_URL}/recommendations/hotels`, {
      params: userId ? { userId } : {},
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching hotel recommendations:", error);
    return [];
  }
};

export const submitRecommendationFeedback = async (userId, targetType, targetId, feedback, reason = "") => {
  try {
    const res = await axios.post(`${BACKEND_URL}/recommendations/feedback`, {
      userId,
      targetType,
      targetId,
      feedback,
      reason,
    });
    return res.data;
  } catch (error) {
    console.error("Error submitting recommendation feedback:", error);
    throw error;
  }
};

export const getUserRecommendationFeedback = async (userId) => {
  try {
    const res = await axios.get(`${BACKEND_URL}/recommendations/feedback/${userId}`);
    return res.data;
  } catch (error) {
    console.error("Error fetching recommendation feedback:", error);
    return [];
  }
};

export const getRecommendedDestinations = async (userId = "") => {
  try {
    const url = userId
      ? `${BACKEND_URL}/recommendations/destinations?userId=${encodeURIComponent(userId)}`
      : `${BACKEND_URL}/recommendations/destinations`;
    const res = await axios.get(url);
    return res.data;
  } catch (error) {
    console.error("Error fetching recommended destinations:", error);
    return [];
  }
};