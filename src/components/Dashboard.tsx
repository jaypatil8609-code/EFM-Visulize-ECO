import { motion } from "motion/react";
import { TrendingUp, TrendingDown, Globe, DollarSign, Users, Activity } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useEconomicData } from "../context/EconomicDataContext";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Badge } from "./ui/badge";

interface DashboardProps {
  isDarkMode: boolean;
}

export function Dashboard({ isDarkMode }: DashboardProps) {
  const { data, availableCountries } = useEconomicData();

  // Calculate global averages for latest year
  const latestYear = Math.max(...data.map(d => d.year));
  const latestData = data.filter(d => d.year === latestYear);
  
  const avgGDP = (latestData.reduce((sum, d) => sum + d.gdp, 0) / latestData.length).toFixed(2);
  const avgInflation = (latestData.reduce((sum, d) => sum + d.inflation, 0) / latestData.length).toFixed(2);
  const avgUnemployment = (latestData.reduce((sum, d) => sum + d.unemployment, 0) / latestData.length).toFixed(2);

  // Get top 3 countries by GDP growth
  const top3Countries = [...latestData]
    .sort((a, b) => b.gdp - a.gdp)
    .slice(0, 3);

  // Get historical data for US (for mini charts)
  const usData = data.filter(d => d.country === "United States").sort((a, b) => a.year - b.year);

  // Get recent trends (last 5 years)
  const recentYears = [latestYear - 4, latestYear - 3, latestYear - 2, latestYear - 1, latestYear];
  const globalTrends = recentYears.map(year => {
    const yearData = data.filter(d => d.year === year);
    return {
      year: year.toString(),
      gdp: (yearData.reduce((sum, d) => sum + d.gdp, 0) / yearData.length).toFixed(1),
      inflation: (yearData.reduce((sum, d) => sum + d.inflation, 0) / yearData.length).toFixed(1),
      unemployment: (yearData.reduce((sum, d) => sum + d.unemployment, 0) / yearData.length).toFixed(1),
    };
  });

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={`${isDarkMode ? 'bg-slate-900/95' : 'bg-white/95'} backdrop-blur-xl border ${isDarkMode ? 'border-white/10' : 'border-slate-200'} rounded-lg p-3 shadow-2xl`}>
          {payload.map((entry: any, index: number) => (
            <p key={index} className={textClass}>
              {entry.name}: <span className="font-semibold">{entry.value}%</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className={`${textClass} mb-2`}>Global Economic Overview</h2>
        <p className={subTextClass}>Real-time insights across {availableCountries.length} countries</p>
        <div className="flex gap-2 mt-3">
          <Badge className={isDarkMode ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" : "bg-emerald-100 text-emerald-700 border-emerald-300"}>
            {latestYear} Data
          </Badge>
          <Badge className={isDarkMode ? "bg-blue-500/20 text-blue-300 border-blue-500/30" : "bg-blue-100 text-blue-700 border-blue-300"}>
            {availableCountries.length} Countries
          </Badge>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className={`relative overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-emerald-600 to-emerald-700' : 'bg-gradient-to-br from-emerald-500 to-emerald-600'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm text-white/90">Avg GDP Growth</CardTitle>
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl text-white">{avgGDP}%</div>
              <p className="text-xs text-white/80 mt-2">Global average for {latestYear}</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className={`relative overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-orange-600 to-orange-700' : 'bg-gradient-to-br from-orange-500 to-orange-600'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm text-white/90">Avg Inflation</CardTitle>
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <Activity className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl text-white">{avgInflation}%</div>
              <p className="text-xs text-white/80 mt-2">Inflation rate globally</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className={`relative overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-blue-600 to-blue-700' : 'bg-gradient-to-br from-blue-500 to-blue-600'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm text-white/90">Avg Unemployment</CardTitle>
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <Users className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl text-white">{avgUnemployment}%</div>
              <p className="text-xs text-white/80 mt-2">Global unemployment</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className={`relative overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-purple-600 to-purple-700' : 'bg-gradient-to-br from-purple-500 to-purple-600'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm text-white/90">Countries Tracked</CardTitle>
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <Globe className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl text-white">{availableCountries.length}</div>
              <p className="text-xs text-white/80 mt-2">Global coverage</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Global Trends Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card className={cardClass}>
            <CardHeader>
              <CardTitle className={textClass}>Global Economic Trends</CardTitle>
              <CardDescription className={subTextClass}>5-year average across all countries</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={globalTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#334155" : "#e2e8f0"} opacity={0.3} />
                  <XAxis dataKey="year" stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                  <YAxis stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="gdp" stroke="#10b981" strokeWidth={3} name="GDP Growth" />
                  <Line type="monotone" dataKey="inflation" stroke="#f59e0b" strokeWidth={3} name="Inflation" />
                  <Line type="monotone" dataKey="unemployment" stroke="#3b82f6" strokeWidth={3} name="Unemployment" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Countries */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Card className={cardClass}>
            <CardHeader>
              <CardTitle className={textClass}>Top Performing Countries</CardTitle>
              <CardDescription className={subTextClass}>Highest GDP growth in {latestYear}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={top3Countries}>
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#334155" : "#e2e8f0"} opacity={0.3} />
                  <XAxis dataKey="country" stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                  <YAxis stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="gdp" fill="url(#barGrad)" radius={[8, 8, 0, 0]} name="GDP Growth" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Country Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <h3 className={`${textClass} mb-4`}>Country Snapshots</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {top3Countries.map((country, index) => (
            <Card key={country.country} className={cardClass}>
              <CardHeader>
                <CardTitle className={textClass}>{country.country}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className={subTextClass}>GDP Growth</span>
                  <span className={`${textClass} flex items-center gap-1`}>
                    {country.gdp > 0 ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />}
                    {country.gdp}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={subTextClass}>Inflation</span>
                  <span className={textClass}>{country.inflation}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={subTextClass}>Unemployment</span>
                  <span className={textClass}>{country.unemployment}%</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
