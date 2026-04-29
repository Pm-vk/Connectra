"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/api-client";
import { useParams } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { UserAvatar } from "@/components/ui/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { ArrowLeftIcon, SendIcon, SparklesIcon, MessageCircleIcon, FileTextIcon, XIcon, Loader2Icon } from "lucide-react";
import Link from "next/link";
import { MotionDiv } from "@/components/ui/motion-div";

export default function ConversationPage() {
  const { matchId } = useParams() as { matchId: string };
  const [message, setMessage] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const queryClient = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: conversation, isLoading: isLoadingConv } = useQuery({
    queryKey: ["conversation", matchId],
    queryFn: async () => {
      const res = await client.api.matches[":matchId"].conversation.$get({
        param: { matchId },
      });
      if (!res.ok) throw new Error("Failed to fetch conversation");
      return res.json();
    },
  });

  const { data: messages, isLoading: isLoadingMessages } = useQuery({
    queryKey: ["messages", conversation?.id],
    queryFn: async () => {
      const res = await client.api.conversations[":conversationId"].messages.$get({
        param: { conversationId: conversation!.id },
      });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json();
    },
    enabled: !!conversation?.id,
    refetchInterval: 5000,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await client.api.conversations[":conversationId"].messages.$post({
        param: { conversationId: conversation!.id },
        json: { content },
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      setMessage("");
      queryClient.setQueryData(["messages", conversation?.id], (old: any) => [...(old || []), { id: Math.random().toString(), content: message, senderId: conversation?.currentUserId, createdAt: new Date().toISOString() }]);
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    },
  });

  const acceptMatchMutation = useMutation({
    mutationFn: async () => {
      const res = await client.api.matches[":matchId"].accept.$put({
        param: { matchId },
      });
      if (!res.ok) throw new Error("Failed to accept match");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Match accepted!");
      queryClient.invalidateQueries({ queryKey: ["conversation", matchId] });
    },
  });

  const { data: summary, isLoading: isLoadingSummary } = useQuery({
    queryKey: ["summary", conversation?.id],
    queryFn: async () => {
      const res = await client.api.conversations[":conversationId"].summary.$get({
        param: { conversationId: conversation!.id },
      });
      if (!res.ok) throw new Error("Failed to fetch summary");
      return res.json();
    },
    enabled: !!conversation?.id && showSummary,
  });

  const generateSummaryMutation = useMutation({
    mutationFn: async () => {
      const res = await client.api.conversations[":conversationId"].summarize.$post({
        param: { conversationId: conversation!.id },
      });
      if (!res.ok) throw new Error("Failed to generate summary");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Summary generated!");
      queryClient.invalidateQueries({ queryKey: ["summary", conversation?.id] });
    },
    onError: () => toast.error("Failed to generate summary"),
  });

  const prevMessagesRef = useRef<any[]>([]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    
    // Check for new messages to show toast notification
    if (messages && prevMessagesRef.current && messages.length > prevMessagesRef.current.length) {
      // Only toast if we already had messages (not initial load)
      if (prevMessagesRef.current.length > 0) {
        const newMessages = messages.slice(prevMessagesRef.current.length);
        const latestMsg = newMessages[newMessages.length - 1];
        
        if (latestMsg && latestMsg.senderId !== conversation?.currentUserId) {
          toast(`New pulse from ${conversation?.otherUser?.name}`, {
            description: latestMsg.content.length > 50 ? latestMsg.content.substring(0, 50) + "..." : latestMsg.content,
            icon: <MessageCircleIcon className="size-4 text-primary" />
          });
        }
      }
    }
    prevMessagesRef.current = messages || [];
  }, [messages, conversation?.currentUserId, conversation?.otherUser?.name]);

  if (isLoadingConv) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-primary flex items-center gap-2">
          <SparklesIcon className="animate-spin" />
          Establishing handshake...
        </div>
      </div>
    );
  }

  const isAccepted = conversation?.status === "accepted";
  const partner = conversation?.otherUser;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sendMessageMutation.isPending) return;
    sendMessageMutation.mutate(message);
  };

  return (
    <div className="page-wrapper max-w-4xl mx-auto h-[calc(100vh-10rem)] flex flex-col px-4">
      <MotionDiv 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex items-center gap-4 bg-card p-3 rounded-2xl border shadow-sm backdrop-blur-md"
      >
        <Link href="/chat">
          <Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary transition-colors">
            <ArrowLeftIcon className="size-5" />
          </Button>
        </Link>
        <UserAvatar 
          name={partner?.name || "User"} 
          imageUrl={partner?.imageUrl || undefined} 
          className="ring-2 ring-primary/20"
        />
        <div className="flex-1">
          <h1 className="font-bold text-lg group-hover:text-primary transition-colors">{partner?.name}</h1>
          <div className="flex items-center gap-2">
            <div className={`size-1.5 rounded-full ${isAccepted ? "bg-primary animate-pulse" : "bg-orange-500"}`} />
            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">{conversation?.status}</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
           <Button 
             variant="outline" 
             size="sm" 
             className="hero-button-outline border-primary/20 text-xs h-8 px-4 hover:bg-primary/10 transition-colors"
             onClick={() => setShowSummary(!showSummary)}
           >
             <FileTextIcon className="size-3 mr-2" />
             AI Summary
           </Button>
           <Button variant="outline" size="sm" className="hero-button-outline text-xs h-8 px-4">Schedule Call</Button>
        </div>
      </MotionDiv>

      <Card className="flex-1 overflow-hidden flex flex-col border shadow-lg relative bg-card">
        <CardContent 
          className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent mt-2" 
          ref={scrollRef}
        >
          {!isAccepted && (
            <MotionDiv 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-primary/5 p-8 rounded-3xl text-center space-y-6 border border-primary/20 my-8 shadow-inner"
            >
              <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto">
                <SparklesIcon className="size-8 text-primary animate-pulse" />
              </div>
              <div className="space-y-2">
                <h2 className="font-black text-2xl gradient-text">New Potential Found</h2>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto italic">
                  Systems indicate a high compatibility match with {partner?.name}. Initialize the connection?
                </p>
              </div>
              <Button 
                onClick={() => acceptMatchMutation.mutate()} 
                disabled={acceptMatchMutation.isPending}
                className="hero-button-primary bg-primary text-black font-bold h-12 px-10 text-base"
              >
                {acceptMatchMutation.isPending ? "Handshaking..." : "Initialize Connection"}
              </Button>
            </MotionDiv>
          )}

          {isAccepted && messages?.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-50">
              <MessageCircleIcon className="size-12 text-primary/30" />
              <p className="text-sm italic">Encrypted channel ready. Send the first pulse.</p>
            </div>
          )}

          {messages?.map((msg: any, idx: number) => {
            const isMe = msg.senderId === conversation?.currentUserId;
            return (
              <MotionDiv 
                key={msg.id} 
                initial={{ opacity: 0, x: isMe ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`flex ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div className={`group relative max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  isMe 
                  ? "bg-primary text-primary-foreground font-medium rounded-tr-none" 
                  : "bg-muted text-foreground rounded-tl-none border"
                }`}>
                  {msg.content}
                  <span className={`absolute bottom-[-18px] text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity ${isMe ? "right-0" : "left-0"}`}>
                    Delivered
                  </span>
                </div>
              </MotionDiv>
            );
          })}
        </CardContent>

        {isAccepted && (
          <CardFooter className="p-6 border-t bg-card/50 backdrop-blur-xl">
            <form onSubmit={handleSend} className="flex w-full gap-3">
              <Input
                placeholder="Synchronize thoughts..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={sendMessageMutation.isPending}
                className="bg-background border-input h-12 rounded-xl focus:ring-primary/50"
              />
              <Button 
                type="submit" 
                size="icon" 
                disabled={!message.trim() || sendMessageMutation.isPending}
                className="h-12 w-12 bg-primary text-primary-foreground hover:scale-105 transition-transform shrink-0"
              >
                <SendIcon className="size-5" />
              </Button>
            </form>
          </CardFooter>
        )}

        {showSummary && (
          <MotionDiv
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute right-0 top-0 bottom-0 w-80 bg-card/95 backdrop-blur-3xl border-l p-6 flex flex-col shadow-2xl z-10"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg flex items-center gap-2"><SparklesIcon className="size-4 text-primary" /> AI Summary</h3>
              <Button variant="ghost" size="icon" className="size-6 hover:bg-muted" onClick={() => setShowSummary(false)}>
                <XIcon className="size-4" />
              </Button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-6 text-sm pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
              {isLoadingSummary ? (
                <div className="flex items-center justify-center h-full"><Loader2Icon className="size-6 animate-spin text-primary/50" /></div>
              ) : summary ? (
                <>
                  <div className="space-y-2">
                    <p className="text-muted-foreground leading-relaxed">{summary.summary}</p>
                  </div>
                  {summary.keyPoints?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-primary text-xs uppercase tracking-wider">Key Insights</h4>
                      <ul className="space-y-2">
                        {summary.keyPoints.map((pt: string, i: number) => (
                          <li key={i} className="flex gap-2 text-muted-foreground"><div className="size-1.5 rounded-full bg-primary/50 mt-1.5 shrink-0"/> {pt}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {summary.actionItems?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-orange-400 text-xs uppercase tracking-wider">Action Items</h4>
                      <ul className="space-y-2">
                        {summary.actionItems.map((pt: string, i: number) => (
                          <li key={i} className="flex gap-2 text-muted-foreground"><div className="size-1.5 rounded-full bg-orange-400/50 mt-1.5 shrink-0"/> {pt}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {summary.nextSteps?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-green-400 text-xs uppercase tracking-wider">Next Steps</h4>
                      <ul className="space-y-2">
                        {summary.nextSteps.map((pt: string, i: number) => (
                          <li key={i} className="flex gap-2 text-muted-foreground"><div className="size-1.5 rounded-full bg-green-400/50 mt-1.5 shrink-0"/> {pt}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full space-y-4 text-center opacity-50">
                   <FileTextIcon className="size-12" />
                   <p>No summary generated yet.</p>
                </div>
              )}
            </div>

            <Button 
              className="w-full mt-4 bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 font-bold" 
              onClick={() => generateSummaryMutation.mutate()}
              disabled={generateSummaryMutation.isPending}
            >
              {generateSummaryMutation.isPending ? "Analyzing..." : "Generate New Summary"}
            </Button>
          </MotionDiv>
        )}
      </Card>
    </div>
  );
}
