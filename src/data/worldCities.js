/**
 * Curated offline list of verified real-world cities with real geographic
 * coordinates (degrees North/East) and IANA timezone identifiers.
 * Zero birth details are ever sent to external geocoding APIs.
 *
 * If a visitor's exact birthplace is not listed, BirthChartPage allows entering
 * verified coordinates directly (resolved offline via tz-lookup) rather than
 * guessing or fabricating coordinates.
 */
export const WORLD_CITIES = Object.freeze([
  // India
  { city: 'Mumbai', country: 'India', lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata' },
  { city: 'New Delhi', country: 'India', lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' },
  { city: 'Delhi', country: 'India', lat: 28.7041, lon: 77.1025, tz: 'Asia/Kolkata' },
  { city: 'Bengaluru', country: 'India', lat: 12.9716, lon: 77.5946, tz: 'Asia/Kolkata' },
  { city: 'Hyderabad', country: 'India', lat: 17.385, lon: 78.4867, tz: 'Asia/Kolkata' },
  { city: 'Chennai', country: 'India', lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata' },
  { city: 'Kolkata', country: 'India', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' },
  { city: 'Pune', country: 'India', lat: 18.5204, lon: 73.8567, tz: 'Asia/Kolkata' },
  { city: 'Ahmedabad', country: 'India', lat: 23.0225, lon: 72.5714, tz: 'Asia/Kolkata' },
  { city: 'Jaipur', country: 'India', lat: 26.9124, lon: 75.7873, tz: 'Asia/Kolkata' },
  { city: 'Surat', country: 'India', lat: 21.1702, lon: 72.8311, tz: 'Asia/Kolkata' },
  { city: 'Lucknow', country: 'India', lat: 26.8467, lon: 80.9462, tz: 'Asia/Kolkata' },
  { city: 'Kanpur', country: 'India', lat: 26.4499, lon: 80.3319, tz: 'Asia/Kolkata' },
  { city: 'Nagpur', country: 'India', lat: 21.1458, lon: 79.0882, tz: 'Asia/Kolkata' },
  { city: 'Indore', country: 'India', lat: 22.7196, lon: 75.8577, tz: 'Asia/Kolkata' },
  { city: 'Bhopal', country: 'India', lat: 23.2599, lon: 77.4126, tz: 'Asia/Kolkata' },
  { city: 'Patna', country: 'India', lat: 25.5941, lon: 85.1376, tz: 'Asia/Kolkata' },
  { city: 'Vadodara', country: 'India', lat: 22.3072, lon: 73.1812, tz: 'Asia/Kolkata' },
  { city: 'Chandigarh', country: 'India', lat: 30.7333, lon: 76.7794, tz: 'Asia/Kolkata' },
  { city: 'Coimbatore', country: 'India', lat: 11.0168, lon: 76.9558, tz: 'Asia/Kolkata' },
  { city: 'Kochi', country: 'India', lat: 9.9312, lon: 76.2673, tz: 'Asia/Kolkata' },
  { city: 'Thiruvananthapuram', country: 'India', lat: 8.5241, lon: 76.9366, tz: 'Asia/Kolkata' },
  { city: 'Visakhapatnam', country: 'India', lat: 17.6868, lon: 83.2185, tz: 'Asia/Kolkata' },
  { city: 'Guwahati', country: 'India', lat: 26.1445, lon: 91.7362, tz: 'Asia/Kolkata' },
  { city: 'Bhubaneswar', country: 'India', lat: 20.2961, lon: 85.8245, tz: 'Asia/Kolkata' },
  { city: 'Ranchi', country: 'India', lat: 23.3441, lon: 85.3096, tz: 'Asia/Kolkata' },
  { city: 'Raipur', country: 'India', lat: 21.2514, lon: 81.6296, tz: 'Asia/Kolkata' },
  { city: 'Dehradun', country: 'India', lat: 30.3165, lon: 78.0322, tz: 'Asia/Kolkata' },
  { city: 'Amritsar', country: 'India', lat: 31.634, lon: 74.8723, tz: 'Asia/Kolkata' },
  { city: 'Ludhiana', country: 'India', lat: 30.901, lon: 75.8573, tz: 'Asia/Kolkata' },
  { city: 'Agra', country: 'India', lat: 27.1767, lon: 78.0081, tz: 'Asia/Kolkata' },
  { city: 'Varanasi', country: 'India', lat: 25.3176, lon: 82.9739, tz: 'Asia/Kolkata' },
  { city: 'Prayagraj', country: 'India', lat: 25.4358, lon: 81.8463, tz: 'Asia/Kolkata' },
  { city: 'Noida', country: 'India', lat: 28.5355, lon: 77.391, tz: 'Asia/Kolkata' },
  { city: 'Gurugram', country: 'India', lat: 28.4595, lon: 77.0266, tz: 'Asia/Kolkata' },
  { city: 'Thane', country: 'India', lat: 19.2183, lon: 72.9781, tz: 'Asia/Kolkata' },
  { city: 'Nashik', country: 'India', lat: 19.9975, lon: 73.7898, tz: 'Asia/Kolkata' },
  { city: 'Rajkot', country: 'India', lat: 22.3039, lon: 70.8022, tz: 'Asia/Kolkata' },
  { city: 'Udaipur', country: 'India', lat: 24.5854, lon: 73.7125, tz: 'Asia/Kolkata' },
  { city: 'Jodhpur', country: 'India', lat: 26.2389, lon: 73.0243, tz: 'Asia/Kolkata' },
  { city: 'Mysuru', country: 'India', lat: 12.2958, lon: 76.6394, tz: 'Asia/Kolkata' },
  { city: 'Mangaluru', country: 'India', lat: 12.9141, lon: 74.856, tz: 'Asia/Kolkata' },
  { city: 'Madurai', country: 'India', lat: 9.9252, lon: 78.1198, tz: 'Asia/Kolkata' },
  { city: 'Vijayawada', country: 'India', lat: 16.5062, lon: 80.648, tz: 'Asia/Kolkata' },
  { city: 'Panaji', country: 'India', lat: 15.4909, lon: 73.8278, tz: 'Asia/Kolkata' },
  { city: 'Shimla', country: 'India', lat: 31.1048, lon: 77.1734, tz: 'Asia/Kolkata' },
  { city: 'Srinagar', country: 'India', lat: 34.0837, lon: 74.7973, tz: 'Asia/Kolkata' },
  { city: 'Jammu', country: 'India', lat: 32.7266, lon: 74.857, tz: 'Asia/Kolkata' },
  { city: 'Jalandhar', country: 'India', lat: 31.326, lon: 75.5762, tz: 'Asia/Kolkata' },
  { city: 'Meerut', country: 'India', lat: 28.9845, lon: 77.7064, tz: 'Asia/Kolkata' },
  { city: 'Gwalior', country: 'India', lat: 26.2183, lon: 78.1828, tz: 'Asia/Kolkata' },
  { city: 'Jabalpur', country: 'India', lat: 23.1815, lon: 79.9864, tz: 'Asia/Kolkata' },
  { city: 'Shillong', country: 'India', lat: 25.5788, lon: 91.8933, tz: 'Asia/Kolkata' },
  { city: 'Gangtok', country: 'India', lat: 27.3389, lon: 88.6065, tz: 'Asia/Kolkata' },
  { city: 'Imphal', country: 'India', lat: 24.817, lon: 93.9368, tz: 'Asia/Kolkata' },
  { city: 'Agartala', country: 'India', lat: 23.8315, lon: 91.2868, tz: 'Asia/Kolkata' },
  { city: 'Puducherry', country: 'India', lat: 11.9416, lon: 79.8083, tz: 'Asia/Kolkata' },
  { city: 'Kozhikode', country: 'India', lat: 11.2588, lon: 75.7804, tz: 'Asia/Kolkata' },
  { city: 'Thrissur', country: 'India', lat: 10.5276, lon: 76.2144, tz: 'Asia/Kolkata' },
  { city: 'Tiruchirappalli', country: 'India', lat: 10.7905, lon: 78.7047, tz: 'Asia/Kolkata' },
  { city: 'Faridabad', country: 'India', lat: 28.4089, lon: 77.3178, tz: 'Asia/Kolkata' },
  { city: 'Ghaziabad', country: 'India', lat: 28.6692, lon: 77.4538, tz: 'Asia/Kolkata' },
  { city: 'Aurangabad', country: 'India', lat: 19.8762, lon: 75.3433, tz: 'Asia/Kolkata' },
  { city: 'Kolhapur', country: 'India', lat: 16.705, lon: 74.2433, tz: 'Asia/Kolkata' },
  { city: 'Navi Mumbai', country: 'India', lat: 19.033, lon: 73.0297, tz: 'Asia/Kolkata' },
  { city: 'Jamshedpur', country: 'India', lat: 22.8046, lon: 86.2029, tz: 'Asia/Kolkata' },
  { city: 'Gaya', country: 'India', lat: 24.7914, lon: 85.0002, tz: 'Asia/Kolkata' },
  { city: 'Siliguri', country: 'India', lat: 26.7271, lon: 88.3953, tz: 'Asia/Kolkata' },

  // South Asia
  { city: 'Kathmandu', country: 'Nepal', lat: 27.7172, lon: 85.324, tz: 'Asia/Kathmandu' },
  { city: 'Colombo', country: 'Sri Lanka', lat: 6.9271, lon: 79.8612, tz: 'Asia/Colombo' },
  { city: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lon: 90.4125, tz: 'Asia/Dhaka' },
  { city: 'Karachi', country: 'Pakistan', lat: 24.8607, lon: 67.0011, tz: 'Asia/Karachi' },
  { city: 'Lahore', country: 'Pakistan', lat: 31.5204, lon: 74.3587, tz: 'Asia/Karachi' },
  { city: 'Islamabad', country: 'Pakistan', lat: 33.6844, lon: 73.0479, tz: 'Asia/Karachi' },

  // United States
  { city: 'New York', country: 'United States', lat: 40.7128, lon: -74.006, tz: 'America/New_York' },
  { city: 'Los Angeles', country: 'United States', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles' },
  { city: 'Chicago', country: 'United States', lat: 41.8781, lon: -87.6298, tz: 'America/Chicago' },
  { city: 'Houston', country: 'United States', lat: 29.7604, lon: -95.3698, tz: 'America/Chicago' },
  { city: 'Phoenix', country: 'United States', lat: 33.4484, lon: -112.074, tz: 'America/Phoenix' },
  { city: 'San Francisco', country: 'United States', lat: 37.7749, lon: -122.4194, tz: 'America/Los_Angeles' },
  { city: 'Seattle', country: 'United States', lat: 47.6062, lon: -122.3321, tz: 'America/Los_Angeles' },
  { city: 'Boston', country: 'United States', lat: 42.3601, lon: -71.0589, tz: 'America/New_York' },
  { city: 'Miami', country: 'United States', lat: 25.7617, lon: -80.1918, tz: 'America/New_York' },
  { city: 'Atlanta', country: 'United States', lat: 33.749, lon: -84.388, tz: 'America/New_York' },
  { city: 'Dallas', country: 'United States', lat: 32.7767, lon: -96.797, tz: 'America/Chicago' },
  { city: 'Denver', country: 'United States', lat: 39.7392, lon: -104.9903, tz: 'America/Denver' },
  { city: 'Austin', country: 'United States', lat: 30.2672, lon: -97.7431, tz: 'America/Chicago' },
  { city: 'Washington, D.C.', country: 'United States', lat: 38.9072, lon: -77.0369, tz: 'America/New_York' },
  { city: 'Honolulu', country: 'United States', lat: 21.3069, lon: -157.8583, tz: 'Pacific/Honolulu' },
  { city: 'Anchorage', country: 'United States', lat: 61.2181, lon: -149.9003, tz: 'America/Anchorage' },
  { city: 'Philadelphia', country: 'United States', lat: 39.9526, lon: -75.1652, tz: 'America/New_York' },
  { city: 'San Diego', country: 'United States', lat: 32.7157, lon: -117.1611, tz: 'America/Los_Angeles' },
  { city: 'Las Vegas', country: 'United States', lat: 36.1699, lon: -115.1398, tz: 'America/Los_Angeles' },
  { city: 'Portland', country: 'United States', lat: 45.5152, lon: -122.6784, tz: 'America/Los_Angeles' },

  // Canada & Latin America
  { city: 'Toronto', country: 'Canada', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto' },
  { city: 'Vancouver', country: 'Canada', lat: 49.2827, lon: -123.1207, tz: 'America/Vancouver' },
  { city: 'Montreal', country: 'Canada', lat: 45.5017, lon: -73.5673, tz: 'America/Toronto' },
  { city: 'Calgary', country: 'Canada', lat: 51.0447, lon: -114.0719, tz: 'America/Edmonton' },
  { city: 'Mexico City', country: 'Mexico', lat: 19.4326, lon: -99.1332, tz: 'America/Mexico_City' },
  { city: 'São Paulo', country: 'Brazil', lat: -23.5505, lon: -46.6333, tz: 'America/Sao_Paulo' },
  { city: 'Rio de Janeiro', country: 'Brazil', lat: -22.9068, lon: -43.1729, tz: 'America/Sao_Paulo' },
  { city: 'Buenos Aires', country: 'Argentina', lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires' },
  { city: 'Bogotá', country: 'Colombia', lat: 4.711, lon: -74.0721, tz: 'America/Bogota' },
  { city: 'Lima', country: 'Peru', lat: -12.0464, lon: -77.0428, tz: 'America/Lima' },
  { city: 'Santiago', country: 'Chile', lat: -33.4489, lon: -70.6693, tz: 'America/Santiago' },

  // United Kingdom & Europe
  { city: 'London', country: 'United Kingdom', lat: 51.5072, lon: -0.1276, tz: 'Europe/London' },
  { city: 'Manchester', country: 'United Kingdom', lat: 53.4808, lon: -2.2426, tz: 'Europe/London' },
  { city: 'Birmingham', country: 'United Kingdom', lat: 52.4862, lon: -1.8904, tz: 'Europe/London' },
  { city: 'Edinburgh', country: 'United Kingdom', lat: 55.9533, lon: -3.1883, tz: 'Europe/London' },
  { city: 'Dublin', country: 'Ireland', lat: 53.3498, lon: -6.2603, tz: 'Europe/Dublin' },
  { city: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' },
  { city: 'Berlin', country: 'Germany', lat: 52.52, lon: 13.405, tz: 'Europe/Berlin' },
  { city: 'Munich', country: 'Germany', lat: 48.1351, lon: 11.582, tz: 'Europe/Berlin' },
  { city: 'Frankfurt', country: 'Germany', lat: 50.1109, lon: 8.6821, tz: 'Europe/Berlin' },
  { city: 'Amsterdam', country: 'Netherlands', lat: 52.3676, lon: 4.9041, tz: 'Europe/Amsterdam' },
  { city: 'Brussels', country: 'Belgium', lat: 50.8503, lon: 4.3517, tz: 'Europe/Brussels' },
  { city: 'Zurich', country: 'Switzerland', lat: 47.3769, lon: 8.5417, tz: 'Europe/Zurich' },
  { city: 'Geneva', country: 'Switzerland', lat: 46.2044, lon: 6.1432, tz: 'Europe/Zurich' },
  { city: 'Madrid', country: 'Spain', lat: 40.4168, lon: -3.7038, tz: 'Europe/Madrid' },
  { city: 'Barcelona', country: 'Spain', lat: 41.3874, lon: 2.1686, tz: 'Europe/Madrid' },
  { city: 'Lisbon', country: 'Portugal', lat: 38.7223, lon: -9.1393, tz: 'Europe/Lisbon' },
  { city: 'Rome', country: 'Italy', lat: 41.9028, lon: 12.4964, tz: 'Europe/Rome' },
  { city: 'Milan', country: 'Italy', lat: 45.4642, lon: 9.19, tz: 'Europe/Rome' },
  { city: 'Vienna', country: 'Austria', lat: 48.2082, lon: 16.3738, tz: 'Europe/Vienna' },
  { city: 'Prague', country: 'Czechia', lat: 50.0755, lon: 14.4378, tz: 'Europe/Prague' },
  { city: 'Warsaw', country: 'Poland', lat: 52.2297, lon: 21.0122, tz: 'Europe/Warsaw' },
  { city: 'Stockholm', country: 'Sweden', lat: 59.3293, lon: 18.0686, tz: 'Europe/Stockholm' },
  { city: 'Oslo', country: 'Norway', lat: 59.9139, lon: 10.7522, tz: 'Europe/Oslo' },
  { city: 'Copenhagen', country: 'Denmark', lat: 55.6761, lon: 12.5683, tz: 'Europe/Copenhagen' },
  { city: 'Helsinki', country: 'Finland', lat: 60.1699, lon: 24.9384, tz: 'Europe/Helsinki' },
  { city: 'Athens', country: 'Greece', lat: 37.9838, lon: 23.7275, tz: 'Europe/Athens' },
  { city: 'Istanbul', country: 'Turkey', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul' },
  { city: 'Moscow', country: 'Russia', lat: 55.7558, lon: 37.6173, tz: 'Europe/Moscow' },

  // Middle East & Africa
  { city: 'Dubai', country: 'United Arab Emirates', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' },
  { city: 'Abu Dhabi', country: 'United Arab Emirates', lat: 24.4539, lon: 54.3773, tz: 'Asia/Dubai' },
  { city: 'Doha', country: 'Qatar', lat: 25.2854, lon: 51.531, tz: 'Asia/Qatar' },
  { city: 'Riyadh', country: 'Saudi Arabia', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh' },
  { city: 'Muscat', country: 'Oman', lat: 23.588, lon: 58.3829, tz: 'Asia/Muscat' },
  { city: 'Tel Aviv', country: 'Israel', lat: 32.0853, lon: 34.7818, tz: 'Asia/Jerusalem' },
  { city: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
  { city: 'Nairobi', country: 'Kenya', lat: -1.2921, lon: 36.8219, tz: 'Africa/Nairobi' },
  { city: 'Lagos', country: 'Nigeria', lat: 6.5244, lon: 3.3792, tz: 'Africa/Lagos' },
  { city: 'Cape Town', country: 'South Africa', lat: -33.9249, lon: 18.4241, tz: 'Africa/Johannesburg' },
  { city: 'Johannesburg', country: 'South Africa', lat: -26.2041, lon: 28.0473, tz: 'Africa/Johannesburg' },

  // East & Southeast Asia + Oceania
  { city: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore' },
  { city: 'Kuala Lumpur', country: 'Malaysia', lat: 3.139, lon: 101.6869, tz: 'Asia/Kuala_Lumpur' },
  { city: 'Bangkok', country: 'Thailand', lat: 13.7563, lon: 100.5018, tz: 'Asia/Bangkok' },
  { city: 'Jakarta', country: 'Indonesia', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta' },
  { city: 'Manila', country: 'Philippines', lat: 14.5995, lon: 120.9842, tz: 'Asia/Manila' },
  { city: 'Ho Chi Minh City', country: 'Vietnam', lat: 10.8231, lon: 106.6297, tz: 'Asia/Ho_Chi_Minh' },
  { city: 'Hong Kong', country: 'Hong Kong', lat: 22.3193, lon: 114.1694, tz: 'Asia/Hong_Kong' },
  { city: 'Taipei', country: 'Taiwan', lat: 25.033, lon: 121.5654, tz: 'Asia/Taipei' },
  { city: 'Shanghai', country: 'China', lat: 31.2304, lon: 121.4737, tz: 'Asia/Shanghai' },
  { city: 'Beijing', country: 'China', lat: 39.9042, lon: 116.4074, tz: 'Asia/Shanghai' },
  { city: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo' },
  { city: 'Osaka', country: 'Japan', lat: 34.6937, lon: 135.5023, tz: 'Asia/Tokyo' },
  { city: 'Seoul', country: 'South Korea', lat: 37.5665, lon: 126.978, tz: 'Asia/Seoul' },
  { city: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney' },
  { city: 'Melbourne', country: 'Australia', lat: -37.8136, lon: 144.9631, tz: 'Australia/Melbourne' },
  { city: 'Brisbane', country: 'Australia', lat: -27.4705, lon: 153.026, tz: 'Australia/Brisbane' },
  { city: 'Perth', country: 'Australia', lat: -31.9505, lon: 115.8605, tz: 'Australia/Perth' },
  { city: 'Auckland', country: 'New Zealand', lat: -36.8485, lon: 174.7633, tz: 'Pacific/Auckland' },
]);

/**
 * Unique list of countries sorted alphabetically (with India prioritized first for convenience).
 */
export const WORLD_COUNTRIES = Object.freeze(
  Array.from(new Set(WORLD_CITIES.map((c) => c.country))).sort((a, b) => {
    if (a === 'India') return -1;
    if (b === 'India') return 1;
    return a.localeCompare(b);
  })
);

/**
 * Searches verified cities filtered by optional country and query string.
 */
export function searchCities({ country = '', query = '', limit = 40 } = {}) {
  const normCountry = country.trim().toLowerCase();
  const normQuery = query.trim().toLowerCase();

  return WORLD_CITIES.filter((entry) => {
    if (normCountry && entry.country.toLowerCase() !== normCountry) return false;
    if (!normQuery) return true;
    return (
      entry.city.toLowerCase().includes(normQuery) ||
      entry.country.toLowerCase().includes(normQuery)
    );
  }).slice(0, limit);
}

/**
 * Finds an exact city match by city + country name (case-insensitive).
 */
export function findCityEntry(cityName, countryName) {
  const normCity = String(cityName || '').trim().toLowerCase();
  const normCountry = String(countryName || '').trim().toLowerCase();
  if (!normCity || !normCountry) return null;

  return (
    WORLD_CITIES.find(
      (entry) =>
        entry.city.toLowerCase() === normCity &&
        entry.country.toLowerCase() === normCountry
    ) || null
  );
}
