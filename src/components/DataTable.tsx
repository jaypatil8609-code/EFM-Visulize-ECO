import { useState } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Search, Filter, SortAsc, SortDesc, Edit, Trash2, CheckCircle, AlertCircle } from "lucide-react";
import { useEconomicData } from "../context/EconomicDataContext";

interface DataTableProps {
  isDarkMode: boolean;
}

export function DataTable({ isDarkMode }: DataTableProps) {
  const { data, setData, availableCountries } = useEconomicData();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"year" | "country" | "gdp" | "inflation" | "unemployment">("year");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [filterCountry, setFilterCountry] = useState<string>("all");
  const [editingRow, setEditingRow] = useState<number | null>(null);
  const [editData, setEditData] = useState<any>({});

  const cardClass = isDarkMode
    ? "border-0 bg-black/40 backdrop-blur-xl border-white/10 shadow-2xl"
    : "border bg-black/80 backdrop-blur-xl shadow-lg";

  const textClass = isDarkMode ? "text-white" : "text-white";
  const subTextClass = isDarkMode ? "text-gray-300" : "text-gray-300";

  // Filter and sort data
  const filteredData = data
    .filter(row => {
      const matchesSearch = searchTerm === "" ||
        row.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.year.toString().includes(searchTerm);
      const matchesCountry = filterCountry === "all" || row.country === filterCountry;
      return matchesSearch && matchesCountry;
    })
    .sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];

      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

  const handleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const handleEdit = (index: number) => {
    const originalIndex = data.findIndex(d => d === filteredData[index]);
    setEditingRow(originalIndex);
    setEditData({ ...data[originalIndex] });
  };

  const handleSave = () => {
    if (editingRow !== null) {
      const newData = [...data];
      newData[editingRow] = editData;
      setData(newData);
      setEditingRow(null);
      setEditData({});
    }
  };

  const handleDelete = (index: number) => {
    const originalIndex = data.findIndex(d => d === filteredData[index]);
    const newData = data.filter((_, i) => i !== originalIndex);
    setData(newData);
  };

  const handleCancel = () => {
    setEditingRow(null);
    setEditData({});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className={`${textClass} mb-2`}>Data Table</h2>
        <p className={subTextClass}>View, edit, and manage your economic data</p>
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Table Controls</CardTitle>
            <CardDescription className={subTextClass}>Filter, search, and sort your data</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div>
                <Label className={textClass}>Search</Label>
                <div className="relative mt-2">
                  <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                  <input
                    type="text"
                    placeholder="Search by country or year..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-md border ${isDarkMode ? 'bg-slate-900/50 border-white/10 text-white placeholder-gray-400' : 'bg-white border-slate-200 text-slate-900 placeholder-gray-500'} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  />
                </div>
              </div>

              {/* Country Filter */}
              <div>
                <Label className={textClass}>Filter by Country</Label>
                <Select value={filterCountry} onValueChange={setFilterCountry}>
                  <SelectTrigger className={`mt-2 ${isDarkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200'}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Countries</SelectItem>
                    {availableCountries.map(country => (
                      <SelectItem key={country} value={country}>{country}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sort */}
              <div>
                <Label className={textClass}>Sort by</Label>
                <Select value={sortBy} onValueChange={(value: any) => handleSort(value)}>
                  <SelectTrigger className={`mt-2 ${isDarkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200'}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="year">Year</SelectItem>
                    <SelectItem value="country">Country</SelectItem>
                    <SelectItem value="gdp">GDP Growth</SelectItem>
                    <SelectItem value="inflation">Inflation</SelectItem>
                    <SelectItem value="unemployment">Unemployment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Sort Order Toggle */}
            <div className="mt-4 flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                className={isDarkMode ? 'border-white/10 text-white hover:bg-white/5' : 'border-slate-200 text-slate-900 hover:bg-slate-50'}
              >
                {sortOrder === "asc" ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />}
                {sortOrder === "asc" ? "Ascending" : "Descending"}
              </Button>
              <Badge className={isDarkMode ? "bg-blue-500/20 text-blue-300 border-blue-500/30" : "bg-blue-100 text-blue-700 border-blue-300"}>
                {filteredData.length} of {data.length} records
              </Badge>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Data Table */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className={textClass}>Economic Data</CardTitle>
            <CardDescription className={subTextClass}>
              {filteredData.length} records displayed
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredData.length === 0 ? (
              <Alert className={`${isDarkMode ? 'bg-yellow-900/20 border-yellow-500/30' : 'bg-yellow-50 border-yellow-200'}`}>
                <AlertCircle className="h-4 w-4 text-yellow-500" />
                <AlertDescription className={isDarkMode ? 'text-yellow-300' : 'text-yellow-700'}>
                  No data matches your current filters. Try adjusting your search or filter criteria.
                </AlertDescription>
              </Alert>
            ) : (
              <div className={`max-h-96 overflow-auto rounded-lg border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
                <Table>
                  <TableHeader className={`sticky top-0 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
                    <TableRow className={`border-b ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
                      <TableHead className={`${textClass} cursor-pointer hover:bg-white/5`} onClick={() => handleSort("year")}>
                        Year {sortBy === "year" && (sortOrder === "asc" ? "↑" : "↓")}
                      </TableHead>
                      <TableHead className={`${textClass} cursor-pointer hover:bg-white/5`} onClick={() => handleSort("country")}>
                        Country {sortBy === "country" && (sortOrder === "asc" ? "↑" : "↓")}
                      </TableHead>
                      <TableHead className={`${textClass} cursor-pointer hover:bg-white/5`} onClick={() => handleSort("gdp")}>
                        GDP Growth {sortBy === "gdp" && (sortOrder === "asc" ? "↑" : "↓")}
                      </TableHead>
                      <TableHead className={`${textClass} cursor-pointer hover:bg-white/5`} onClick={() => handleSort("inflation")}>
                        Inflation {sortBy === "inflation" && (sortOrder === "asc" ? "↑" : "↓")}
                      </TableHead>
                      <TableHead className={`${textClass} cursor-pointer hover:bg-white/5`} onClick={() => handleSort("unemployment")}>
                        Unemployment {sortBy === "unemployment" && (sortOrder === "asc" ? "↑" : "↓")}
                      </TableHead>
                      <TableHead className={textClass}>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.map((row, index) => (
                      <TableRow key={`${row.country}-${row.year}`} className={`border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                        <TableCell className={textClass}>
                          {editingRow === data.findIndex(d => d === row) ? (
                            <input
                              type="number"
                              value={editData.year || ""}
                              onChange={(e) => setEditData({ ...editData, year: parseInt(e.target.value) })}
                              className={`w-full p-1 rounded ${isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'} border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}
                            />
                          ) : (
                            row.year
                          )}
                        </TableCell>
                        <TableCell className={textClass}>
                          {editingRow === data.findIndex(d => d === row) ? (
                            <select
                              value={editData.country || ""}
                              onChange={(e) => setEditData({ ...editData, country: e.target.value })}
                              className={`w-full p-1 rounded ${isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'} border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}
                            >
                              {availableCountries.map(country => (
                                <option key={country} value={country}>{country}</option>
                              ))}
                            </select>
                          ) : (
                            row.country
                          )}
                        </TableCell>
                        <TableCell className={textClass}>
                          {editingRow === data.findIndex(d => d === row) ? (
                            <input
                              type="number"
                              step="0.01"
                              value={editData.gdp || ""}
                              onChange={(e) => setEditData({ ...editData, gdp: parseFloat(e.target.value) })}
                              className={`w-full p-1 rounded ${isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'} border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}
                            />
                          ) : (
                            `${row.gdp}%`
                          )}
                        </TableCell>
                        <TableCell className={textClass}>
                          {editingRow === data.findIndex(d => d === row) ? (
                            <input
                              type="number"
                              step="0.01"
                              value={editData.inflation || ""}
                              onChange={(e) => setEditData({ ...editData, inflation: parseFloat(e.target.value) })}
                              className={`w-full p-1 rounded ${isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'} border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}
                            />
                          ) : (
                            `${row.inflation}%`
                          )}
                        </TableCell>
                        <TableCell className={textClass}>
                          {editingRow === data.findIndex(d => d === row) ? (
                            <input
                              type="number"
                              step="0.01"
                              value={editData.unemployment || ""}
                              onChange={(e) => setEditData({ ...editData, unemployment: parseFloat(e.target.value) })}
                              className={`w-full p-1 rounded ${isDarkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'} border ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}
                            />
                          ) : (
                            `${row.unemployment}%`
                          )}
                        </TableCell>
                        <TableCell>
                          {editingRow === data.findIndex(d => d === row) ? (
                            <div className="flex gap-2">
                              <Button size="sm" onClick={handleSave} className="bg-green-600 hover:bg-green-700">
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={handleCancel} className={isDarkMode ? 'border-white/10 text-white hover:bg-white/5' : 'border-slate-200 text-slate-900 hover:bg-slate-50'}>
                                <AlertCircle className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => handleEdit(index)} className={isDarkMode ? 'border-white/10 text-white hover:bg-white/5' : 'border-slate-200 text-slate-900 hover:bg-slate-50'}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDelete(index)} className="border-red-500/30 text-red-500 hover:bg-red-500/10">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
