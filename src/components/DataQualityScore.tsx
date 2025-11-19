import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { AlertCircle, CheckCircle, AlertTriangle } from "lucide-react";
import { useEconomicData } from "../context/EconomicDataContext";

interface DataQualityScoreProps {
  isDarkMode: boolean;
}

interface QualityReport {
  score: number;
  grade: "A" | "B" | "C" | "D" | "F";
  issues: Array<{
    type: "error" | "warning" | "info";
    message: string;
    count?: number;
  }>;
  stats: {
    totalRecords: number;
    countries: number;
    yearRange: string;
    completeness: number;
    consistency: number;
  };
}

export function DataQualityScore({ isDarkMode }: DataQualityScoreProps) {
  const { data } = useEconomicData();
  const [quality, setQuality] = useState<QualityReport | null>(null);

  useEffect(() => {
    analyzeDataQuality();
  }, [data]);

  const analyzeDataQuality = () => {
    if (data.length === 0) {
      setQuality(null);
      return;
    }

    const issues: QualityReport["issues"] = [];
    let score = 100;

    // Group by country
    const countries = Array.from(new Set(data.map(d => d.country)));
    const years = Array.from(new Set(data.map(d => d.year))).sort((a, b) => a - b);
    
    // Check for missing years (gaps in data)
    const missingYears = new Map<string, number[]>();
    countries.forEach(country => {
      const countryYears = data
        .filter(d => d.country === country)
        .map(d => d.year)
        .sort((a, b) => a - b);
      
      if (countryYears.length > 1) {
        const gaps: number[] = [];
        for (let i = 0; i < countryYears.length - 1; i++) {
          const diff = countryYears[i + 1] - countryYears[i];
          if (diff > 1) {
            for (let year = countryYears[i] + 1; year < countryYears[i + 1]; year++) {
              gaps.push(year);
            }
          }
        }
        if (gaps.length > 0) {
          missingYears.set(country, gaps);
        }
      }
    });

    if (missingYears.size > 0) {
      const totalGaps = Array.from(missingYears.values()).reduce((sum, gaps) => sum + gaps.length, 0);
      issues.push({
        type: "warning",
        message: `${totalGaps} missing year(s) detected across ${missingYears.size} countries`,
        count: totalGaps
      });
      score -= Math.min(totalGaps * 2, 20);
    }

    // Check for zero or negative values where unexpected
    const zeroGDP = data.filter(d => d.gdp === 0).length;
    const zeroInflation = data.filter(d => d.inflation === 0).length;
    const zeroUnemployment = data.filter(d => d.unemployment === 0).length;

    if (zeroGDP > 0) {
      issues.push({
        type: "warning",
        message: `${zeroGDP} records with zero GDP growth (may be missing data)`,
        count: zeroGDP
      });
      score -= Math.min(zeroGDP, 10);
    }

    // Check for extreme outliers
    const gdpValues = data.map(d => d.gdp);
    const mean = gdpValues.reduce((a, b) => a + b, 0) / gdpValues.length;
    const stdDev = Math.sqrt(
      gdpValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / gdpValues.length
    );
    
    const outliers = data.filter(d => Math.abs(d.gdp - mean) > 3 * stdDev);
    if (outliers.length > 0) {
      issues.push({
        type: "info",
        message: `${outliers.length} extreme outlier(s) detected (GDP > 3σ from mean)`,
        count: outliers.length
      });
    }

    // Check for data consistency
    let inconsistencies = 0;
    countries.forEach(country => {
      const countryData = data.filter(d => d.country === country).sort((a, b) => a.year - b.year);
      
      for (let i = 0; i < countryData.length - 1; i++) {
        const current = countryData[i];
        const next = countryData[i + 1];
        
        // Check for unrealistic jumps (e.g., GDP changing by >50% in one year)
        if (Math.abs(next.gdp - current.gdp) > 50) {
          inconsistencies++;
        }
      }
    });

    if (inconsistencies > 0) {
      issues.push({
        type: "error",
        message: `${inconsistencies} unrealistic year-over-year changes detected`,
        count: inconsistencies
      });
      score -= inconsistencies * 5;
    }

    // Calculate completeness
    const expectedRecords = countries.length * years.length;
    const completeness = (data.length / expectedRecords) * 100;

    // Calculate consistency score
    const consistency = Math.max(0, 100 - (inconsistencies * 10));

    // Determine grade
    let grade: QualityReport["grade"];
    if (score >= 90) grade = "A";
    else if (score >= 80) grade = "B";
    else if (score >= 70) grade = "C";
    else if (score >= 60) grade = "D";
    else grade = "F";

    // Add positive feedback if score is high
    if (score >= 95) {
      issues.unshift({
        type: "info",
        message: "Excellent data quality! Dataset is complete and consistent."
      });
    }

    setQuality({
      score: Math.max(0, Math.min(100, score)),
      grade,
      issues,
      stats: {
        totalRecords: data.length,
        countries: countries.length,
        yearRange: `${Math.min(...years)} - ${Math.max(...years)}`,
        completeness: Math.round(completeness),
        consistency: Math.round(consistency)
      }
    });
  };

  if (!quality) return null;

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  const getScoreColor = (score: number) => {
    if (score >= 90) return "from-emerald-600 to-emerald-700";
    if (score >= 80) return "from-blue-600 to-blue-700";
    if (score >= 70) return "from-yellow-600 to-yellow-700";
    if (score >= 60) return "from-orange-600 to-orange-700";
    return "from-red-600 to-red-700";
  };

  const getIssueIcon = (type: string) => {
    switch (type) {
      case "error": return <AlertCircle className="h-4 w-4 text-red-500" />;
      case "warning": return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      default: return <CheckCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <Card className={cardClass}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className={textClass}>Data Quality Analysis</CardTitle>
            <CardDescription className={subTextClass}>
              Automated quality assessment of your dataset
            </CardDescription>
          </div>
          <div className={`h-20 w-20 rounded-full bg-gradient-to-br ${getScoreColor(quality.score)} flex items-center justify-center`}>
            <div className="text-center">
              <div className="text-3xl text-white">{quality.grade}</div>
              <div className="text-xs text-white/80">{quality.score}</div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Score Progress */}
        <div>
          <div className="flex justify-between mb-2">
            <span className={textClass}>Quality Score</span>
            <span className={textClass}>{quality.score}/100</span>
          </div>
          <Progress value={quality.score} className="h-3" />
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50'}`}>
            <div className={`text-sm ${subTextClass}`}>Records</div>
            <div className={`text-xl ${textClass}`}>{quality.stats.totalRecords}</div>
          </div>
          <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50'}`}>
            <div className={`text-sm ${subTextClass}`}>Countries</div>
            <div className={`text-xl ${textClass}`}>{quality.stats.countries}</div>
          </div>
          <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50'}`}>
            <div className={`text-sm ${subTextClass}`}>Completeness</div>
            <div className={`text-xl ${textClass}`}>{quality.stats.completeness}%</div>
          </div>
          <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50'}`}>
            <div className={`text-sm ${subTextClass}`}>Consistency</div>
            <div className={`text-xl ${textClass}`}>{quality.stats.consistency}%</div>
          </div>
        </div>

        {/* Year Range */}
        <div>
          <span className={`text-sm ${subTextClass}`}>Year Range: </span>
          <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white' : 'border-slate-300'}>
            {quality.stats.yearRange}
          </Badge>
        </div>

        {/* Issues List */}
        {quality.issues.length > 0 && (
          <div className="space-y-2">
            <h4 className={`text-sm ${textClass}`}>Quality Report</h4>
            {quality.issues.map((issue, index) => (
              <div
                key={index}
                className={`flex items-start gap-2 p-3 rounded-lg ${
                  isDarkMode ? 'bg-slate-900/30' : 'bg-slate-50'
                }`}
              >
                {getIssueIcon(issue.type)}
                <div className="flex-1">
                  <p className={`text-sm ${textClass}`}>{issue.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recommendations */}
        {quality.score < 80 && (
          <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-blue-900/20 border border-blue-500/30' : 'bg-blue-50 border border-blue-200'}`}>
            <h4 className={`text-sm ${textClass} mb-2`}>💡 Recommendations</h4>
            <ul className={`text-sm ${subTextClass} space-y-1 list-disc list-inside`}>
              {quality.stats.completeness < 90 && (
                <li>Fill in missing years to improve forecast accuracy</li>
              )}
              {quality.issues.some(i => i.type === "error") && (
                <li>Review and correct unrealistic data points</li>
              )}
              {quality.issues.some(i => i.message.includes("zero")) && (
                <li>Replace zero values with actual data or remove records</li>
              )}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
