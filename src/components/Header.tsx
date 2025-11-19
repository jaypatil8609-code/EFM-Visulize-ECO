import { Moon, Sun, Bell, User, Download } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "./ui/button";

interface HeaderProps {
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
}

export function Header({ isDarkMode, setIsDarkMode }: HeaderProps) {
  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`${isDarkMode ? 'bg-slate-900/50' : 'bg-white/50'} backdrop-blur-xl border-b ${isDarkMode ? 'border-white/10' : 'border-slate-200'} px-6 py-4`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{currentDate}</p>
          <h1 className={`${isDarkMode ? 'text-white' : 'text-slate-900'} mt-1`}>Welcome back, Analyst</h1>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`rounded-full ${isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : 'border-slate-200 text-slate-700 hover:bg-slate-100'}`}
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          <Button
            variant="outline"
            size="icon"
            className={`rounded-full ${isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : 'border-slate-200 text-slate-700 hover:bg-slate-100'}`}
          >
            <Bell className="h-5 w-5" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className={`rounded-full ${isDarkMode ? 'border-white/10 text-white hover:bg-white/10' : 'border-slate-200 text-slate-700 hover:bg-slate-100'}`}
          >
            <User className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </motion.header>
  );
}
