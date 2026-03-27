"use client";
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, parseUTC } from "@/lib/utils";
import { Send, Shield, Zap, Lock, Target, User, RefreshCw, Trash2, Mic, Sparkles } from "lucide-react";
import { fetchWithAuth } from "@/lib/api";

type Message = {id:number;from:"ai"|"user";text:string;ts:string;failed?:boolean};

// Basic text formatter for line breaks and **bold**
function formatMessage(text: string) {
  if (!text) return null;
  return text.split('\n').map((line, i, arr) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <React.Fragment key={i}>
        {parts.map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={j} className="font-bold text-emerald-900">{part.slice(2, -2)}</strong>;
          }
          return part;
        })}
        {i < arr.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 py-1">
      {[0,1,2].map(i=>(
        <motion.span key={i} className="w-2 h-2 rounded-full bg-primary/40"
          animate={{scale:[1,1.4,1],opacity:[0.4,1,0.4]}}
          transition={{duration:1.2,repeat:Infinity,delay:i*0.2}}/>
      ))}
    </div>
  );
}

export default function CompanionPage() {

  const [messages, setMessages] = useState<Message[]>([
    {id:1,from:"ai",ts:"now",
     text:"Hello 😊 I have been keeping a quiet eye on things, and you are doing wonderfully today. How are you feeling right now? 💙"}
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [retryMsg, setRetryMsg] = useState<string|null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<AbortController|null>(null);

  useEffect(() => {
    fetchWithAuth("/ai/chat")
      .then(r=>r.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const loaded: Message[] = data.map((m:any)=>({
            id: m.id,
            from: m.ai ? "ai" : "user",
            text: m.content,
            ts: m.timestamp
              ? parseUTC(m.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})
              : ""
          }));
          setMessages(loaded);
        }
      })
      .catch(()=>{});
  }, []);

  useEffect(()=>{
    bottomRef.current?.scrollIntoView({behavior:"smooth"});
  },[messages,isTyping]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isTyping) return;

    const ts = new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
    const msgId = Date.now();
    setMessages(p=>[...p,{id:msgId,from:"user",text,ts}]);
    setInput("");
    setIsTyping(true);
    setRetryMsg(null);

    // Cancel any previous request
    if (controllerRef.current) controllerRef.current.abort();
    controllerRef.current = new AbortController();

    try {
      const res = await fetchWithAuth("/ai/chat", {
        method: "POST",
        body: JSON.stringify({content: text}),
        signal: controllerRef.current.signal
      });

      if (res.ok) {
        const data = await res.json();
        setIsTyping(false);
        setMessages(p=>[...p,{
          id: data.id||Date.now()+1,
          from:"ai",
          text: data.content,
          ts: new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})
        }]);
      } else {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch(e:any) {
      if (e.name === "AbortError") return;
      console.error("Chat send error:", e.message || e);
      setIsTyping(false);
      setRetryMsg(text);
      setMessages(p=>[...p,{
        id: Date.now()+1,
        from:"ai",
        text:"Hmm, I lost my train of thought 😅 Could you send that again?",
        ts: new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),
        failed: true
      }]);
    }
  };

  const send = () => sendMessage(input);

  const clearChat = async () => {
    try {
      await fetchWithAuth("/ai/chat", { method: "DELETE" });
    } catch(e) {}
    setMessages([{
      id: Date.now(),
      from: "ai",
      ts: new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),
      text: "Fresh start! How are you feeling right now? 😊"
    }]);
    setRetryMsg(null);
  };

  return (
    <div className="flex gap-4 p-3 md:p-6 max-w-[1400px] w-full" style={{height:"calc(100vh - 4rem)"}}>
      <div className="flex-1 flex flex-col premium-card overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-4 md:px-8 py-5 border-b border-border">
          <div>
            <p className="label-xs mb-1">Your Safe Space</p>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base md:text-lg font-bold text-foreground">Kind Thoughts</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 bg-background rounded-xl px-3 py-2 border border-border">
              <Zap className="w-3.5 h-3.5 text-primary"/>
              <span className="label-xs text-muted">Adaptive AI</span>
            </div>
            <button onClick={clearChat}
              className="flex items-center gap-1.5 bg-background rounded-xl px-3 py-2 border border-border hover:border-primary/30 transition-all"
              title="Start a fresh conversation">
              <Trash2 className="w-3.5 h-3.5 text-muted"/>
              <span className="label-xs text-muted hidden sm:inline">New Chat</span>
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-4">
          <AnimatePresence initial={false}>
            {messages.map(msg=>(
              <motion.div key={msg.id}
                initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:0.3}}
                className={cn("flex gap-3",msg.from==="user"&&"flex-row-reverse")}>
                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
                  msg.from==="ai"?"bg-accent border border-primary/15":"bg-primary/10 border border-primary/10")}>
                  {msg.from==="ai"
                    ?<Zap className="w-3.5 h-3.5 text-primary"/>
                    :<User className="w-3.5 h-3.5 text-primary"/>}
                </div>
                <div className="flex flex-col gap-1 max-w-[70%]">
                  <div className={cn("rounded-2xl px-5 py-3.5 text-sm leading-relaxed",
                    msg.from==="ai"
                      ?"bg-white border border-border text-foreground rounded-tl-sm"
                      :"text-white rounded-tr-sm")}
                    style={msg.from==="user"?{background:"linear-gradient(135deg,#4A8B8B,#2D6A6A)"}:{}}>
                    {msg.from==="ai" ? formatMessage(msg.text) : msg.text}
                    {msg.from==="user"&&
                      <p className="text-[10px] text-right mt-1 opacity-60">{msg.ts}</p>}
                  </div>
                  {/* Retry button for failed messages */}
                  {msg.failed && retryMsg && (
                    <button onClick={()=>sendMessage(retryMsg)}
                      className="flex items-center gap-1.5 text-primary hover:text-primary-dark transition-colors self-start">
                      <RefreshCw className="w-3 h-3"/>
                      <span className="label-xs">Tap to retry</span>
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
            {isTyping&&(
              <motion.div key="typing"
                initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
                className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-accent border border-primary/15 flex items-center justify-center shrink-0">
                  <Zap className="w-3.5 h-3.5 text-primary"/>
                </div>
                <div className="bg-white border border-border rounded-2xl rounded-tl-sm px-5 py-3.5">
                  <TypingDots/>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={bottomRef}/>
        </div>

        {/* Input */}
        <div className="px-4 md:px-6 py-5 border-t border-border bg-background/50">
          <div className={cn(
            "flex items-center gap-3 bg-white border rounded-2xl px-5 py-3 transition-all",
            isTyping?"border-primary/30 shadow-sm":"border-border focus-within:border-primary/40"
          )}>
            <input value={input}
              onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send()}
              placeholder={isTyping?"AI is thinking... 🤔":"Tell me what is on your mind..."}
              disabled={isTyping}
              className="flex-1 text-sm outline-none bg-transparent text-foreground placeholder:text-muted-dim disabled:opacity-50"/>
            <button onClick={send} disabled={!input.trim()||isTyping}
              className={cn("w-9 h-9 rounded-xl flex items-center justify-center transition-all",
                input.trim()&&!isTyping
                  ?"bg-primary text-white hover:bg-primary-dark shadow-md active:scale-95"
                  :"bg-background text-muted-dim cursor-not-allowed")}>
              {isTyping
                ?<motion.div animate={{rotate:360}} transition={{duration:1,repeat:Infinity,ease:"linear"}}>
                  <RefreshCw className="w-4 h-4"/>
                </motion.div>
                :<Send className="w-4 h-4"/>}
            </button>
          </div>
          <div className="text-center label-xs mt-2 flex items-center justify-center gap-1.5">
            {isTyping ? <><Sparkles className="w-3.5 h-3.5 text-primary"/> AI is thinking</> : <><Mic className="w-3.5 h-3.5 text-muted"/> AI is listening</>}
          </div>
        </div>
      </div>

      {/* Right Panel - hidden on mobile */}
      <div className="hidden lg:block w-72 space-y-4 shrink-0">
        <motion.div className="premium-card p-4 md:p-6"
          initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} transition={{delay:0.1}}>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-primary"/>
            <h5 className="text-sm font-bold text-foreground">Safe & Private</h5>
          </div>
          <p className="text-xs text-muted leading-relaxed mb-4">
            Our conversation is private and only for you. I am here to listen, support, and help you find your way.
          </p>
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-primary"/>
              <span className="label-xs">Real-time sync active</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-primary"/>
              <span className="label-xs">Memory encryption on</span>
            </div>
          </div>
        </motion.div>

        <motion.div className="rounded-2xl p-4 md:p-6 relative overflow-hidden"
          style={{background:"linear-gradient(135deg,#1A3535,#0F2020)"}}
          initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} transition={{delay:0.2}}>
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <Target className="w-24 h-24 text-white"/>
          </div>
          <p className="label-xs mb-2" style={{color:"#6BA8A8"}}>Wellness Tip</p>
          <h5 className="text-sm font-bold text-white mb-3 leading-snug">
            I adapt to how you feel. Just talk naturally and I will match your energy.
          </h5>
        </motion.div>
      </div>
    </div>
  );
}


