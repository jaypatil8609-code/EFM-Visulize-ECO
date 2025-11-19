import { useState, useRef } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useEconomicData } from "../context/EconomicDataContext";
import { Button } from "./ui/button";
import { Upload, FileText, CheckCircle, AlertCircle, Download, Database } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";

interface DataUploadProps {
  isDarkMode: boolean;
}

export function DataUpload({ isDarkMode }: DataUploadProps) {
  const { data, setData, addUploadedDataset, uploadedDatasets } = useEconomicData();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [parsedData, setParsedData] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  // Parse CSV data
  const parseCSV = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error("CSV file is empty or invalid");
    }

    // Parse header
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    
    // Validate required columns
    const requiredColumns = ['year', 'country'];
    const missingColumns = requiredColumns.filter(col => !headers.includes(col));
    if (missingColumns.length > 0) {
      throw new Error(`Missing required columns: ${missingColumns.join(', ')}`);
    }

    // Parse data rows
    const parsed = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const row: any = {};
      
      headers.forEach((header, index) => {
        const value = values[index];
        if (header === 'year') {
          row.year = parseInt(value);
        } else if (header === 'country') {
          row.country = value;
        } else if (header === 'gdp' || header === 'inflation' || header === 'unemployment') {
          row[header] = parseFloat(value) || 0;
        }
      });

      // Set default values if not provided
      if (!row.gdp) row.gdp = 0;
      if (!row.inflation) row.inflation = 0;
      if (!row.unemployment) row.unemployment = 0;

      if (row.year && row.country) {
        parsed.push(row);
      }
    }

    return parsed;
  };

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const fileType = file.name.split('.').pop()?.toLowerCase();
    if (fileType !== 'csv' && fileType !== 'txt') {
      setUploadStatus("error");
      setStatusMessage("Please upload a CSV file");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadStatus("idle");

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 100);

      // Read file
      const text = await file.text();
      
      // Parse CSV
      const parsed = parseCSV(text);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (parsed.length === 0) {
        throw new Error("No valid data found in file");
      }

      // Store parsed data
      setParsedData(parsed);

      // Add to uploaded datasets
      addUploadedDataset({
        name: file.name,
        uploadDate: new Date().toISOString(),
        records: parsed.length,
        countries: Array.from(new Set(parsed.map(d => d.country))),
      });

      setUploadStatus("success");
      setStatusMessage(`Successfully uploaded ${parsed.length} records from ${file.name}`);

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      setUploadStatus("error");
      setStatusMessage(error.message || "Failed to upload file");
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  // Apply uploaded data to main dataset
  const applyUploadedData = () => {
    if (parsedData.length === 0) return;

    // Merge with existing data (replace duplicates)
    const newData = [...data];
    parsedData.forEach(newRecord => {
      const existingIndex = newData.findIndex(
        d => d.year === newRecord.year && d.country === newRecord.country
      );
      if (existingIndex >= 0) {
        newData[existingIndex] = newRecord;
      } else {
        newData.push(newRecord);
      }
    });

    setData(newData);
    setParsedData([]);
    setStatusMessage(`Applied ${parsedData.length} records to main dataset`);
  };

  // Download sample CSV
  const downloadSampleCSV = () => {
    const sampleData = `year,country,gdp,inflation,unemployment
2024,United States,2.8,2.9,3.8
2024,China,4.8,0.7,4.0
2024,Germany,0.2,2.8,3.2
2023,United States,2.5,4.1,3.7
2023,China,5.2,0.2,4.1
2023,Germany,-0.3,5.9,3.0`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'economic_data_sample.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Download current dataset
  const downloadCurrentData = () => {
    const headers = 'year,country,gdp,inflation,unemployment\n';
    const rows = data.map(d => 
      `${d.year},${d.country},${d.gdp},${d.inflation},${d.unemployment}`
    ).join('\n');
    
    const csv = headers + rows;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'economic_data_export.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className={`${textClass} mb-2`}>Data Upload & Management</h2>
        <p className={subTextClass}>Import CSV/Excel files or export current datasets</p>
      </motion.div>

      {/* Upload Section */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Upload Economic Data</CardTitle>
            <CardDescription className={subTextClass}>
              Upload CSV files with columns: year, country, gdp, inflation, unemployment
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Upload Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center ${
                isDarkMode 
                  ? 'border-blue-500/30 bg-blue-900/10 hover:border-blue-500/50 hover:bg-blue-900/20' 
                  : 'border-blue-300 bg-blue-50 hover:border-blue-400 hover:bg-blue-100'
              } transition-all cursor-pointer`}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className={`h-12 w-12 mx-auto mb-4 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
              <p className={`${textClass} mb-2`}>Click to upload or drag and drop</p>
              <p className={`${subTextClass} text-sm`}>CSV files only (MAX. 10MB)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {/* Upload Progress */}
            {uploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className={textClass}>Uploading...</span>
                  <span className={textClass}>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="w-full" />
              </div>
            )}

            {/* Status Messages */}
            {uploadStatus === "success" && (
              <Alert className={`${isDarkMode ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200'}`}>
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <AlertDescription className={isDarkMode ? 'text-emerald-300' : 'text-emerald-700'}>
                  {statusMessage}
                </AlertDescription>
              </Alert>
            )}

            {uploadStatus === "error" && (
              <Alert className={`${isDarkMode ? 'bg-red-900/20 border-red-500/30' : 'bg-red-50 border-red-200'}`}>
                <AlertCircle className="h-4 w-4 text-red-500" />
                <AlertDescription className={isDarkMode ? 'text-red-300' : 'text-red-700'}>
                  {statusMessage}
                </AlertDescription>
              </Alert>
            )}

            {/* Preview Parsed Data */}
            {parsedData.length > 0 && (
              <div className="space-y-3">
                <h4 className={textClass}>Preview ({parsedData.length} records)</h4>
                <div className="max-h-64 overflow-auto rounded-lg border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}">
                  <table className="w-full text-sm">
                    <thead className={`sticky top-0 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
                      <tr className={`border-b ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
                        <th className={`${textClass} text-left p-2`}>Year</th>
                        <th className={`${textClass} text-left p-2`}>Country</th>
                        <th className={`${textClass} text-left p-2`}>GDP</th>
                        <th className={`${textClass} text-left p-2`}>Inflation</th>
                        <th className={`${textClass} text-left p-2`}>Unemployment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedData.slice(0, 10).map((row, index) => (
                        <tr key={index} className={`border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                          <td className={`${subTextClass} p-2`}>{row.year}</td>
                          <td className={`${textClass} p-2`}>{row.country}</td>
                          <td className={`${subTextClass} p-2`}>{row.gdp}%</td>
                          <td className={`${subTextClass} p-2`}>{row.inflation}%</td>
                          <td className={`${subTextClass} p-2`}>{row.unemployment}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Button onClick={applyUploadedData} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  <Database className="h-4 w-4 mr-2" />
                  Apply to Main Dataset
                </Button>
              </div>
            )}

            {/* Quick Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={downloadSampleCSV}
                className={isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : 'border-slate-200 hover:bg-slate-100'}
              >
                <Download className="h-4 w-4 mr-2" />
                Download Sample CSV
              </Button>
              <Button
                variant="outline"
                onClick={downloadCurrentData}
                className={isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : 'border-slate-200 hover:bg-slate-100'}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Current Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Upload History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Upload History</CardTitle>
            <CardDescription className={subTextClass}>Previously uploaded datasets</CardDescription>
          </CardHeader>
          <CardContent>
            {uploadedDatasets.length === 0 ? (
              <div className="text-center py-8">
                <FileText className={`h-12 w-12 mx-auto mb-3 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`} />
                <p className={subTextClass}>No datasets uploaded yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {uploadedDatasets.map((dataset, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${isDarkMode ? 'border-white/10 bg-slate-900/30' : 'border-slate-200 bg-slate-50'}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className={`h-4 w-4 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                          <span className={textClass}>{dataset.name}</span>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
                            {dataset.records} records
                          </Badge>
                          <Badge variant="outline" className={isDarkMode ? 'border-white/20 text-white/70' : 'border-slate-300 text-slate-600'}>
                            {dataset.countries.length} countries
                          </Badge>
                        </div>
                      </div>
                      <p className={`${subTextClass} text-xs`}>
                        {new Date(dataset.uploadDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Data Format Guide */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>CSV Format Guide</CardTitle>
            <CardDescription className={subTextClass}>Required column structure</CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50'} font-mono text-sm`}>
              <p className={isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}>year,country,gdp,inflation,unemployment</p>
              <p className={subTextClass}>2024,United States,2.8,2.9,3.8</p>
              <p className={subTextClass}>2024,China,4.8,0.7,4.0</p>
              <p className={subTextClass}>2023,United States,2.5,4.1,3.7</p>
            </div>
            <ul className={`mt-4 space-y-2 text-sm ${subTextClass}`}>
              <li>• <strong className={textClass}>year</strong>: Four-digit year (e.g., 2024)</li>
              <li>• <strong className={textClass}>country</strong>: Country name (e.g., United States)</li>
              <li>• <strong className={textClass}>gdp</strong>: GDP growth rate as percentage (e.g., 2.8)</li>
              <li>• <strong className={textClass}>inflation</strong>: Inflation rate as percentage (e.g., 2.9)</li>
              <li>• <strong className={textClass}>unemployment</strong>: Unemployment rate as percentage (e.g., 3.8)</li>
            </ul>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
