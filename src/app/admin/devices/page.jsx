"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import apiService from "../../../services/api";
import AdminRoute from "../../../components/AdminRoute";

function DevicesManagementContent() {
  const router = useRouter();
  const [devices, setDevices] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDevice, setEditingDevice] = useState(null);
  const [viewMode, setViewMode] = useState("grouped"); // "grouped" or "list"
  const [newDevice, setNewDevice] = useState({
    name: "",
    maxConsumption: "",
    userId: "",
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

        if (payload.role !== "ADMIN") {
          router.push("/dashboard");
          return;
        }

        const userData = {
          id: payload.sub,
          email: payload.sub,
          role: payload.role,
        };

        setUser(userData);
        await loadData();
      } catch (error) {
        console.error("Invalid token:", error);
        apiService.logout();
        router.push("/login");
      }
    };

    checkAuth();
  }, [router]);

  const loadData = async () => {
    try {
      const [allDevices, allUsers] = await Promise.all([
        apiService.getAllDevices(),
        apiService.getAllUsers(),
      ]);
      setDevices(allDevices);
      setUsers(allUsers);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDevice = async (e) => {
    e.preventDefault();
    try {
      const deviceData = {
        name: newDevice.name,
        maxConsumption: parseFloat(newDevice.maxConsumption),
        userId: newDevice.userId ? parseInt(newDevice.userId) : null,
      };

      await apiService.createDevice(deviceData);
      setNewDevice({ name: "", maxConsumption: "", userId: "" });
      setShowAddForm(false);
      await loadData();
    } catch (error) {
      console.error("Error adding device:", error);
      alert("Error adding device");
    }
  };

  const handleEditDevice = async (e) => {
    e.preventDefault();
    try {
      const deviceData = {
        name: editingDevice.name,
        maxConsumption: parseFloat(editingDevice.maxConsumption),
        userId: editingDevice.userId ? parseInt(editingDevice.userId) : null,
      };

      await apiService.updateDevice(editingDevice.id, deviceData);
      setEditingDevice(null);
      await loadData();
    } catch (error) {
      console.error("Error updating device:", error);
      alert("Error updating device");
    }
  };

  const handleDeleteDevice = async (deviceId) => {
    if (window.confirm("Are you sure you want to delete this device?")) {
      try {
        await apiService.deleteDevice(deviceId);
        await loadData();
      } catch (error) {
        console.error("Error deleting device:", error);
        alert("Error deleting device");
      }
    }
  };

  const handleAssignDevice = async (deviceId, userId) => {
    try {
      await apiService.assignDeviceToUser(deviceId, userId);
      await loadData();
    } catch (error) {
      console.error("Error assigning device:", error);
      alert("Error assigning device");
    }
  };

  const handleUnassignDevice = async (deviceId) => {
    try {
      await apiService.unassignDeviceFromUser(deviceId);
      await loadData();
    } catch (error) {
      console.error("Error unassigning device:", error);
      alert("Error unassigning device");
    }
  };

  const handleChange = (e, isEditing = false) => {
    const { name, value } = e.target;
    if (isEditing) {
      setEditingDevice((prev) => ({
        ...prev,
        [name]: value,
      }));
    } else {
      setNewDevice((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const getUserName = (userId) => {
    const user = users.find((u) => u.id === userId);
    return user ? user.username : "Unknown";
  };

  const getDevicesByUser = () => {
    const devicesByUser = {};

    // Add users with devices
    devices.forEach((device) => {
      if (device.userId) {
        if (!devicesByUser[device.userId]) {
          devicesByUser[device.userId] = {
            user: users.find((u) => u.id === device.userId),
            devices: [],
          };
        }
        devicesByUser[device.userId].devices.push(device);
      }
    });

    // Add unassigned devices
    const unassignedDevices = devices.filter((device) => !device.userId);
    if (unassignedDevices.length > 0) {
      devicesByUser["unassigned"] = {
        user: { id: null, username: "Unassigned Devices", role: "SYSTEM" },
        devices: unassignedDevices,
      };
    }

    return devicesByUser;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <svg
            className="animate-spin h-5 w-5 text-gray-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <span className="text-gray-600">Loading devices...</span>
        </div>
      </div>
    );
  }

  const devicesByUser = getDevicesByUser();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push("/dashboard")}
                className="btn-ghost"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Back to Dashboard
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div>
                <h1 className="text-2xl font-semibold text-gray-950">
                  Device Management
                </h1>
                <p className="text-gray-600 mt-1">
                  Manage all devices in the system
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("grouped")}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    viewMode === "grouped"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Grouped
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    viewMode === "list"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  List
                </button>
              </div>
              <button
                onClick={() => setShowAddForm(true)}
                className="btn-primary"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                Add Device
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-accent-100 rounded-xl">
                <svg
                  className="w-6 h-6 text-accent-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Devices
                </p>
                <p className="text-2xl font-semibold text-gray-950">
                  {devices.length}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-xl">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Assigned</p>
                <p className="text-2xl font-semibold text-gray-950">
                  {devices.filter((d) => d.userId).length}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-xl">
                <svg
                  className="w-6 h-6 text-yellow-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.734-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Unassigned</p>
                <p className="text-2xl font-semibold text-gray-950">
                  {devices.filter((d) => !d.userId).length}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-xl">
                <svg
                  className="w-6 h-6 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Consumption
                </p>
                <p className="text-2xl font-semibold text-gray-950">
                  {devices
                    .reduce(
                      (sum, device) => sum + (device.maxConsumption || 0),
                      0
                    )
                    .toFixed(1)}
                  <span className="text-sm font-normal text-gray-600 ml-1">
                    kW
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === "grouped" ? (
          /* Grouped View */
          <div className="space-y-6">
            {Object.entries(devicesByUser).map(([userId, group]) => (
              <div key={userId} className="card">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        group.user.role === "SYSTEM"
                          ? "bg-gray-100"
                          : group.user.role === "ADMIN"
                          ? "bg-purple-100"
                          : "bg-green-100"
                      }`}
                    >
                      <span
                        className={`text-sm font-medium ${
                          group.user.role === "SYSTEM"
                            ? "text-gray-600"
                            : group.user.role === "ADMIN"
                            ? "text-purple-600"
                            : "text-green-600"
                        }`}
                      >
                        {group.user.username?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-lg font-semibold text-gray-950">
                        {group.user.username}
                      </h3>
                      {group.user.role !== "SYSTEM" && (
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            group.user.role === "ADMIN"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {group.user.role}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    {group.devices.length} device
                    {group.devices.length !== 1 ? "s" : ""}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.devices.map((device) => (
                    <div
                      key={device.id}
                      className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-950">
                          {device.name}
                        </h4>
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => setEditingDevice(device)}
                            className="text-gray-400 hover:text-accent-600 transition-colors"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteDevice(device.id)}
                            className="text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        Max: {device.maxConsumption} kW
                      </p>
                      {device.userId ? (
                        <button
                          onClick={() => handleUnassignDevice(device.id)}
                          className="text-xs text-red-600 hover:text-red-700 font-medium"
                        >
                          Unassign Device
                        </button>
                      ) : (
                        <select
                          onChange={(e) =>
                            e.target.value &&
                            handleAssignDevice(
                              device.id,
                              parseInt(e.target.value)
                            )
                          }
                          className="text-xs border border-gray-200 rounded px-2 py-1 text-gray-600"
                          defaultValue=""
                        >
                          <option value="">Assign to user...</option>
                          {users.map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.username}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="card">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Device
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Consumption
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assigned To
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {devices.map((device) => (
                    <tr key={device.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                            <svg
                              className="w-5 h-5 text-gray-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
                              />
                            </svg>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-950">
                              {device.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {device.maxConsumption} kW
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {device.userId ? (
                          <span className="text-sm text-gray-950">
                            {getUserName(device.userId)}
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        #{device.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => setEditingDevice(device)}
                            className="text-accent-600 hover:text-accent-700 font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteDevice(device.id)}
                            className="text-red-600 hover:text-red-700 font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Add Device Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-950">
                Add New Device
              </h3>
              <button
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddDevice} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-950 mb-2">
                  Device Name
                </label>
                <input
                  className="input-field"
                  type="text"
                  name="name"
                  value={newDevice.name}
                  onChange={handleChange}
                  placeholder="Enter device name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-950 mb-2">
                  Max Consumption (kW)
                </label>
                <input
                  className="input-field"
                  type="number"
                  step="0.1"
                  name="maxConsumption"
                  value={newDevice.maxConsumption}
                  onChange={handleChange}
                  placeholder="Enter max consumption"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-950 mb-2">
                  Assign to User (Optional)
                </label>
                <select
                  className="input-field"
                  name="userId"
                  value={newDevice.userId}
                  onChange={handleChange}
                >
                  <option value="">Select user (optional)</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.username} ({user.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Add Device
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Device Modal */}
      {editingDevice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-950">
                Edit Device
              </h3>
              <button
                onClick={() => setEditingDevice(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleEditDevice} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-950 mb-2">
                  Device Name
                </label>
                <input
                  className="input-field"
                  type="text"
                  name="name"
                  value={editingDevice.name}
                  onChange={(e) => handleChange(e, true)}
                  placeholder="Enter device name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-950 mb-2">
                  Max Consumption (kW)
                </label>
                <input
                  className="input-field"
                  type="number"
                  step="0.1"
                  name="maxConsumption"
                  value={editingDevice.maxConsumption}
                  onChange={(e) => handleChange(e, true)}
                  placeholder="Enter max consumption"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-950 mb-2">
                  Assigned to User
                </label>
                <select
                  className="input-field"
                  name="userId"
                  value={editingDevice.userId || ""}
                  onChange={(e) => handleChange(e, true)}
                >
                  <option value="">Unassigned</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.username} ({user.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingDevice(null)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DevicesManagement() {
  return (
    <AdminRoute>
      <DevicesManagementContent />
    </AdminRoute>
  );
}
