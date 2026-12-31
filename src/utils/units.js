// Each number is the size of that unit in the group's base unit
export const UNITS = {
  Weight: { kg: 1, g: 0.001, mg: 0.000001, tonne: 1000, lb: 0.45359237, oz: 0.028349523125 },
  "Length and height": { m: 1, cm: 0.01, mm: 0.001, km: 1000, inch: 0.0254, feet: 0.3048, yard: 0.9144, mile: 1609.344 },
  Temperature: { "°C": 1, "°F": 1, K: 1 },
  Area: { "m²": 1, "ft²": 0.09290304, acre: 4046.8564224, hectare: 10000 },
  Volume: { litre: 1, ml: 0.001, "m³": 1000, "US gallon": 3.785411784 },
  Speed: { "km/h": 1, "m/s": 3.6, mph: 1.609344, knot: 1.852 },
  Time: { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800 },
  Data: { MB: 1, KB: 1 / 1024, GB: 1024, TB: 1048576 },
};

export function convert(group, value, from, to) {
  if (group !== "Temperature") return (value * UNITS[group][from]) / UNITS[group][to];
  const c = from === "°F" ? ((value - 32) * 5) / 9 : from === "K" ? value - 273.15 : value;
  return to === "°F" ? (c * 9) / 5 + 32 : to === "K" ? c + 273.15 : c;
}
