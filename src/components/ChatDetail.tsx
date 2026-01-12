import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { toISODate } from "@/lib/date";
import ChatSummaryFromDb from "./ChatSummaryFromDb";

const ChatDetail = () => {
  const { selectedChatId, setSelectedChatId, selectedDate } = useAppStore();

  if (!selectedChatId) return null;

  const isoDate = toISODate(selectedDate);

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSelectedChatId(null)}
          className="shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-semibold text-foreground">Chat Summary</h1>
      </motion.div>

      {/* Chat Summary from DB */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <ChatSummaryFromDb isoDate={isoDate} groupJid={selectedChatId} />
      </motion.div>
    </div>
  );
};

export default ChatDetail;
