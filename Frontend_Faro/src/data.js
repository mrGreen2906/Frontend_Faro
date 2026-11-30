// Dati di esempio per la mappa (coordinate come [lat, lng])
export const ROME_COORDS = [41.9028, 12.4964]

export const HAZARDS = {
  home: [[41.9048, 12.4984], [41.9008, 12.4924]]
}

// MapLibre vuole [lng, lat]
export const toLngLat = (latlng) => [latlng[1], latlng[0]]
