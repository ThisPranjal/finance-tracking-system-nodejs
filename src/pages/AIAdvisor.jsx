import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext.jsx';
import './AIAdvisor.css';

const SUGGESTIONS = [
  "How am I doing with my budget this month?",
  "Which budget category am I overspending?",
  "Give me tips to save more money",
  "How should I allocate my income?",
  "Analyze my spending habits",
  "What's my biggest expense area?",
];

function TypingDots() {
  return (
    <div className="typing-dots">
      <span /><span /><span />
    </div>
  );
}

export default function AIAdvisor() {
  const { user, budgets, expenses, totalBudget, totalSpend, getTotalSpend } = useApp();
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('ft_groq_key') || '');
  const [keyInput, setKeyInput] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(!localStorage.getItem('ft_groq_key'));
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `👋 Hi ${user.displayName || user.name}! I'm your AI Financial Advisor powered by Groq.\n\nI can see all your budget and expense data. Ask me anything — I'll give you personalized financial advice based on your actual numbers!\n\nTry asking: *"How am I doing with my spending?"* or *"Where can I save more?"*`,
      time: getTime(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [keyError, setKeyError] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function getTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const saveKey = () => {
    const k = keyInput.trim();
    if (!k) { setKeyError('Please enter your API key'); return; }
    if (k.length < 10) { setKeyError('API key seems too short, please check it'); return; }
    localStorage.setItem('ft_groq_key', k);
    setApiKey(k);
    setShowKeyModal(false);
    setKeyError('');
  };

  const buildFinancialContext = () => {
    const budgetSummary = budgets.map(b => {
      const spent = getTotalSpend(b.id);
      const remaining = b.amount - spent;
      const pct = b.amount > 0 ? ((spent / b.amount) * 100).toFixed(1) : 0;
      return `- ${b.name} (${b.emoji}): Budget $${b.amount}, Spent $${spent}, Remaining $${remaining} (${pct}% used)`;
    }).join('\n');

    const recentExpenses = [...expenses]
      .sort((a, b) => b.id - a.id)
      .slice(0, 10)
      .map(e => {
        const budget = budgets.find(b => b.id === e.budgetId);
        return `- ${e.name}: $${e.amount} (${budget?.name || 'Unknown'}) on ${e.date}`;
      }).join('\n');

    const savingsRate = user.monthlyIncome
      ? (((parseFloat(user.monthlyIncome) - totalSpend) / parseFloat(user.monthlyIncome)) * 100).toFixed(1)
      : null;

    return `
USER FINANCIAL DATA:
Name: ${user.displayName || user.name}
Currency: ${user.currency || 'USD'}
${user.monthlyIncome ? `Monthly Income: $${user.monthlyIncome}` : ''}
${savingsRate ? `Current Savings Rate: ${savingsRate}%` : ''}

BUDGET OVERVIEW:
Total Budget: $${totalBudget}
Total Spent: $${totalSpend}
Total Remaining: $${totalBudget - totalSpend}
Number of Budgets: ${budgets.length}

BUDGET BREAKDOWN:
${budgetSummary || 'No budgets created yet'}

RECENT EXPENSES (last 10):
${recentExpenses || 'No expenses recorded yet'}
`.trim();
  };

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    if (!apiKey) { setShowKeyModal(true); return; }

    const userMsg = { role: 'user', content: msg, time: getTime() };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput('');
    setLoading(true);

    const loadId = Date.now();
    setMessages(prev => [...prev, { id: loadId, role: 'assistant', content: '', loading: true, time: '' }]);

    try {
      const systemPrompt = `You are a friendly, expert personal finance advisor AI inside an app called "Finance Tracker".

${buildFinancialContext()}

YOUR ROLE:
- Give personalized financial advice based on the user's ACTUAL data above
- Be specific with numbers, percentages, and actionable suggestions
- Be encouraging but honest about overspending
- Use bullet points to organize advice clearly
- Keep responses concise (150-250 words) but insightful
- Always refer to the user by name
- Flag any budget category over 80% as a concern
- Suggest practical ways to improve finances
- If no data exists yet, encourage them to add budgets and expenses first`;

      const apiMessages = updatedHistory
        .filter(m => !m.loading)
        .map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            ...apiMessages,
          ],
          max_tokens: 600,
          temperature: 0.7,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        const errMsg = data?.error?.message || `API error ${res.status}`;
        throw new Error(errMsg);
      }

      const reply = data?.choices?.[0]?.message?.content || '(No response received)';

      setMessages(prev => prev.map(m =>
        m.id === loadId
          ? { role: 'assistant', content: reply, time: getTime() }
          : m
      ));
    } catch (err) {
      let friendlyError = err.message;
      if (err.message.includes('401') || err.message.includes('invalid_api_key')) {
        friendlyError = '❌ Invalid API key. Please check your Groq API key and try again.';
      } else if (err.message.includes('429')) {
        friendlyError = '⚠️ Too many requests. Please wait a moment and try again.';
      } else if (err.message.includes('403')) {
        friendlyError = '❌ Access denied. Please check your API key permissions.';
      }
      setMessages(prev => prev.map(m =>
        m.id === loadId
          ? { role: 'assistant', content: `⚠️ ${friendlyError}`, time: getTime() }
          : m
      ));
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const renderContent = (text) => {
    return text.split('\n').map((line, i) => {
      if (!line.trim()) return <br key={i} />;
      if (line.startsWith('## ')) return <p key={i} style={{ fontWeight: 700, fontSize: 15, margin: '8px 0 4px' }}>{line.slice(3)}</p>;
      if (line.startsWith('**') && line.endsWith('**')) return <p key={i} style={{ fontWeight: 700, marginBottom: 4 }}>{line.slice(2, -2)}</p>;
      if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ')) {
        const content = line.replace(/^[-•*]\s/, '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        return <p key={i} style={{ marginBottom: 4, paddingLeft: 12 }} dangerouslySetInnerHTML={{ __html: `• ${content}` }} />;
      }
      const html = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>');
      return <p key={i} style={{ marginBottom: 5 }} dangerouslySetInnerHTML={{ __html: html }} />;
    });
  };

  return (
    <div className="page ai-page">

      {/* API Key Modal */}
      {showKeyModal && (
        <div className="modal-overlay" onClick={() => apiKey && setShowKeyModal(false)}>
          <div className="ai-key-modal" onClick={e => e.stopPropagation()}>
            <div className="akm-icon">🔑</div>
            <h2>Connect Groq AI</h2>
            <p>Enter your free Groq API key to enable personalized financial advice.</p>

            <div className="akm-steps">
              <div className="akm-step">
                <span className="akm-step-num">1</span>
                <span>Go to <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer">console.groq.com/keys</a></span>
              </div>
              <div className="akm-step">
                <span className="akm-step-num">2</span>
                <span>Sign up / Sign in with Google or Email</span>
              </div>
              <div className="akm-step">
                <span className="akm-step-num">3</span>
                <span>Click <strong>"Create API Key"</strong> and copy it</span>
              </div>
              <div className="akm-step">
                <span className="akm-step-num">4</span>
                <span>Paste it below and click Save</span>
              </div>
            </div>

            <input
              type="password"
              placeholder="Paste your Groq API key here (gsk_...)"
              value={keyInput}
              onChange={e => setKeyInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && saveKey()}
              autoFocus
            />
            {keyError && <div className="akm-error">{keyError}</div>}
            <button className="akm-btn" onClick={saveKey}>Save & Start Chatting</button>
            <p style={{ fontSize: 11, color: '#b0b0c8', marginTop: 4 }}>
              ✅ 100% Free · No credit card · Key stored only in your browser
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="ai-header">
        <div>
          <h1 className="page-title">AI Financial Advisor 🤖</h1>
          <p className="page-subtitle">Powered by Groq · Free · Ultra-fast · Personalized advice from your real data</p>
        </div>
        <button className="ai-key-btn" onClick={() => { setShowKeyModal(true); setKeyInput(''); }}>
          {apiKey ? '🔑 Change API Key' : '🔑 Add Groq Key'}
        </button>
      </div>

      <div className="ai-layout">
        {/* Chat */}
        <div className="ai-chat-area">
          <div className="ai-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`ai-msg-row ${msg.role === 'user' ? 'user-row' : 'bot-row'}`}>
                {msg.role === 'assistant' && <div className="ai-avatar">🤖</div>}
                <div className={`ai-bubble ${msg.role === 'user' ? 'user-bubble' : 'bot-bubble'}`}>
                  {msg.loading ? <TypingDots /> : (
                    <div className="ai-bubble-text">{renderContent(msg.content)}</div>
                  )}
                  {msg.time && <div className="ai-time">{msg.time}</div>}
                </div>
                {msg.role === 'user' && (
                  <div className="user-avatar-ai" style={{ background: user.avatarColor || '#6c47ff' }}>
                    {user.avatar}
                  </div>
                )}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Quick suggestions */}
          {messages.length <= 1 && (
            <div className="ai-suggestions">
              {SUGGESTIONS.map(s => (
                <button key={s} className="ai-suggestion" onClick={() => sendMessage(s)}>{s}</button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="ai-input-bar">
            <textarea
              ref={inputRef}
              className="ai-input"
              placeholder="Ask me anything about your finances..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={1}
            />
            <button className="ai-send-btn" onClick={() => sendMessage()} disabled={!input.trim() || loading}>
              {loading ? (
                <svg className="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/>
                  <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
                  <line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>
                  <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              )}
            </button>
          </div>
          <p className="ai-disclaimer">AI advice is for informational purposes only. Not a substitute for professional financial advice.</p>
        </div>

        {/* Right sidebar */}
        <div className="ai-sidebar">
          <div className="ai-snapshot">
            <h3 className="snap-title">📊 Your Snapshot</h3>
            <div className="snap-stat"><span>Total Budget</span><strong>${totalBudget.toLocaleString()}</strong></div>
            <div className="snap-stat"><span>Total Spent</span><strong>${totalSpend.toLocaleString()}</strong></div>
            <div className="snap-stat">
              <span>Remaining</span>
              <strong style={{ color: (totalBudget - totalSpend) < 0 ? '#ef4444' : '#22c55e' }}>
                ${(totalBudget - totalSpend).toLocaleString()}
              </strong>
            </div>
            {user.monthlyIncome && (
              <div className="snap-stat">
                <span>Savings Rate</span>
                <strong style={{ color: '#6c47ff' }}>
                  {(((parseFloat(user.monthlyIncome) - totalSpend) / parseFloat(user.monthlyIncome)) * 100).toFixed(1)}%
                </strong>
              </div>
            )}
          </div>

          <div className="ai-budget-list">
            <h3 className="snap-title">💼 Budget Health</h3>
            {budgets.length === 0 && (
              <p style={{ fontSize: 13, color: '#7c7c99', padding: '8px 0' }}>No budgets yet. Create some to get AI advice!</p>
            )}
            {budgets.map(b => {
              const spent = getTotalSpend(b.id);
              const pct = b.amount > 0 ? Math.min((spent / b.amount) * 100, 100) : 0;
              const health = pct >= 100 ? 'over' : pct >= 80 ? 'warn' : 'good';
              return (
                <div key={b.id} className="budget-health-item">
                  <div className="bhi-top">
                    <span>{b.emoji} {b.name}</span>
                    <span className={`health-badge ${health}`}>
                      {health === 'over' ? '⚠ Over' : health === 'warn' ? '⚠ High' : '✓ Good'}
                    </span>
                  </div>
                  <div className="bhi-bar">
                    <div className="bhi-fill" style={{
                      width: `${pct}%`,
                      background: health === 'over' ? '#ef4444' : health === 'warn' ? '#f97316' : '#22c55e'
                    }} />
                  </div>
                  <div className="bhi-nums">
                    <span>${spent.toLocaleString()} spent</span>
                    <span>{pct.toFixed(0)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
