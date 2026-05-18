// Karachi EOC Tactical Reference Anchors
export const DISPATCH_HUB = {
  name: "Civic Centre Hub",
  x: 250,
  y: 180,
  lat: 24.8800,
  lng: 67.0500
};

export const KARACHI_ZONES = [
  { name: "Gulshan-e-Iqbal", x: 300, y: 120, lat: 24.9008, lng: 67.0800, type: "residential" },
  { name: "Lyari Area", x: 120, y: 220, lat: 24.8600, lng: 66.9900, type: "high-density" },
  { name: "Saddar District", x: 180, y: 260, lat: 24.8500, lng: 67.0100, type: "commercial" },
  { name: "Clifton Coast", x: 220, y: 320, lat: 24.8150, lng: 67.0300, type: "coastal" },
  { name: "Korangi Industrial", x: 380, y: 240, lat: 24.8400, lng: 67.1200, type: "industrial" }
];

export const CRISIS_TYPES = {
  FLOOD: { label: "FLOOD", icon: "🌊", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  HEATWAVE: { label: "HEATWAVE", icon: "🔥", color: "text-orange-400 bg-orange-500/10 border-orange-500/20" },
  POWER_OUTAGE: { label: "POWER_OUTAGE", icon: "⚡", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  ACCIDENT: { label: "ACCIDENT", icon: "⚠️", color: "text-red-400 bg-red-500/10 border-red-500/20" }
};

export const RESOURCE_TYPES = {
  ambulances: { label: "Ambulances", icon: "🚑" },
  police_units: { label: "Police Patrols", icon: "👮" },
  rescue_teams: { label: "Rescue Units", icon: "🚒" },
  shelters: { label: "Emergency Shelters", icon: "🎪" },
  generators: { label: "Power Generators", icon: "⚡" },
  water_tankers: { label: "Water Tankers", icon: "🚰" },
  drones: { label: "Recon Drones", icon: "🛸" }
};
