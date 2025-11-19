import { useState } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { Database, Download, Globe, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { useEconomicData } from "../context/EconomicDataContext";
import { fetchCountryEconomicData, fetchMultipleCountries, COUNTRY_CODES } from "../api/worldBankAPI";
import { mergeData } from "../utils/dataProcessing";

interface WorldBankIntegrationProps {
  isDarkMode: boolean;
}

export function WorldBankIntegration({ isDarkMode }: WorldBankIntegrationProps) {
  const { data, setData } = useEconomicData();
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [startYear, setStartYear] = useState<number>(2015);
  const [endYear, setEndYear] = useState<number>(2024);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [fetchedData, setFetchedData] = useState<any[]>([]);

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  const availableCountries = Object.keys(COUNTRY_CODES);
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 50 }, (_, i) => currentYear - i);

  const handleCountryToggle = (country: string) => {
    if (selectedCountries.includes(country)) {
      setSelectedCountries(selectedCountries.filter(c => c !== country));
    } else {
      if (selectedCountries.length < 5) {
        setSelectedCountries([...selectedCountries, country]);
      }
    }
  };

  const fetchData = async () => {
    if (selectedCountries.length === 0) {
      setStatus("error");
      setStatusMessage("Please select at least one country");
      return;
    }

    if (startYear >= endYear) {
      setStatus("error");
      setStatusMessage("Start year must be before end year");
      return;
    }

    setLoading(true);
    setStatus("idle");
    setStatusMessage("");

    try {
      const apiData = await fetchMultipleCountries(selectedCountries, startYear, endYear);
      
      if (apiData.length === 0) {
        throw new Error("No data received from World Bank API");
      }

      setFetchedData(apiData);
      setStatus("success");
      setStatusMessage(`Successfully fetched ${apiData.length} records from World Bank API for ${selectedCountries.length} countries`);
    } catch (error: any) {
      setStatus("error");
      setStatusMessage(error.message || "Failed to fetch data from World Bank API");
    } finally {
      setLoading(false);
    }
  };

  const applyFetchedData = () => {
    if (fetchedData.length === 0) return;

    const merged = mergeData(data, fetchedData);
    setData(merged);
    setFetchedData([]);
    setStatusMessage(`Applied ${fetchedData.length} records to main dataset`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className={`${textClass} mb-2`}>World Bank API Integration</h2>
        <p className={subTextClass}>Fetch real economic data directly from the World Bank</p>
        <div className="flex gap-2 mt-3">
          <Badge className={isDarkMode ? "bg-blue-500/20 text-blue-300 border-blue-500/30" : "bg-blue-100 text-blue-700 border-blue-300"}>
            Real-time Data
          </Badge>
          <Badge className={isDarkMode ? "bg-green-500/20 text-green-300 border-green-500/30" : "bg-green-100 text-green-700 border-green-300"}>
            No API Key Required
          </Badge>
        </div>
      </motion.div>

      {/* Info Alert */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Alert className={`${isDarkMode ? 'bg-blue-900/20 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
          <Globe className="h-4 w-4" />
          <AlertDescription className={subTextClass}>
            The World Bank provides free access to economic indicators for 200+ countries. 
            Data is typically updated annually and may have a 1-2 year lag.
          </AlertDescription>
        </Alert>
      </motion.div>

      {/* Fetch Configuration */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Configure Data Fetch</CardTitle>
            <CardDescription className={subTextClass}>
              Select countries and year range to import
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Country Selection */}
            <div>
              <Label className={textClass}>Select Countries (Max 5)</Label>
              <div className={`mt-2 grid grid-cols-2 md:grid-cols-3 gap-2 max-h-64 overflow-y-auto p-3 rounded-lg border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
                {availableCountries.map(country => (
                  <label
                    key={country}
                    className={`flex items-center gap-2 cursor-pointer p-2 rounded transition-colors ${
                      selectedCountries.includes(country)
                        ? isDarkMode ? 'bg-blue-900/30' : 'bg-blue-100'
                        : isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCountries.includes(country)}
                      onChange={() => handleCountryToggle(country)}
                      disabled={!selectedCountries.includes(country) && selectedCountries.length >= 5}
                      className="rounded"
                    />
                    <span className={`text-sm ${textClass}`}>{country}</span>
                  </label>
                ))}
              </div>
              {selectedCountries.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedCountries.map(country => (
                    <Badge key={country} className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                      {country}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Year Range */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={textClass}>Start Year</Label>
                <Select value={startYear.toString()} onValueChange={(v) => setStartYear(parseInt(v))}>
                  <SelectTrigger className={`mt-2 ${isDarkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200'}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.filter(y => y < endYear).map(year => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className={textClass}>End Year</Label>
                <Select value={endYear.toString()} onValueChange={(v) => setEndYear(parseInt(v))}>
                  <SelectTrigger className={`mt-2 ${isDarkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200'}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.filter(y => y > startYear).map(year => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Fetch Button */}
            <Button
              onClick={fetchData}
              disabled={loading || selectedCountries.length === 0}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Fetching from World Bank...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Fetch Data from API
                </>
              )}
            </Button>

            {/* Status Messages */}
            {status === "success" && (
              <Alert className={`${isDarkMode ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200'}`}>
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <AlertDescription className={isDarkMode ? 'text-emerald-300' : 'text-emerald-700'}>
                  {statusMessage}
                </AlertDescription>
              </Alert>
            )}

            {status === "error" && (
              <Alert className={`${isDarkMode ? 'bg-red-900/20 border-red-500/30' : 'bg-red-50 border-red-200'}`}>
                <AlertCircle className="h-4 w-4 text-red-500" />
                <AlertDescription className={isDarkMode ? 'text-red-300' : 'text-red-700'}>
                  {statusMessage}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Preview Fetched Data */}
      {fetchedData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className={cardClass}>
            <CardHeader>
              <CardTitle className={textClass}>Fetched Data Preview</CardTitle>
              <CardDescription className={subTextClass}>
                {fetchedData.length} records fetched from World Bank API
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Preview Table */}
              <div className={`max-h-96 overflow-auto rounded-lg border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
                <table className="w-full text-sm">
                  <thead className={`sticky top-0 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
                    <tr className={`border-b ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
                      <th className={`${textClass} text-left p-2`}>Year</th>
                      <th className={`${textClass} text-left p-2`}>Country</th>
                      <th className={`${textClass} text-left p-2`}>GDP Growth</th>
                      <th className={`${textClass} text-left p-2`}>Inflation</th>
                      <th className={`${textClass} text-left p-2`}>Unemployment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fetchedData.slice(0, 20).map((row, index) => (
                      <tr key={index} className={`border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                        <td className={`${subTextClass} p-2`}>{row.year}</td>
                        <td className={`${textClass} p-2`}>{row.country}</td>
                        <td className={`${subTextClass} p-2`}>{row.gdp.toFixed(2)}%</td>
                        <td className={`${subTextClass} p-2`}>{row.inflation.toFixed(2)}%</td>
                        <td className={`${subTextClass} p-2`}>{row.unemployment.toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {fetchedData.length > 20 && (
                <p className={`text-sm ${subTextClass} text-center`}>
                  Showing first 20 of {fetchedData.length} records
                </p>
              )}

              {/* Apply Button */}
              <Button
                onClick={applyFetchedData}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
              >
                <Database className="h-4 w-4 mr-2" />
                Apply to Main Dataset
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* API Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>About World Bank API</CardTitle>
            <CardDescription className={subTextClass}>Data source and limitations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`space-y-3 text-sm ${subTextClass}`}>
              <div>
                <h4 className={`${textClass} mb-1`}>Data Indicators</h4>
                <ul className="list-disc list-inside space-y-1">
                  <li><strong className={textClass}>GDP Growth</strong>: Annual percentage growth rate of GDP</li>
                  <li><strong className={textClass}>Inflation</strong>: Consumer prices (annual %)</li>
                  <li><strong className={textClass}>Unemployment</strong>: Total unemployment (% of labor force)</li>
                </ul>
              </div>

              <div>
                <h4 className={`${textClass} mb-1`}>Coverage</h4>
                <p>200+ countries with data spanning from 1960 to present (varies by country and indicator)</p>
              </div>

              <div>
                <h4 className={`${textClass} mb-1`}>Update Frequency</h4>
                <p>Data is typically updated annually, with a 1-2 year lag for most indicators</p>
              </div>

              <div>
                <h4 className={`${textClass} mb-1`}>Rate Limits</h4>
                <p>120 requests per minute (no authentication required)</p>
              </div>

              <div>
                <h4 className={`${textClass} mb-1`}>Data Quality</h4>
                <p>Some countries may have missing data for certain years or indicators</p>
              </div>

              <div className={`mt-4 p-3 rounded-lg ${isDarkMode ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
                <p className={`text-xs ${isDarkMode ? 'text-blue-300' : 'text-blue-700'}`}>
                  💡 Tip: The World Bank API is free and requires no authentication. 
                  Data is sourced from national statistical agencies and international organizations.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
