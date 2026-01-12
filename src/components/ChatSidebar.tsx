import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MessageSquare, Users, Search, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";
import { requireUserId, fetchChatList } from "@/lib/digestQueries";
import type { GroupSetting } from "@/lib/dbTypes";

const ChatSidebar = () => {
  const { selectedChatId, setSelectedChatId } = useAppStore();
  const [chats, setChats] = useState<GroupSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function loadChats() {
      try {
        setLoading(true);
        const userId = await requireUserId();
        const chatList = await fetchChatList(userId);
        setChats(chatList);
      } catch (error: any) {
        console.error("Failed to load chats:", error);
        setChats([]);
      } finally {
        setLoading(false);
      }
    }
    loadChats();
  }, []);

  const filteredChats = chats.filter(chat =>
    !searchQuery || (chat.group_name?.toLowerCase() || "").includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col bg-sidebar border-r border-sidebar-border">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <h2 className="font-semibold text-sidebar-foreground mb-1">Your Chats</h2>
        <p className="text-xs text-muted-foreground mb-3">Select a chat to view its summary</p>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-sidebar-accent rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-sidebar-ring placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="p-4 text-center text-sm text-muted-foreground">Loading chats...</div>
        ) : (
          <div className="space-y-1">
            {/* All Chats option */}
            <button
              onClick={() => setSelectedChatId(null)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left",
                selectedChatId === null
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "hover:bg-sidebar-accent/50 text-sidebar-foreground"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center",
                selectedChatId === null ? "gradient-hero" : "bg-primary/10"
              )}>
                <MessageSquare className={cn(
                  "w-5 h-5",
                  selectedChatId === null ? "text-primary-foreground" : "text-primary"
                )} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">All Chats</p>
                <p className="text-xs text-muted-foreground">Daily digest view</p>
              </div>
            </button>

            {/* Individual Chats */}
            {filteredChats.map((chat, index) => (
              <motion.button
                key={chat.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedChatId(chat.whatsapp_group_jid)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left group",
                  selectedChatId === chat.whatsapp_group_jid
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "hover:bg-sidebar-accent/50 text-sidebar-foreground"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center",
                  selectedChatId === chat.whatsapp_group_jid ? "gradient-hero" : "bg-primary/10"
                )}>
                  <Users className={cn(
                    "w-5 h-5",
                    selectedChatId === chat.whatsapp_group_jid ? "text-primary-foreground" : "text-primary"
                  )} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{chat.group_name ?? "Unnamed Chat"}</p>
                  <p className="text-xs text-muted-foreground">
                    {chat.priority === 'high' ? '⭐ High Priority' : 'Group'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(`https://wa.me/?text=Opening%20${encodeURIComponent(chat.group_name || 'chat')}`, '_blank');
                    }}
                    title="Open in WhatsApp"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              </motion.button>
            ))}

            {!loading && filteredChats.length === 0 && (
              <div className="p-4 text-center text-sm text-muted-foreground">
                {searchQuery ? "No chats found" : "No chats available"}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatSidebar;
