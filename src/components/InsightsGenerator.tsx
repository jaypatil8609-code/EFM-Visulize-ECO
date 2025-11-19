import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useEconomicData } from "../context/EconomicDataContext";
import { Button } from "./ui/button";
import { Lightbulb, TrendingUp, TrendingDown, AlertTriangle, Download, Sparkles, BarChart2 } from "lucide-react";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

interface InsightsGeneratorProps {
  isDarkMode: boolean;
}

interface Insight {
  type: "positive" | "negative" | "neutral" | "warning";
  title: string;
  description: string;
  metric?: string;
  value?: number;
  country?: string;
  year?: number;
}

export function InsightsGenerator({ isDarkMode }: InsightsGeneratorProps) {
  const { data, availableCountries } = useEconomicData();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [generating, setGenerating] = useState(false);

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  // Generate insights from data
  const generateInsights = () => {
    setGenerating(true);
    
    // Simulate AI processing
    setTimeout(() => {
      const newInsights: Insight[] = [];

      // Get latest year
      const latestYear = Math.max(...data.map(d => d.year));
      const previousYear = latestYear - 1;

      // Analyze each country
      availableCountries.forEach(country => {
        const countryData = data.filter(d => d.country === country).sort((a, b) => a.year - b.year);
        if (countryData.length < 2) return;

        const latest = countryData.find(d => d.year === latestYear);
        const previous = countryData.find(d => d.year === previousYear);

        if (!latest || !previous) return;

        // GDP Growth Insights
        const gdpChange = latest.gdp - previous.gdp;
        if (Math.abs(gdpChange) > 1) {
          newInsights.push({
            type: gdpChange > 0 ? "positive" : "negative",
            title: `${country} GDP ${gdpChange > 0 ? 'Surge' : 'Decline'}`,
            description: `GDP growth ${gdpChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(gdpChange).toFixed(1)}% from ${previous.gdp}% in ${previousYear} to ${latest.gdp}% in ${latestYear}.`,
            metric: "GDP",
            value: gdpChange,
            country,
            year: latestYear
          });
        }

        // Inflation Insights
        if (latest.inflation > 5) {
          newInsights.push({
            type: "warning",
            title: `High Inflation in ${country}`,
            description: `Inflation rate reached ${latest.inflation}% in ${latestYear}, exceeding the typical 2-3% target range.`,
            metric: "Inflation",
            value: latest.inflation,
            country,
            year: latestYear
          });
        }

        // Unemployment Insights
        const unemploymentChange = latest.unemployment - previous.unemployment;
        if (Math.abs(unemploymentChange) > 0.5) {
          newInsights.push({
            type: unemploymentChange > 0 ? "negative" : "positive",
            title: `${country} Unemployment ${unemploymentChange > 0 ? 'Rise' : 'Drop'}`,
            description: `Unemployment ${unemploymentChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(unemploymentChange).toFixed(1)}% to ${latest.unemployment}% in ${latestYear}.`,
            metric: "Unemployment",
            value: unemploymentChange,
            country,
            year: latestYear
          });
        }

        // Pandemic Recovery
        const pandemic2020 = countryData.find(d => d.year === 2020);
        const postPandemic = countryData.filter(d => d.year > 2020);
        if (pandemic2020 && postPandemic.length > 0 && pandemic2020.gdp < 0) {
          const avgRecovery = postPandemic.reduce((sum, d) => sum + d.gdp, 0) / postPandemic.length;
          if (avgRecovery > 2) {
            newInsights.push({
              type: "positive",
              title: `${country} Strong Post-Pandemic Recovery`,
              description: `After GDP contracted by ${Math.abs(pandemic2020.gdp)}% in 2020, ${country} recovered with an average growth of ${avgRecovery.toFixed(1)}% in subsequent years.`,
              metric: "GDP",
              value: avgRecovery,
              country,
              year: latestYear
            });
          }
        }
      });

      // Global Trends
      const latestGlobalData = data.filter(d => d.year === latestYear);
      const avgGlobalGDP = latestGlobalData.reduce((sum, d) => sum + d.gdp, 0) / latestGlobalData.length;
      const avgGlobalInflation = latestGlobalData.reduce((sum, d) => sum + d.inflation, 0) / latestGlobalData.length;

      if (avgGlobalGDP > 3) {
        newInsights.push({
          type: "positive",
          title: "Strong Global Economic Growth",
          description: `Global average GDP growth reached ${avgGlobalGDP.toFixed(2)}% in ${latestYear}, indicating robust worldwide economic expansion.`,
          metric: "Global GDP",
          value: avgGlobalGDP,
          year: latestYear
        });
      }

      if (avgGlobalInflation > 4) {
        newInsights.push({
          type: "warning",
          title: "Global Inflation Concerns",
          description: `Average global inflation stands at ${avgGlobalInflation.toFixed(2)}%, suggesting widespread price pressures across economies.`,
          metric: "Global Inflation",
          value: avgGlobalInflation,
          year: latestYear
        });
      }

      // Find best and worst performers
      const bestGDP = latestGlobalData.reduce((max, d) => d.gdp > max.gdp ? d : max);
      const worstGDP = latestGlobalData.reduce((min, d) => d.gdp < min.gdp ? d : min);

      newInsights.push({
        type: "positive",
        title: `${bestGDP.country} Leads Global Growth`,
        description: `${bestGDP.country} achieved the highest GDP growth rate of ${bestGDP.gdp}% among tracked countries in ${latestYear}.`,
        metric: "GDP",
        value: bestGDP.gdp,
        country: bestGDP.country,
        year: latestYear
      });

      if (worstGDP.gdp < 0) {
        newInsights.push({
          type: "negative",
          title: `Economic Contraction in ${worstGDP.country}`,
          description: `${worstGDP.country} experienced negative growth of ${worstGDP.gdp}% in ${latestYear}, indicating economic challenges.`,
          metric: "GDP",
          value: worstGDP.gdp,
          country: worstGDP.country,
          year: latestYear
        });
      }

      setInsights(newInsights);
      setGenerating(false);
    }, 1500);
  };

  // Generate insights on mount
  useEffect(() => {
    generateInsights();
  }, [data]);

  // Export insights as text
  const exportInsights = () => {
    const text = insights.map(insight => 
      `${insight.title}\n${insight.description}\n${insight.country ? `Country: ${insight.country}` : ''} ${insight.year ? `Year: ${insight.year}` : ''}\n`
    ).join('\n');

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'economic_insights.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "positive":
        return <TrendingUp className="h-5 w-5 text-emerald-500" />;
      case "negative":
        return <TrendingDown className="h-5 w-5 text-red-500" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      default:
        return <BarChart2 className="h-5 w-5 text-blue-500" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case "positive":
        return isDarkMode 
          ? "from-emerald-900/20 to-emerald-800/20 border-emerald-500/30" 
          : "from-emerald-50 to-emerald-100 border-emerald-300";
      case "negative":
        return isDarkMode 
          ? "from-red-900/20 to-red-800/20 border-red-500/30" 
          : "from-red-50 to-red-100 border-red-300";
      case "warning":
        return isDarkMode 
          ? "from-orange-900/20 to-orange-800/20 border-orange-500/30" 
          : "from-orange-50 to-orange-100 border-orange-300";
      default:
        return isDarkMode 
          ? "from-blue-900/20 to-blue-800/20 border-blue-500/30" 
          : "from-blue-50 to-blue-100 border-blue-300";
    }
  };

  const categorizedInsights = {
    positive: insights.filter(i => i.type === "positive"),
    negative: insights.filter(i => i.type === "negative"),
    warning: insights.filter(i => i.type === "warning"),
    neutral: insights.filter(i => i.type === "neutral"),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className={`${textClass} mb-2`}>AI-Powered Insights</h2>
        <p className={subTextClass}>Automated analysis and key economic trends discovery</p>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className={`${isDarkMode ? 'bg-gradient-to-br from-emerald-600/20 to-emerald-700/20 border-emerald-500/30' : 'bg-gradient-to-br from-emerald-100 to-emerald-200 border-emerald-300'}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${subTextClass}`}>Positive</p>
                  <p className={`text-2xl ${textClass}`}>{categorizedInsights.positive.length}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
        >
          <Card className={`${isDarkMode ? 'bg-gradient-to-br from-red-600/20 to-red-700/20 border-red-500/30' : 'bg-gradient-to-br from-red-100 to-red-200 border-red-300'}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${subTextClass}`}>Negative</p>
                  <p className={`text-2xl ${textClass}`}>{categorizedInsights.negative.length}</p>
                </div>
                <TrendingDown className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className={`${isDarkMode ? 'bg-gradient-to-br from-orange-600/20 to-orange-700/20 border-orange-500/30' : 'bg-gradient-to-br from-orange-100 to-orange-200 border-orange-300'}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${subTextClass}`}>Warnings</p>
                  <p className={`text-2xl ${textClass}`}>{categorizedInsights.warning.length}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25 }}
        >
          <Card className={`${isDarkMode ? 'bg-gradient-to-br from-blue-600/20 to-blue-700/20 border-blue-500/30' : 'bg-gradient-to-br from-blue-100 to-blue-200 border-blue-300'}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${subTextClass}`}>Total Insights</p>
                  <p className={`text-2xl ${textClass}`}>{insights.length}</p>
                </div>
                <Lightbulb className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex gap-3">
          <Button
            onClick={generateInsights}
            disabled={generating}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {generating ? "Generating..." : "Regenerate Insights"}
          </Button>
          <Button
            onClick={exportInsights}
            variant="outline"
            className={isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : 'border-slate-200 hover:bg-slate-100'}
          >
            <Download className="h-4 w-4 mr-2" />
            Export as Text
          </Button>
        </div>
      </motion.div>

      {/* Insights Display */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Generated Insights</CardTitle>
            <CardDescription className={subTextClass}>
              AI-analyzed key trends and patterns from economic data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="all">
              <TabsList className={`${isDarkMode ? 'bg-slate-800/50' : 'bg-slate-100'} mb-4`}>
                <TabsTrigger value="all">All ({insights.length})</TabsTrigger>
                <TabsTrigger value="positive">Positive ({categorizedInsights.positive.length})</TabsTrigger>
                <TabsTrigger value="negative">Negative ({categorizedInsights.negative.length})</TabsTrigger>
                <TabsTrigger value="warning">Warnings ({categorizedInsights.warning.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-3">
                {insights.length === 0 ? (
                  <div className="text-center py-8">
                    <Lightbulb className={`h-12 w-12 mx-auto mb-3 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`} />
                    <p className={subTextClass}>No insights generated yet</p>
                  </div>
                ) : (
                  insights.map((insight, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className={`bg-gradient-to-r ${getInsightColor(insight.type)} border`}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            {getInsightIcon(insight.type)}
                            <div className="flex-1">
                              <h4 className={`${textClass} mb-1`}>{insight.title}</h4>
                              <p className={`text-sm ${subTextClass}`}>{insight.description}</p>
                              {(insight.country || insight.year || insight.metric) && (
                                <div className="flex gap-2 mt-2">
                                  {insight.country && (
                                    <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
                                      {insight.country}
                                    </Badge>
                                  )}
                                  {insight.year && (
                                    <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
                                      {insight.year}
                                    </Badge>
                                  )}
                                  {insight.metric && (
                                    <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
                                      {insight.metric}
                                    </Badge>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </TabsContent>

              {["positive", "negative", "warning"].map(category => (
                <TabsContent key={category} value={category} className="space-y-3">
                  {categorizedInsights[category as keyof typeof categorizedInsights].map((insight, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className={`bg-gradient-to-r ${getInsightColor(insight.type)} border`}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            {getInsightIcon(insight.type)}
                            <div className="flex-1">
                              <h4 className={`${textClass} mb-1`}>{insight.title}</h4>
                              <p className={`text-sm ${subTextClass}`}>{insight.description}</p>
                              {(insight.country || insight.year || insight.metric) && (
                                <div className="flex gap-2 mt-2">
                                  {insight.country && (
                                    <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
                                      {insight.country}
                                    </Badge>
                                  )}
                                  {insight.year && (
                                    <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
                                      {insight.year}
                                    </Badge>
                                  )}
                                  {insight.metric && (
                                    <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
                                      {insight.metric}
                                    </Badge>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
