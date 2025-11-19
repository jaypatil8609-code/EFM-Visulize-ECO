import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Plus, X, Calendar, AlertTriangle, TrendingUp, Zap, Globe } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export interface TimelineEvent {
  id: string;
  year: number;
  title: string;
  description: string;
  type: "policy" | "pandemic" | "war" | "crisis" | "reform" | "other";
  color: string;
  icon: string;
}

interface TimelineMarkersProps {
  isDarkMode: boolean;
  events: TimelineEvent[];
  onEventsChange: (events: TimelineEvent[]) => void;
}

const eventTypes = [
  { value: "policy", label: "Policy Reform", color: "#3b82f6", icon: "📋" },
  { value: "pandemic", label: "Pandemic", color: "#ef4444", icon: "🦠" },
  { value: "war", label: "War/Conflict", color: "#dc2626", icon: "⚔️" },
  { value: "crisis", label: "Economic Crisis", color: "#f59e0b", icon: "📉" },
  { value: "reform", label: "Market Reform", color: "#10b981", icon: "📈" },
  { value: "other", label: "Other Event", color: "#8b5cf6", icon: "📍" },
];

export function TimelineMarkers({ isDarkMode, events, onEventsChange }: TimelineMarkersProps) {
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    year: new Date().getFullYear(),
    title: "",
    description: "",
    type: "other" as TimelineEvent["type"],
  });

  const cardClass = isDarkMode 
    ? "border-0 bg-slate-800/40 backdrop-blur-xl border-white/10 shadow-2xl" 
    : "border bg-white/80 backdrop-blur-xl shadow-lg";
  
  const textClass = isDarkMode ? "text-white" : "text-slate-900";
  const subTextClass = isDarkMode ? "text-blue-200/60" : "text-slate-600";

  const addEvent = () => {
    if (!newEvent.title || !newEvent.year) return;

    const eventType = eventTypes.find(t => t.value === newEvent.type)!;
    const event: TimelineEvent = {
      id: Date.now().toString(),
      ...newEvent,
      color: eventType.color,
      icon: eventType.icon,
    };

    onEventsChange([...events, event]);
    setNewEvent({
      year: new Date().getFullYear(),
      title: "",
      description: "",
      type: "other",
    });
    setIsAddingEvent(false);
  };

  const removeEvent = (id: string) => {
    onEventsChange(events.filter(e => e.id !== id));
  };

  const getEventIcon = (type: string) => {
    const eventType = eventTypes.find(t => t.value === type);
    return eventType?.icon || "📍";
  };

  // Pre-defined historical events
  const addPresetEvent = (preset: "pandemic" | "2008crisis" | "brexit" | "ukraine") => {
    const presets: Record<string, Omit<TimelineEvent, "id">> = {
      pandemic: {
        year: 2020,
        title: "COVID-19 Pandemic",
        description: "Global pandemic causing unprecedented economic disruption and lockdowns worldwide",
        type: "pandemic",
        color: "#ef4444",
        icon: "🦠"
      },
      "2008crisis": {
        year: 2008,
        title: "Global Financial Crisis",
        description: "Housing market collapse triggering worldwide recession and banking crisis",
        type: "crisis",
        color: "#f59e0b",
        icon: "📉"
      },
      brexit: {
        year: 2016,
        title: "Brexit Referendum",
        description: "UK votes to leave European Union, creating economic uncertainty",
        type: "policy",
        color: "#3b82f6",
        icon: "📋"
      },
      ukraine: {
        year: 2022,
        title: "Ukraine Conflict",
        description: "Geopolitical crisis affecting global energy markets and supply chains",
        type: "war",
        color: "#dc2626",
        icon: "⚔️"
      }
    };

    const presetEvent = presets[preset];
    if (!events.some(e => e.year === presetEvent.year && e.title === presetEvent.title)) {
      onEventsChange([...events, { ...presetEvent, id: Date.now().toString() }]);
    }
  };

  return (
    <Card className={cardClass}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className={textClass}>Timeline Events</CardTitle>
            <CardDescription className={subTextClass}>
              Pin important events to your economic charts
            </CardDescription>
          </div>
          <Dialog open={isAddingEvent} onOpenChange={setIsAddingEvent}>
            <DialogTrigger asChild>
              <Button 
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Event
              </Button>
            </DialogTrigger>
            <DialogContent className={isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white'}>
              <DialogHeader>
                <DialogTitle className={textClass}>Add Timeline Event</DialogTitle>
                <DialogDescription className={subTextClass}>
                  Mark an important event that affected economic performance
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label className={textClass}>Year</Label>
                  <Input
                    type="number"
                    value={newEvent.year}
                    onChange={(e) => setNewEvent({ ...newEvent, year: parseInt(e.target.value) })}
                    className={`mt-2 ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white'}`}
                    min={1900}
                    max={2100}
                  />
                </div>
                <div>
                  <Label className={textClass}>Event Type</Label>
                  <Select value={newEvent.type} onValueChange={(value: any) => setNewEvent({ ...newEvent, type: value })}>
                    <SelectTrigger className={`mt-2 ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white'}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {eventTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.icon} {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className={textClass}>Event Title</Label>
                  <Input
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    className={`mt-2 ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white'}`}
                    placeholder="e.g., Tax Reform Act"
                  />
                </div>
                <div>
                  <Label className={textClass}>Description (Optional)</Label>
                  <Textarea
                    value={newEvent.description}
                    onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                    className={`mt-2 ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white'}`}
                    placeholder="Brief description of the event and its economic impact..."
                    rows={3}
                  />
                </div>
                <Button 
                  onClick={addEvent}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  disabled={!newEvent.title || !newEvent.year}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Event
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Add Presets */}
        <div>
          <Label className={`text-sm ${textClass} mb-2 block`}>Quick Add Historical Events</Label>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => addPresetEvent("pandemic")}
              className={isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : ''}
            >
              🦠 COVID-19
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => addPresetEvent("2008crisis")}
              className={isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : ''}
            >
              📉 2008 Crisis
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => addPresetEvent("brexit")}
              className={isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : ''}
            >
              📋 Brexit
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => addPresetEvent("ukraine")}
              className={isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : ''}
            >
              ⚔️ Ukraine War
            </Button>
          </div>
        </div>

        {/* Events List */}
        <div className="space-y-2">
          {events.length === 0 ? (
            <div className={`text-center py-8 ${subTextClass}`}>
              <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No events added yet</p>
              <p className="text-xs mt-1">Add events to see them marked on your charts</p>
            </div>
          ) : (
            events
              .sort((a, b) => b.year - a.year)
              .map(event => (
                <div
                  key={event.id}
                  className={`p-3 rounded-lg border ${isDarkMode ? 'bg-slate-900/30 border-white/10' : 'bg-slate-50 border-slate-200'} hover:border-blue-500/50 transition-colors`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{event.icon}</span>
                        <span className={textClass}>{event.title}</span>
                        <Badge 
                          variant="outline" 
                          className="text-xs"
                          style={{ borderColor: event.color, color: event.color }}
                        >
                          {event.year}
                        </Badge>
                      </div>
                      {event.description && (
                        <p className={`text-sm ${subTextClass} ml-7`}>{event.description}</p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeEvent(event.id)}
                      className={`ml-2 ${isDarkMode ? 'hover:bg-red-500/20 text-red-400' : 'hover:bg-red-50 text-red-600'}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
          )}
        </div>

        {events.length > 0 && (
          <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
            <p className={`text-xs ${isDarkMode ? 'text-blue-300' : 'text-blue-700'}`}>
              💡 These events will appear as reference lines on your charts in the Visualization panel
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
