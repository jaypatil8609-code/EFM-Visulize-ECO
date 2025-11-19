import { useState } from "react";
import { EconomicDataProvider } from "./context/EconomicDataContext";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { Dashboard } from "./components/Dashboard";
import { VisualizationPanel } from "./components/VisualizationPanel";
import { ForecastingSection } from "./components/ForecastingSection";
import { DataUpload } from "./components/DataUpload";
import { WorldBankIntegration } from "./components/WorldBankIntegration";
import { AdvancedAnalytics } from "./components/AdvancedAnalytics";
import { InsightsGenerator } from "./components/InsightsGenerator";
import { Toaster } from "./components/ui/sonner";

export default function App() {
  const [activeView, setActiveView] = useState<string>("dashboard");
  const [isDarkMode, setIsDarkMode] = useState(true);

  return (
    <EconomicDataProvider>
      <div className={`min-h-screen ${isDarkMode ? 'bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100'}`}>
        {/* Animated background elements */}
        {isDarkMode && (
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          </div>
        )}

        <div className="flex relative z-10">
          {/* Sidebar */}
          <Sidebar 
            activeView={activeView} 
            setActiveView={setActiveView} 
            isDarkMode={isDarkMode}
          />

          {/* Main Content */}
          <div className="flex-1">
            {/* Header */}
            <Header isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />

            {/* Content Area */}
            <main className="p-6">
              {activeView === "dashboard" && <Dashboard isDarkMode={isDarkMode} />}
              {activeView === "visualization" && <VisualizationPanel isDarkMode={isDarkMode} />}
              {activeView === "forecasting" && <ForecastingSection isDarkMode={isDarkMode} />}
              {activeView === "upload" && <DataUpload isDarkMode={isDarkMode} />}
              {activeView === "worldbank" && <WorldBankIntegration isDarkMode={isDarkMode} />}
              {activeView === "analytics" && <AdvancedAnalytics isDarkMode={isDarkMode} />}
              {activeView === "insights" && <InsightsGenerator isDarkMode={isDarkMode} />}
            </main>
          </div>
        </div>

        {/* Toast Notifications */}
        <Toaster />
      </div>
    </EconomicDataProvider>
  );
}
