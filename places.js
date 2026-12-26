const PLACES = [
  ['New Delhi', 'Delhi', 'India', 28.6139, 77.209, 'Asia/Kolkata'],
  ['Mumbai', 'Maharashtra', 'India', 19.076, 72.8777, 'Asia/Kolkata'],
  ['Jaipur', 'Rajasthan', 'India', 26.9124, 75.7873, 'Asia/Kolkata'],
  ['Bengaluru', 'Karnataka', 'India', 12.9716, 77.5946, 'Asia/Kolkata'],
  ['Chennai', 'Tamil Nadu', 'India', 13.0827, 80.2707, 'Asia/Kolkata'],
  ['Hyderabad', 'Telangana', 'India', 17.385, 78.4867, 'Asia/Kolkata'],
  ['Kolkata', 'West Bengal', 'India', 22.5726, 88.3639, 'Asia/Kolkata'],
  ['Pune', 'Maharashtra', 'India', 18.5204, 73.8567, 'Asia/Kolkata'],
  ['Ahmedabad', 'Gujarat', 'India', 23.0225, 72.5714, 'Asia/Kolkata'],
  ['Lucknow', 'Uttar Pradesh', 'India', 26.8467, 80.9462, 'Asia/Kolkata'],
  ['Bhopal', 'Madhya Pradesh', 'India', 23.2599, 77.4126, 'Asia/Kolkata'],
  ['Chandigarh', 'Chandigarh', 'India', 30.7333, 76.7794, 'Asia/Kolkata'],
  ['Kochi', 'Kerala', 'India', 9.9312, 76.2673, 'Asia/Kolkata'],
  ['Varanasi', 'Uttar Pradesh', 'India', 25.3176, 82.9739, 'Asia/Kolkata'],
  ['Amritsar', 'Punjab', 'India', 31.634, 74.8723, 'Asia/Kolkata'],
  ['Indore', 'Madhya Pradesh', 'India', 22.7196, 75.8577, 'Asia/Kolkata'],
  ['Dehradun', 'Uttarakhand', 'India', 30.3165, 78.0322, 'Asia/Kolkata'],
  ['Srinagar', 'Jammu and Kashmir', 'India', 34.0837, 74.7973, 'Asia/Kolkata'],
  ['Guwahati', 'Assam', 'India', 26.1445, 91.7362, 'Asia/Kolkata'],
  ['Patna', 'Bihar', 'India', 25.5941, 85.1376, 'Asia/Kolkata'],
  ['Surat', 'Gujarat', 'India', 21.1702, 72.8311, 'Asia/Kolkata'],
  ['Nagpur', 'Maharashtra', 'India', 21.1458, 79.0882, 'Asia/Kolkata'],
  ['Thiruvananthapuram', 'Kerala', 'India', 8.5241, 76.9366, 'Asia/Kolkata'],
  ['Bhubaneswar', 'Odisha', 'India', 20.2961, 85.8245, 'Asia/Kolkata'],
  ['New York', 'New York', 'United States', 40.7128, -74.006, 'America/New_York'],
  ['Los Angeles', 'California', 'United States', 34.0522, -118.2437, 'America/Los_Angeles'],
  ['Chicago', 'Illinois', 'United States', 41.8781, -87.6298, 'America/Chicago'],
  ['San Francisco', 'California', 'United States', 37.7749, -122.4194, 'America/Los_Angeles'],
  ['Dallas', 'Texas', 'United States', 32.7767, -96.797, 'America/Chicago'],
  ['Houston', 'Texas', 'United States', 29.7604, -95.3698, 'America/Chicago'],
  ['Miami', 'Florida', 'United States', 25.7617, -80.1918, 'America/New_York'],
  ['Seattle', 'Washington', 'United States', 47.6062, -122.3321, 'America/Los_Angeles'],
  ['London', 'England', 'United Kingdom', 51.5072, -0.1276, 'Europe/London'],
  ['Toronto', 'Ontario', 'Canada', 43.6532, -79.3832, 'America/Toronto'],
  ['Vancouver', 'British Columbia', 'Canada', 49.2827, -123.1207, 'America/Vancouver'],
  ['Dubai', 'Dubai', 'United Arab Emirates', 25.2048, 55.2708, 'Asia/Dubai'],
  ['Singapore', 'Singapore', 'Singapore', 1.3521, 103.8198, 'Asia/Singapore'],
  ['Sydney', 'New South Wales', 'Australia', -33.8688, 151.2093, 'Australia/Sydney'],
  ['Melbourne', 'Victoria', 'Australia', -37.8136, 144.9631, 'Australia/Melbourne'],
  ['Auckland', 'Auckland', 'New Zealand', -36.8509, 174.7645, 'Pacific/Auckland'],
  ['Tokyo', 'Tokyo', 'Japan', 35.6762, 139.6503, 'Asia/Tokyo'],
  ['Paris', 'Île-de-France', 'France', 48.8566, 2.3522, 'Europe/Paris'],
  ['Berlin', 'Berlin', 'Germany', 52.52, 13.405, 'Europe/Berlin'],
  ['Cape Town', 'Western Cape', 'South Africa', -33.9249, 18.4241, 'Africa/Johannesburg'],
];

const preparedPlaces = PLACES.map(([name, admin1, country, latitude, longitude, timeZone], index) => ({
  id: `local-${index + 1}`,
  name,
  admin1,
  country,
  latitude,
  longitude,
  timeZone,
}));

const normalizeQuery = (query) => query.normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase().trim();

export function findLocalPlaces(query) {
  const normalizedQuery = normalizeQuery(query);
  if (normalizedQuery.length < 2) return [];
  return preparedPlaces
    .map((place) => {
      const fullName = normalizeQuery(`${place.name} ${place.admin1} ${place.country}`);
      const score = fullName === normalizedQuery ? 0
        : normalizeQuery(place.name).startsWith(normalizedQuery) ? 1
          : fullName.includes(normalizedQuery) ? 2 : Infinity;
      return { place, score };
    })
    .filter(({ score }) => Number.isFinite(score))
    .sort((left, right) => left.score - right.score || left.place.name.localeCompare(right.place.name))
    .slice(0, 6)
    .map(({ place }) => place);
}
