import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useEconomicData } from "../context/EconomicDataContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { TrendingUp, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

interface ForecastingSectionProps {
  isDarkMode: boolean;
}

interface ForecastPoint {
  year: number;
  actual?: number;
  forecast: number;
  upper: number;
  lower: number;
  isForecast: boolean;
}

export function ForecastingSection({ isDarkMode }: ForecastingSectionProps) {
  const { data, availableCountries } = useEconomicData();
  const [selectedCountry, setSelectedCountry] = useState(availableCountries[0]);
  const [forecastYears, setForecastYears] = useState(5);
  const [forecastData, setForecastData] = useState<ForecastPoint[]>([]);

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  // Linear regression function
  const linearRegression = (xValues: number[], yValues: number[]) => {
    const n = xValues.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;

    for (let i = 0; i < n; i++) {
      sumX += xValues[i];
      sumY += yValues[i];
      sumXY += xValues[i] * yValues[i];
      sumX2 += xValues[i] * xValues[i];
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Calculate R-squared and standard error for confidence intervals
    let ssRes = 0, ssTot = 0;
    const meanY = sumY / n;
    
    for (let i = 0; i < n; i++) {
      const predicted = slope * xValues[i] + intercept;
      ssRes += Math.pow(yValues[i] - predicted, 2);
      ssTot += Math.pow(yValues[i] - meanY, 2);
    }

    const rSquared = 1 - (ssRes / ssTot);
    const stdError = Math.sqrt(ssRes / (n - 2));

    return { slope, intercept, rSquared, stdError };
  };

  // Generate forecast
  useEffect(() => {
    if (!selectedCountry) return;

    const countryData = data
      .filter(d => d.country === selectedCountry)
      .sort((a, b) => a.year - b.year);

    if (countryData.length === 0) return;

    // Prepare data for regression (using GDP growth)
    const years = countryData.map(d => d.year);
    const gdpValues = countryData.map(d => d.gdp);

    // Perform linear regression
    const { slope, intercept, rSquared, stdError } = linearRegression(years, gdpValues);

    // Create forecast points
    const lastYear = Math.max(...years);
    const forecast: ForecastPoint[] = [];

    // Add historical data
    countryData.forEach(d => {
      forecast.push({
        year: d.year,
        actual: d.gdp,
        forecast: slope * d.year + intercept,
        upper: slope * d.year + intercept + stdError * 1.96,
        lower: slope * d.year + intercept - stdError * 1.96,
        isForecast: false
      });
    });

    // Add future predictions
    for (let i = 1; i <= forecastYears; i++) {
      const futureYear = lastYear + i;
      const predictedValue = slope * futureYear + intercept;
      // Confidence interval widens for future predictions
      const margin = stdError * 1.96 * Math.sqrt(1 + 1/years.length + Math.pow(futureYear - years.reduce((a,b) => a+b)/years.length, 2) / years.reduce((sum, y) => sum + Math.pow(y - years.reduce((a,b) => a+b)/years.length, 2), 0));
      
      forecast.push({
        year: futureYear,
        forecast: predictedValue,
        upper: predictedValue + margin,
        lower: predictedValue - margin,
        isForecast: true
      });
    }

    setForecastData(forecast);
  }, [selectedCountry, forecastYears, data]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const isForecast = payload[0]?.payload?.isForecast;
      return (
        <div className={`${isDarkMode ? 'bg-slate-900/95' : 'bg-white/95'} backdrop-blur-xl border ${isDarkMode ? 'border-white/10' : 'border-slate-200'} rounded-lg p-3 shadow-2xl`}>
          <p className={`${textClass} mb-2 font-semibold`}>{label} {isForecast && "(Forecast)"}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: <span className="font-semibold">{entry.value?.toFixed(2)}%</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Calculate forecast insights
  const lastActual = forecastData.find(d => !d.isForecast && d.actual !== undefined)?.actual || 0;
  const lastForecast = forecastData[forecastData.length - 1]?.forecast || 0;
  const averageForecast = forecastData
    .filter(d => d.isForecast)
    .reduce((sum, d) => sum + d.forecast, 0) / forecastYears;
  const trend = lastForecast > lastActual ? "growth" : "decline";

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className={`${textClass} mb-2`}>Economic Forecasting</h2>
        <p className={subTextClass}>Predict future GDP growth using linear regression analysis</p>
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Forecast Settings</CardTitle>
            <CardDescription className={subTextClass}>Configure prediction parameters</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className={textClass}>Select Country</Label>
                <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                  <SelectTrigger className={`mt-2 ${isDarkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200'}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCountries.map(country => (
                      <SelectItem key={country} value={country}>{country}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className={textClass}>Forecast Period (Years)</Label>
                <Select value={forecastYears.toString()} onValueChange={(v) => setForecastYears(parseInt(v))}>
                  <SelectTrigger className={`mt-2 ${isDarkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200'}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 Years</SelectItem>
                    <SelectItem value="5">5 Years</SelectItem>
                    <SelectItem value="7">7 Years</SelectItem>
                    <SelectItem value="10">10 Years</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Forecast Insights */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className={`relative overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-blue-600 to-blue-700' : 'bg-gradient-to-br from-blue-500 to-blue-600'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
            <CardHeader className="relative z-10">
              <CardTitle className="text-sm text-white/90">Current GDP Growth</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl text-white">{lastActual.toFixed(2)}%</div>
              <p className="text-xs text-white/80 mt-1">Latest recorded data</p>
            </CardContent>
          </Card>

          <Card className={`relative overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-purple-600 to-purple-700' : 'bg-gradient-to-br from-purple-500 to-purple-600'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
            <CardHeader className="relative z-10">
              <CardTitle className="text-sm text-white/90">Avg Forecast</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl text-white">{averageForecast.toFixed(2)}%</div>
              <p className="text-xs text-white/80 mt-1">Next {forecastYears} years</p>
            </CardContent>
          </Card>

          <Card className={`relative overflow-hidden ${trend === 'growth' ? (isDarkMode ? 'bg-gradient-to-br from-emerald-600 to-emerald-700' : 'bg-gradient-to-br from-emerald-500 to-emerald-600') : (isDarkMode ? 'bg-gradient-to-br from-orange-600 to-orange-700' : 'bg-gradient-to-br from-orange-500 to-orange-600')}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
            <CardHeader className="relative z-10">
              <CardTitle className="text-sm text-white/90">Trend Direction</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-2xl text-white capitalize flex items-center gap-2">
                <TrendingUp className={`h-6 w-6 ${trend === 'decline' ? 'rotate-180' : ''}`} />
                {trend}
              </div>
              <p className="text-xs text-white/80 mt-1">Based on regression</p>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Forecast Chart */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>GDP Growth Forecast - {selectedCountry}</CardTitle>
            <CardDescription className={subTextClass}>
              Historical data with {forecastYears}-year projection and confidence intervals
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert className={`mb-4 ${isDarkMode ? 'bg-blue-900/20 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className={subTextClass}>
                Forecast uses linear regression. Shaded area represents 95% confidence interval. Model accuracy depends on historical data stability.
              </AlertDescription>
            </Alert>

            <ResponsiveContainer width="100%" height={450}>
              <AreaChart data={forecastData}>
                <defs>
                  <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#334155" : "#e2e8f0"} opacity={0.3} />
                <XAxis 
                  dataKey="year" 
                  stroke={isDarkMode ? "#94a3b8" : "#64748b"}
                  domain={['dataMin', 'dataMax']}
                />
                <YAxis stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                
                {/* Confidence interval */}
                <Area
                  type="monotone"
                  dataKey="upper"
                  stroke="none"
                  fill="url(#forecastGradient)"
                  name="Upper Bound"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="lower"
                  stroke="none"
                  fill="url(#forecastGradient)"
                  name="Lower Bound"
                  dot={false}
                />
                
                {/* Actual data */}
                <Line
                  type="monotone"
                  dataKey="actual"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ fill: '#10b981', r: 4 }}
                  name="Actual GDP Growth"
                  connectNulls={false}
                />
                
                {/* Forecast line */}
                <Line
                  type="monotone"
                  dataKey="forecast"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  strokeDasharray="5 5"
                  dot={(props: any) => {
                    const { cx, cy, payload } = props;
                    return payload.isForecast ? (
                      <circle cx={cx} cy={cy} r={4} fill="#3b82f6" stroke="#fff" strokeWidth={2} />
                    ) : null;
                  }}
                  name="Forecast"
                />
              </AreaChart>
            </ResponsiveContainer>

            {/* Forecast Table */}
            <div className="mt-6">
              <h4 className={`${textClass} mb-3`}>Detailed Forecast</h4>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className={`border-b ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
                      <th className={`${textClass} text-left py-2`}>Year</th>
                      <th className={`${textClass} text-left py-2`}>Forecast</th>
                      <th className={`${textClass} text-left py-2`}>Lower Bound</th>
                      <th className={`${textClass} text-left py-2`}>Upper Bound</th>
                    </tr>
                  </thead>
                  <tbody>
                    {forecastData.filter(d => d.isForecast).map(point => (
                      <tr key={point.year} className={`border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                        <td className={`${textClass} py-2`}>{point.year}</td>
                        <td className={`${textClass} py-2`}>{point.forecast.toFixed(2)}%</td>
                        <td className={`${subTextClass} py-2`}>{point.lower.toFixed(2)}%</td>
                        <td className={`${subTextClass} py-2`}>{point.upper.toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
