/**
 * Curated offline database of verified real-world cities with real geographic
 * coordinates (degrees North/East, WGS84) and IANA timezone identifiers.
 * Zero birth details are ever sent to external geocoding APIs.
 *
 * Data sources:
 * - Standard geographic coordinates (WGS84 city-centre points, GeoNames / OpenStreetMap conventions).
 * - IANA Time Zone Database IDs verified offline against `tz-lookup` (CC0-1.0).
 *
 * Duplicate-name protection:
 * - Cities sharing a name across states or countries carry a `state` / region field.
 * - `findCityEntry()` returns `null` when multiple cities in the same country share a
 *   name without a matching `state`, refusing to silently guess the wrong location.
 * - Unlisted birthplaces may use verified manual latitude/longitude resolved offline via `tz-lookup`.
 */
export const WORLD_CITIES = Object.freeze([
  // ========================================================================
  // India — Metros, All State & UT Capitals, Tier 2 & Tier 3 Cities
  // ========================================================================
  // Andhra Pradesh
  { city: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India', lat: 17.6868, lon: 83.2185, tz: 'Asia/Kolkata' },
  { city: 'Vijayawada', state: 'Andhra Pradesh', country: 'India', lat: 16.5062, lon: 80.648, tz: 'Asia/Kolkata' },
  { city: 'Amaravati', state: 'Andhra Pradesh', country: 'India', lat: 16.5417, lon: 80.515, tz: 'Asia/Kolkata' },
  { city: 'Guntur', state: 'Andhra Pradesh', country: 'India', lat: 16.3067, lon: 80.4365, tz: 'Asia/Kolkata' },
  { city: 'Nellore', state: 'Andhra Pradesh', country: 'India', lat: 14.4426, lon: 79.9865, tz: 'Asia/Kolkata' },
  { city: 'Kurnool', state: 'Andhra Pradesh', country: 'India', lat: 15.8281, lon: 78.0373, tz: 'Asia/Kolkata' },
  { city: 'Tirupati', state: 'Andhra Pradesh', country: 'India', lat: 13.6288, lon: 79.4192, tz: 'Asia/Kolkata' },
  { city: 'Rajahmundry', state: 'Andhra Pradesh', country: 'India', lat: 17.0005, lon: 81.804, tz: 'Asia/Kolkata' },
  { city: 'Kakinada', state: 'Andhra Pradesh', country: 'India', lat: 16.9891, lon: 82.2475, tz: 'Asia/Kolkata' },
  { city: 'Anantapur', state: 'Andhra Pradesh', country: 'India', lat: 14.6819, lon: 77.6006, tz: 'Asia/Kolkata' },

  // Arunachal Pradesh
  { city: 'Itanagar', state: 'Arunachal Pradesh', country: 'India', lat: 27.0844, lon: 93.6053, tz: 'Asia/Kolkata' },

  // Assam
  { city: 'Dispur', state: 'Assam', country: 'India', lat: 26.1408, lon: 91.7905, tz: 'Asia/Kolkata' },
  { city: 'Guwahati', state: 'Assam', country: 'India', lat: 26.1445, lon: 91.7362, tz: 'Asia/Kolkata' },
  { city: 'Dibrugarh', state: 'Assam', country: 'India', lat: 27.4728, lon: 94.912, tz: 'Asia/Kolkata' },
  { city: 'Silchar', state: 'Assam', country: 'India', lat: 24.8333, lon: 92.7789, tz: 'Asia/Kolkata' },
  { city: 'Jorhat', state: 'Assam', country: 'India', lat: 26.7509, lon: 94.2037, tz: 'Asia/Kolkata' },
  { city: 'Tezpur', state: 'Assam', country: 'India', lat: 26.6528, lon: 92.7926, tz: 'Asia/Kolkata' },

  // Bihar
  { city: 'Patna', state: 'Bihar', country: 'India', lat: 25.5941, lon: 85.1376, tz: 'Asia/Kolkata' },
  { city: 'Gaya', state: 'Bihar', country: 'India', lat: 24.7914, lon: 85.0002, tz: 'Asia/Kolkata' },
  { city: 'Muzaffarpur', state: 'Bihar', country: 'India', lat: 26.1209, lon: 85.3647, tz: 'Asia/Kolkata' },
  { city: 'Bhagalpur', state: 'Bihar', country: 'India', lat: 25.2425, lon: 86.9842, tz: 'Asia/Kolkata' },
  { city: 'Darbhanga', state: 'Bihar', country: 'India', lat: 26.1542, lon: 85.8918, tz: 'Asia/Kolkata' },
  { city: 'Purnia', state: 'Bihar', country: 'India', lat: 25.7771, lon: 87.4753, tz: 'Asia/Kolkata' },
  { city: 'Aurangabad', state: 'Bihar', country: 'India', lat: 24.7536, lon: 84.3742, tz: 'Asia/Kolkata' },

  // Chhattisgarh
  { city: 'Raipur', state: 'Chhattisgarh', country: 'India', lat: 21.2514, lon: 81.6296, tz: 'Asia/Kolkata' },
  { city: 'Bhilai', state: 'Chhattisgarh', country: 'India', lat: 21.1938, lon: 81.3509, tz: 'Asia/Kolkata' },
  { city: 'Bilaspur', state: 'Chhattisgarh', country: 'India', lat: 22.0797, lon: 82.1409, tz: 'Asia/Kolkata' },
  { city: 'Korba', state: 'Chhattisgarh', country: 'India', lat: 22.3595, lon: 82.7501, tz: 'Asia/Kolkata' },

  // Delhi & NCR
  { city: 'New Delhi', state: 'Delhi', country: 'India', lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' },
  { city: 'Delhi', state: 'Delhi', country: 'India', lat: 28.7041, lon: 77.1025, tz: 'Asia/Kolkata' },

  // Goa
  { city: 'Panaji', state: 'Goa', country: 'India', lat: 15.4909, lon: 73.8278, tz: 'Asia/Kolkata' },
  { city: 'Margao', state: 'Goa', country: 'India', lat: 15.2832, lon: 73.9862, tz: 'Asia/Kolkata' },
  { city: 'Vasco da Gama', state: 'Goa', country: 'India', lat: 15.3982, lon: 73.8113, tz: 'Asia/Kolkata' },

  // Gujarat
  { city: 'Ahmedabad', state: 'Gujarat', country: 'India', lat: 23.0225, lon: 72.5714, tz: 'Asia/Kolkata' },
  { city: 'Gandhinagar', state: 'Gujarat', country: 'India', lat: 23.2156, lon: 72.6369, tz: 'Asia/Kolkata' },
  { city: 'Surat', state: 'Gujarat', country: 'India', lat: 21.1702, lon: 72.8311, tz: 'Asia/Kolkata' },
  { city: 'Vadodara', state: 'Gujarat', country: 'India', lat: 22.3072, lon: 73.1812, tz: 'Asia/Kolkata' },
  { city: 'Rajkot', state: 'Gujarat', country: 'India', lat: 22.3039, lon: 70.8022, tz: 'Asia/Kolkata' },
  { city: 'Bhavnagar', state: 'Gujarat', country: 'India', lat: 21.7645, lon: 72.1519, tz: 'Asia/Kolkata' },
  { city: 'Jamnagar', state: 'Gujarat', country: 'India', lat: 22.4707, lon: 70.0577, tz: 'Asia/Kolkata' },
  { city: 'Junagadh', state: 'Gujarat', country: 'India', lat: 21.5222, lon: 70.4579, tz: 'Asia/Kolkata' },
  { city: 'Anand', state: 'Gujarat', country: 'India', lat: 22.5645, lon: 72.9289, tz: 'Asia/Kolkata' },
  { city: 'Vapi', state: 'Gujarat', country: 'India', lat: 20.3893, lon: 72.9106, tz: 'Asia/Kolkata' },
  { city: 'Valsad', state: 'Gujarat', country: 'India', lat: 20.5992, lon: 72.9342, tz: 'Asia/Kolkata' },
  { city: 'Bharuch', state: 'Gujarat', country: 'India', lat: 21.7051, lon: 72.9959, tz: 'Asia/Kolkata' },
  { city: 'Navsari', state: 'Gujarat', country: 'India', lat: 20.9467, lon: 72.952, tz: 'Asia/Kolkata' },
  { city: 'Bhuj', state: 'Gujarat', country: 'India', lat: 23.242, lon: 69.6669, tz: 'Asia/Kolkata' },

  // Haryana
  { city: 'Gurugram', state: 'Haryana', country: 'India', lat: 28.4595, lon: 77.0266, tz: 'Asia/Kolkata' },
  { city: 'Faridabad', state: 'Haryana', country: 'India', lat: 28.4089, lon: 77.3178, tz: 'Asia/Kolkata' },
  { city: 'Rohtak', state: 'Haryana', country: 'India', lat: 28.8955, lon: 76.6066, tz: 'Asia/Kolkata' },
  { city: 'Hisar', state: 'Haryana', country: 'India', lat: 29.1492, lon: 75.7217, tz: 'Asia/Kolkata' },
  { city: 'Karnal', state: 'Haryana', country: 'India', lat: 29.6857, lon: 76.9905, tz: 'Asia/Kolkata' },
  { city: 'Panipat', state: 'Haryana', country: 'India', lat: 29.3909, lon: 76.9635, tz: 'Asia/Kolkata' },
  { city: 'Ambala', state: 'Haryana', country: 'India', lat: 30.3782, lon: 76.7767, tz: 'Asia/Kolkata' },

  // Himachal Pradesh
  { city: 'Shimla', state: 'Himachal Pradesh', country: 'India', lat: 31.1048, lon: 77.1734, tz: 'Asia/Kolkata' },
  { city: 'Dharamshala', state: 'Himachal Pradesh', country: 'India', lat: 32.219, lon: 76.3234, tz: 'Asia/Kolkata' },
  { city: 'Manali', state: 'Himachal Pradesh', country: 'India', lat: 32.2396, lon: 77.1887, tz: 'Asia/Kolkata' },
  { city: 'Solan', state: 'Himachal Pradesh', country: 'India', lat: 30.9045, lon: 77.0967, tz: 'Asia/Kolkata' },
  { city: 'Bilaspur', state: 'Himachal Pradesh', country: 'India', lat: 31.326, lon: 76.7574, tz: 'Asia/Kolkata' },
  { city: 'Hamirpur', state: 'Himachal Pradesh', country: 'India', lat: 31.6862, lon: 76.5213, tz: 'Asia/Kolkata' },

  // Jammu & Kashmir + Ladakh
  { city: 'Srinagar', state: 'Jammu & Kashmir', country: 'India', lat: 34.0837, lon: 74.7973, tz: 'Asia/Kolkata' },
  { city: 'Jammu', state: 'Jammu & Kashmir', country: 'India', lat: 32.7266, lon: 74.857, tz: 'Asia/Kolkata' },
  { city: 'Leh', state: 'Ladakh', country: 'India', lat: 34.1526, lon: 77.5771, tz: 'Asia/Kolkata' },

  // Jharkhand
  { city: 'Ranchi', state: 'Jharkhand', country: 'India', lat: 23.3441, lon: 85.3096, tz: 'Asia/Kolkata' },
  { city: 'Jamshedpur', state: 'Jharkhand', country: 'India', lat: 22.8046, lon: 86.2029, tz: 'Asia/Kolkata' },
  { city: 'Dhanbad', state: 'Jharkhand', country: 'India', lat: 23.7957, lon: 86.4304, tz: 'Asia/Kolkata' },
  { city: 'Bokaro', state: 'Jharkhand', country: 'India', lat: 23.6693, lon: 86.1511, tz: 'Asia/Kolkata' },

  // Karnataka
  { city: 'Bengaluru', state: 'Karnataka', country: 'India', lat: 12.9716, lon: 77.5946, tz: 'Asia/Kolkata' },
  { city: 'Mysuru', state: 'Karnataka', country: 'India', lat: 12.2958, lon: 76.6394, tz: 'Asia/Kolkata' },
  { city: 'Mangaluru', state: 'Karnataka', country: 'India', lat: 12.9141, lon: 74.856, tz: 'Asia/Kolkata' },
  { city: 'Hubballi', state: 'Karnataka', country: 'India', lat: 15.3647, lon: 75.124, tz: 'Asia/Kolkata' },
  { city: 'Belagavi', state: 'Karnataka', country: 'India', lat: 15.8497, lon: 74.4977, tz: 'Asia/Kolkata' },
  { city: 'Kalaburagi', state: 'Karnataka', country: 'India', lat: 17.3297, lon: 76.8343, tz: 'Asia/Kolkata' },
  { city: 'Davanagere', state: 'Karnataka', country: 'India', lat: 14.4644, lon: 75.9218, tz: 'Asia/Kolkata' },
  { city: 'Ballari', state: 'Karnataka', country: 'India', lat: 15.1394, lon: 76.9214, tz: 'Asia/Kolkata' },
  { city: 'Shivamogga', state: 'Karnataka', country: 'India', lat: 13.9299, lon: 75.5681, tz: 'Asia/Kolkata' },
  { city: 'Udupi', state: 'Karnataka', country: 'India', lat: 13.3409, lon: 74.7421, tz: 'Asia/Kolkata' },

  // Kerala
  { city: 'Thiruvananthapuram', state: 'Kerala', country: 'India', lat: 8.5241, lon: 76.9366, tz: 'Asia/Kolkata' },
  { city: 'Kochi', state: 'Kerala', country: 'India', lat: 9.9312, lon: 76.2673, tz: 'Asia/Kolkata' },
  { city: 'Kozhikode', state: 'Kerala', country: 'India', lat: 11.2588, lon: 75.7804, tz: 'Asia/Kolkata' },
  { city: 'Thrissur', state: 'Kerala', country: 'India', lat: 10.5276, lon: 76.2144, tz: 'Asia/Kolkata' },
  { city: 'Kollam', state: 'Kerala', country: 'India', lat: 8.8932, lon: 76.6141, tz: 'Asia/Kolkata' },
  { city: 'Kannur', state: 'Kerala', country: 'India', lat: 11.8745, lon: 75.3704, tz: 'Asia/Kolkata' },
  { city: 'Alappuzha', state: 'Kerala', country: 'India', lat: 9.4981, lon: 76.3388, tz: 'Asia/Kolkata' },
  { city: 'Kottayam', state: 'Kerala', country: 'India', lat: 9.5916, lon: 76.5222, tz: 'Asia/Kolkata' },
  { city: 'Palakkad', state: 'Kerala', country: 'India', lat: 10.7867, lon: 76.6548, tz: 'Asia/Kolkata' },

  // Madhya Pradesh
  { city: 'Bhopal', state: 'Madhya Pradesh', country: 'India', lat: 23.2599, lon: 77.4126, tz: 'Asia/Kolkata' },
  { city: 'Indore', state: 'Madhya Pradesh', country: 'India', lat: 22.7196, lon: 75.8577, tz: 'Asia/Kolkata' },
  { city: 'Gwalior', state: 'Madhya Pradesh', country: 'India', lat: 26.2183, lon: 78.1828, tz: 'Asia/Kolkata' },
  { city: 'Jabalpur', state: 'Madhya Pradesh', country: 'India', lat: 23.1815, lon: 79.9864, tz: 'Asia/Kolkata' },
  { city: 'Ujjain', state: 'Madhya Pradesh', country: 'India', lat: 23.1765, lon: 75.7885, tz: 'Asia/Kolkata' },
  { city: 'Sagar', state: 'Madhya Pradesh', country: 'India', lat: 23.8388, lon: 78.7378, tz: 'Asia/Kolkata' },
  { city: 'Satna', state: 'Madhya Pradesh', country: 'India', lat: 24.5797, lon: 80.8322, tz: 'Asia/Kolkata' },
  { city: 'Rewa', state: 'Madhya Pradesh', country: 'India', lat: 24.5362, lon: 81.3037, tz: 'Asia/Kolkata' },

  // Maharashtra
  { city: 'Mumbai', state: 'Maharashtra', country: 'India', lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata' },
  { city: 'Pune', state: 'Maharashtra', country: 'India', lat: 18.5204, lon: 73.8567, tz: 'Asia/Kolkata' },
  { city: 'Nagpur', state: 'Maharashtra', country: 'India', lat: 21.1458, lon: 79.0882, tz: 'Asia/Kolkata' },
  { city: 'Thane', state: 'Maharashtra', country: 'India', lat: 19.2183, lon: 72.9781, tz: 'Asia/Kolkata' },
  { city: 'Navi Mumbai', state: 'Maharashtra', country: 'India', lat: 19.033, lon: 73.0297, tz: 'Asia/Kolkata' },
  { city: 'Nashik', state: 'Maharashtra', country: 'India', lat: 19.9975, lon: 73.7898, tz: 'Asia/Kolkata' },
  { city: 'Aurangabad', state: 'Maharashtra', country: 'India', lat: 19.8762, lon: 75.3433, tz: 'Asia/Kolkata' },
  { city: 'Kolhapur', state: 'Maharashtra', country: 'India', lat: 16.705, lon: 74.2433, tz: 'Asia/Kolkata' },
  { city: 'Solapur', state: 'Maharashtra', country: 'India', lat: 17.6599, lon: 75.9064, tz: 'Asia/Kolkata' },
  { city: 'Amravati', state: 'Maharashtra', country: 'India', lat: 20.9374, lon: 77.7796, tz: 'Asia/Kolkata' },
  { city: 'Akola', state: 'Maharashtra', country: 'India', lat: 20.7002, lon: 77.0082, tz: 'Asia/Kolkata' },
  { city: 'Latur', state: 'Maharashtra', country: 'India', lat: 18.4088, lon: 76.5604, tz: 'Asia/Kolkata' },
  { city: 'Sangli', state: 'Maharashtra', country: 'India', lat: 16.8524, lon: 74.5815, tz: 'Asia/Kolkata' },
  { city: 'Satara', state: 'Maharashtra', country: 'India', lat: 17.6805, lon: 74.0183, tz: 'Asia/Kolkata' },
  { city: 'Jalgaon', state: 'Maharashtra', country: 'India', lat: 21.0077, lon: 75.5626, tz: 'Asia/Kolkata' },
  { city: 'Nanded', state: 'Maharashtra', country: 'India', lat: 19.1383, lon: 77.321, tz: 'Asia/Kolkata' },
  { city: 'Ratnagiri', state: 'Maharashtra', country: 'India', lat: 16.9902, lon: 73.312, tz: 'Asia/Kolkata' },

  // Northeast States
  { city: 'Imphal', state: 'Manipur', country: 'India', lat: 24.817, lon: 93.9368, tz: 'Asia/Kolkata' },
  { city: 'Shillong', state: 'Meghalaya', country: 'India', lat: 25.5788, lon: 91.8933, tz: 'Asia/Kolkata' },
  { city: 'Aizawl', state: 'Mizoram', country: 'India', lat: 23.7271, lon: 92.7176, tz: 'Asia/Kolkata' },
  { city: 'Kohima', state: 'Nagaland', country: 'India', lat: 25.6751, lon: 94.1086, tz: 'Asia/Kolkata' },
  { city: 'Dimapur', state: 'Nagaland', country: 'India', lat: 25.9091, lon: 93.7266, tz: 'Asia/Kolkata' },
  { city: 'Gangtok', state: 'Sikkim', country: 'India', lat: 27.3389, lon: 88.6065, tz: 'Asia/Kolkata' },
  { city: 'Agartala', state: 'Tripura', country: 'India', lat: 23.8315, lon: 91.2868, tz: 'Asia/Kolkata' },

  // Odisha
  { city: 'Bhubaneswar', state: 'Odisha', country: 'India', lat: 20.2961, lon: 85.8245, tz: 'Asia/Kolkata' },
  { city: 'Cuttack', state: 'Odisha', country: 'India', lat: 20.4625, lon: 85.8828, tz: 'Asia/Kolkata' },
  { city: 'Rourkela', state: 'Odisha', country: 'India', lat: 22.2604, lon: 84.8536, tz: 'Asia/Kolkata' },
  { city: 'Sambalpur', state: 'Odisha', country: 'India', lat: 21.4669, lon: 83.9812, tz: 'Asia/Kolkata' },
  { city: 'Puri', state: 'Odisha', country: 'India', lat: 19.8135, lon: 85.8312, tz: 'Asia/Kolkata' },

  // Punjab & Chandigarh
  { city: 'Chandigarh', state: 'Chandigarh', country: 'India', lat: 30.7333, lon: 76.7794, tz: 'Asia/Kolkata' },
  { city: 'Amritsar', state: 'Punjab', country: 'India', lat: 31.634, lon: 74.8723, tz: 'Asia/Kolkata' },
  { city: 'Ludhiana', state: 'Punjab', country: 'India', lat: 30.901, lon: 75.8573, tz: 'Asia/Kolkata' },
  { city: 'Jalandhar', state: 'Punjab', country: 'India', lat: 31.326, lon: 75.5762, tz: 'Asia/Kolkata' },
  { city: 'Patiala', state: 'Punjab', country: 'India', lat: 30.3398, lon: 76.3869, tz: 'Asia/Kolkata' },
  { city: 'Bathinda', state: 'Punjab', country: 'India', lat: 30.211, lon: 74.9455, tz: 'Asia/Kolkata' },
  { city: 'Pathankot', state: 'Punjab', country: 'India', lat: 32.2643, lon: 75.6421, tz: 'Asia/Kolkata' },

  // Rajasthan
  { city: 'Jaipur', state: 'Rajasthan', country: 'India', lat: 26.9124, lon: 75.7873, tz: 'Asia/Kolkata' },
  { city: 'Udaipur', state: 'Rajasthan', country: 'India', lat: 24.5854, lon: 73.7125, tz: 'Asia/Kolkata' },
  { city: 'Jodhpur', state: 'Rajasthan', country: 'India', lat: 26.2389, lon: 73.0243, tz: 'Asia/Kolkata' },
  { city: 'Kota', state: 'Rajasthan', country: 'India', lat: 25.2138, lon: 75.8648, tz: 'Asia/Kolkata' },
  { city: 'Ajmer', state: 'Rajasthan', country: 'India', lat: 26.4499, lon: 74.6399, tz: 'Asia/Kolkata' },
  { city: 'Bikaner', state: 'Rajasthan', country: 'India', lat: 28.0229, lon: 73.3119, tz: 'Asia/Kolkata' },
  { city: 'Alwar', state: 'Rajasthan', country: 'India', lat: 27.553, lon: 76.6346, tz: 'Asia/Kolkata' },
  { city: 'Bhilwara', state: 'Rajasthan', country: 'India', lat: 25.3407, lon: 74.6313, tz: 'Asia/Kolkata' },
  { city: 'Rajsamand', state: 'Rajasthan', country: 'India', lat: 25.0715, lon: 73.8831, tz: 'Asia/Kolkata' },

  // Tamil Nadu & Puducherry
  { city: 'Chennai', state: 'Tamil Nadu', country: 'India', lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata' },
  { city: 'Coimbatore', state: 'Tamil Nadu', country: 'India', lat: 11.0168, lon: 76.9558, tz: 'Asia/Kolkata' },
  { city: 'Madurai', state: 'Tamil Nadu', country: 'India', lat: 9.9252, lon: 78.1198, tz: 'Asia/Kolkata' },
  { city: 'Tiruchirappalli', state: 'Tamil Nadu', country: 'India', lat: 10.7905, lon: 78.7047, tz: 'Asia/Kolkata' },
  { city: 'Salem', state: 'Tamil Nadu', country: 'India', lat: 11.6643, lon: 78.146, tz: 'Asia/Kolkata' },
  { city: 'Erode', state: 'Tamil Nadu', country: 'India', lat: 11.341, lon: 77.7172, tz: 'Asia/Kolkata' },
  { city: 'Tirunelveli', state: 'Tamil Nadu', country: 'India', lat: 8.7139, lon: 77.7567, tz: 'Asia/Kolkata' },
  { city: 'Vellore', state: 'Tamil Nadu', country: 'India', lat: 12.9165, lon: 79.1325, tz: 'Asia/Kolkata' },
  { city: 'Thoothukudi', state: 'Tamil Nadu', country: 'India', lat: 8.7642, lon: 78.1348, tz: 'Asia/Kolkata' },
  { city: 'Thanjavur', state: 'Tamil Nadu', country: 'India', lat: 10.787, lon: 79.1378, tz: 'Asia/Kolkata' },
  { city: 'Kanniyakumari', state: 'Tamil Nadu', country: 'India', lat: 8.0883, lon: 77.5385, tz: 'Asia/Kolkata' },
  { city: 'Puducherry', state: 'Puducherry', country: 'India', lat: 11.9416, lon: 79.8083, tz: 'Asia/Kolkata' },

  // Telangana
  { city: 'Hyderabad', state: 'Telangana', country: 'India', lat: 17.385, lon: 78.4867, tz: 'Asia/Kolkata' },
  { city: 'Warangal', state: 'Telangana', country: 'India', lat: 17.9689, lon: 79.5941, tz: 'Asia/Kolkata' },
  { city: 'Nizamabad', state: 'Telangana', country: 'India', lat: 18.6725, lon: 78.0941, tz: 'Asia/Kolkata' },
  { city: 'Karimnagar', state: 'Telangana', country: 'India', lat: 18.4386, lon: 79.1288, tz: 'Asia/Kolkata' },
  { city: 'Khammam', state: 'Telangana', country: 'India', lat: 17.2473, lon: 80.1514, tz: 'Asia/Kolkata' },

  // Uttar Pradesh
  { city: 'Lucknow', state: 'Uttar Pradesh', country: 'India', lat: 26.8467, lon: 80.9462, tz: 'Asia/Kolkata' },
  { city: 'Kanpur', state: 'Uttar Pradesh', country: 'India', lat: 26.4499, lon: 80.3319, tz: 'Asia/Kolkata' },
  { city: 'Agra', state: 'Uttar Pradesh', country: 'India', lat: 27.1767, lon: 78.0081, tz: 'Asia/Kolkata' },
  { city: 'Varanasi', state: 'Uttar Pradesh', country: 'India', lat: 25.3176, lon: 82.9739, tz: 'Asia/Kolkata' },
  { city: 'Prayagraj', state: 'Uttar Pradesh', country: 'India', lat: 25.4358, lon: 81.8463, tz: 'Asia/Kolkata' },
  { city: 'Noida', state: 'Uttar Pradesh', country: 'India', lat: 28.5355, lon: 77.391, tz: 'Asia/Kolkata' },
  { city: 'Ghaziabad', state: 'Uttar Pradesh', country: 'India', lat: 28.6692, lon: 77.4538, tz: 'Asia/Kolkata' },
  { city: 'Meerut', state: 'Uttar Pradesh', country: 'India', lat: 28.9845, lon: 77.7064, tz: 'Asia/Kolkata' },
  { city: 'Bareilly', state: 'Uttar Pradesh', country: 'India', lat: 28.367, lon: 79.4304, tz: 'Asia/Kolkata' },
  { city: 'Aligarh', state: 'Uttar Pradesh', country: 'India', lat: 27.8974, lon: 78.088, tz: 'Asia/Kolkata' },
  { city: 'Moradabad', state: 'Uttar Pradesh', country: 'India', lat: 28.8386, lon: 78.7733, tz: 'Asia/Kolkata' },
  { city: 'Saharanpur', state: 'Uttar Pradesh', country: 'India', lat: 29.968, lon: 77.5552, tz: 'Asia/Kolkata' },
  { city: 'Gorakhpur', state: 'Uttar Pradesh', country: 'India', lat: 26.7606, lon: 83.3732, tz: 'Asia/Kolkata' },
  { city: 'Jhansi', state: 'Uttar Pradesh', country: 'India', lat: 25.4484, lon: 78.5685, tz: 'Asia/Kolkata' },
  { city: 'Mathura', state: 'Uttar Pradesh', country: 'India', lat: 27.4924, lon: 77.6737, tz: 'Asia/Kolkata' },
  { city: 'Ayodhya', state: 'Uttar Pradesh', country: 'India', lat: 26.7922, lon: 82.1998, tz: 'Asia/Kolkata' },
  { city: 'Hamirpur', state: 'Uttar Pradesh', country: 'India', lat: 25.957, lon: 80.1508, tz: 'Asia/Kolkata' },

  // Uttarakhand
  { city: 'Dehradun', state: 'Uttarakhand', country: 'India', lat: 30.3165, lon: 78.0322, tz: 'Asia/Kolkata' },
  { city: 'Haridwar', state: 'Uttarakhand', country: 'India', lat: 29.9457, lon: 78.1642, tz: 'Asia/Kolkata' },
  { city: 'Rishikesh', state: 'Uttarakhand', country: 'India', lat: 30.0869, lon: 78.2676, tz: 'Asia/Kolkata' },
  { city: 'Haldwani', state: 'Uttarakhand', country: 'India', lat: 29.2183, lon: 79.513, tz: 'Asia/Kolkata' },
  { city: 'Nainital', state: 'Uttarakhand', country: 'India', lat: 29.3919, lon: 79.4542, tz: 'Asia/Kolkata' },
  { city: 'Roorkee', state: 'Uttarakhand', country: 'India', lat: 29.8543, lon: 77.888, tz: 'Asia/Kolkata' },

  // West Bengal
  { city: 'Kolkata', state: 'West Bengal', country: 'India', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' },
  { city: 'Howrah', state: 'West Bengal', country: 'India', lat: 22.5958, lon: 88.2636, tz: 'Asia/Kolkata' },
  { city: 'Siliguri', state: 'West Bengal', country: 'India', lat: 26.7271, lon: 88.3953, tz: 'Asia/Kolkata' },
  { city: 'Asansol', state: 'West Bengal', country: 'India', lat: 23.6739, lon: 86.9524, tz: 'Asia/Kolkata' },
  { city: 'Durgapur', state: 'West Bengal', country: 'India', lat: 23.5204, lon: 87.3119, tz: 'Asia/Kolkata' },
  { city: 'Kharagpur', state: 'West Bengal', country: 'India', lat: 22.346, lon: 87.232, tz: 'Asia/Kolkata' },
  { city: 'Darjeeling', state: 'West Bengal', country: 'India', lat: 27.036, lon: 88.2627, tz: 'Asia/Kolkata' },

  // Other Union Territories
  { city: 'Port Blair', state: 'Andaman & Nicobar Islands', country: 'India', lat: 11.6234, lon: 92.7265, tz: 'Asia/Kolkata' },
  { city: 'Daman', state: 'Dadra & Nagar Haveli and Daman & Diu', country: 'India', lat: 20.3974, lon: 72.8328, tz: 'Asia/Kolkata' },
  { city: 'Silvassa', state: 'Dadra & Nagar Haveli and Daman & Diu', country: 'India', lat: 20.2763, lon: 73.0083, tz: 'Asia/Kolkata' },
  { city: 'Kavaratti', state: 'Lakshadweep', country: 'India', lat: 10.5669, lon: 72.642, tz: 'Asia/Kolkata' },

  // ========================================================================
  // South Asia
  // ========================================================================
  { city: 'Kathmandu', state: 'Bagmati', country: 'Nepal', lat: 27.7172, lon: 85.324, tz: 'Asia/Kathmandu' },
  { city: 'Pokhara', state: 'Gandaki', country: 'Nepal', lat: 28.2096, lon: 83.9856, tz: 'Asia/Kathmandu' },
  { city: 'Colombo', state: 'Western Province', country: 'Sri Lanka', lat: 6.9271, lon: 79.8612, tz: 'Asia/Colombo' },
  { city: 'Kandy', state: 'Central Province', country: 'Sri Lanka', lat: 7.2906, lon: 80.6337, tz: 'Asia/Colombo' },
  { city: 'Dhaka', state: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lon: 90.4125, tz: 'Asia/Dhaka' },
  { city: 'Chattogram', state: 'Chattogram', country: 'Bangladesh', lat: 22.3569, lon: 91.7832, tz: 'Asia/Dhaka' },
  { city: 'Thimphu', state: 'Thimphu', country: 'Bhutan', lat: 27.4728, lon: 89.6393, tz: 'Asia/Thimphu' },
  { city: 'Malé', state: 'Kaafu', country: 'Maldives', lat: 4.1755, lon: 73.5093, tz: 'Indian/Maldives' },
  { city: 'Karachi', state: 'Sindh', country: 'Pakistan', lat: 24.8607, lon: 67.0011, tz: 'Asia/Karachi' },
  { city: 'Hyderabad', state: 'Sindh', country: 'Pakistan', lat: 25.396, lon: 68.3578, tz: 'Asia/Karachi' },
  { city: 'Lahore', state: 'Punjab', country: 'Pakistan', lat: 31.5204, lon: 74.3587, tz: 'Asia/Karachi' },
  { city: 'Islamabad', state: 'Islamabad', country: 'Pakistan', lat: 33.6844, lon: 73.0479, tz: 'Asia/Karachi' },
  { city: 'Rawalpindi', state: 'Punjab', country: 'Pakistan', lat: 33.5651, lon: 73.0169, tz: 'Asia/Karachi' },
  { city: 'Faisalabad', state: 'Punjab', country: 'Pakistan', lat: 31.4504, lon: 73.135, tz: 'Asia/Karachi' },
  { city: 'Multan', state: 'Punjab', country: 'Pakistan', lat: 30.1575, lon: 71.5249, tz: 'Asia/Karachi' },

  // ========================================================================
  // United States (Multi-timezone, DST & Duplicate-Name Coverage)
  // ========================================================================
  { city: 'New York', state: 'New York', country: 'United States', lat: 40.7128, lon: -74.006, tz: 'America/New_York' },
  { city: 'Los Angeles', state: 'California', country: 'United States', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles' },
  { city: 'San Francisco', state: 'California', country: 'United States', lat: 37.7749, lon: -122.4194, tz: 'America/Los_Angeles' },
  { city: 'San Jose', state: 'California', country: 'United States', lat: 37.3382, lon: -121.8863, tz: 'America/Los_Angeles' },
  { city: 'San Diego', state: 'California', country: 'United States', lat: 32.7157, lon: -117.1611, tz: 'America/Los_Angeles' },
  { city: 'Chicago', state: 'Illinois', country: 'United States', lat: 41.8781, lon: -87.6298, tz: 'America/Chicago' },
  { city: 'Springfield', state: 'Illinois', country: 'United States', lat: 39.7817, lon: -89.6501, tz: 'America/Chicago' },
  { city: 'Springfield', state: 'Massachusetts', country: 'United States', lat: 42.1015, lon: -72.5898, tz: 'America/New_York' },
  { city: 'Houston', state: 'Texas', country: 'United States', lat: 29.7604, lon: -95.3698, tz: 'America/Chicago' },
  { city: 'Dallas', state: 'Texas', country: 'United States', lat: 32.7767, lon: -96.797, tz: 'America/Chicago' },
  { city: 'Austin', state: 'Texas', country: 'United States', lat: 30.2672, lon: -97.7431, tz: 'America/Chicago' },
  { city: 'San Antonio', state: 'Texas', country: 'United States', lat: 29.4241, lon: -98.4936, tz: 'America/Chicago' },
  { city: 'Phoenix', state: 'Arizona', country: 'United States', lat: 33.4484, lon: -112.074, tz: 'America/Phoenix' },
  { city: 'Seattle', state: 'Washington', country: 'United States', lat: 47.6062, lon: -122.3321, tz: 'America/Los_Angeles' },
  { city: 'Boston', state: 'Massachusetts', country: 'United States', lat: 42.3601, lon: -71.0589, tz: 'America/New_York' },
  { city: 'Miami', state: 'Florida', country: 'United States', lat: 25.7617, lon: -80.1918, tz: 'America/New_York' },
  { city: 'Melbourne', state: 'Florida', country: 'United States', lat: 28.0836, lon: -80.6081, tz: 'America/New_York' },
  { city: 'Atlanta', state: 'Georgia', country: 'United States', lat: 33.749, lon: -84.388, tz: 'America/New_York' },
  { city: 'Birmingham', state: 'Alabama', country: 'United States', lat: 33.5186, lon: -86.8104, tz: 'America/Chicago' },
  { city: 'Denver', state: 'Colorado', country: 'United States', lat: 39.7392, lon: -104.9903, tz: 'America/Denver' },
  { city: 'Washington, D.C.', state: 'District of Columbia', country: 'United States', lat: 38.9072, lon: -77.0369, tz: 'America/New_York' },
  { city: 'Philadelphia', state: 'Pennsylvania', country: 'United States', lat: 39.9526, lon: -75.1652, tz: 'America/New_York' },
  { city: 'Detroit', state: 'Michigan', country: 'United States', lat: 42.3314, lon: -83.0458, tz: 'America/Detroit' },
  { city: 'Minneapolis', state: 'Minnesota', country: 'United States', lat: 44.9778, lon: -93.265, tz: 'America/Chicago' },
  { city: 'New Orleans', state: 'Louisiana', country: 'United States', lat: 29.9511, lon: -90.0715, tz: 'America/Chicago' },
  { city: 'Nashville', state: 'Tennessee', country: 'United States', lat: 36.1627, lon: -86.7816, tz: 'America/Chicago' },
  { city: 'Charlotte', state: 'North Carolina', country: 'United States', lat: 35.2271, lon: -80.8431, tz: 'America/New_York' },
  { city: 'Indianapolis', state: 'Indiana', country: 'United States', lat: 39.7684, lon: -86.1581, tz: 'America/Indiana/Indianapolis' },
  { city: 'Evansville', state: 'Indiana', country: 'United States', lat: 37.9716, lon: -87.5711, tz: 'America/Chicago' },
  { city: 'Las Vegas', state: 'Nevada', country: 'United States', lat: 36.1699, lon: -115.1398, tz: 'America/Los_Angeles' },
  { city: 'Portland', state: 'Oregon', country: 'United States', lat: 45.5152, lon: -122.6784, tz: 'America/Los_Angeles' },
  { city: 'Portland', state: 'Maine', country: 'United States', lat: 43.6591, lon: -70.2568, tz: 'America/New_York' },
  { city: 'Salem', state: 'Oregon', country: 'United States', lat: 44.9429, lon: -123.0351, tz: 'America/Los_Angeles' },
  { city: 'Honolulu', state: 'Hawaii', country: 'United States', lat: 21.3069, lon: -157.8583, tz: 'Pacific/Honolulu' },
  { city: 'Anchorage', state: 'Alaska', country: 'United States', lat: 61.2181, lon: -149.9003, tz: 'America/Anchorage' },

  // ========================================================================
  // Canada & Latin America
  // ========================================================================
  { city: 'Toronto', state: 'Ontario', country: 'Canada', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto' },
  { city: 'Ottawa', state: 'Ontario', country: 'Canada', lat: 45.4215, lon: -75.6972, tz: 'America/Toronto' },
  { city: 'London', state: 'Ontario', country: 'Canada', lat: 42.9849, lon: -81.2453, tz: 'America/Toronto' },
  { city: 'Vancouver', state: 'British Columbia', country: 'Canada', lat: 49.2827, lon: -123.1207, tz: 'America/Vancouver' },
  { city: 'Montreal', state: 'Quebec', country: 'Canada', lat: 45.5017, lon: -73.5673, tz: 'America/Toronto' },
  { city: 'Calgary', state: 'Alberta', country: 'Canada', lat: 51.0447, lon: -114.0719, tz: 'America/Edmonton' },
  { city: 'Edmonton', state: 'Alberta', country: 'Canada', lat: 53.5461, lon: -113.4938, tz: 'America/Edmonton' },
  { city: 'Winnipeg', state: 'Manitoba', country: 'Canada', lat: 49.8951, lon: -97.1384, tz: 'America/Winnipeg' },
  { city: 'Halifax', state: 'Nova Scotia', country: 'Canada', lat: 44.6488, lon: -63.5752, tz: 'America/Halifax' },
  { city: "St. John's", state: 'Newfoundland & Labrador', country: 'Canada', lat: 47.5615, lon: -52.7126, tz: 'America/St_Johns' },
  { city: 'Mexico City', state: 'CDMX', country: 'Mexico', lat: 19.4326, lon: -99.1332, tz: 'America/Mexico_City' },
  { city: 'Guadalajara', state: 'Jalisco', country: 'Mexico', lat: 20.6597, lon: -103.3496, tz: 'America/Mexico_City' },
  { city: 'Tijuana', state: 'Baja California', country: 'Mexico', lat: 32.5149, lon: -117.0382, tz: 'America/Tijuana' },
  { city: 'São Paulo', state: 'São Paulo', country: 'Brazil', lat: -23.5505, lon: -46.6333, tz: 'America/Sao_Paulo' },
  { city: 'Rio de Janeiro', state: 'Rio de Janeiro', country: 'Brazil', lat: -22.9068, lon: -43.1729, tz: 'America/Sao_Paulo' },
  { city: 'Brasília', state: 'Federal District', country: 'Brazil', lat: -15.7975, lon: -47.8919, tz: 'America/Sao_Paulo' },
  { city: 'Buenos Aires', state: 'Buenos Aires', country: 'Argentina', lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires' },
  { city: 'Bogotá', state: 'Cundinamarca', country: 'Colombia', lat: 4.711, lon: -74.0721, tz: 'America/Bogota' },
  { city: 'Medellín', state: 'Antioquia', country: 'Colombia', lat: 6.2442, lon: -75.5812, tz: 'America/Bogota' },
  { city: 'Lima', state: 'Lima', country: 'Peru', lat: -12.0464, lon: -77.0428, tz: 'America/Lima' },
  { city: 'Santiago', state: 'Santiago Metropolitan', country: 'Chile', lat: -33.4489, lon: -70.6693, tz: 'America/Santiago' },
  { city: 'Montevideo', state: 'Montevideo', country: 'Uruguay', lat: -34.9011, lon: -56.1645, tz: 'America/Montevideo' },
  { city: 'Quito', state: 'Pichincha', country: 'Ecuador', lat: -0.1807, lon: -78.4678, tz: 'America/Guayaquil' },

  // ========================================================================
  // United Kingdom & Europe
  // ========================================================================
  { city: 'London', state: 'England', country: 'United Kingdom', lat: 51.5072, lon: -0.1276, tz: 'Europe/London' },
  { city: 'Manchester', state: 'England', country: 'United Kingdom', lat: 53.4808, lon: -2.2426, tz: 'Europe/London' },
  { city: 'Birmingham', state: 'England', country: 'United Kingdom', lat: 52.4862, lon: -1.8904, tz: 'Europe/London' },
  { city: 'Edinburgh', state: 'Scotland', country: 'United Kingdom', lat: 55.9533, lon: -3.1883, tz: 'Europe/London' },
  { city: 'Glasgow', state: 'Scotland', country: 'United Kingdom', lat: 55.8642, lon: -4.2518, tz: 'Europe/London' },
  { city: 'Cardiff', state: 'Wales', country: 'United Kingdom', lat: 51.4816, lon: -3.1791, tz: 'Europe/London' },
  { city: 'Belfast', state: 'Northern Ireland', country: 'United Kingdom', lat: 54.5973, lon: -5.9301, tz: 'Europe/London' },
  { city: 'Dublin', state: 'Leinster', country: 'Ireland', lat: 53.3498, lon: -6.2603, tz: 'Europe/Dublin' },
  { city: 'Paris', state: 'Île-de-France', country: 'France', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' },
  { city: 'Lyon', state: 'Auvergne-Rhône-Alpes', country: 'France', lat: 45.764, lon: 4.8357, tz: 'Europe/Paris' },
  { city: 'Marseille', state: 'Provence-Alpes-Côte d’Azur', country: 'France', lat: 43.2965, lon: 5.3698, tz: 'Europe/Paris' },
  { city: 'Berlin', state: 'Berlin', country: 'Germany', lat: 52.52, lon: 13.405, tz: 'Europe/Berlin' },
  { city: 'Munich', state: 'Bavaria', country: 'Germany', lat: 48.1351, lon: 11.582, tz: 'Europe/Berlin' },
  { city: 'Frankfurt', state: 'Hesse', country: 'Germany', lat: 50.1109, lon: 8.6821, tz: 'Europe/Berlin' },
  { city: 'Hamburg', state: 'Hamburg', country: 'Germany', lat: 53.5511, lon: 9.9937, tz: 'Europe/Berlin' },
  { city: 'Amsterdam', state: 'North Holland', country: 'Netherlands', lat: 52.3676, lon: 4.9041, tz: 'Europe/Amsterdam' },
  { city: 'Brussels', state: 'Brussels', country: 'Belgium', lat: 50.8503, lon: 4.3517, tz: 'Europe/Brussels' },
  { city: 'Zurich', state: 'Zurich', country: 'Switzerland', lat: 47.3769, lon: 8.5417, tz: 'Europe/Zurich' },
  { city: 'Geneva', state: 'Geneva', country: 'Switzerland', lat: 46.2044, lon: 6.1432, tz: 'Europe/Zurich' },
  { city: 'Madrid', state: 'Madrid', country: 'Spain', lat: 40.4168, lon: -3.7038, tz: 'Europe/Madrid' },
  { city: 'Barcelona', state: 'Catalonia', country: 'Spain', lat: 41.3874, lon: 2.1686, tz: 'Europe/Madrid' },
  { city: 'Lisbon', state: 'Lisbon', country: 'Portugal', lat: 38.7223, lon: -9.1393, tz: 'Europe/Lisbon' },
  { city: 'Porto', state: 'Porto', country: 'Portugal', lat: 41.1579, lon: -8.6291, tz: 'Europe/Lisbon' },
  { city: 'Rome', state: 'Lazio', country: 'Italy', lat: 41.9028, lon: 12.4964, tz: 'Europe/Rome' },
  { city: 'Milan', state: 'Lombardy', country: 'Italy', lat: 45.4642, lon: 9.19, tz: 'Europe/Rome' },
  { city: 'Naples', state: 'Campania', country: 'Italy', lat: 40.8518, lon: 14.2681, tz: 'Europe/Rome' },
  { city: 'Vienna', state: 'Vienna', country: 'Austria', lat: 48.2082, lon: 16.3738, tz: 'Europe/Vienna' },
  { city: 'Prague', state: 'Prague', country: 'Czechia', lat: 50.0755, lon: 14.4378, tz: 'Europe/Prague' },
  { city: 'Warsaw', state: 'Masovia', country: 'Poland', lat: 52.2297, lon: 21.0122, tz: 'Europe/Warsaw' },
  { city: 'Budapest', state: 'Budapest', country: 'Hungary', lat: 47.4979, lon: 19.0402, tz: 'Europe/Budapest' },
  { city: 'Bucharest', state: 'Bucharest', country: 'Romania', lat: 44.4268, lon: 26.1025, tz: 'Europe/Bucharest' },
  { city: 'Stockholm', state: 'Stockholm', country: 'Sweden', lat: 59.3293, lon: 18.0686, tz: 'Europe/Stockholm' },
  { city: 'Oslo', state: 'Oslo', country: 'Norway', lat: 59.9139, lon: 10.7522, tz: 'Europe/Oslo' },
  { city: 'Copenhagen', state: 'Capital Region', country: 'Denmark', lat: 55.6761, lon: 12.5683, tz: 'Europe/Copenhagen' },
  { city: 'Helsinki', state: 'Uusimaa', country: 'Finland', lat: 60.1699, lon: 24.9384, tz: 'Europe/Helsinki' },
  { city: 'Athens', state: 'Attica', country: 'Greece', lat: 37.9838, lon: 23.7275, tz: 'Europe/Athens' },
  { city: 'Istanbul', state: 'Istanbul', country: 'Turkey', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul' },
  { city: 'Moscow', state: 'Moscow', country: 'Russia', lat: 55.7558, lon: 37.6173, tz: 'Europe/Moscow' },

  // ========================================================================
  // Middle East & Africa
  // ========================================================================
  { city: 'Dubai', state: 'Dubai', country: 'United Arab Emirates', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' },
  { city: 'Abu Dhabi', state: 'Abu Dhabi', country: 'United Arab Emirates', lat: 24.4539, lon: 54.3773, tz: 'Asia/Dubai' },
  { city: 'Sharjah', state: 'Sharjah', country: 'United Arab Emirates', lat: 25.3463, lon: 55.4209, tz: 'Asia/Dubai' },
  { city: 'Doha', state: 'Ad Dawhah', country: 'Qatar', lat: 25.2854, lon: 51.531, tz: 'Asia/Qatar' },
  { city: 'Riyadh', state: 'Riyadh', country: 'Saudi Arabia', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh' },
  { city: 'Jeddah', state: 'Makkah', country: 'Saudi Arabia', lat: 21.4858, lon: 39.1925, tz: 'Asia/Riyadh' },
  { city: 'Muscat', state: 'Muscat', country: 'Oman', lat: 23.588, lon: 58.3829, tz: 'Asia/Muscat' },
  { city: 'Kuwait City', state: 'Al Asimah', country: 'Kuwait', lat: 29.3759, lon: 47.9774, tz: 'Asia/Kuwait' },
  { city: 'Manama', state: 'Capital', country: 'Bahrain', lat: 26.2285, lon: 50.586, tz: 'Asia/Bahrain' },
  { city: 'Tel Aviv', state: 'Tel Aviv', country: 'Israel', lat: 32.0853, lon: 34.7818, tz: 'Asia/Jerusalem' },
  { city: 'Cairo', state: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
  { city: 'Nairobi', state: 'Nairobi', country: 'Kenya', lat: -1.2921, lon: 36.8219, tz: 'Africa/Nairobi' },
  { city: 'Lagos', state: 'Lagos', country: 'Nigeria', lat: 6.5244, lon: 3.3792, tz: 'Africa/Lagos' },
  { city: 'Addis Ababa', state: 'Addis Ababa', country: 'Ethiopia', lat: 9.032, lon: 38.7469, tz: 'Africa/Addis_Ababa' },
  { city: 'Accra', state: 'Greater Accra', country: 'Ghana', lat: 5.6037, lon: -0.187, tz: 'Africa/Accra' },
  { city: 'Casablanca', state: 'Casablanca-Settat', country: 'Morocco', lat: 33.5731, lon: -7.5898, tz: 'Africa/Casablanca' },
  { city: 'Cape Town', state: 'Western Cape', country: 'South Africa', lat: -33.9249, lon: 18.4241, tz: 'Africa/Johannesburg' },
  { city: 'Johannesburg', state: 'Gauteng', country: 'South Africa', lat: -26.2041, lon: 28.0473, tz: 'Africa/Johannesburg' },

  // ========================================================================
  // East & Southeast Asia + Oceania
  // ========================================================================
  { city: 'Singapore', state: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore' },
  { city: 'Kuala Lumpur', state: 'Federal Territory', country: 'Malaysia', lat: 3.139, lon: 101.6869, tz: 'Asia/Kuala_Lumpur' },
  { city: 'George Town', state: 'Penang', country: 'Malaysia', lat: 5.4164, lon: 100.3327, tz: 'Asia/Kuala_Lumpur' },
  { city: 'Bangkok', state: 'Bangkok', country: 'Thailand', lat: 13.7563, lon: 100.5018, tz: 'Asia/Bangkok' },
  { city: 'Jakarta', state: 'Jakarta', country: 'Indonesia', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta' },
  { city: 'Denpasar', state: 'Bali', country: 'Indonesia', lat: -8.6705, lon: 115.2126, tz: 'Asia/Makassar' },
  { city: 'Manila', state: 'Metro Manila', country: 'Philippines', lat: 14.5995, lon: 120.9842, tz: 'Asia/Manila' },
  { city: 'Ho Chi Minh City', state: 'Ho Chi Minh', country: 'Vietnam', lat: 10.8231, lon: 106.6297, tz: 'Asia/Ho_Chi_Minh' },
  { city: 'Hanoi', state: 'Hanoi', country: 'Vietnam', lat: 21.0285, lon: 105.8542, tz: 'Asia/Bangkok' },
  { city: 'Hong Kong', state: 'Hong Kong', country: 'Hong Kong', lat: 22.3193, lon: 114.1694, tz: 'Asia/Hong_Kong' },
  { city: 'Taipei', state: 'Taipei', country: 'Taiwan', lat: 25.033, lon: 121.5654, tz: 'Asia/Taipei' },
  { city: 'Shanghai', state: 'Shanghai', country: 'China', lat: 31.2304, lon: 121.4737, tz: 'Asia/Shanghai' },
  { city: 'Beijing', state: 'Beijing', country: 'China', lat: 39.9042, lon: 116.4074, tz: 'Asia/Shanghai' },
  { city: 'Shenzhen', state: 'Guangdong', country: 'China', lat: 22.5431, lon: 114.0579, tz: 'Asia/Shanghai' },
  { city: 'Guangzhou', state: 'Guangdong', country: 'China', lat: 23.1291, lon: 113.2644, tz: 'Asia/Shanghai' },
  { city: 'Chengdu', state: 'Sichuan', country: 'China', lat: 30.5728, lon: 104.0668, tz: 'Asia/Shanghai' },
  { city: 'Tokyo', state: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo' },
  { city: 'Yokohama', state: 'Kanagawa', country: 'Japan', lat: 35.4437, lon: 139.638, tz: 'Asia/Tokyo' },
  { city: 'Osaka', state: 'Osaka', country: 'Japan', lat: 34.6937, lon: 135.5023, tz: 'Asia/Tokyo' },
  { city: 'Kyoto', state: 'Kyoto', country: 'Japan', lat: 35.0116, lon: 135.7681, tz: 'Asia/Tokyo' },
  { city: 'Seoul', state: 'Seoul', country: 'South Korea', lat: 37.5665, lon: 126.978, tz: 'Asia/Seoul' },
  { city: 'Busan', state: 'Busan', country: 'South Korea', lat: 35.1796, lon: 129.0756, tz: 'Asia/Seoul' },
  { city: 'Sydney', state: 'New South Wales', country: 'Australia', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney' },
  { city: 'Melbourne', state: 'Victoria', country: 'Australia', lat: -37.8136, lon: 144.9631, tz: 'Australia/Melbourne' },
  { city: 'Brisbane', state: 'Queensland', country: 'Australia', lat: -27.4705, lon: 153.026, tz: 'Australia/Brisbane' },
  { city: 'Perth', state: 'Western Australia', country: 'Australia', lat: -31.9505, lon: 115.8605, tz: 'Australia/Perth' },
  { city: 'Adelaide', state: 'South Australia', country: 'Australia', lat: -34.9285, lon: 138.6007, tz: 'Australia/Adelaide' },
  { city: 'Canberra', state: 'ACT', country: 'Australia', lat: -35.2809, lon: 149.13, tz: 'Australia/Sydney' },
  { city: 'Auckland', state: 'Auckland', country: 'New Zealand', lat: -36.8485, lon: 174.7633, tz: 'Pacific/Auckland' },
  { city: 'Wellington', state: 'Wellington', country: 'New Zealand', lat: -41.2865, lon: 174.7762, tz: 'Pacific/Auckland' },
  { city: 'Christchurch', state: 'Canterbury', country: 'New Zealand', lat: -43.5321, lon: 172.6362, tz: 'Pacific/Auckland' },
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
 * Formats a city label with state/region for clear disambiguation.
 */
export function formatCityLabel(entry) {
  if (!entry) return '';
  return entry.state ? `${entry.city}, ${entry.state}` : entry.city;
}

/**
 * Formats geographic coordinates with proper hemisphere suffixes (N/S, E/W).
 */
export function formatCoordinates(lat, lon, decimals = 2) {
  const latStr = `${Math.abs(lat).toFixed(decimals)}°${lat >= 0 ? 'N' : 'S'}`;
  const lonStr = `${Math.abs(lon).toFixed(decimals)}°${lon >= 0 ? 'E' : 'W'}`;
  return `${latStr}, ${lonStr}`;
}

/**
 * Returns a unique stable key for a city entry (handles duplicate city names safely).
 */
export function getCityKey(entry) {
  return `${entry.city}|${entry.state || ''}|${entry.country}`;
}

/**
 * Searches verified cities filtered by optional country and query string (matches city, state, or country).
 */
export function searchCities({ country = '', query = '', limit = 40 } = {}) {
  const normCountry = country.trim().toLowerCase();
  const normQuery = query.trim().toLowerCase();

  return WORLD_CITIES.filter((entry) => {
    if (normCountry && entry.country.toLowerCase() !== normCountry) return false;
    if (!normQuery) return true;
    return (
      entry.city.toLowerCase().includes(normQuery) ||
      (entry.state && entry.state.toLowerCase().includes(normQuery)) ||
      entry.country.toLowerCase().includes(normQuery)
    );
  }).slice(0, limit);
}

/**
 * Returns ALL exact matches for a city name within a country (used to detect duplicates/ambiguity).
 */
export function findCityMatches(cityName, countryName) {
  const normCity = String(cityName || '').trim().toLowerCase();
  const normCountry = String(countryName || '').trim().toLowerCase();
  if (!normCity || !normCountry) return [];

  return WORLD_CITIES.filter(
    (entry) =>
      entry.city.toLowerCase() === normCity &&
      entry.country.toLowerCase() === normCountry
  );
}

/**
 * Finds an unambiguous exact city match by city + country (+ optional state/region).
 * Never silently guesses when multiple cities in the same country share a name.
 */
export function findCityEntry(cityName, countryName, stateName = '') {
  const matches = findCityMatches(cityName, countryName);
  if (matches.length === 0) return null;

  const normState = String(stateName || '').trim().toLowerCase();
  if (normState) {
    return (
      matches.find((entry) => (entry.state || '').toLowerCase() === normState) ||
      null
    );
  }

  // Only return automatically when unambiguous (single match in country).
  return matches.length === 1 ? matches[0] : null;
}
