/**
 * Forecasting Utilities
 * Linear regression and statistical functions for economic predictions
 */

export interface RegressionResult {
  slope: number;
  intercept: number;
  rSquared: number;
  stdError: number;
}

export interface ForecastPoint {
  year: number;
  actual?: number;
  forecast: number;
  upper: number;
  lower: number;
  isForecast: boolean;
}

/**
 * Perform linear regression on x and y values
 * Uses Ordinary Least Squares (OLS) method
 * 
 * @param xValues - Independent variable (e.g., years)
 * @param yValues - Dependent variable (e.g., GDP growth rates)
 * @returns Regression coefficients and statistics
 */
export function linearRegression(xValues: number[], yValues: number[]): RegressionResult {
  const n = xValues.length;
  
  if (n < 2) {
    throw new Error("Need at least 2 data points for regression");
  }

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;

  // Calculate sums
  for (let i = 0; i < n; i++) {
    sumX += xValues[i];
    sumY += yValues[i];
    sumXY += xValues[i] * yValues[i];
    sumX2 += xValues[i] * xValues[i];
  }

  // Calculate slope and intercept using OLS formulas
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // Calculate R-squared (coefficient of determination)
  let ssRes = 0; // Sum of squares of residuals
  let ssTot = 0; // Total sum of squares
  const meanY = sumY / n;
  
  for (let i = 0; i < n; i++) {
    const predicted = slope * xValues[i] + intercept;
    const residual = yValues[i] - predicted;
    ssRes += residual * residual;
    ssTot += Math.pow(yValues[i] - meanY, 2);
  }

  const rSquared = 1 - (ssRes / ssTot);
  
  // Calculate standard error of the estimate
  const stdError = Math.sqrt(ssRes / (n - 2));

  return { slope, intercept, rSquared, stdError };
}

/**
 * Generate forecast points with confidence intervals
 * 
 * @param historicalYears - Array of historical years
 * @param historicalValues - Array of historical values
 * @param forecastYears - Number of years to forecast
 * @param confidenceLevel - Confidence level (default 1.96 for 95%)
 * @returns Array of forecast points with confidence intervals
 */
export function generateForecast(
  historicalYears: number[],
  historicalValues: number[],
  forecastYears: number,
  confidenceLevel: number = 1.96
): ForecastPoint[] {
  const { slope, intercept, stdError } = linearRegression(historicalYears, historicalValues);
  
  const forecast: ForecastPoint[] = [];
  const meanX = historicalYears.reduce((a, b) => a + b, 0) / historicalYears.length;
  const sumSquaredDeviations = historicalYears.reduce(
    (sum, x) => sum + Math.pow(x - meanX, 2), 
    0
  );

  // Add historical data points with fitted values
  historicalYears.forEach((year, i) => {
    forecast.push({
      year,
      actual: historicalValues[i],
      forecast: slope * year + intercept,
      upper: slope * year + intercept + stdError * confidenceLevel,
      lower: slope * year + intercept - stdError * confidenceLevel,
      isForecast: false
    });
  });

  // Add future predictions
  const lastYear = Math.max(...historicalYears);
  const n = historicalYears.length;

  for (let i = 1; i <= forecastYears; i++) {
    const futureYear = lastYear + i;
    const predictedValue = slope * futureYear + intercept;
    
    // Calculate prediction interval (wider than confidence interval)
    // Formula: ŷ ± t * SE * √(1 + 1/n + (x - x̄)² / Σ(xᵢ - x̄)²)
    const margin = stdError * confidenceLevel * Math.sqrt(
      1 + 
      1 / n + 
      Math.pow(futureYear - meanX, 2) / sumSquaredDeviations
    );
    
    forecast.push({
      year: futureYear,
      forecast: predictedValue,
      upper: predictedValue + margin,
      lower: predictedValue - margin,
      isForecast: true
    });
  }

  return forecast;
}

/**
 * Calculate moving average for smoothing data
 * 
 * @param values - Array of values to smooth
 * @param window - Window size for moving average
 * @returns Smoothed values
 */
export function movingAverage(values: number[], window: number = 3): number[] {
  const result: number[] = [];
  
  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - Math.floor(window / 2));
    const end = Math.min(values.length, i + Math.ceil(window / 2));
    const windowValues = values.slice(start, end);
    const avg = windowValues.reduce((a, b) => a + b, 0) / windowValues.length;
    result.push(avg);
  }
  
  return result;
}

/**
 * Calculate year-over-year growth rate
 * 
 * @param current - Current period value
 * @param previous - Previous period value
 * @returns Growth rate as percentage
 */
export function calculateGrowthRate(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

/**
 * Calculate compound annual growth rate (CAGR)
 * 
 * @param beginValue - Beginning value
 * @param endValue - Ending value
 * @param years - Number of years
 * @returns CAGR as percentage
 */
export function calculateCAGR(beginValue: number, endValue: number, years: number): number {
  if (beginValue === 0 || years === 0) return 0;
  return (Math.pow(endValue / beginValue, 1 / years) - 1) * 100;
}

/**
 * Detect trend direction
 * 
 * @param values - Array of values
 * @returns "increasing", "decreasing", or "stable"
 */
export function detectTrend(values: number[]): "increasing" | "decreasing" | "stable" {
  if (values.length < 2) return "stable";
  
  const years = values.map((_, i) => i);
  const { slope } = linearRegression(years, values);
  
  if (slope > 0.1) return "increasing";
  if (slope < -0.1) return "decreasing";
  return "stable";
}

/**
 * Calculate volatility (standard deviation)
 * 
 * @param values - Array of values
 * @returns Standard deviation
 */
export function calculateVolatility(values: number[]): number {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(variance);
}
