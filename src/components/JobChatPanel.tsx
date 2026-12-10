"use client";

import React, { useEffect, useState } from "react";
import { ChatMessage } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/api";

interface JobChatPanelProps {
  jobId: string;
  recipientName: string;
}

export default function JobChatPanel({ jobId, recipientName }: JobChatPanelProps) {
  const { user, token, isDemoMode } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (isDemoMode) {
      setMessages([
        {
          id: "msg-1",
          job_id: jobId,
          sender_id: "demo-fundi-01",
          sender_name: recipientName,
          sender_role: "CARPENTER",
          content: "Habari! I have reviewed the measurements. Will use seasoned Cypress timber.",
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: "msg-2",
          job_id: jobId,
          sender_id: "demo-client-01",
          sender_name: "Wanjiku Kamau",
          sender_role: "CLIENT",
          content: "Sounds great. Please confirm what time you will arrive tomorrow morning.",
          created_at: new Date(Date.now() - 1800000).toISOString(),
        },
      ]);
      return;
    }

    apiClient
      .get<ChatMessage[]>(`/api/jobs/${jobId}/messages`, token)
      .then(setMessages)
      .catch(() => {});
  }, [jobId, isDemoMode, recipientName, token]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || !user) return;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      job_id: jobId,
      sender_id: user.id,
      sender_name: user.name,
      sender_role: user.role,
      content: draft.trim(),
      created_at: new Date().toISOString(),
    };

    setSending(true);
    try {
      if (!isDemoMode) {
        const saved = await apiClient.post<ChatMessage>(
          `/api/jobs/${jobId}/messages`,
          { content: draft.trim() },
          token
        );
        setMessages((prev) => [...prev, saved]);
      } else {
        setMessages((prev) => [...prev, newMessage]);
      }
      setDraft("");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
      <div className="px-5 py-3.5 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-stone-900">In-App Job Thread</h2>
          <p className="text-xs text-stone-500">
            All agreements & timber specs logged here protect both parties in escrow
          </p>
        </div>
        <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
          {recipientName}
        </span>
      </div>

      <div className="p-4 h-72 overflow-y-auto space-y-3 bg-stone-50/40">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-stone-400 pt-20">
            No messages yet. Start discussing measurements, wood finish, or arrival time.
          </p>
        ) : (
          messages.map((msg) => {
            const mine = msg.sender_id === user?.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[80%] ${
                  mine ? "ml-auto items-end" : "mr-auto items-start"
                }`}
              >
                <span className="text-[11px] text-stone-400 mb-0.5 px-1">
                  {mine ? "You" : msg.sender_name}
                </span>
                <div
                  className={`px-3.5 py-2 rounded-2xl text-sm ${
                    mine
                      ? "bg-amber-700 text-white rounded-br-sm"
                      : "bg-white border border-stone-200 text-stone-800 rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-stone-200 bg-white flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message..."
          className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:outline-none focus:border-amber-700"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="px-4 py-2 bg-amber-700 hover:bg-amber-800 disabled:bg-stone-300 text-white text-sm font-semibold rounded-xl transition"
        >
          Send
        </button>
      </form>
    </div>
  );
}