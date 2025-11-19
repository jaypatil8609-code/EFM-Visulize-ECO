import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Download, FileText, Image, FileJson } from "lucide-react";
import { useEconomicData } from "../context/EconomicDataContext";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { toast } from "sonner@2.0.3";

interface ExportToolsProps {
  isDarkMode: boolean;
}

export function ExportTools({ isDarkMode }: ExportToolsProps) {
  const { data, timelineEvents } = useEconomicData();
  const [exporting, setExporting] = useState(false);

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  const exportAsCSV = () => {
    setExporting(true);
    try {
      const headers = 'year,country,gdp,inflation,unemployment\n';
      const rows = data.map(d => 
        `${d.year},${d.country},${d.gdp},${d.inflation},${d.unemployment}`
      ).join('\n');
      
      const csv = headers + rows;
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `economic_data_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("CSV exported successfully!");
    } catch (error) {
      toast.error("Failed to export CSV");
    } finally {
      setExporting(false);
    }
  };

  const exportAsJSON = () => {
    setExporting(true);
    try {
      const exportData = {
        data,
        timelineEvents,
        exportDate: new Date().toISOString(),
        stats: {
          countries: Array.from(new Set(data.map(d => d.country))).length,
          years: Array.from(new Set(data.map(d => d.year))).length,
          records: data.length
        }
      };

      const json = JSON.stringify(exportData, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `economic_data_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("JSON exported successfully!");
    } catch (error) {
      toast.error("Failed to export JSON");
    } finally {
      setExporting(false);
    }
  };

  const exportSummaryReport = () => {
    setExporting(true);
    try {
      const countries = Array.from(new Set(data.map(d => d.country)));
      const years = Array.from(new Set(data.map(d => d.year))).sort((a, b) => a - b);
      
      let report = `ECONOMIC GROWTH ANALYZER - SUMMARY REPORT\n`;
      report += `Generated: ${new Date().toLocaleString()}\n`;
      report += `${'='.repeat(60)}\n\n`;

      report += `DATASET OVERVIEW\n`;
      report += `${'-'.repeat(60)}\n`;
      report += `Total Records: ${data.length}\n`;
      report += `Countries: ${countries.length}\n`;
      report += `Year Range: ${Math.min(...years)} - ${Math.max(...years)}\n`;
      report += `Timeline Events: ${timelineEvents.length}\n\n`;

      report += `COUNTRIES INCLUDED\n`;
      report += `${'-'.repeat(60)}\n`;
      countries.forEach(country => {
        const countryData = data.filter(d => d.country === country);
        const avgGDP = (countryData.reduce((sum, d) => sum + d.gdp, 0) / countryData.length).toFixed(2);
        const avgInflation = (countryData.reduce((sum, d) => sum + d.inflation, 0) / countryData.length).toFixed(2);
        report += `${country.padEnd(25)} | Avg GDP: ${avgGDP}% | Avg Inflation: ${avgInflation}%\n`;
      });

      report += `\nTIMELINE EVENTS\n`;
      report += `${'-'.repeat(60)}\n`;
      timelineEvents.forEach(event => {
        report += `${event.year} - ${event.icon} ${event.title}\n`;
        if (event.description) {
          report += `  ${event.description}\n`;
        }
      });

      report += `\nKEY STATISTICS\n`;
      report += `${'-'.repeat(60)}\n`;
      const latestYear = Math.max(...years);
      const latestData = data.filter(d => d.year === latestYear);
      const globalAvgGDP = (latestData.reduce((sum, d) => sum + d.gdp, 0) / latestData.length).toFixed(2);
      const globalAvgInflation = (latestData.reduce((sum, d) => sum + d.inflation, 0) / latestData.length).toFixed(2);
      
      report += `Global Average GDP Growth (${latestYear}): ${globalAvgGDP}%\n`;
      report += `Global Average Inflation (${latestYear}): ${globalAvgInflation}%\n`;

      const blob = new Blob([report], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `economic_report_${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("Summary report exported!");
    } catch (error) {
      toast.error("Failed to export report");
    } finally {
      setExporting(false);
    }
  };

  return (
    <Card className={cardClass}>
      <CardHeader>
        <CardTitle className={textClass}>Export Tools</CardTitle>
        <CardDescription className={subTextClass}>
          Download your data and reports in various formats
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Export Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className={`p-3 rounded-lg text-center ${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50'}`}>
            <div className={`text-2xl ${textClass}`}>{data.length}</div>
            <div className={`text-xs ${subTextClass}`}>Records</div>
          </div>
          <div className={`p-3 rounded-lg text-center ${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50'}`}>
            <div className={`text-2xl ${textClass}`}>
              {Array.from(new Set(data.map(d => d.country))).length}
            </div>
            <div className={`text-xs ${subTextClass}`}>Countries</div>
          </div>
          <div className={`p-3 rounded-lg text-center ${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50'}`}>
            <div className={`text-2xl ${textClass}`}>{timelineEvents.length}</div>
            <div className={`text-xs ${subTextClass}`}>Events</div>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Button
            onClick={exportAsCSV}
            disabled={exporting || data.length === 0}
            variant="outline"
            className={`${isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : 'border-slate-200 hover:bg-slate-100'} h-24 flex-col gap-2`}
          >
            <Download className="h-6 w-6" />
            <div>
              <div className="font-semibold">Export CSV</div>
              <div className="text-xs opacity-70">Spreadsheet format</div>
            </div>
          </Button>

          <Button
            onClick={exportAsJSON}
            disabled={exporting || data.length === 0}
            variant="outline"
            className={`${isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : 'border-slate-200 hover:bg-slate-100'} h-24 flex-col gap-2`}
          >
            <FileJson className="h-6 w-6" />
            <div>
              <div className="font-semibold">Export JSON</div>
              <div className="text-xs opacity-70">Structured data</div>
            </div>
          </Button>

          <Button
            onClick={exportSummaryReport}
            disabled={exporting || data.length === 0}
            variant="outline"
            className={`${isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : 'border-slate-200 hover:bg-slate-100'} h-24 flex-col gap-2`}
          >
            <FileText className="h-6 w-6" />
            <div>
              <div className="font-semibold">Summary Report</div>
              <div className="text-xs opacity-70">Text format</div>
            </div>
          </Button>
        </div>

        {/* Info Alert */}
        <Alert className={`${isDarkMode ? 'bg-blue-900/20 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
          <AlertDescription className={isDarkMode ? 'text-blue-300' : 'text-blue-700'}>
            💡 All exports include complete dataset with timestamps. Charts can be saved using browser's right-click menu.
          </AlertDescription>
        </Alert>

        {/* Export Features */}
        <div className="space-y-2">
          <h4 className={`text-sm ${textClass}`}>Export Features</h4>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
              Timestamps
            </Badge>
            <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
              Full Dataset
            </Badge>
            <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
              Timeline Events
            </Badge>
            <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
              Statistics
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
