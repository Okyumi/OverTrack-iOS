// OverTrack API Client
// Change API_BASE_URL to your deployed server URL for production.
// For local development: http://localhost:5000
// For production: your deployed server URL

export const API_BASE_URL = "http://localhost:5000";

class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  body?: unknown
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;

  const options: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  };

  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const data = await response.json();
      message = data.message || data.error || message;
    } catch {
      // ignore parse errors
    }
    throw new ApiError(response.status, message);
  }

  return response.json() as Promise<T>;
}

// ---- Route endpoints ----

export const routesApi = {
  list: () => request<import("../types/schema").Route[]>("GET", "/api/routes"),

  get: (id: number) =>
    request<import("../types/schema").RouteWithLegs>("GET", `/api/routes/${id}`),

  getLegs: (id: number) =>
    request<import("../types/schema").RouteLeg[]>(
      "GET",
      `/api/routes/${id}/legs`
    ),

  search: (fromCity: string, toCity: string) =>
    request<import("../types/schema").RouteWithLegs>(
      "POST",
      "/api/routes/search",
      { fromCity, toCity }
    ),
};

// ---- Operator endpoints ----

export const operatorsApi = {
  list: (params?: { country?: string; type?: string }) => {
    const qs = new URLSearchParams();
    if (params?.country) qs.set("country", params.country);
    if (params?.type) qs.set("type", params.type);
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return request<import("../types/schema").Operator[]>(
      "GET",
      `/api/operators${query}`
    );
  },

  get: (id: number) =>
    request<import("../types/schema").Operator>("GET", `/api/operators/${id}`),
};

// ---- Itinerary endpoints ----

export const itinerariesApi = {
  create: (payload: import("../types/schema").CreateItineraryPayload) =>
    request<import("../types/schema").Itinerary>(
      "POST",
      "/api/itineraries",
      payload
    ),

  get: (id: number) =>
    request<import("../types/schema").Itinerary>(
      "GET",
      `/api/itineraries/${id}`
    ),
};

export { ApiError };
