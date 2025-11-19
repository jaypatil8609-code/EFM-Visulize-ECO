import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useEconomicData } from "../context/EconomicDataContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Badge } from "./ui/badge";
import { Play, RotateCcw } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

interface ScenarioSimulatorProps {
  isDarkMode: boolean;
}

interface ScenarioParams {
  govSpending: number;
  taxRate: number;
  interestRate: number;
  tradeOpenness: number;
}

export function ScenarioSimulator({ isDarkMode }: ScenarioSimulatorProps) {
  const { data, availableCountries } = useEconomicData();
  const [selectedCountry, setSelectedCountry] = useState(availableCountries[0] || "United States");
  const [params, setParams] = useState<ScenarioParams>({
    govSpending: 0,
    taxRate: 0,
    interestRate: 0,
    tradeOpenness: 0,
  });
  const [simulationResults, setSimulationResults] = useState<any[]>([]);
  const [hasSimulated, setHasSimulated] = useState(false);

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  const runSimulation = () => {
    // Get historical data for selected country
    const countryData = data
      .filter(d => d.country === selectedCountry)
      .sort((a, b) => a.year - b.year);

    if (countryData.length === 0) return;

    const lastYear = Math.max(...countryData.map(d => d.year));
    const historicalGDP = countryData[countryData.length - 1].gdp;

    // Simple econometric model: GDP impact = weighted sum of policy changes
    // This is a simplified model for demonstration
    const calculateImpact = (year: number): number => {
      // Government spending multiplier effect (Keynesian)
      const spendingImpact = params.govSpending * 0.8;
      
      // Tax rate effect (negative for growth)
      const taxImpact = -params.taxRate * 0.5;
      
      // Interest rate effect (negative for growth)
      const interestImpact = -params.interestRate * 0.6;
      
      // Trade openness effect (positive for growth)
      const tradeImpact = params.tradeOpenness * 0.4;
      
      // Time decay: effects diminish over time
      const yearsSince = year - lastYear;
      const decayFactor = Math.exp(-0.15 * yearsSince);
      
      const totalImpact = (spendingImpact + taxImpact + interestImpact + tradeImpact) * decayFactor;
      
      // Add some natural growth tendency
      const naturalGrowth = 2.0 + Math.random() * 0.5;
      
      return naturalGrowth + totalImpact;
    };

    // Generate 5-year projection
    const results = [];
    
    // Add last 3 historical years for context
    for (let i = Math.max(0, countryData.length - 3); i < countryData.length; i++) {
      results.push({
        year: countryData[i].year,
        historical: countryData[i].gdp,
        projected: null,
      });
    }

    // Add projected years
    for (let year = lastYear + 1; year <= lastYear + 5; year++) {
      results.push({
        year,
        historical: null,
        projected: calculateImpact(year),
      });
    }

    setSimulationResults(results);
    setHasSimulated(true);
  };

  const resetParams = () => {
    setParams({
      govSpending: 0,
      taxRate: 0,
      interestRate: 0,
      tradeOpenness: 0,
    });
    setHasSimulated(false);
    setSimulationResults([]);
  };

  const getImpactSummary = (): string => {
    const totalChange = params.govSpending - params.taxRate - params.interestRate + params.tradeOpenness;
    if (totalChange > 5) return "Highly Expansionary - Strong growth expected";
    if (totalChange > 2) return "Moderately Expansionary - Positive growth";
    if (totalChange > -2) return "Neutral - Stable growth";
    if (totalChange > -5) return "Moderately Contractionary - Slower growth";
    return "Highly Contractionary - Negative growth risk";
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={`${isDarkMode ? 'bg-slate-900/95' : 'bg-white/95'} backdrop-blur-xl border ${isDarkMode ? 'border-white/10' : 'border-slate-200'} rounded-lg p-3 shadow-2xl`}>
          <p className={`${textClass} mb-2`}>{label}</p>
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

  return (
    <Card className={cardClass}>
      <CardHeader>
        <CardTitle className={textClass}>Economic Scenario Simulator</CardTitle>
        <CardDescription className={subTextClass}>
          Model the impact of policy changes on GDP growth over 5 years
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Country Selection */}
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

        {/* Policy Parameters */}
        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <Label className={textClass}>Government Spending Change</Label>
              <Badge variant="outline" className={params.govSpending > 0 ? "border-green-500 text-green-500" : params.govSpending < 0 ? "border-red-500 text-red-500" : ""}>
                {params.govSpending > 0 ? "+" : ""}{params.govSpending}%
              </Badge>
            </div>
            <Slider
              value={[params.govSpending]}
              onValueChange={(value) => setParams({ ...params, govSpending: value[0] })}
              min={-20}
              max={20}
              step={1}
              className="mt-2"
            />
            <p className={`text-xs ${subTextClass} mt-1`}>
              Fiscal stimulus or austerity (Keynesian multiplier effect)
            </p>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <Label className={textClass}>Tax Rate Change</Label>
              <Badge variant="outline" className={params.taxRate > 0 ? "border-red-500 text-red-500" : params.taxRate < 0 ? "border-green-500 text-green-500" : ""}>
                {params.taxRate > 0 ? "+" : ""}{params.taxRate}%
              </Badge>
            </div>
            <Slider
              value={[params.taxRate]}
              onValueChange={(value) => setParams({ ...params, taxRate: value[0] })}
              min={-15}
              max={15}
              step={1}
              className="mt-2"
            />
            <p className={`text-xs ${subTextClass} mt-1`}>
              Increases reduce disposable income and slow growth
            </p>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <Label className={textClass}>Interest Rate Change</Label>
              <Badge variant="outline" className={params.interestRate > 0 ? "border-red-500 text-red-500" : params.interestRate < 0 ? "border-green-500 text-green-500" : ""}>
                {params.interestRate > 0 ? "+" : ""}{params.interestRate}%
              </Badge>
            </div>
            <Slider
              value={[params.interestRate]}
              onValueChange={(value) => setParams({ ...params, interestRate: value[0] })}
              min={-10}
              max={10}
              step={0.5}
              className="mt-2"
            />
            <p className={`text-xs ${subTextClass} mt-1`}>
              Monetary policy: Higher rates slow growth to control inflation
            </p>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <Label className={textClass}>Trade Openness Change</Label>
              <Badge variant="outline" className={params.tradeOpenness > 0 ? "border-green-500 text-green-500" : params.tradeOpenness < 0 ? "border-red-500 text-red-500" : ""}>
                {params.tradeOpenness > 0 ? "+" : ""}{params.tradeOpenness}%
              </Badge>
            </div>
            <Slider
              value={[params.tradeOpenness]}
              onValueChange={(value) => setParams({ ...params, tradeOpenness: value[0] })}
              min={-15}
              max={15}
              step={1}
              className="mt-2"
            />
            <p className={`text-xs ${subTextClass} mt-1`}>
              Free trade agreements or protectionism impact
            </p>
          </div>
        </div>

        {/* Impact Summary */}
        <Alert className={`${isDarkMode ? 'bg-blue-900/20 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
          <AlertDescription className={isDarkMode ? 'text-blue-300' : 'text-blue-700'}>
            <strong>Expected Impact:</strong> {getImpactSummary()}
          </AlertDescription>
        </Alert>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={runSimulation}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            <Play className="h-4 w-4 mr-2" />
            Run Simulation
          </Button>
          <Button
            onClick={resetParams}
            variant="outline"
            className={isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : ''}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
        </div>

        {/* Results Chart */}
        {hasSimulated && simulationResults.length > 0 && (
          <div className={`p-4 rounded-lg border ${isDarkMode ? 'border-white/10 bg-slate-900/30' : 'border-slate-200 bg-slate-50'}`}>
            <h4 className={`${textClass} mb-4`}>Projected GDP Growth - {selectedCountry}</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={simulationResults}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#334155" : "#e2e8f0"} opacity={0.3} />
                <XAxis dataKey="year" stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                <YAxis stroke={isDarkMode ? "#94a3b8" : "#64748b"} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="historical"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  name="Historical"
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="projected"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  strokeDasharray="5 5"
                  dot={{ r: 4 }}
                  name="Projected (Scenario)"
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Methodology Note */}
        <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-900/30' : 'bg-slate-50'}`}>
          <p className={`text-xs ${subTextClass}`}>
            <strong>Note:</strong> This is a simplified econometric model for educational purposes. 
            Real policy impacts are complex and influenced by many factors including global conditions, 
            institutional quality, and implementation details. Results should be viewed as illustrative scenarios rather than precise forecasts.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
