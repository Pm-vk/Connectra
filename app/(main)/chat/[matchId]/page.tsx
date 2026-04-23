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
import { ArrowLeftIcon, SendIcon, SparklesIcon } from "lucide-react";
import Link from "next/link";
import { MotionDiv } from "@/components/ui/motion-div";

export default function ConversationPage() {
  const { matchId } = useParams() as { matchId: string };
  const [message, setMessage] = useState("");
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

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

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
        className="mb-6 flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/5 shadow-lg backdrop-blur-md"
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
        <div className="hidden sm:block">
           <Button variant="outline" size="sm" className="hero-button-outline text-xs h-8 px-4">Schedule Call</Button>
        </div>
      </MotionDiv>

      <Card className="flex-1 overflow-hidden flex flex-col glass-card border-white/5 shadow-2xl relative">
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
                <div className={`group relative max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-lg ${
                  isMe 
                  ? "bg-primary text-black font-medium rounded-tr-none shadow-primary/10" 
                  : "bg-white/10 text-foreground rounded-tl-none border border-white/5"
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
          <CardFooter className="p-6 border-t border-white/5 bg-white/2 backdrop-blur-xl">
            <form onSubmit={handleSend} className="flex w-full gap-3">
              <Input
                placeholder="Synchronize thoughts..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={sendMessageMutation.isPending}
                className="bg-white/5 border-white/10 h-12 rounded-xl focus:ring-primary/50"
              />
              <Button 
                type="submit" 
                size="icon" 
                disabled={!message.trim() || sendMessageMutation.isPending}
                className="h-12 w-12 bg-primary text-black hover:scale-105 transition-transform shrink-0"
              >
                <SendIcon className="size-5" />
              </Button>
            </form>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
