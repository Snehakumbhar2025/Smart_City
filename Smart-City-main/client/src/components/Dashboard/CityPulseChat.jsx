import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, X, ChevronDown, ChevronUp, Table, Database, MessageSquare } from 'lucide-react';
import axios from 'axios';

export default function CityPulseChat({ onClose }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I'm City Pulse, your AI urban assistant. Ask me anything about the city's status, traffic, or complaints." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSql, setShowSql] = useState({});
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:8080/api/chat/ask', {
        question: input
      });

      const aiMessage = {
        role: 'assistant',
        content: response.data.answer,
        data: response.data.data,
        sql: response.data.sql,
        explanation: response.data.explanation
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I'm having trouble connecting to the city data services. Please ensure the backend and AI service are running." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleSql = (index) => {
    setShowSql(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col z-[100] overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="p-4 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <Bot className="text-blue-400" size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">City Pulse AI</h3>
            <p className="text-[10px] text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
              Live Data Access
            </p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 transition-colors">
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-slate-700' : 'bg-blue-600'
              }`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              
              <div className="space-y-2">
                <div className={`p-3 rounded-2xl text-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
                }`}>
                  {msg.content}
                </div>

                {/* Data Visualization if available */}
                {msg.data && msg.data.length > 0 && (
                  <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden mt-2">
                    <div className="p-2 bg-slate-700/50 flex items-center gap-2 border-b border-slate-700">
                      <Table size={14} className="text-blue-400" />
                      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Query Results</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-[10px] text-left">
                        <thead className="bg-slate-900/50 text-slate-400 font-medium">
                          <tr>
                            {Object.keys(msg.data[0]).map(key => (
                              <th key={key} className="px-3 py-2 border-b border-slate-700 capitalize">{key.replace('_', ' ')}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                          {msg.data.slice(0, 3).map((row, i) => (
                            <tr key={i} className="hover:bg-slate-700/30">
                              {Object.values(row).map((val, j) => (
                                <td key={j} className="px-3 py-2 text-slate-300">{String(val)}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {msg.data.length > 3 && (
                        <p className="p-2 text-[9px] text-slate-500 text-center italic">
                          Showing 3 of {msg.data.length} records
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* SQL Transparency */}
                {msg.sql && (
                  <div className="mt-1">
                    <button 
                      onClick={() => toggleSql(idx)}
                      className="text-[10px] text-slate-500 hover:text-blue-400 flex items-center gap-1 transition-colors"
                    >
                      <Database size={10} />
                      {showSql[idx] ? 'Hide technical details' : 'Show technical details'}
                      {showSql[idx] ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                    </button>
                    {showSql[idx] && (
                      <div className="mt-2 p-2 bg-black/40 rounded-lg border border-slate-800 font-mono text-[9px] text-blue-300/80 break-all animate-in fade-in duration-200">
                        <p className="text-slate-500 mb-1 opacity-60">-- {msg.explanation}</p>
                        {msg.sql}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="bg-slate-800 p-3 rounded-2xl rounded-tl-none border border-slate-700 flex gap-1 items-center">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 bg-slate-800 border-t border-slate-700">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about traffic, AQI, or complaints..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 pl-4 pr-12 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors shadow-lg"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="text-[9px] text-slate-500 mt-2 text-center">
          City Pulse AI uses live sensor data. Accuracy may vary based on sensor availability.
        </p>
      </form>
    </div>
  );
}
