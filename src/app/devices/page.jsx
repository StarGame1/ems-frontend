"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import apiService from "../../services/api";

export default function DevicesPage() {
  const router = useRouter();
  const [devices, setDevices] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDevice, setNewDevice] = useState({
    name: "",
    maxConsumption: "",
  });

  useEffect(() => {
    const checkAuth = async () => {
      const token = apiService.getToken();
      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const payload = JSON.parse(atob(token.split(".")[1]));

        // Încearcă să iei user ID din localStorage
        let userId = localStorage.getItem("currentUserId");

        // Dacă nu există în localStorage, încearcă să îl obții
        if (!userId) {
          console.log("No userId in localStorage, fetching...");
          userId = await apiService.getCurrentUserId();

          if (!userId) {
            console.log("Could not get userId, redirecting to dashboard");
            router.push("/dashboard");
            return;
          }
        }

        console.log("Using userId:", userId);

        const userData = {
          id: userId,
          email: payload.sub,
          role: payload.role,
        };

        setUser(userData);
        await loadDevices(userId); // Așteaptă să se încarce device-urile
      } catch (error) {
        console.error("Invalid token:", error);
        apiService.logout();
        router.push("/login");
      }
    };

    checkAuth();
  }, [router]);

  const loadDevices = async (userId) => {
    try {
      console.log("Loading devices for userId:", userId);

      if (!userId) {
        console.error("userId is undefined in loadDevices");
        setLoading(false);
        return;
      }

      const userDevices = await apiService.getDevicesByUserId(userId);
      setDevices(userDevices);
    } catch (error) {
      console.error("Error loading devices:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDevice = async (e) => {
    e.preventDefault();
    try {
      if (!user || !user.id) {
        console.error("User ID not available");
        return;
      }

      const deviceData = {
        name: newDevice.name,
        maxConsumption: parseFloat(newDevice.maxConsumption),
        userId: parseInt(user.id),
      };

      console.log("Creating device with data:", deviceData);

      await apiService.createDevice(deviceData);
      setNewDevice({ name: "", maxConsumption: "" });
      setShowAddForm(false);
      await loadDevices(user.id);
    } catch (error) {
      console.error("Error adding device:", error);
    }
  };

  const handleUnassignDevice = async (deviceId) => {
    try {
      await apiService.unassignDeviceFromUser(deviceId);
      loadDevices(user.id);
    } catch (error) {
      console.error("Error removing device:", error);
    }
  };

  const handleLogout = () => {
    apiService.logout();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">My Devices</h1>
            <div className="space-x-4">
              <button
                onClick={() => router.push("/dashboard")}
                className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
              >
                Dashboard
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="mb-6">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
            >
              Add New Device
            </button>
          </div>

          {showAddForm && (
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-4">Add New Device</h3>
              <form onSubmit={handleAddDevice} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Device Name
                  </label>
                  <input
                    type="text"
                    value={newDevice.name}
                    onChange={(e) =>
                      setNewDevice({ ...newDevice, name: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Max Consumption (kW)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newDevice.maxConsumption}
                    onChange={(e) =>
                      setNewDevice({
                        ...newDevice,
                        maxConsumption: e.target.value,
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                  >
                    Add Device
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {devices.map((device) => (
              <div
                key={device.id}
                className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
              >
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {device.name}
                </h3>
                <p className="text-gray-600 mb-4">
                  Max Consumption: {device.maxConsumption} kW
                </p>
                <button
                  onClick={() => handleUnassignDevice(device.id)}
                  className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-3 rounded text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {devices.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">
                No devices found. Add your first device!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
