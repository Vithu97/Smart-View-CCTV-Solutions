import { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { apiRequest, COMPANY_DETAILS } from '../api/client';

export default function LiveChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: `Welcome to ${COMPANY_DETAILS.name}! How can we help you with CCTV installation or products today?`,
    },
  ]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const handleQuickTopic = (topic) => {
    let reply = '';
    if (topic === 'packages') {
      reply =
        'Our CCTV packages start from LKR 39,500 (2-Cam Wi-Fi) and LKR 68,500 (4-Cam HD Kit). Scroll up to view full package specs!';
    } else if (topic === 'survey') {
      reply =
        'We offer a Free Site Survey in Chavakachcheri & Jaffna! Click "Book Free Site Survey" or leave your phone number below.';
    } else if (topic === 'location') {
      reply = `We are located in ${COMPANY_DETAILS.address}. Call or WhatsApp us on ${COMPANY_DETAILS.phone}.`;
    }
    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: topic === 'packages' ? 'Package prices?' : topic === 'survey' ? 'Book a site survey' : 'Location & contact?' },
      { sender: 'bot', text: reply },
    ]);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !name.trim() || !phone.trim()) return;

    const userMsg = text.trim();
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setSending(true);
    try {
      await apiRequest('/public/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          subject: 'Live Chat Message',
          message: userMsg,
        }),
      });
      setText('');
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: `Thanks ${name.trim()}! Your message has been sent to our team. We will reply to ${phone.trim()} shortly.`,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: `Could not send message: ${err.message}` },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 60 }}>
      {open && (
        <div
          style={{
            width: 340,
            maxWidth: 'calc(100vw - 32px)',
            background: '#ffffff',
            borderRadius: 14,
            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.25)',
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
            marginBottom: 12,
          }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #0b132b, #0284c7)',
              color: '#ffffff',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                {COMPANY_DETAILS.name}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
                Live Chat &amp; Quick Support
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                padding: 4,
              }}
              aria-label="Close Live Chat"
            >
              <X size={18} />
            </button>
          </div>

          <div
            style={{
              padding: 12,
              maxHeight: 220,
              overflowY: 'auto',
              background: '#f8fafc',
              display: 'grid',
              gap: 8,
            }}
          >
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  justifySelf: m.sender === 'user' ? 'end' : 'start',
                  background: m.sender === 'user' ? '#0284c7' : '#ffffff',
                  color: m.sender === 'user' ? '#ffffff' : '#0f172a',
                  border: m.sender === 'user' ? 'none' : '1px solid #e2e8f0',
                  padding: '8px 11px',
                  borderRadius: 10,
                  fontSize: '0.84rem',
                  maxWidth: '85%',
                }}
              >
                {m.text}
              </div>
            ))}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => handleQuickTopic('packages')}
              >
                Package Prices
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => handleQuickTopic('survey')}
              >
                Free Site Survey
              </button>
              <a
                href="https://wa.me/94788939927"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{ background: '#16a34a', color: '#ffffff' }}
              >
                WhatsApp Chat
              </a>
            </div>
          </div>

          <form
            onSubmit={handleSend}
            style={{
              padding: 12,
              borderTop: '1px solid #e2e8f0',
              display: 'grid',
              gap: 8,
              background: '#ffffff',
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input
                className="input"
                required
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ padding: '7px 10px', fontSize: '0.83rem' }}
              />
              <input
                className="input"
                required
                placeholder="Phone / WhatsApp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ padding: '7px 10px', fontSize: '0.83rem' }}
              />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                required
                placeholder="Type your message..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                style={{ padding: '8px 10px', fontSize: '0.85rem', flex: 1 }}
              />
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={sending}
                aria-label="Send message"
              >
                <Send size={15} />
              </button>
            </div>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="btn btn-primary"
        style={{
          borderRadius: 999,
          padding: '12px 18px',
          boxShadow: '0 10px 25px rgba(2, 132, 199, 0.4)',
        }}
      >
        <MessageCircle size={18} /> {open ? 'Close Chat' : 'Live Chat'}
      </button>
    </div>
  );
}
