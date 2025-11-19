import { useState } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import { Download, Upload, FileText, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { useEconomicData } from "../context/EconomicDataContext";
import { parseCSV, generateSampleCSV, exportDataAsCSV, exportDataAsText } from "../utils/dataProcessing";

interface DataImportProps {
  isDarkMode: boolean;
}

export function DataImport({ isDarkMode }: DataImportProps) {
  const { data, setData } = useEconomicData();
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle");
  const [importMessage, setImportMessage] = useState("");
  const [exportFormat, setExportFormat] = useState<"csv" | "text">("csv");
  const [loading, setLoading] = useState(false);

  const cardClass = isDarkMode
    ? "border-0 bg-black/40 backdrop-blur-xl border-white/10 shadow-2xl"
    : "border bg-black/80 backdrop-blur-xl shadow-lg";

  const textClass = isDarkMode ? "text-white" : "text-white";
  const subTextClass = isDarkMode ? "text-gray-300" : "text-gray-300";

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setImportStatus("idle");
    setImportMessage("");

    try {
      const fileContent = await file.text();
      const parsedData = parseCSV(fileContent);

      if (parsedData.length === 0) {
        throw new Error("No valid data found in the CSV file");
      }

      setData(parsedData);
      setImportStatus("success");
      setImportMessage(`Successfully imported ${parsedData.length} records from ${file.name}`);
    } catch (error: any) {
      setImportStatus("error");
      setImportMessage(error.message || "Failed to import data");
    } finally {
      setLoading(false);
    }
  };

  const handleSampleDownload = () => {
    const sampleData = generateSampleCSV();
    const blob = new Blob([sampleData], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_economic_data.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExport = () => {
    if (data.length === 0) {
      setImportStatus("error");
      setImportMessage("No data to export");
      return;
    }

    try {
      if (exportFormat === "csv") {
        exportDataAsCSV(data);
      } else {
        exportDataAsText(data);
      }
      setImportStatus("success");
      setImportMessage(`Data exported as ${exportFormat.toUpperCase()}`);
    } catch (error: any) {
      setImportStatus("error");
      setImportMessage("Failed to export data");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className={`${textClass} mb-2`}>Data Import & Export</h2>
        <p className={subTextClass}>Import CSV files or export your economic data</p>
      </motion.div>

      {/* Import Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Import Data</CardTitle>
            <CardDescription className={subTextClass}>
              Upload a CSV file with economic indicators
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <Button
                onClick={handleSampleDownload}
                variant="outline"
                className={`flex-1 ${isDarkMode ? 'border-white/10 text-white hover:bg-white/5' : 'border-slate-200 text-slate-900 hover:bg-slate-50'}`}
              >
                <Download className="h-4 w-4 mr-2" />
                Download Sample CSV
              </Button>
              <div className="flex-1">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="csv-upload"
                />
                <label htmlFor="csv-upload">
                  <Button
                    asChild
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  >
                    <span>
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Importing...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Upload CSV
                        </>
                      )}
                    </span>
                  </Button>
                </label>
              </div>
            </div>

            {/* Status Messages */}
            {importStatus === "success" && (
              <Alert className={`${isDarkMode ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200'}`}>
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <AlertDescription className={isDarkMode ? 'text-emerald-300' : 'text-emerald-700'}>
                  {importMessage}
                </AlertDescription>
              </Alert>
            )}

            {importStatus === "error" && (
              <Alert className={`${isDarkMode ? 'bg-red-900/20 border-red-500/30' : 'bg-red-50 border-red-200'}`}>
                <AlertCircle className="h-4 w-4 text-red-500" />
                <AlertDescription className={isDarkMode ? 'text-red-300' : 'text-red-700'}>
                  {importMessage}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Export Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Export Data</CardTitle>
            <CardDescription className={subTextClass}>
              Download your economic data in various formats
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className={textClass}>Export Format</Label>
                <Select value={exportFormat} onValueChange={(value: any) => setExportFormat(value)}>
                  <SelectTrigger className={`mt-2 ${isDarkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200'}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="csv">CSV Format</SelectItem>
                    <SelectItem value="text">Text Format</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleExport}
                  disabled={data.length === 0}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  {exportFormat === "csv" ? "Export Current Data" : "Export as Text"}
                </Button>
              </div>
            </div>

            {data.length === 0 && (
              <Alert className={`${isDarkMode ? 'bg-yellow-900/20 border-yellow-500/30' : 'bg-yellow-50 border-yellow-200'}`}>
                <AlertCircle className="h-4 w-4 text-yellow-500" />
                <AlertDescription className={isDarkMode ? 'text-yellow-300' : 'text-yellow-700'}>
                  No data available to export. Import some data first.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
