import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface EconomicDataPoint {
  year: number;
  country: string;
  gdp: number;
  inflation: number;
  unemployment: number;
}

export interface TimelineEvent {
  id: string;
  year: number;
  title: string;
  description: string;
  type: "policy" | "pandemic" | "war" | "crisis" | "reform" | "other";
  color: string;
  icon: string;
}

interface EconomicDataContextType {
  data: EconomicDataPoint[];
  setData: (data: EconomicDataPoint[]) => void;
  selectedCountries: string[];
  setSelectedCountries: (countries: string[]) => void;
  availableCountries: string[];
  uploadedDatasets: any[];
  addUploadedDataset: (dataset: any) => void;
  timelineEvents: TimelineEvent[];
  setTimelineEvents: (events: TimelineEvent[]) => void;
}

const EconomicDataContext = createContext<EconomicDataContextType | undefined>(undefined);

// Sample data for initial load
const initialData: EconomicDataPoint[] = [
  // United States
  { year: 2015, country: "United States", gdp: 2.9, inflation: 0.1, unemployment: 5.3 },
  { year: 2016, country: "United States", gdp: 1.6, inflation: 1.3, unemployment: 4.9 },
  { year: 2017, country: "United States", gdp: 2.3, inflation: 2.1, unemployment: 4.4 },
  { year: 2018, country: "United States", gdp: 3.0, inflation: 2.4, unemployment: 3.9 },
  { year: 2019, country: "United States", gdp: 2.2, inflation: 1.8, unemployment: 3.7 },
  { year: 2020, country: "United States", gdp: -3.4, inflation: 1.2, unemployment: 8.1 },
  { year: 2021, country: "United States", gdp: 5.9, inflation: 4.7, unemployment: 5.4 },
  { year: 2022, country: "United States", gdp: 2.1, inflation: 8.0, unemployment: 3.6 },
  { year: 2023, country: "United States", gdp: 2.5, inflation: 4.1, unemployment: 3.7 },
  { year: 2024, country: "United States", gdp: 2.8, inflation: 2.9, unemployment: 3.8 },
  
  // China
  { year: 2015, country: "China", gdp: 6.9, inflation: 1.4, unemployment: 4.1 },
  { year: 2016, country: "China", gdp: 6.7, inflation: 2.0, unemployment: 4.0 },
  { year: 2017, country: "China", gdp: 6.8, inflation: 1.6, unemployment: 3.9 },
  { year: 2018, country: "China", gdp: 6.7, inflation: 2.1, unemployment: 3.8 },
  { year: 2019, country: "China", gdp: 6.0, inflation: 2.9, unemployment: 3.6 },
  { year: 2020, country: "China", gdp: 2.3, inflation: 2.5, unemployment: 4.2 },
  { year: 2021, country: "China", gdp: 8.1, inflation: 0.9, unemployment: 3.9 },
  { year: 2022, country: "China", gdp: 3.0, inflation: 2.0, unemployment: 4.0 },
  { year: 2023, country: "China", gdp: 5.2, inflation: 0.2, unemployment: 4.1 },
  { year: 2024, country: "China", gdp: 4.8, inflation: 0.7, unemployment: 4.0 },
  
  // Germany
  { year: 2015, country: "Germany", gdp: 1.5, inflation: 0.1, unemployment: 4.6 },
  { year: 2016, country: "Germany", gdp: 2.2, inflation: 0.4, unemployment: 4.1 },
  { year: 2017, country: "Germany", gdp: 2.6, inflation: 1.7, unemployment: 3.8 },
  { year: 2018, country: "Germany", gdp: 1.3, inflation: 1.9, unemployment: 3.4 },
  { year: 2019, country: "Germany", gdp: 1.1, inflation: 1.4, unemployment: 3.2 },
  { year: 2020, country: "Germany", gdp: -4.6, inflation: 0.4, unemployment: 3.9 },
  { year: 2021, country: "Germany", gdp: 2.6, inflation: 3.2, unemployment: 3.6 },
  { year: 2022, country: "Germany", gdp: 1.8, inflation: 8.7, unemployment: 3.1 },
  { year: 2023, country: "Germany", gdp: -0.3, inflation: 5.9, unemployment: 3.0 },
  { year: 2024, country: "Germany", gdp: 0.2, inflation: 2.8, unemployment: 3.2 },
  
  // India
  { year: 2015, country: "India", gdp: 8.0, inflation: 4.9, unemployment: 3.5 },
  { year: 2016, country: "India", gdp: 8.3, inflation: 4.5, unemployment: 3.5 },
  { year: 2017, country: "India", gdp: 7.0, inflation: 3.6, unemployment: 3.5 },
  { year: 2018, country: "India", gdp: 6.5, inflation: 3.4, unemployment: 3.5 },
  { year: 2019, country: "India", gdp: 4.0, inflation: 4.8, unemployment: 5.3 },
  { year: 2020, country: "India", gdp: -6.6, inflation: 6.2, unemployment: 8.0 },
  { year: 2021, country: "India", gdp: 8.7, inflation: 5.5, unemployment: 7.7 },
  { year: 2022, country: "India", gdp: 7.0, inflation: 6.7, unemployment: 7.3 },
  { year: 2023, country: "India", gdp: 7.2, inflation: 5.4, unemployment: 6.8 },
  { year: 2024, country: "India", gdp: 6.8, inflation: 4.9, unemployment: 6.5 },
  
  // Japan
  { year: 2015, country: "Japan", gdp: 1.6, inflation: 0.8, unemployment: 3.4 },
  { year: 2016, country: "Japan", gdp: 0.8, inflation: -0.1, unemployment: 3.1 },
  { year: 2017, country: "Japan", gdp: 1.7, inflation: 0.5, unemployment: 2.8 },
  { year: 2018, country: "Japan", gdp: 0.6, inflation: 1.0, unemployment: 2.4 },
  { year: 2019, country: "Japan", gdp: -0.4, inflation: 0.5, unemployment: 2.4 },
  { year: 2020, country: "Japan", gdp: -4.3, inflation: 0.0, unemployment: 2.8 },
  { year: 2021, country: "Japan", gdp: 2.1, inflation: -0.2, unemployment: 2.8 },
  { year: 2022, country: "Japan", gdp: 1.0, inflation: 2.5, unemployment: 2.6 },
  { year: 2023, country: "Japan", gdp: 1.9, inflation: 3.3, unemployment: 2.6 },
  { year: 2024, country: "Japan", gdp: 0.7, inflation: 2.5, unemployment: 2.5 },
  
  // United Kingdom
  { year: 2015, country: "United Kingdom", gdp: 2.4, inflation: 0.0, unemployment: 5.3 },
  { year: 2016, country: "United Kingdom", gdp: 1.7, inflation: 0.7, unemployment: 4.8 },
  { year: 2017, country: "United Kingdom", gdp: 1.7, inflation: 2.7, unemployment: 4.4 },
  { year: 2018, country: "United Kingdom", gdp: 1.3, inflation: 2.5, unemployment: 4.0 },
  { year: 2019, country: "United Kingdom", gdp: 1.6, inflation: 1.8, unemployment: 3.8 },
  { year: 2020, country: "United Kingdom", gdp: -9.3, inflation: 0.9, unemployment: 4.5 },
  { year: 2021, country: "United Kingdom", gdp: 7.6, inflation: 2.6, unemployment: 4.5 },
  { year: 2022, country: "United Kingdom", gdp: 4.1, inflation: 9.1, unemployment: 3.7 },
  { year: 2023, country: "United Kingdom", gdp: 0.1, inflation: 7.3, unemployment: 4.0 },
  { year: 2024, country: "United Kingdom", gdp: 1.1, inflation: 2.6, unemployment: 4.2 },

  // Pakistan
  { year: 2015, country: "Pakistan", gdp: 4.1, inflation: 4.5, unemployment: 3.6 },
  { year: 2016, country: "Pakistan", gdp: 4.6, inflation: 2.9, unemployment: 3.8 },
  { year: 2017, country: "Pakistan", gdp: 5.3, inflation: 4.1, unemployment: 3.9 },
  { year: 2018, country: "Pakistan", gdp: 5.8, inflation: 3.9, unemployment: 4.0 },
  { year: 2019, country: "Pakistan", gdp: 0.4, inflation: 6.7, unemployment: 4.8 },
  { year: 2020, country: "Pakistan", gdp: -0.9, inflation: 10.7, unemployment: 6.6 },
  { year: 2021, country: "Pakistan", gdp: 6.0, inflation: 9.5, unemployment: 6.3 },
  { year: 2022, country: "Pakistan", gdp: 6.2, inflation: 12.3, unemployment: 6.2 },
  { year: 2023, country: "Pakistan", gdp: 0.5, inflation: 29.2, unemployment: 8.5 },
  { year: 2024, country: "Pakistan", gdp: 2.4, inflation: 23.0, unemployment: 8.0 },
];

export function EconomicDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<EconomicDataPoint[]>(() => {
    // Try to load from localStorage
    const saved = localStorage.getItem("economicData");
    return saved ? JSON.parse(saved) : initialData;
  });
  
  const [selectedCountries, setSelectedCountries] = useState<string[]>(["United States"]);
  const [uploadedDatasets, setUploadedDatasets] = useState<any[]>(() => {
    const saved = localStorage.getItem("uploadedDatasets");
    return saved ? JSON.parse(saved) : [];
  });

  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>(() => {
    const saved = localStorage.getItem("timelineEvents");
    return saved ? JSON.parse(saved) : [{
      id: "1",
      year: 2020,
      title: "COVID-19 Pandemic",
      description: "Global pandemic causing unprecedented economic disruption",
      type: "pandemic",
      color: "#ef4444",
      icon: "🦠"
    }];
  });

  // Get unique countries from data
  const availableCountries = Array.from(new Set(data.map(d => d.country))).sort();

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem("economicData", JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem("uploadedDatasets", JSON.stringify(uploadedDatasets));
  }, [uploadedDatasets]);

  useEffect(() => {
    localStorage.setItem("timelineEvents", JSON.stringify(timelineEvents));
  }, [timelineEvents]);

  const addUploadedDataset = (dataset: any) => {
    setUploadedDatasets(prev => [...prev, dataset]);
  };

  return (
    <EconomicDataContext.Provider
      value={{
        data,
        setData,
        selectedCountries,
        setSelectedCountries,
        availableCountries,
        uploadedDatasets,
        addUploadedDataset,
        timelineEvents,
        setTimelineEvents,
      }}
    >
      {children}
    </EconomicDataContext.Provider>
  );
}

export function useEconomicData() {
  const context = useContext(EconomicDataContext);
  if (!context) {
    throw new Error("useEconomicData must be used within EconomicDataProvider");
  }
  return context;
}
