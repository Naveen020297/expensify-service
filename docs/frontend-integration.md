# Frontend Integration Guide

This guide explains how to integrate the Express backend with your React Native (Web) frontend.

## API Configuration

Recommended setup using Axios.

### Client Setup (`src/api/client.ts`)

```typescript
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:3000'; // Update for production

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor for Auth Token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
```

## Authentication Flow

### Login Example

```typescript
const handleLogin = async (email, password) => {
  try {
    const response = await apiClient.post('/auth/login', { email, password });
    const { token, user } = response.data;
    
    await AsyncStorage.setItem('auth_token', token);
    // Store user data in state/context
  } catch (error) {
    console.error('Login failed', error.response?.data?.error?.message);
  }
};
```

## Expense Flow

### Creating Shared Expense

```typescript
const createSharedExpense = async (expenseData) => {
  try {
    const response = await apiClient.post('/expenses/shared', {
      groupId: 'g_1',
      categoryId: 'cat_lift',
      label: 'Lift maintenance',
      quantity: 1,
      quantityUnit: 'month',
      pricePerUnit: 3000,
      currency: 'INR',
      expenseDate: '2026-02-10',
      includedMemberIds: ['u_1', 'u_2'],
      splitMode: 'EQUAL'
    });
    return response.data;
  } catch (error) {
    // Handle error
  }
};
```

## Error Handling

The backend returns errors in a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

You can use the `code` to show specific UI messages or handle retry logic.
