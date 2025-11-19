import { motion } from "motion/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { DataQualityScore } from "./DataQualityScore";
import { TimelineMarkers } from "./TimelineMarkers";
import { CorrelationMatrix } from "./CorrelationMatrix";
import { ScenarioSimulator } from "./ScenarioSimulator";
import { CountryCluster } from "./CountryCluster";
import { ExportTools } from "./ExportTools";
import { useEconomicData } from "../context/EconomicDataContext";

interface AdvancedAnalyticsProps {
  isDarkMode: boolean;
}

export function AdvancedAnalytics({ isDarkMode }: AdvancedAnalyticsProps) {
  const { timelineEvents, setTimelineEvents } = useEconomicData();

  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className={`${textClass} mb-2`}>Advanced Analytics</h2>
        <p className={subTextClass}>
          Deep dive into data quality, correlations, scenarios, and patterns
        </p>
      </motion.div>

      {/* Tabs for different analytics */}
      <Tabs defaultValue="quality" className="space-y-6">
        <TabsList className={`${isDarkMode ? 'bg-slate-800/50 border border-white/10' : 'bg-slate-100'} p-1`}>
          <TabsTrigger 
            value="quality"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white"
          >
            Data Quality
          </TabsTrigger>
          <TabsTrigger 
            value="correlations"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white"
          >
            Correlations
          </TabsTrigger>
          <TabsTrigger 
            value="timeline"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white"
          >
            Timeline Events
          </TabsTrigger>
          <TabsTrigger 
            value="scenarios"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white"
          >
            Scenarios
          </TabsTrigger>
          <TabsTrigger 
            value="clustering"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white"
          >
            Clustering
          </TabsTrigger>
          <TabsTrigger 
            value="export"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white"
          >
            Export
          </TabsTrigger>
        </TabsList>

        <TabsContent value="quality">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <DataQualityScore isDarkMode={isDarkMode} />
          </motion.div>
        </TabsContent>

        <TabsContent value="correlations">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <CorrelationMatrix isDarkMode={isDarkMode} />
          </motion.div>
        </TabsContent>

        <TabsContent value="timeline">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <TimelineMarkers 
              isDarkMode={isDarkMode}
              events={timelineEvents}
              onEventsChange={setTimelineEvents}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="scenarios">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <ScenarioSimulator isDarkMode={isDarkMode} />
          </motion.div>
        </TabsContent>

        <TabsContent value="clustering">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <CountryCluster isDarkMode={isDarkMode} />
          </motion.div>
        </TabsContent>

        <TabsContent value="export">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <ExportTools isDarkMode={isDarkMode} />
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
