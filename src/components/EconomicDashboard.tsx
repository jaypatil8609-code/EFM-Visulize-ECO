import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { TrendingUp, TrendingDown, DollarSign, Users, Activity, BarChart3, PieChart as PieChartIcon, Globe } from "lucide-react";
import { motion } from "motion/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";

// Mock economic data
const gdpGrowthData = [
  { year: '2015', growth: 2.9, gdp: 18120 },
  { year: '2016', growth: 1.6, gdp: 18620 },
  { year: '2017', growth: 2.3, gdp: 19490 },
  { year: '2018', growth: 3.0, gdp: 20580 },
  { year: '2019', growth: 2.2, gdp: 21380 },
  { year: '2020', growth: -3.4, gdp: 20890 },
  { year: '2021', growth: 5.9, gdp: 23000 },
  { year: '2022', growth: 2.1, gdp: 25460 },
  { year: '2023', growth: 2.5, gdp: 27360 },
  { year: '2024', growth: 2.8, gdp: 29130 },
];

const economicIndicators = [
  { year: '2015', unemployment: 5.3, inflation: 0.1, interestRate: 0.5 },
  { year: '2016', unemployment: 4.9, inflation: 1.3, interestRate: 0.6 },
  { year: '2017', unemployment: 4.4, inflation: 2.1, interestRate: 1.2 },
  { year: '2018', unemployment: 3.9, inflation: 2.4, interestRate: 2.4 },
  { year: '2019', unemployment: 3.7, inflation: 1.8, interestRate: 2.2 },
  { year: '2020', unemployment: 8.1, inflation: 1.2, interestRate: 0.4 },
  { year: '2021', unemployment: 5.4, inflation: 4.7, interestRate: 0.2 },
  { year: '2022', unemployment: 3.6, inflation: 8.0, interestRate: 4.3 },
  { year: '2023', unemployment: 3.7, inflation: 4.1, interestRate: 5.3 },
  { year: '2024', unemployment: 3.8, inflation: 2.9, interestRate: 4.8 },
];

const quarterlyData = [
  { quarter: 'Q1 23', growth: 2.2 },
  { quarter: 'Q2 23', growth: 2.4 },
  { quarter: 'Q3 23', growth: 2.7 },
  { quarter: 'Q4 23', growth: 2.6 },
  { quarter: 'Q1 24', growth: 2.5 },
  { quarter: 'Q2 24', growth: 2.8 },
  { quarter: 'Q3 24', growth: 3.0 },
  { quarter: 'Q4 24', growth: 2.9 },
];

const sectorData = [
  { name: 'Technology', value: 28, color: '#3b82f6' },
  { name: 'Finance', value: 22, color: '#8b5cf6' },
  { name: 'Manufacturing', value: 18, color: '#10b981' },
  { name: 'Services', value: 16, color: '#f59e0b' },
  { name: 'Energy', value: 10, color: '#ef4444' },
  { name: 'Other', value: 6, color: '#6b7280' },
];

const regionalGrowth = [
  { region: 'North America', growth: 2.8, investment: 450 },
  { region: 'Europe', growth: 1.9, investment: 380 },
  { region: 'Asia Pacific', growth: 4.5, investment: 520 },
  { region: 'Latin America', growth: 2.1, investment: 180 },
  { region: 'Middle East', growth: 3.2, investment: 220 },
  { region: 'Africa', growth: 3.8, investment: 150 },
];

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: React.ReactNode;
  gradient: string;
  delay: number;
}

function MetricCard({ title, value, change, trend, icon, gradient, delay }: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      <Card className={`relative overflow-hidden border-0 bg-gradient-to-br ${gradient} backdrop-blur-xl`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12" />
        
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
          <CardTitle className="text-sm text-white/90">{title}</CardTitle>
          <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
            {icon}
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="text-3xl text-white">{value}</div>
          <div className="flex items-center gap-2 mt-2">
            {trend === 'up' ? (
              <TrendingUp className="h-4 w-4 text-green-300" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-300" />
            )}
            <span className="text-xs text-white/80">{change}</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function EconomicDashboard() {
  const latestGrowth = gdpGrowthData[gdpGrowthData.length - 1].growth;
  const latestUnemployment = economicIndicators[economicIndicators.length - 1].unemployment;
  const latestInflation = economicIndicators[economicIndicators.length - 1].inflation;
  const latestGDP = gdpGrowthData[gdpGrowthData.length - 1].gdp;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-lg p-3 shadow-2xl">
          <p className="text-white/70 text-sm mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-white" style={{ color: entry.color }}>
              {entry.name}: <span className="font-semibold">{entry.value}{entry.unit || '%'}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="container mx-auto p-6 space-y-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/50">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-white mb-1">Economic Growth Analytics</h1>
              <p className="text-blue-200/80">Real-time insights into global economic trends and performance metrics</p>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">Live Data</Badge>
            <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">2015-2024</Badge>
            <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">Global Markets</Badge>
          </div>
        </motion.div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="GDP Growth Rate"
            value={`${latestGrowth}%`}
            change="+0.3% from last year"
            trend="up"
            icon={<TrendingUp className="h-5 w-5 text-white" />}
            gradient="from-emerald-600 to-emerald-700"
            delay={0.1}
          />
          <MetricCard
            title="Total GDP"
            value={`$${latestGDP}B`}
            change="+6.5% YoY growth"
            trend="up"
            icon={<DollarSign className="h-5 w-5 text-white" />}
            gradient="from-blue-600 to-blue-700"
            delay={0.2}
          />
          <MetricCard
            title="Unemployment"
            value={`${latestUnemployment}%`}
            change="+0.1% from last year"
            trend="down"
            icon={<Users className="h-5 w-5 text-white" />}
            gradient="from-orange-600 to-orange-700"
            delay={0.3}
          />
          <MetricCard
            title="Inflation Rate"
            value={`${latestInflation}%`}
            change="-1.2% from last year"
            trend="down"
            icon={<Activity className="h-5 w-5 text-white" />}
            gradient="from-purple-600 to-purple-700"
            delay={0.4}
          />
        </div>

        {/* Main Charts Section */}
        <Tabs defaultValue="growth" className="space-y-6">
          <TabsList className="bg-slate-800/50 border border-white/10 backdrop-blur-xl p-1">
            <TabsTrigger value="growth" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white">
              Growth Trends
            </TabsTrigger>
            <TabsTrigger value="indicators" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white">
              Economic Indicators
            </TabsTrigger>
            <TabsTrigger value="regional" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white">
              Regional Analysis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="growth" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* GDP Growth Rate Chart */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Card className="border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-white">GDP Growth Rate</CardTitle>
                        <CardDescription className="text-blue-200/60">Annual percentage change</CardDescription>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={gdpGrowthData}>
                        <defs>
                          <linearGradient id="growthGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                        <XAxis dataKey="year" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip content={<CustomTooltip />} />
                        <Area 
                          type="monotone" 
                          dataKey="growth" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          fill="url(#growthGradient)"
                          name="Growth Rate"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Total GDP Chart */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card className="border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-white">Total GDP</CardTitle>
                        <CardDescription className="text-blue-200/60">Billion USD</CardDescription>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                        <DollarSign className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={gdpGrowthData}>
                        <defs>
                          <linearGradient id="gdpGradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#10b981" />
                            <stop offset="100%" stopColor="#06b6d4" />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                        <XAxis dataKey="year" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip content={<CustomTooltip />} />
                        <Line 
                          type="monotone" 
                          dataKey="gdp" 
                          stroke="url(#gdpGradient)"
                          strokeWidth={3}
                          dot={{ fill: '#10b981', r: 5, strokeWidth: 2, stroke: '#fff' }}
                          name="GDP"
                          unit="B"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Quarterly Growth */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-white">Quarterly Performance</CardTitle>
                      <CardDescription className="text-blue-200/60">Last 8 quarters growth rate</CardDescription>
                    </div>
                    <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center">
                      <BarChart3 className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={quarterlyData}>
                      <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8b5cf6" />
                          <stop offset="100%" stopColor="#3b82f6" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="quarter" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar 
                        dataKey="growth" 
                        fill="url(#barGradient)"
                        name="Quarterly Growth"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="indicators" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Multi-line Indicators Chart */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="lg:col-span-2"
              >
                <Card className="border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-white">Key Economic Indicators</CardTitle>
                        <CardDescription className="text-blue-200/60">Comparative trend analysis</CardDescription>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-orange-500 to-pink-600 flex items-center justify-center">
                        <Activity className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <LineChart data={economicIndicators}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                        <XAxis dataKey="year" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend 
                          wrapperStyle={{ paddingTop: '20px' }}
                          iconType="circle"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="unemployment" 
                          stroke="#f59e0b" 
                          strokeWidth={3}
                          dot={{ fill: '#f59e0b', r: 4 }}
                          name="Unemployment"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="inflation" 
                          stroke="#ef4444" 
                          strokeWidth={3}
                          dot={{ fill: '#ef4444', r: 4 }}
                          name="Inflation"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="interestRate" 
                          stroke="#8b5cf6" 
                          strokeWidth={3}
                          dot={{ fill: '#8b5cf6', r: 4 }}
                          name="Interest Rate"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Sector Distribution Pie Chart */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card className="border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-white">Sector Distribution</CardTitle>
                        <CardDescription className="text-blue-200/60">GDP by sector</CardDescription>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                        <PieChartIcon className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={sectorData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {sectorData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 space-y-2">
                      {sectorData.map((sector, index) => (
                        <div key={index} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: sector.color }} />
                            <span className="text-white/70">{sector.name}</span>
                          </div>
                          <span className="text-white">{sector.value}%</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="regional" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-white">Regional Growth Analysis</CardTitle>
                      <CardDescription className="text-blue-200/60">Growth rates and investment by region</CardDescription>
                    </div>
                    <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-rose-500 to-orange-600 flex items-center justify-center">
                      <Globe className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={regionalGrowth} layout="vertical">
                      <defs>
                        <linearGradient id="growthBar" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#ec4899" />
                          <stop offset="100%" stopColor="#f59e0b" />
                        </linearGradient>
                        <linearGradient id="investmentBar" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#3b82f6" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis type="number" stroke="#94a3b8" />
                      <YAxis dataKey="region" type="category" stroke="#94a3b8" width={120} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Bar 
                        dataKey="growth" 
                        fill="url(#growthBar)" 
                        name="Growth Rate (%)"
                        radius={[0, 8, 8, 0]}
                      />
                      <Bar 
                        dataKey="investment" 
                        fill="url(#investmentBar)" 
                        name="Investment (B$)"
                        radius={[0, 8, 8, 0]}
                        unit="B"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Regional Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {regionalGrowth.map((region, index) => (
                <motion.div
                  key={region.region}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Card className="border-0 bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-xl border-white/10 hover:border-white/20 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/10">
                    <CardHeader>
                      <CardTitle className="text-white text-sm">{region.region}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-white/60 text-sm">Growth Rate</span>
                        <span className="text-white text-lg">{region.growth}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-white/60 text-sm">Investment</span>
                        <span className="text-white text-lg">${region.investment}B</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
