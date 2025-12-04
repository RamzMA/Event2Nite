export async function geocodeAddress(address) {
  if (!address) return null;
  
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
  
  try {
    const res = await fetch(url, { 
      headers: { 'Accept-Language': 'en' }
    });
    const json = await res.json();
    
    if (json && json.length > 0) {
      return [parseFloat(json[0].lat), parseFloat(json[0].lon)];
    }
    
    return null;
  } catch (error) {
    console.error('Geocoding failed:', error);
    return null;
  }
}

export async function searchAddresses(query) {
  if (!query || query.length < 3) return [];
  
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`;
  
  try {
    const res = await fetch(url, {
      headers: { 'Accept-Language': 'en' }
    });
    const json = await res.json();
    
    return json.map(item => ({
      address: item.display_name,
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon)
    }));
  } catch (error) {
    console.error('Address search failed:', error);
    return [];
  }
}

export async function reverseGeocode(lat, lng) {
  if (lat == null || lng == null) return null;
  
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
  
  try {
    const res = await fetch(url, {
      headers: { 'Accept-Language': 'en' }
    });
    const json = await res.json();
    
    if (json && json.display_name) {
      return json.display_name;
    }
    
    return null;
  } catch (error) {
    console.error('Reverse geocoding failed:', error);
    return null;
  }
}

export function parseCoordinates(coords) {
  if (!coords) return null;
  
  if (Array.isArray(coords) && coords.length === 2) {
    const [lat, lng] = coords.map(Number);
    if (!isNaN(lat) && !isNaN(lng)) {
      return [lat, lng];
    }
  }
  
  if (typeof coords === 'string') {
    const parts = coords.split(/[,\s]+/).map(p => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const lat = parseFloat(parts[0]);
      const lng = parseFloat(parts[1]);
      if (!isNaN(lat) && !isNaN(lng)) {
        return [lat, lng];
      }
    }
  }
  
  return null;
}
