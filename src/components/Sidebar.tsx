import { LayoutDashboard, LineChart, TrendingUp, Upload, Lightbulb, BarChart3, Globe, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  isDarkMode: boolean;
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "visualization", label: "Visualizations", icon: LineChart },
  { id: "forecasting", label: "Forecasting", icon: TrendingUp },
  { id: "upload", label: "Upload Data", icon: Upload },
  { id: "worldbank", label: "World Bank API", icon: Globe },
  { id: "analytics", label: "Advanced Analytics", icon: Sparkles },
  { id: "insights", label: "Insights", icon: Lightbulb },
];

export function Sidebar({ activeView, setActiveView, isDarkMode }: SidebarProps) {
  return (
    <motion.aside
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className={`w-64 min-h-screen ${isDarkMode ? 'bg-slate-900/50' : 'bg-white/50'} backdrop-blur-xl border-r ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}
    >
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/50">
            <BarChart3 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className={`${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Economic</h2>
            <p className={`text-xs ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>Growth Analyzer</p>
          </div>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <motion.button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? `bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg ${isDarkMode ? 'shadow-blue-500/50' : 'shadow-blue-500/30'}`
                    : `${isDarkMode ? 'text-slate-300 hover:bg-slate-800/50' : 'text-slate-700 hover:bg-slate-100'}`
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </motion.button>
            );
          })}
        </nav>

        <div className={`mt-8 p-4 rounded-lg ${isDarkMode ? 'bg-gradient-to-br from-blue-900/30 to-purple-900/30 border border-blue-500/20' : 'bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200'}`}>
          <p className={`text-xs ${isDarkMode ? 'text-blue-200' : 'text-blue-900'} mb-2`}>💡 Pro Tip</p>
          <p className={`text-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
            Upload your own CSV data or use the World Bank API integration for real-time data.
          </p>
        </div>
      </div>
    </motion.aside>
  );
}
