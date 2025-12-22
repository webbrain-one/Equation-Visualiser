
export const STEFAN_BOLTZMANN_CONSTANT = 5.670374419e-8; // W⋅m⁻²⋅K⁻⁴
export const WIEN_CONSTANT = 2.897771955e-3; // m⋅K

export const INITIAL_PARAMS = {
  temperature: 300, // Room temp (K)
  area: 1.0,        // 1 square meter
  emissivity: 0.95, // Common object emissivity
};

export const TEMPERATURE_RANGE = { min: 50, max: 6000 }; // From deep space to Sun surface
export const AREA_RANGE = { min: 0.1, max: 100 };
export const EMISSIVITY_RANGE = { min: 0.01, max: 1.0 };
