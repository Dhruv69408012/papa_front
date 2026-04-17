const API_BASE_URL =
   "http://ec2-13-204-30-55.ap-south-1.compute.amazonaws.com:3000/api";
  //"http://localhost:3000/api";

// Add retry helper at the top of the file
async function retryOperation(operation, maxRetries = 3, delay = 1000) {
  let lastError;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (i < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }
  throw lastError;
}

async function loadRoomBookings(roomNumber) {
  const response = await fetch(`${API_BASE_URL}/bookings/${roomNumber}`);
  if (!response.ok) {
    throw new Error("Failed to load room bookings");
  }
  return response.json();
}

async function addBooking(bookingData) {
  return retryOperation(async () => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bookingData),
    });
    if (!response.ok) {
      throw new Error("Failed to add booking");
    }
    return response.json();
  });
}

async function removeBooking(bookingData) {
  return retryOperation(async () => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bookingData),
    });
    if (!response.ok) {
      throw new Error("Failed to remove booking");
    }
    return response.json();
  });
}

async function updateBookingStatus(bookingData) {
  return retryOperation(async () => {
    const response = await fetch(`${API_BASE_URL}/bookings/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bookingData),
    });
    if (!response.ok) {
      throw new Error("Failed to update booking status");
    }
    return response.json();
  });
}

async function downloadBookingsCSV() {
  //("Downloading CSV");
  const response = await fetch(`${API_BASE_URL}/bookings/csv`);
  //("Response", response);
  if (!response.ok) {
    throw new Error("Failed to download bookings CSV");
  }
  return response.text();
}

// Load all rooms
async function loadAllRooms() {
  try {
    const response = await fetch(`${API_BASE_URL}/rooms`);
    if (!response.ok) {
      throw new Error("Failed to load rooms");
    }
    return await response.json();
  } catch (error) {
    console.error("Error loading rooms:", error);
    throw error;
  }
}

// Edit room
async function editRoom(roomData) {
  try {
    //(roomData);
    const response = await fetch(`${API_BASE_URL}/rooms/edit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(roomData),
    });

    if (!response.ok) {
      throw new Error("Failed to edit room");
    }

    return await response.json();
  } catch (error) {
    console.error("Error editing room:", error);
    throw error;
  }
}

// Update room type and status
async function updateRoom(roomNumber, roomData) {
  return retryOperation(async () => {
    const response = await fetch(`${API_BASE_URL}/rooms/${roomNumber}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(roomData),
    });

    if (!response.ok) {
      throw new Error("Failed to update room");
    }

    return response.json();
  });
}


// Generic CSV parser
function parseCSV(csvString) {
  const lines = csvString.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",");
  return lines.slice(1).map((line) => {
    const values = line.split(",");
    const obj = {};
    headers.forEach((h, i) => (obj[h] = values[i]));
    return obj;
  });
}

// Move a booking to a new room/share
async function moveBooking(moveData) {
  const response = await fetch(`${API_BASE_URL}/bookings/move`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(moveData),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Failed to move patient");
  }
  return response.json();
}
