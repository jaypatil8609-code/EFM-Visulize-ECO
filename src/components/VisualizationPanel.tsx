import { useState } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useEconomicData } from "../context/EconomicDataContext";
import { LineChart, Line, BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

interface VisualizationPanelProps {
  isDarkMode: boolean;
}

export function VisualizationPanel({ isDarkMode }: VisualizationPanelProps) {
  const { data, selectedCountries, setSelectedCountries, availableCountries, timelineEvents } = useEconomicData();
  const [chartType, setChartType] = useState<"line" | "bar" | "scatter">("line");
  const [metric, setMetric] = useState<"gdp" | "inflation" | "unemployment">("gdp");

  // Filter data for selected countries
  const filteredData = data
    .filter(d => selectedCountries.includes(d.country))
    .sort((a, b) => a.year - b.year);

  // Group data by year for multi-country comparison
  const years = Array.from(new Set(filteredData.map(d => d.year))).sort();
  const comparisonData = years.map(year => {
    const yearData: any = { year: year.toString() };
    selectedCountries.forEach(country => {
      const countryData = filteredData.find(d => d.year === year && d.country === country);
      if (countryData) {
        yearData[country] = countryData[metric];
      }
    });
    return yearData;
  });

  // Prepare scatter data
  const scatterData = filteredData.map(d => ({
    year: d.year,
    value: d[metric],
    country: d.country,
  }));

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  const colors = [
    "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"
  ];

  const handleCountryToggle = (country: string) => {
    if (selectedCountries.includes(country)) {
      setSelectedCountries(selectedCountries.filter(c => c !== country));
    } else {
      setSelectedCountries([...selectedCountries, country]);
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={`${isDarkMode ? 'bg-slate-900/95' : 'bg-white/95'} backdrop-blur-xl border ${isDarkMode ? 'border-white/10' : 'border-slate-200'} rounded-lg p-3 shadow-2xl`}>
          <p className={`${textClass} mb-2`}>{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: <span className="font-semibold">{entry.value}%</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const metricLabels = {
    gdp: "GDP Growth",
    inflation: "Inflation Rate",
    unemployment: "Unemployment Rate"
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className={`${textClass} mb-2`}>Interactive Visualizations</h2>
        <p className={subTextClass}>Compare economic indicators across countries and time periods</p>
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Visualization Controls</CardTitle>
            <CardDescription className={subTextClass}>Select countries, metrics, and chart types</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Country Selection */}
              <div>
                <Label className={textClass}>Select Countries</Label>
                <div className="mt-2 space-y-2 max-h-48 overflow-y-auto p-2 rounded-lg border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}">
                  {availableCountries.map(country => (
                    <label
                      key={country}
                      className="flex items-center gap-2 cursor-pointer hover:bg-white/5 p-2 rounded"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCountries.includes(country)}
                        onChange={() => handleCountryToggle(country)}
                        className="rounded"
                      />
                      <span className={textClass}>{country}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Metric Selection */}
              <div>
                <Label className={textClass}>Economic Metric</Label>
                <Select value={metric} onValueChange={(value: any) => setMetric(value)}>
                  <SelectTrigger className={`mt-2 ${isDarkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200'}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gdp">GDP Growth Rate</SelectItem>
                    <SelectItem value="inflation">Inflation Rate</SelectItem>
                    <SelectItem value="unemployment">Unemployment Rate</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Chart Type Selection */}
              <div>
                <Label className={textClass}>Chart Type</Label>
                <Select value={chartType} onValueChange={(value: any) => setChartType(value)}>
                  <SelectTrigger className={`mt-2 ${isDarkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200'}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="line">Line Chart</SelectItem>
                    <SelectItem value="bar">Bar Chart</SelectItem>
                    <SelectItem value="scatter">Scatter Plot</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Selected Countries Pills */}
            <div className="mt-4 flex flex-wrap gap-2">
              {selectedCountries.map((country, index) => (
                <Badge
                  key={country}
                  style={{ backgroundColor: `${colors[index % colors.length]}33`, borderColor: colors[index % colors.length], color: colors[index % colors.length] }}
                  className="border"
                >
                  {country}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Visualization */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className={textClass}>{metricLabels[metric]} Comparison</CardTitle>
                <CardDescription className={subTextClass}>
                  {selectedCountries.length} {selectedCountries.length === 1 ? 'country' : 'countries'} selected
                </CardDescription>
              </div>
              <Badge className={isDarkMode ? "bg-blue-500/20 text-blue-300 border-blue-500/30" : "bg-blue-100 text-blue-700 border-blue-300"}>
                {chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={450}>
              {chartType === "line" && (
                <LineChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#334155" : "#e2e8f0"} opacity={0.3} />
                  <XAxis dataKey="year" stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                  <YAxis stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  {/* Timeline event markers */}
                  {timelineEvents.map(event => (
                    <ReferenceLine 
                      key={event.id}
                      x={event.year.toString()} 
                      stroke={event.color} 
                      strokeDasharray="3 3" 
                      label={{ 
                        value: `${event.icon} ${event.title}`, 
                        fill: event.color, 
                        position: "top",
                        fontSize: 12
                      }} 
                    />
                  ))}
                  {selectedCountries.map((country, index) => (
                    <Line
                      key={country}
                      type="monotone"
                      dataKey={country}
                      stroke={colors[index % colors.length]}
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      name={country}
                    />
                  ))}
                </LineChart>
              )}

              {chartType === "bar" && (
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#334155" : "#e2e8f0"} opacity={0.3} />
                  <XAxis dataKey="year" stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                  <YAxis stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  {/* Timeline event markers for bar chart */}
                  {timelineEvents.map(event => (
                    <ReferenceLine 
                      key={event.id}
                      x={event.year.toString()} 
                      stroke={event.color} 
                      strokeDasharray="3 3"
                    />
                  ))}
                  {selectedCountries.map((country, index) => (
                    <Bar
                      key={country}
                      dataKey={country}
                      fill={colors[index % colors.length]}
                      name={country}
                      radius={[4, 4, 0, 0]}
                    />
                  ))}
                </BarChart>
              )}

              {chartType === "scatter" && (
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#334155" : "#e2e8f0"} opacity={0.3} />
                  <XAxis dataKey="year" type="number" domain={['dataMin', 'dataMax']} stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                  <YAxis dataKey="value" stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  {/* Timeline event markers for scatter chart */}
                  {timelineEvents.map(event => (
                    <ReferenceLine 
                      key={event.id}
                      x={event.year} 
                      stroke={event.color} 
                      strokeDasharray="3 3"
                    />
                  ))}
                  {selectedCountries.map((country, index) => (
                    <Scatter
                      key={country}
                      name={country}
                      data={scatterData.filter(d => d.country === country)}
                      fill={colors[index % colors.length]}
                    />
                  ))}
                </ScatterChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Year-by-Year Analysis */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Year-by-Year Analysis</CardTitle>
            <CardDescription className={subTextClass}>Detailed breakdown by time period</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={years[years.length - 1]?.toString()}>
              <TabsList className={`${isDarkMode ? 'bg-slate-800/50' : 'bg-slate-100'} flex-wrap h-auto`}>
                {years.slice(-5).reverse().map(year => (
                  <TabsTrigger 
                    key={year} 
                    value={year.toString()}
                    className={isDarkMode ? "data-[state=active]:bg-blue-600" : "data-[state=active]:bg-blue-500 data-[state=active]:text-white"}
                  >
                    {year}
                  </TabsTrigger>
                ))}
              </TabsList>
              {years.slice(-5).reverse().map(year => (
                <TabsContent key={year} value={year.toString()} className="mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {selectedCountries.map(country => {
                      const countryData = data.find(d => d.year === year && d.country === country);
                      if (!countryData) return null;
                      
                      return (
                        <Card key={country} className={`${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50'} border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
                          <CardHeader>
                            <CardTitle className={textClass}>{country}</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-2">
                            <div className="flex justify-between">
                              <span className={subTextClass}>GDP Growth</span>
                              <span className={textClass}>{countryData.gdp}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className={subTextClass}>Inflation</span>
                              <span className={textClass}>{countryData.inflation}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className={subTextClass}>Unemployment</span>
                              <span className={textClass}>{countryData.unemployment}%</span>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
