import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { toISODate } from "@/lib/date";
import DailyDigestFromDb from "./DailyDigestFromDb";

const DailyDigest = () => {
  const { selectedDate } = useAppStore();
  const isoDate = toISODate(selectedDate);

  return (
    <div className="space-y-8">
      {/* Daily Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-hero mb-4">
          <Sparkles className="w-7 h-7 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-1">Daily Digest</h1>
        <p className="text-muted-foreground mb-6">
          {selectedDate.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric'
          })}
        </p>

        <DailyDigestFromDb isoDate={isoDate} />
      </motion.div>
    </div>
  );
};

export default DailyDigest;
