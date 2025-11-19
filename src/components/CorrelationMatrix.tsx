import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useEconomicData } from "../context/EconomicDataContext";
import { Badge } from "./ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

interface CorrelationMatrixProps {
  isDarkMode: boolean;
}

export function CorrelationMatrix({ isDarkMode }: CorrelationMatrixProps) {
  const { data } = useEconomicData();

  const correlations = useMemo(() => {
    if (data.length < 2) return null;

    // Calculate correlation between two arrays
    const calculateCorrelation = (x: number[], y: number[]): number => {
      const n = x.length;
      if (n === 0) return 0;

      const sumX = x.reduce((a, b) => a + b, 0);
      const sumY = y.reduce((a, b) => a + b, 0);
      const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
      const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
      const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

      const numerator = n * sumXY - sumX * sumY;
      const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

      return denominator === 0 ? 0 : numerator / denominator;
    };

    // Extract metric arrays
    const gdp = data.map(d => d.gdp);
    const inflation = data.map(d => d.inflation);
    const unemployment = data.map(d => d.unemployment);

    return {
      "GDP vs Inflation": calculateCorrelation(gdp, inflation),
      "GDP vs Unemployment": calculateCorrelation(gdp, unemployment),
      "Inflation vs Unemployment": calculateCorrelation(inflation, unemployment),
    };
  }, [data]);

  if (!correlations) return null;

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  const getCorrelationColor = (correlation: number): string => {
    const abs = Math.abs(correlation);
    if (abs > 0.7) return correlation > 0 ? "#10b981" : "#ef4444";
    if (abs > 0.4) return correlation > 0 ? "#3b82f6" : "#f59e0b";
    return "#6b7280";
  };

  const getCorrelationStrength = (correlation: number): string => {
    const abs = Math.abs(correlation);
    if (abs > 0.7) return "Strong";
    if (abs > 0.4) return "Moderate";
    if (abs > 0.2) return "Weak";
    return "Very Weak";
  };

  const getCorrelationDescription = (pair: string, correlation: number): string => {
    const strength = getCorrelationStrength(correlation);
    const direction = correlation > 0 ? "positive" : "negative";
    
    if (pair === "GDP vs Inflation") {
      if (correlation > 0.4) {
        return "Higher GDP growth tends to coincide with higher inflation (economic heating).";
      } else if (correlation < -0.4) {
        return "Higher GDP growth tends to coincide with lower inflation (unusual pattern).";
      } else {
        return "GDP growth and inflation show weak or no consistent relationship.";
      }
    } else if (pair === "GDP vs Unemployment") {
      if (correlation < -0.4) {
        return "Follows Okun's Law: Higher GDP growth reduces unemployment.";
      } else if (correlation > 0.4) {
        return "Unusual pattern: GDP growth associated with higher unemployment.";
      } else {
        return "GDP growth and unemployment show weak relationship.";
      }
    } else if (pair === "Inflation vs Unemployment") {
      if (correlation < -0.4) {
        return "Follows Phillips Curve: Higher inflation associated with lower unemployment.";
      } else if (correlation > 0.4) {
        return "Stagflation pattern: Both inflation and unemployment rising together.";
      } else {
        return "Phillips Curve relationship is weak or broken in this dataset.";
      }
    }
    return `${strength} ${direction} correlation detected.`;
  };

  return (
    <Card className={cardClass}>
      <CardHeader>
        <CardTitle className={textClass}>Correlation Analysis</CardTitle>
        <CardDescription className={subTextClass}>
          Statistical relationships between economic indicators
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(correlations).map(([pair, correlation]) => {
          const color = getCorrelationColor(correlation);
          const strength = getCorrelationStrength(correlation);
          const description = getCorrelationDescription(pair, correlation);

          return (
            <div
              key={pair}
              className={`p-4 rounded-lg border ${isDarkMode ? 'bg-slate-900/30 border-white/10' : 'bg-slate-50 border-slate-200'}`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={textClass}>{pair}</h4>
                    {correlation > 0 ? (
                      <TrendingUp className="h-4 w-4" style={{ color }} />
                    ) : (
                      <TrendingDown className="h-4 w-4" style={{ color }} />
                    )}
                  </div>
                  <p className={`text-sm ${subTextClass}`}>{description}</p>
                </div>
                <div className="ml-4 text-right">
                  <div className="text-2xl" style={{ color }}>
                    {correlation.toFixed(3)}
                  </div>
                  <Badge 
                    variant="outline" 
                    className="text-xs mt-1"
                    style={{ borderColor: color, color }}
                  >
                    {strength}
                  </Badge>
                </div>
              </div>

              {/* Visual bar */}
              <div className="mt-3 relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="absolute h-full rounded-full transition-all"
                  style={{
                    backgroundColor: color,
                    width: `${Math.abs(correlation) * 100}%`,
                    left: correlation > 0 ? '50%' : `${50 - Math.abs(correlation) * 50}%`,
                  }}
                />
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gray-400 dark:bg-gray-600" />
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className={subTextClass}>-1.0 (Negative)</span>
                <span className={subTextClass}>0</span>
                <span className={subTextClass}>+1.0 (Positive)</span>
              </div>
            </div>
          );
        })}

        {/* Explanation Card */}
        <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-blue-900/20 border border-blue-500/30' : 'bg-blue-50 border border-blue-200'}`}>
          <h4 className={`text-sm ${textClass} mb-2`}>📊 Understanding Correlations</h4>
          <ul className={`text-xs ${subTextClass} space-y-1`}>
            <li><strong>+1.0</strong>: Perfect positive relationship (move together)</li>
            <li><strong>0.0</strong>: No relationship</li>
            <li><strong>-1.0</strong>: Perfect negative relationship (move opposite)</li>
            <li className="mt-2"><strong>Phillips Curve</strong>: Inflation ↔ Unemployment trade-off</li>
            <li><strong>Okun's Law</strong>: GDP growth ↔ Unemployment inverse relationship</li>
          </ul>
        </div>

        {/* Heatmap visualization */}
        <div>
          <h4 className={`text-sm ${textClass} mb-3`}>Correlation Heatmap</h4>
          <div className="grid grid-cols-4 gap-1">
            {/* Header row */}
            <div className="text-xs"></div>
            <div className={`text-xs ${textClass} text-center p-2`}>GDP</div>
            <div className={`text-xs ${textClass} text-center p-2`}>Inflation</div>
            <div className={`text-xs ${textClass} text-center p-2`}>Unemp.</div>

            {/* GDP row */}
            <div className={`text-xs ${textClass} p-2`}>GDP</div>
            <div className="p-2 rounded text-center" style={{ backgroundColor: "#10b981", color: "white" }}>
              <span className="text-xs">1.00</span>
            </div>
            <div 
              className="p-2 rounded text-center text-xs text-white"
              style={{ backgroundColor: getCorrelationColor(correlations["GDP vs Inflation"]) }}
            >
              {correlations["GDP vs Inflation"].toFixed(2)}
            </div>
            <div 
              className="p-2 rounded text-center text-xs text-white"
              style={{ backgroundColor: getCorrelationColor(correlations["GDP vs Unemployment"]) }}
            >
              {correlations["GDP vs Unemployment"].toFixed(2)}
            </div>

            {/* Inflation row */}
            <div className={`text-xs ${textClass} p-2`}>Inflation</div>
            <div 
              className="p-2 rounded text-center text-xs text-white"
              style={{ backgroundColor: getCorrelationColor(correlations["GDP vs Inflation"]) }}
            >
              {correlations["GDP vs Inflation"].toFixed(2)}
            </div>
            <div className="p-2 rounded text-center" style={{ backgroundColor: "#10b981", color: "white" }}>
              <span className="text-xs">1.00</span>
            </div>
            <div 
              className="p-2 rounded text-center text-xs text-white"
              style={{ backgroundColor: getCorrelationColor(correlations["Inflation vs Unemployment"]) }}
            >
              {correlations["Inflation vs Unemployment"].toFixed(2)}
            </div>

            {/* Unemployment row */}
            <div className={`text-xs ${textClass} p-2`}>Unemp.</div>
            <div 
              className="p-2 rounded text-center text-xs text-white"
              style={{ backgroundColor: getCorrelationColor(correlations["GDP vs Unemployment"]) }}
            >
              {correlations["GDP vs Unemployment"].toFixed(2)}
            </div>
            <div 
              className="p-2 rounded text-center text-xs text-white"
              style={{ backgroundColor: getCorrelationColor(correlations["Inflation vs Unemployment"]) }}
            >
              {correlations["Inflation vs Unemployment"].toFixed(2)}
            </div>
            <div className="p-2 rounded text-center" style={{ backgroundColor: "#10b981", color: "white" }}>
              <span className="text-xs">1.00</span>
            </div>
          </div>

          {/* Color legend */}
          <div className="mt-3 flex items-center justify-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: "#ef4444" }}></div>
              <span className={subTextClass}>Strong Negative</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: "#6b7280" }}></div>
              <span className={subTextClass}>Weak</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: "#10b981" }}></div>
              <span className={subTextClass}>Strong Positive</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
