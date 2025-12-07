/**
 * Google Maps API Configuration
 * Replace YOUR_GOOGLE_API_KEY with your actual Google Maps API key
 * Get your API key from: https://console.cloud.google.com/google/maps-apis
 * 
 * Make sure to enable:
 * - Places API
 * - Maps JavaScript API
 */

// You can also use environment variable: process.env.REACT_APP_GOOGLE_MAPS_API_KEY
export const GOOGLE_MAPS_API_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || 'YOUR_GOOGLE_API_KEY';

// Delhi NCR bounds for location bias
export const DELHI_NCR_BOUNDS = {
  north: 28.9,
  south: 28.3,
  east: 77.5,
  west: 76.8
};

// Component restrictions to India
export const COMPONENT_RESTRICTIONS = {
  country: ['in']
};

