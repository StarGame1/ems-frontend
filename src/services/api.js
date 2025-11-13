const API_BASE_URL = "http://localhost:8080/api";

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  getToken() {
    return localStorage.getItem("token");
  }

  getHeaders() {
    const token = this.getToken();
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getHeaders(),
      ...options,
    };

    console.log("Making request to:", url);
    console.log("Request config:", config);

    const response = await fetch(url, config);

    console.log("Response status:", response.status);
    console.log("Response ok:", response.ok);

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(errorData || `HTTP error! status: ${response.status}`);
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      const data = await response.json();
      console.log("Response data:", data);
      return data;
    }
    return await response.text();
  }

  // Auth endpoints
  async login(credentials) {
    const response = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    if (response.token) {
      localStorage.setItem("token", response.token);

      // Salvează username-ul pentru a-l folosi mai târziu
      localStorage.setItem("currentUsername", response.username);
    }
    return response;
  }

  async register(userData) {
    return await this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  }

  async getCurrentUserId() {
    const username = localStorage.getItem("currentUsername");
    if (!username) return null;

    try {
      const user = await this.getUserByUsername(username);
      const userId = user.id;
      // Cache-uiește ID-ul pentru următoarele requests
      localStorage.setItem("currentUserId", userId);
      return userId;
    } catch (error) {
      console.error("Error getting user ID:", error);
      return null;
    }
  }

  // Metodă helper pentru devices
  async getCurrentUserDevices() {
    let userId = localStorage.getItem("currentUserId");

    if (!userId) {
      userId = await this.getCurrentUserId();
    }

    if (!userId) {
      throw new Error("User ID not found");
    }

    return await this.getDevicesByUserId(userId);
  }

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUsername");
    localStorage.removeItem("currentUserId");
  }

  // User endpoints
  async getAllUsers() {
    return await this.request("/users");
  }

  async getUserById(id) {
    return await this.request(`/users/${id}`);
  }

  async getUserByUsername(username) {
    return await this.request(`/users/username/${username}`);
  }

  async createUser(userData) {
    return await this.request("/users", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  }

  async updateUser(id, userData) {
    return await this.request(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(id) {
    return await this.request(`/users/${id}`, {
      method: "DELETE",
    });
  }

  // Device endpoints
  async getAllDevices() {
    return await this.request("/devices");
  }

  async getDeviceById(id) {
    return await this.request(`/devices/${id}`);
  }

  async getDevicesByUserId(userId) {
    return await this.request(`/devices/user/${userId}`);
  }

  async createDevice(deviceData) {
    return await this.request("/devices", {
      method: "POST",
      body: JSON.stringify(deviceData),
    });
  }

  async updateDevice(id, deviceData) {
    return await this.request(`/devices/${id}`, {
      method: "PUT",
      body: JSON.stringify(deviceData),
    });
  }

  async deleteDevice(id) {
    return await this.request(`/devices/${id}`, {
      method: "DELETE",
    });
  }

  async assignDeviceToUser(deviceId, userId) {
    return await this.request(`/devices/${deviceId}/assign/${userId}`, {
      method: "PUT",
    });
  }

  async unassignDeviceFromUser(deviceId) {
    return await this.request(`/devices/${deviceId}/unassign`, {
      method: "PUT",
    });
  }
}

const apiService = new ApiService();
export default apiService;
