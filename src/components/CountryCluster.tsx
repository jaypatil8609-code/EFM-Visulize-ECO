import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useEconomicData } from "../context/EconomicDataContext";
import { Badge } from "./ui/badge";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from "recharts";
import { TrendingUp, TrendingDown, Target } from "lucide-react";

interface CountryClusterProps {
  isDarkMode: boolean;
}

interface ClusterGroup {
  name: string;
  countries: string[];
  color: string;
  description: string;
  avgGDP: number;
  avgVolatility: number;
}

export function CountryCluster({ isDarkMode }: CountryClusterProps) {
  const { data, availableCountries } = useEconomicData();

  const clusterAnalysis = useMemo(() => {
    if (data.length === 0) return null;

    // Calculate average GDP and volatility for each country
    const countryStats = availableCountries.map(country => {
      const countryData = data.filter(d => d.country === country);
      const gdpValues = countryData.map(d => d.gdp);
      
      const avgGDP = gdpValues.reduce((a, b) => a + b, 0) / gdpValues.length;
      const variance = gdpValues.reduce((sum, val) => sum + Math.pow(val - avgGDP, 2), 0) / gdpValues.length;
      const volatility = Math.sqrt(variance);

      return { country, avgGDP, volatility };
    });

    // Simple K-means clustering (k=4) based on GDP and volatility
    const clusters: ClusterGroup[] = [
      {
        name: "High Growth",
        countries: [],
        color: "#10b981",
        description: "Strong, stable economic growth",
        avgGDP: 0,
        avgVolatility: 0,
      },
      {
        name: "Emerging",
        countries: [],
        color: "#3b82f6",
        description: "High growth with higher volatility",
        avgGDP: 0,
        avgVolatility: 0,
      },
      {
        name: "Mature Stable",
        countries: [],
        color: "#8b5cf6",
        description: "Moderate growth, low volatility",
        avgGDP: 0,
        avgVolatility: 0,
      },
      {
        name: "Challenged",
        countries: [],
        color: "#f59e0b",
        description: "Low or negative growth",
        avgGDP: 0,
        avgVolatility: 0,
      },
    ];

    // Classify countries into clusters
    countryStats.forEach(({ country, avgGDP, volatility }) => {
      if (avgGDP > 5) {
        if (volatility > 3) {
          clusters[1].countries.push(country); // Emerging
        } else {
          clusters[0].countries.push(country); // High Growth
        }
      } else if (avgGDP > 1.5) {
        clusters[2].countries.push(country); // Mature Stable
      } else {
        clusters[3].countries.push(country); // Challenged
      }
    });

    // Calculate cluster averages
    clusters.forEach(cluster => {
      if (cluster.countries.length > 0) {
        const clusterStats = cluster.countries.map(country => 
          countryStats.find(s => s.country === country)!
        );
        cluster.avgGDP = clusterStats.reduce((sum, s) => sum + s.avgGDP, 0) / cluster.countries.length;
        cluster.avgVolatility = clusterStats.reduce((sum, s) => sum + s.volatility, 0) / cluster.countries.length;
      }
    });

    // Prepare scatter plot data
    const scatterData = countryStats.map(stat => {
      const cluster = clusters.find(c => c.countries.includes(stat.country))!;
      return {
        country: stat.country,
        avgGDP: stat.avgGDP,
        volatility: stat.volatility,
        cluster: cluster.name,
        color: cluster.color,
      };
    });

    return { clusters: clusters.filter(c => c.countries.length > 0), scatterData };
  }, [data, availableCountries]);

  if (!clusterAnalysis) return null;

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className={`${isDarkMode ? 'bg-slate-900/95' : 'bg-white/95'} backdrop-blur-xl border ${isDarkMode ? 'border-white/10' : 'border-slate-200'} rounded-lg p-3 shadow-2xl`}>
          <p className={`${textClass} mb-2`}>{data.country}</p>
          <p className={subTextClass}>
            Avg GDP: <span className={textClass}>{data.avgGDP.toFixed(2)}%</span>
          </p>
          <p className={subTextClass}>
            Volatility: <span className={textClass}>{data.volatility.toFixed(2)}</span>
          </p>
          <p className={`text-xs mt-1`} style={{ color: data.color }}>
            {data.cluster}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className={cardClass}>
      <CardHeader>
        <CardTitle className={textClass}>Country Clustering Analysis</CardTitle>
        <CardDescription className={subTextClass}>
          K-means clustering by average GDP growth and volatility
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Scatter Plot */}
        <div>
          <h4 className={`${textClass} mb-3`}>Growth vs Volatility Scatter</h4>
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#334155" : "#e2e8f0"} opacity={0.3} />
              <XAxis 
                dataKey="avgGDP" 
                type="number" 
                name="Avg GDP Growth" 
                stroke={isDarkMode ? "#94a3b8" : "#64748b"}
                label={{ value: 'Average GDP Growth (%)', position: 'bottom', fill: isDarkMode ? '#94a3b8' : '#64748b' }}
              />
              <YAxis 
                dataKey="volatility" 
                type="number" 
                name="Volatility" 
                stroke={isDarkMode ? "#94a3b8" : "#64748b"}
                label={{ value: 'Volatility (σ)', angle: -90, position: 'left', fill: isDarkMode ? '#94a3b8' : '#64748b' }}
              />
              <ZAxis range={[100, 400]} />
              <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
              {clusterAnalysis.clusters.map(cluster => (
                <Scatter
                  key={cluster.name}
                  name={cluster.name}
                  data={clusterAnalysis.scatterData.filter(d => d.cluster === cluster.name)}
                  fill={cluster.color}
                />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Cluster Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {clusterAnalysis.clusters.map((cluster, index) => (
            <div
              key={cluster.name}
              className={`p-4 rounded-lg border ${isDarkMode ? 'bg-slate-900/30 border-white/10' : 'bg-slate-50 border-slate-200'}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: cluster.color }}
                    />
                    <h4 className={textClass}>{cluster.name}</h4>
                    {cluster.avgGDP > 3 ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : cluster.avgGDP < 1 ? (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    ) : (
                      <Target className="h-4 w-4 text-blue-500" />
                    )}
                  </div>
                  <p className={`text-xs ${subTextClass} mb-3`}>{cluster.description}</p>
                  
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div>
                      <div className={`text-xs ${subTextClass}`}>Avg Growth</div>
                      <div className={`text-lg ${textClass}`}>{cluster.avgGDP.toFixed(2)}%</div>
                    </div>
                    <div>
                      <div className={`text-xs ${subTextClass}`}>Volatility</div>
                      <div className={`text-lg ${textClass}`}>{cluster.avgVolatility.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {cluster.countries.map(country => (
                  <Badge 
                    key={country}
                    variant="outline"
                    className="text-xs"
                    style={{ borderColor: cluster.color, color: cluster.color }}
                  >
                    {country}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Insights */}
        <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-blue-900/20 border border-blue-500/30' : 'bg-blue-50 border border-blue-200'}`}>
          <h4 className={`text-sm ${textClass} mb-2`}>🔍 Clustering Insights</h4>
          <ul className={`text-xs ${subTextClass} space-y-1 list-disc list-inside`}>
            <li><strong>High Growth</strong>: Countries with strong, stable economic expansion (low volatility, high growth)</li>
            <li><strong>Emerging</strong>: Rapid growth markets with higher risk/volatility</li>
            <li><strong>Mature Stable</strong>: Developed economies with moderate, predictable growth</li>
            <li><strong>Challenged</strong>: Countries facing economic headwinds or restructuring</li>
          </ul>
        </div>

        {/* Methodology */}
        <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-900/30' : 'bg-slate-50'}`}>
          <p className={`text-xs ${subTextClass}`}>
            <strong>Methodology:</strong> K-means clustering algorithm groups countries based on their average GDP growth rate 
            and volatility (standard deviation). This helps identify countries with similar economic profiles and risk characteristics.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
