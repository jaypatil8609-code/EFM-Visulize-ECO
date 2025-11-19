/**
 * Data Processing Utilities
 * Functions for parsing, validating, and transforming economic data
 */

import { EconomicDataPoint } from "../context/EconomicDataContext";

/**
 * Parse CSV text into economic data points
 * 
 * @param text - CSV text content
 * @returns Array of parsed economic data points
 */
export function parseCSV(text: string): EconomicDataPoint[] {
  const lines = text.split('\n').filter(line => line.trim());
  
  if (lines.length < 2) {
    throw new Error("CSV file is empty or invalid");
  }

  // Parse header
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  
  // Validate required columns
  const requiredColumns = ['year', 'country'];
  const missingColumns = requiredColumns.filter(col => !headers.includes(col));
  
  if (missingColumns.length > 0) {
    throw new Error(`Missing required columns: ${missingColumns.join(', ')}`);
  }

  // Parse data rows
  const parsed: EconomicDataPoint[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const row: Partial<EconomicDataPoint> = {};
    
    headers.forEach((header, index) => {
      const value = values[index];
      
      if (header === 'year') {
        row.year = parseInt(value);
      } else if (header === 'country') {
        row.country = value;
      } else if (header === 'gdp') {
        row.gdp = parseFloat(value) || 0;
      } else if (header === 'inflation') {
        row.inflation = parseFloat(value) || 0;
      } else if (header === 'unemployment') {
        row.unemployment = parseFloat(value) || 0;
      }
    });

    // Validate required fields
    if (!row.year || !row.country) {
      console.warn(`Skipping invalid row ${i}: missing year or country`);
      continue;
    }

    // Set defaults
    const dataPoint: EconomicDataPoint = {
      year: row.year,
      country: row.country,
      gdp: row.gdp ?? 0,
      inflation: row.inflation ?? 0,
      unemployment: row.unemployment ?? 0,
    };

    parsed.push(dataPoint);
  }

  return parsed;
}

/**
 * Convert economic data to CSV format
 * 
 * @param data - Array of economic data points
 * @returns CSV text content
 */
export function toCSV(data: EconomicDataPoint[]): string {
  const headers = 'year,country,gdp,inflation,unemployment\n';
  const rows = data.map(d => 
    `${d.year},${d.country},${d.gdp},${d.inflation},${d.unemployment}`
  ).join('\n');
  
  return headers + rows;
}

/**
 * Validate economic data point
 * 
 * @param data - Data point to validate
 * @returns Validation result with errors if any
 */
export function validateDataPoint(data: Partial<EconomicDataPoint>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!data.year) {
    errors.push("Year is required");
  } else if (data.year < 1900 || data.year > 2100) {
    errors.push("Year must be between 1900 and 2100");
  }

  if (!data.country || data.country.trim() === '') {
    errors.push("Country is required");
  }

  if (data.gdp !== undefined && (data.gdp < -100 || data.gdp > 100)) {
    errors.push("GDP growth must be between -100% and 100%");
  }

  if (data.inflation !== undefined && (data.inflation < -50 || data.inflation > 1000)) {
    errors.push("Inflation must be between -50% and 1000%");
  }

  if (data.unemployment !== undefined && (data.unemployment < 0 || data.unemployment > 100)) {
    errors.push("Unemployment must be between 0% and 100%");
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Merge new data with existing data
 * Replaces duplicates based on year and country
 * 
 * @param existingData - Current dataset
 * @param newData - New data to merge
 * @returns Merged dataset
 */
export function mergeData(
  existingData: EconomicDataPoint[],
  newData: EconomicDataPoint[]
): EconomicDataPoint[] {
  const merged = [...existingData];
  
  newData.forEach(newRecord => {
    const existingIndex = merged.findIndex(
      d => d.year === newRecord.year && d.country === newRecord.country
    );
    
    if (existingIndex >= 0) {
      // Replace existing record
      merged[existingIndex] = newRecord;
    } else {
      // Add new record
      merged.push(newRecord);
    }
  });

  return merged;
}

/**
 * Filter data by country and year range
 * 
 * @param data - Dataset to filter
 * @param countries - Array of country names (optional)
 * @param startYear - Start year (optional)
 * @param endYear - End year (optional)
 * @returns Filtered dataset
 */
export function filterData(
  data: EconomicDataPoint[],
  countries?: string[],
  startYear?: number,
  endYear?: number
): EconomicDataPoint[] {
  return data.filter(d => {
    const countryMatch = !countries || countries.length === 0 || countries.includes(d.country);
    const startYearMatch = !startYear || d.year >= startYear;
    const endYearMatch = !endYear || d.year <= endYear;
    
    return countryMatch && startYearMatch && endYearMatch;
  });
}

/**
 * Group data by country
 * 
 * @param data - Dataset to group
 * @returns Map of country name to data points
 */
export function groupByCountry(data: EconomicDataPoint[]): Map<string, EconomicDataPoint[]> {
  const grouped = new Map<string, EconomicDataPoint[]>();
  
  data.forEach(point => {
    if (!grouped.has(point.country)) {
      grouped.set(point.country, []);
    }
    grouped.get(point.country)!.push(point);
  });

  return grouped;
}

/**
 * Group data by year
 * 
 * @param data - Dataset to group
 * @returns Map of year to data points
 */
export function groupByYear(data: EconomicDataPoint[]): Map<number, EconomicDataPoint[]> {
  const grouped = new Map<number, EconomicDataPoint[]>();
  
  data.forEach(point => {
    if (!grouped.has(point.year)) {
      grouped.set(point.year, []);
    }
    grouped.get(point.year)!.push(point);
  });

  return grouped;
}

/**
 * Calculate statistics for a metric
 * 
 * @param data - Dataset
 * @param metric - Metric to analyze (gdp, inflation, unemployment)
 * @returns Statistical summary
 */
export function calculateStatistics(
  data: EconomicDataPoint[],
  metric: 'gdp' | 'inflation' | 'unemployment'
): {
  mean: number;
  median: number;
  min: number;
  max: number;
  stdDev: number;
} {
  const values = data.map(d => d[metric]).sort((a, b) => a - b);
  
  if (values.length === 0) {
    return { mean: 0, median: 0, min: 0, max: 0, stdDev: 0 };
  }

  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const median = values.length % 2 === 0
    ? (values[values.length / 2 - 1] + values[values.length / 2]) / 2
    : values[Math.floor(values.length / 2)];
  const min = Math.min(...values);
  const max = Math.max(...values);
  
  const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
  const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  const stdDev = Math.sqrt(variance);

  return { mean, median, min, max, stdDev };
}

/**
 * Sort data by multiple fields
 * 
 * @param data - Dataset to sort
 * @param sortBy - Fields to sort by
 * @param order - Sort order
 * @returns Sorted dataset
 */
export function sortData(
  data: EconomicDataPoint[],
  sortBy: Array<'year' | 'country' | 'gdp' | 'inflation' | 'unemployment'>,
  order: 'asc' | 'desc' = 'asc'
): EconomicDataPoint[] {
  return [...data].sort((a, b) => {
    for (const field of sortBy) {
      const aVal = a[field];
      const bVal = b[field];
      
      if (aVal < bVal) return order === 'asc' ? -1 : 1;
      if (aVal > bVal) return order === 'asc' ? 1 : -1;
    }
    return 0;
  });
}

/**
 * Download data as CSV file
 * 
 * @param data - Dataset to download
 * @param filename - Name of the file
 */
export function downloadCSV(data: EconomicDataPoint[], filename: string = 'economic_data.csv'): void {
  const csv = toCSV(data);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Download text content as file
 * 
 * @param content - Text content
 * @param filename - Name of the file
 */
export function downloadText(content: string, filename: string = 'insights.txt'): void {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
