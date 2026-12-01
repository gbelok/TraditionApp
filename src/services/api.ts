// src/services/api.ts
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.apiUrl || process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
const SUPABASE_URL = Constants.expoConfig?.extra?.supabaseUrl || process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = Constants.expoConfig?.extra?.supabaseAnonKey || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'An error occurred',
      };
    }
  }

  // Events API
  async getEvents() {
    return this.request('/api/events', {
      method: 'GET',
    });
  }

  async createEvent(eventData: {
    user_id: string;
    event_type: string;
    religion?: string;
    event_date?: string;
  }) {
    return this.request('/api/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  async getEvent(id: string) {
    return this.request(`/api/events/${id}`, {
      method: 'GET',
    });
  }

  async updateEvent(id: string, eventData: any) {
    return this.request(`/api/events/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(eventData),
    });
  }

  async deleteEvent(id: string) {
    return this.request(`/api/events/${id}`, {
      method: 'DELETE',
    });
  }

  // Tasks API
  async getTasks(eventId?: string) {
    const query = eventId ? `?event_id=${eventId}` : '';
    return this.request(`/api/tasks${query}`, {
      method: 'GET',
    });
  }

  async createTask(taskData: {
    event_id: string;
    task_name: string;
    completed?: boolean;
  }) {
    return this.request('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  }

  // Vendors API (calls Supabase Edge Function)
  async getVendorRecommendations(params: {
    religion: string;
    eventType: string;
    vendorType?: string;
    location?: string;
    budget?: string;
  }) {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/vendors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify(params),
      });

      const data = await response.json();
      return data as {
        success: boolean;
        data?: {
          categories: Array<{
            name: string;
            description: string;
            tips: string[];
            searchTerms: string[];
          }>;
          generalAdvice: string;
        };
        error?: string;
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'An error occurred',
      };
    }
  }

  // Saved Artists API (calls Supabase Edge Function)
  async saveArtist(params: {
    userId: string;
    artistName: string;
    artistData: any;
    category?: string;
  }) {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/saved-artists`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          action: 'save',
          ...params,
        }),
      });
      return await response.json();
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async unsaveArtist(params: {
    userId: string;
    artistName: string;
    category?: string;
  }) {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/saved-artists`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          action: 'unsave',
          ...params,
        }),
      });
      return await response.json();
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getSavedArtists(params: {
    userId: string;
    category?: string;
  }) {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/saved-artists`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          action: 'list',
          ...params,
        }),
      });
      return await response.json();
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async checkSavedArtists(params: {
    userId: string;
    category?: string;
  }) {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/saved-artists`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          action: 'check',
          ...params,
        }),
      });
      return await response.json();
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Vendor Details API (calls Supabase Edge Function)
  async getVendorDetails(params: {
    vendorType: string;
    religion?: string;
    location?: string;
    budget?: string;
  }) {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/vendor-details`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify(params),
      });

      const data = await response.json();
      return data as {
        success: boolean;
        data?: {
          vendors: Array<{
            name: string;
            description: string;
            specialty: string;
            location: string;
            website: string;
            email: string;
            phone: string;
            priceRange: string;
            imageUrl: string;
          }>;
          generalInfo: string;
        };
        error?: string;
        cached?: boolean;
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Ketubah Artists API (calls Supabase Edge Function)
  async getKetubahArtists(params?: {
    location?: string;
    style?: string;
    budget?: string;
  }) {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ketubah-artists`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify(params || {}),
      });

      const data = await response.json();
      return data as {
        success: boolean;
        data?: {
          artists: Array<{
            name: string;
            description: string;
            style: string;
            location: string;
            website: string;
            email: string;
            phone: string;
            priceRange: string;
            imageUrl: string;
          }>;
          generalInfo: string;
        };
        error?: string;
        cached?: boolean;
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'An error occurred',
      };
    }
  }
  // Process Menu (calls Supabase Edge Function)
  async processMenu(params: {
    data: string;
    mediaType: string;
    fileType: 'image' | 'pdf';
  }) {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/process-menu`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify(params),
      });
      return await response.json() as {
        success: boolean;
        categories?: Array<{
          category: string;
          items: Array<{ name: string; description: string }>;
        }>;
        error?: string;
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
}

export const api = new ApiService(API_URL);
