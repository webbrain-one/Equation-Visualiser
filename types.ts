
export interface PhysicsParams {
  temperature: number; // Kelvin
  area: number;        // square meters
  emissivity: number;  // 0 to 1
}

export interface CalculationResult {
  totalPower: number;   // Watts
  peakWavelength: number; // Meters
  energyDensity: number; // J/m^3 (Optional)
}

export interface Insight {
  text: string;
  type: 'info' | 'warning' | 'fact';
}
