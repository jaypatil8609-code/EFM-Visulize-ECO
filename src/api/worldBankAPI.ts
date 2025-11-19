/**
 * World Bank API Integration
 * Fetch real economic data from the World Bank Data API
 * 
 * API Documentation: https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation
 */

import { useState, useEffect } from "react";
import { EconomicDataPoint } from "../context/EconomicDataContext";

const WORLD_BANK_API_BASE = "https://api.worldbank.org/v2";

// Common World Bank Indicators
export const INDICATORS = {
  GDP_GROWTH: "NY.GDP.MKTP.KD.ZG",           // GDP growth (annual %)
  INFLATION: "FP.CPI.TOTL.ZG",                // Inflation, consumer prices (annual %)
  UNEMPLOYMENT: "SL.UEM.TOTL.ZS",             // Unemployment, total (% of total labor force)
  GDP_PER_CAPITA: "NY.GDP.PCAP.CD",          // GDP per capita (current US$)
  POPULATION: "SP.POP.TOTL",                  // Population, total
};

// Country codes (ISO 3166-1 alpha-2)
export const COUNTRY_CODES: Record<string, string> = {
  "United States": "US",
  "China": "CN",
  "Germany": "DE",
  "India": "IN",
  "Japan": "JP",
  "United Kingdom": "GB",
  "France": "FR",
  "Brazil": "BR",
  "Canada": "CA",
  "Italy": "IT",
  "South Korea": "KR",
  "Australia": "AU",
  "Spain": "ES",
  "Mexico": "MX",
  "Indonesia": "ID",
  "Netherlands": "NL",
  "Saudi Arabia": "SA",
  "Turkey": "TR",
  "Switzerland": "CH",
  "Poland": "PL",
};

interface WorldBankDataPoint {
  indicator: {
    id: string;
    value: string;
  };
  country: {
    id: string;
    value: string;
  };
  countryiso3code: string;
  date: string;
  value: number | null;
  unit: string;
  obs_status: string;
  decimal: number;
}

/**
 * Fetch data for a specific indicator and country
 * 
 * @param countryCode - ISO country code (e.g., "US")
 * @param indicator - World Bank indicator ID
 * @param startYear - Start year (optional)
 * @param endYear - End year (optional)
 * @returns Array of data points
 */
export async function fetchWorldBankIndicator(
  countryCode: string,
  indicator: string,
  startYear?: number,
  endYear?: number
): Promise<WorldBankDataPoint[]> {
  const dateRange = startYear && endYear ? `${startYear}:${endYear}` : "";
  const url = `${WORLD_BANK_API_BASE}/country/${countryCode}/indicator/${indicator}?format=json&date=${dateRange}&per_page=100`;

  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`World Bank API error: ${response.status}`);
    }

    const data = await response.json();
    
    // World Bank returns [metadata, data]
    if (!data[1] || !Array.isArray(data[1])) {
      return [];
    }

    return data[1].filter((item: WorldBankDataPoint) => item.value !== null);
  } catch (error) {
    console.error("Error fetching World Bank data:", error);
    return [];
  }
}

/**
 * Fetch complete economic data for a country
 * Combines GDP growth, inflation, and unemployment
 * 
 * @param countryName - Full country name
 * @param startYear - Start year
 * @param endYear - End year
 * @returns Array of economic data points
 */
export async function fetchCountryEconomicData(
  countryName: string,
  startYear: number = 2010,
  endYear: number = new Date().getFullYear()
): Promise<EconomicDataPoint[]> {
  const countryCode = COUNTRY_CODES[countryName];
  
  if (!countryCode) {
    throw new Error(`Country code not found for: ${countryName}`);
  }

  // Fetch all indicators in parallel
  const [gdpData, inflationData, unemploymentData] = await Promise.all([
    fetchWorldBankIndicator(countryCode, INDICATORS.GDP_GROWTH, startYear, endYear),
    fetchWorldBankIndicator(countryCode, INDICATORS.INFLATION, startYear, endYear),
    fetchWorldBankIndicator(countryCode, INDICATORS.UNEMPLOYMENT, startYear, endYear),
  ]);

  // Combine data by year
  const yearMap = new Map<number, Partial<EconomicDataPoint>>();

  // Process GDP data
  gdpData.forEach(item => {
    const year = parseInt(item.date);
    if (!yearMap.has(year)) {
      yearMap.set(year, { year, country: countryName });
    }
    yearMap.get(year)!.gdp = item.value ?? 0;
  });

  // Process inflation data
  inflationData.forEach(item => {
    const year = parseInt(item.date);
    if (!yearMap.has(year)) {
      yearMap.set(year, { year, country: countryName });
    }
    yearMap.get(year)!.inflation = item.value ?? 0;
  });

  // Process unemployment data
  unemploymentData.forEach(item => {
    const year = parseInt(item.date);
    if (!yearMap.has(year)) {
      yearMap.set(year, { year, country: countryName });
    }
    yearMap.get(year)!.unemployment = item.value ?? 0;
  });

  // Convert to array and ensure all fields exist
  const economicData: EconomicDataPoint[] = Array.from(yearMap.values()).map(point => ({
    year: point.year!,
    country: point.country!,
    gdp: point.gdp ?? 0,
    inflation: point.inflation ?? 0,
    unemployment: point.unemployment ?? 0,
  }));

  // Sort by year
  return economicData.sort((a, b) => a.year - b.year);
}

/**
 * Fetch data for multiple countries
 * 
 * @param countries - Array of country names
 * @param startYear - Start year
 * @param endYear - End year
 * @returns Combined array of economic data points
 */
export async function fetchMultipleCountries(
  countries: string[],
  startYear: number = 2010,
  endYear: number = new Date().getFullYear()
): Promise<EconomicDataPoint[]> {
  const promises = countries.map(country => 
    fetchCountryEconomicData(country, startYear, endYear)
  );

  const results = await Promise.all(promises);
  return results.flat();
}

/**
 * Search for countries
 * 
 * @param query - Search query
 * @returns List of matching country names and codes
 */
export async function searchCountries(query: string): Promise<Array<{name: string, code: string}>> {
  const url = `${WORLD_BANK_API_BASE}/country?format=json&per_page=300`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (!data[1] || !Array.isArray(data[1])) {
      return [];
    }

    return data[1]
      .filter((country: any) => 
        country.name.toLowerCase().includes(query.toLowerCase()) &&
        country.region.value !== "Aggregates" // Exclude regional aggregates
      )
      .map((country: any) => ({
        name: country.name,
        code: country.id,
      }));
  } catch (error) {
    console.error("Error searching countries:", error);
    return [];
  }
}

/**
 * Get available years for a country and indicator
 * 
 * @param countryCode - ISO country code
 * @param indicator - World Bank indicator ID
 * @returns Array of available years
 */
export async function getAvailableYears(
  countryCode: string,
  indicator: string
): Promise<number[]> {
  const data = await fetchWorldBankIndicator(countryCode, indicator);
  return data.map(item => parseInt(item.date)).sort((a, b) => b - a);
}

/**
 * Example usage:
 * 
 * // Fetch US economic data
 * const usData = await fetchCountryEconomicData("United States", 2015, 2024);
 * 
 * // Fetch multiple countries
 * const multiData = await fetchMultipleCountries(
 *   ["United States", "China", "Germany"],
 *   2015,
 *   2024
 * );
 * 
 * // Search for countries
 * const countries = await searchCountries("United");
 * 
 * // Get specific indicator
 * const gdpData = await fetchWorldBankIndicator("US", INDICATORS.GDP_GROWTH, 2015, 2024);
 */

/**
 * Hook for React components
 * 
 * Usage:
 * const { data, loading, error } = useWorldBankData("United States", 2015, 2024);
 */
export function useWorldBankData(
  countryName: string,
  startYear: number,
  endYear: number
) {
  const [data, setData] = useState<EconomicDataPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);

      try {
        const result = await fetchCountryEconomicData(countryName, startYear, endYear);
        setData(result);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (countryName) {
      loadData();
    }
  }, [countryName, startYear, endYear]);

  return { data, loading, error };
}

// Note: This is a client-side implementation. For production use:
// 1. Add rate limiting to avoid API throttling
// 2. Implement caching to reduce API calls
// 3. Consider using a backend proxy to hide API keys
// 4. Add retry logic for failed requests
// 5. Implement better error handling and user feedback
