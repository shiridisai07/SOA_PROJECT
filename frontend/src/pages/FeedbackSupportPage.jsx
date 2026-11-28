import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MessageSquareHeart,
  LifeBuoy,
  Star,
  ThumbsUp,
  Send,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Trash2,
  ShieldCheck,
  PhoneCall,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { feedbackSupportApi } from '../api/feedbackSupportApi';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

const FEEDBACK_CATEGORIES = ['Charging Speed', 'Cleanliness', 'Pricing', 'App Experience', 'Connector Health'];
const SUPPORT_CATEGORIES = ['Charger Issue', 'Payment & Refund', 'Reservation Help', 'App Bug', 'Account'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const LOCAL_FEEDBACK_KEY = 'chargeflow_feedback_cache';
const LOCAL_SUPPORT_KEY = 'chargeflow_support_cache';

const DEFAULT_FEEDBACK = [
  {
    id: 9001,
    userId: 1,
    userName: 'Rohan Mehta',
    stationId: 1,
    stationName: 'Indiranagar Fast Plaza',
    rating: 5,
    category: 'Charging Speed',
    comment: 'Plugged in my Nexon EV and got steady fast charging with zero waiting. Clean waiting lounge too.',
    helpfulCount: 8,
    createdAt: new Date().toISOString(),
  },
  {
    id: 9002,
    userId: 2,
    userName: 'Meera Nair',
    stationId: 2,
    stationName: 'Whitefield Charge Park',
    rating: 4,
    category: 'App Experience',
    comment: 'Advance reservation worked smoothly on arrival. Clear bay signage and instant UPI receipt.',
    helpfulCount: 5,
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_TICKETS = [
  {
    id: 7001,
    ticketNumber: 'SUP-2026-8801',
    userId: 1,
    userName: 'Rohan Mehta',
    userEmail: 'alex.driver@voltgrid.com',
    stationId: 1,
    stationName: 'Indiranagar Fast Plaza',
    category: 'Payment & Refund',
    priority: 'MEDIUM',
    subject: 'Need GST invoice copy for morning fast charge',
    description: 'Please share a downloadable receipt copy for my charging session completed at Bay #2.',
    status: 'RESOLVED',
    adminReply: 'Resolved! Your itemized receipt is ready in the Payments tab.',
    createdAt: new Date().toISOString(),
  },
];

function ticketBadgeVariant(status) {
  switch (status) {
    case 'OPEN':
      return 'amber';
    case 'IN_PROGRESS':
      return 'cyan';
    case 'RESOLVED':
      return 'green';
    case 'CLOSED':
      return 'purple';
    default:
      return 'cyan';
  }
}

function priorityBadgeVariant(priority) {
  switch (priority) {
    case 'URGENT':
    case 'HIGH':
      return 'red';
    case 'MEDIUM':
      return 'amber';
    default:
      return 'cyan';
  }
}

export const FeedbackSupportPage = ({ stations = [], defaultTab = 'feedback' }) => {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const initialStationParam = Number(searchParams.get('stationId'));

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [feedbackList, setFeedbackList] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [backendLive, setBackendLive] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Feedback form state
  const [feedbackForm, setFeedbackForm] = useState({
    stationId: initialStationParam || stations[0]?.id || 1,
    rating: 5,
    category: 'Charging Speed',
    comment: '',
  });

  useEffect(() => {
    if (initialStationParam) {
      setFeedbackForm((prev) => ({ ...prev, stationId: initialStationParam }));
    }
  }, [initialStationParam]);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Support ticket form state
  const [ticketForm, setTicketForm] = useState({
    stationId: stations[0]?.id || 1,
    category: 'Charger Issue',
    priority: 'MEDIUM',
    subject: '',
    description: '',
  });
  const [submittingTicket, setSubmittingTicket] = useState(false);

  // Admin reply draft per ticket id
  const [replyDrafts, setReplyDrafts] = useState({});

  const loadData = async () => {
    setLoading(true);
    try {
      const [fbData, tkData] = await Promise.all([
        feedbackSupportApi.getAllFeedback(),
        feedbackSupportApi.getAllTickets(),
      ]);
      setFeedbackList(Array.isArray(fbData) ? fbData : []);
      setTickets(Array.isArray(tkData) ? tkData : []);
      setBackendLive(true);
      localStorage.setItem(LOCAL_FEEDBACK_KEY, JSON.stringify(fbData));
      localStorage.setItem(LOCAL_SUPPORT_KEY, JSON.stringify(tkData));
    } catch {
      setBackendLive(false);
      try {
        const fbCache = JSON.parse(localStorage.getItem(LOCAL_FEEDBACK_KEY) || 'null');
        const tkCache = JSON.parse(localStorage.getItem(LOCAL_SUPPORT_KEY) || 'null');
        setFeedbackList(Array.isArray(fbCache) && fbCache.length > 0 ? fbCache : DEFAULT_FEEDBACK);
        setTickets(Array.isArray(tkCache) && tkCache.length > 0 ? tkCache : DEFAULT_TICKETS);
      } catch {
        setFeedbackList(DEFAULT_FEEDBACK);
        setTickets(DEFAULT_TICKETS);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const averageRating = useMemo(() => {
    if (feedbackList.length === 0) return '5.0';
    const sum = feedbackList.reduce((acc, item) => acc + (Number(item.rating) || 5), 0);
    return (sum / feedbackList.length).toFixed(1);
  }, [feedbackList]);

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackForm.comment.trim()) {
      toast.error('Please write a short review comment.');
      return;
    }

    const st = stations.find((s) => Number(s.id) === Number(feedbackForm.stationId));
    setSubmittingFeedback(true);

    const payload = {
      userId: user?.id || 1,
      userName: user?.name || 'Rohan Mehta',
      stationId: Number(feedbackForm.stationId),
      stationName: st?.stationName || 'ChargeFlow Station',
      rating: Number(feedbackForm.rating),
      category: feedbackForm.category,
      comment: feedbackForm.comment.trim(),
    };

    try {
      const created = await feedbackSupportApi.submitFeedback(payload);
      setFeedbackList((prev) => [created, ...prev]);
      setBackendLive(true);
      toast.success('Thank you! Your driver rating & review has been published.', 'Feedback Saved');
    } catch {
      const localItem = {
        ...payload,
        id: Date.now(),
        helpfulCount: 0,
        status: 'PUBLISHED',
        createdAt: new Date().toISOString(),
      };
      setFeedbackList((prev) => {
        const next = [localItem, ...prev];
        localStorage.setItem(LOCAL_FEEDBACK_KEY, JSON.stringify(next));
        return next;
      });
      toast.volt('Your review has been saved!', 'Feedback Submitted');
    } finally {
      setFeedbackForm((prev) => ({ ...prev, comment: '' }));
      setSubmittingFeedback(false);
    }
  };

  const handleHelpful = async (item) => {
    try {
      const updated = await feedbackSupportApi.markHelpful(item.id);
      setFeedbackList((prev) => prev.map((f) => (f.id === item.id ? updated : f)));
    } catch {
      setFeedbackList((prev) => {
        const next = prev.map((f) =>
          f.id === item.id ? { ...f, helpfulCount: (f.helpfulCount || 0) + 1 } : f
        );
        localStorage.setItem(LOCAL_FEEDBACK_KEY, JSON.stringify(next));
        return next;
      });
    }
  };

  const handleDeleteFeedback = async (id) => {
    try {
      await feedbackSupportApi.deleteFeedback(id);
    } catch {
      // ignore offline
    }
    setFeedbackList((prev) => {
      const next = prev.filter((f) => f.id !== id);
      localStorage.setItem(LOCAL_FEEDBACK_KEY, JSON.stringify(next));
      return next;
    });
    toast.success('Review removed.');
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!ticketForm.subject.trim() || !ticketForm.description.trim()) {
      toast.error('Please enter both a subject and a description.');
      return;
    }

    const st = stations.find((s) => Number(s.id) === Number(ticketForm.stationId));
    setSubmittingTicket(true);

    const payload = {
      userId: user?.id || 1,
      userName: user?.name || 'Rohan Mehta',
      userEmail: user?.email || 'driver@chargeflow.in',
      stationId: Number(ticketForm.stationId),
      stationName: st?.stationName || 'General Support',
      category: ticketForm.category,
      priority: ticketForm.priority,
      subject: ticketForm.subject.trim(),
      description: ticketForm.description.trim(),
    };

    try {
      const created = await feedbackSupportApi.createTicket(payload);
      setTickets((prev) => [created, ...prev]);
      setBackendLive(true);
      toast.success(`Support ticket ${created.ticketNumber} created. Our team responds within 15 minutes.`, 'Ticket Opened');
    } catch {
      const localTicket = {
        ...payload,
        id: Date.now(),
        ticketNumber: `SUP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'OPEN',
        createdAt: new Date().toISOString(),
      };
      setTickets((prev) => {
        const next = [localTicket, ...prev];
        localStorage.setItem(LOCAL_SUPPORT_KEY, JSON.stringify(next));
        return next;
      });
      toast.volt(`Support ticket ${localTicket.ticketNumber} logged.`, 'Ticket Opened');
    } finally {
      setTicketForm((prev) => ({ ...prev, subject: '', description: '' }));
      setSubmittingTicket(false);
    }
  };

  const handleReplyTicket = async (ticket, nextStatus = 'RESOLVED') => {
    const replyText = (replyDrafts[ticket.id] || '').trim() || `Handled and marked ${nextStatus} by ChargeFlow Support.`;
    try {
      const updated = await feedbackSupportApi.replyToTicket(ticket.id, {
        status: nextStatus,
        adminReply: replyText,
      });
      setTickets((prev) => prev.map((t) => (t.id === ticket.id ? updated : t)));
      toast.success(`Updated ${ticket.ticketNumber} to ${nextStatus}.`);
    } catch {
      setTickets((prev) => {
        const next = prev.map((t) =>
          t.id === ticket.id ? { ...t, status: nextStatus, adminReply: replyText } : t
        );
        localStorage.setItem(LOCAL_SUPPORT_KEY, JSON.stringify(next));
        return next;
      });
      toast.info(`Updated ${ticket.ticketNumber} status.`);
    }
  };

  const handleDeleteTicket = async (id) => {
    try {
      await feedbackSupportApi.deleteTicket(id);
    } catch {
      // offline fallback
    }
    setTickets((prev) => {
      const next = prev.filter((t) => t.id !== id);
      localStorage.setItem(LOCAL_SUPPORT_KEY, JSON.stringify(next));
      return next;
    });
    toast.success('Support ticket removed.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <Badge variant="purple" pulse>
              <LifeBuoy size={12} />
              <span>Feedback &amp; 24/7 Support</span>
            </Badge>
            <Badge variant={backendLive ? 'green' : 'amber'}>
              <span>{backendLive ? 'Feedback & Support Microservice Live (:8086)' : 'Local Sync Mode'}</span>
            </Badge>
          </div>
          <h1>Feedback &amp; Customer Support</h1>
          <p className="page-header-subtitle">
            Rate charging stations you visited or raise a support ticket for instant assistance from our team.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={loadData}>
            <RefreshCw size={15} />
            <span>Refresh</span>
          </Button>
          <a href="tel:18001204567" className="btn btn-outline">
            <PhoneCall size={15} />
            <span>24/7 Helpline: 1800-120-4567</span>
          </a>
        </div>
      </div>

      {/* Top KPI Cards & Mode Toggle */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
        <div className="surface-inset" style={{ padding: '18px' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Average Station Rating
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--warning-text)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>{averageRating}</span>
            <Star size={20} fill="currentColor" />
          </div>
        </div>

        <div className="surface-inset" style={{ padding: '18px' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Driver Reviews
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--primary)', marginTop: '4px' }}>
            {feedbackList.length}
          </div>
        </div>

        <div className="surface-inset" style={{ padding: '18px' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Open Support Tickets
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--secondary)', marginTop: '4px' }}>
            {tickets.filter((t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length}
          </div>
        </div>
      </div>

      <div className="filter-pills" style={{ alignSelf: 'flex-start' }}>
        <button
          type="button"
          onClick={() => setActiveTab('feedback')}
          className={`filter-pill-btn ${activeTab === 'feedback' ? 'active' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 18px' }}
        >
          <MessageSquareHeart size={15} />
          <span>Station Ratings &amp; Feedback ({feedbackList.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('support')}
          className={`filter-pill-btn ${activeTab === 'support' ? 'active' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 18px' }}
        >
          <LifeBuoy size={15} />
          <span>Help Desk &amp; Support Tickets ({tickets.length})</span>
        </button>
      </div>

      {activeTab === 'feedback' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))', gap: '24px', alignItems: 'start' }}>
          {/* Submit Review Form */}
          <form onSubmit={handleSubmitFeedback} className="card-static" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', marginBottom: '4px' }}>Share Station Feedback</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Help fellow EV drivers pick reliable, clean, fast stations.
              </p>
            </div>

            <div>
              <label htmlFor="fb-station" className="form-label">Charging Station</label>
              <select
                id="fb-station"
                className="form-select"
                value={feedbackForm.stationId}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, stationId: Number(e.target.value) })}
              >
                {stations.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.stationName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="form-label">Overall Rating</span>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFeedbackForm({ ...feedbackForm, rating: star })}
                    aria-label={`Rate ${star} stars`}
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '10px',
                      border: '1px solid var(--border)',
                      background: star <= feedbackForm.rating ? 'var(--warning-bg)' : 'var(--surface)',
                      color: star <= feedbackForm.rating ? 'var(--warning)' : 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Star size={18} fill={star <= feedbackForm.rating ? 'currentColor' : 'none'} />
                  </button>
                ))}
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)', marginLeft: '6px' }}>
                  {feedbackForm.rating} / 5
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="fb-category" className="form-label">Topic</label>
              <select
                id="fb-category"
                className="form-select"
                value={feedbackForm.category}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, category: e.target.value })}
              >
                {FEEDBACK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="fb-comment" className="form-label">Your Experience</label>
              <textarea
                id="fb-comment"
                rows={4}
                className="form-input"
                placeholder="How was the charger speed, parking bay cleanliness, and billing experience?"
                value={feedbackForm.comment}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, comment: e.target.value })}
                required
              />
            </div>

            <Button type="submit" variant="primary" size="lg" loading={submittingFeedback} style={{ width: '100%' }}>
              <Send size={16} />
              <span>{submittingFeedback ? 'Submitting Review...' : 'Post Driver Feedback'}</span>
            </Button>
          </form>

          {/* Community Reviews Feed */}
          <div className="card-static" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem' }}>Recent Driver Reviews</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Verified ratings shared by drivers across ChargeFlow stations.
              </p>
            </div>

            {loading ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading reviews...</div>
            ) : feedbackList.length === 0 ? (
              <EmptyState icon={MessageSquareHeart} title="No Feedback Yet" description="Be the first driver to review a station!" />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {feedbackList.map((fb) => (
                  <div key={fb.id} className="surface-inset" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-primary)' }}>
                          {fb.stationName}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          By <strong style={{ color: 'var(--text-secondary)' }}>{fb.userName}</strong> • {fb.category}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--warning)' }}>
                        {Array.from({ length: 5 }, (_, idx) => (
                          <Star key={idx} size={14} fill={idx < (fb.rating || 5) ? 'currentColor' : 'none'} />
                        ))}
                      </div>
                    </div>

                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                      {fb.comment}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid var(--border)' }}>
                      <Button size="sm" variant="outline" onClick={() => handleHelpful(fb)}>
                        <ThumbsUp size={13} />
                        <span>Helpful ({fb.helpfulCount || 0})</span>
                      </Button>

                      {(isAdmin || fb.userId === user?.id) && (
                        <Button size="sm" variant="ghost" onClick={() => handleDeleteFeedback(fb.id)}>
                          <Trash2 size={13} />
                          <span>Remove</span>
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))', gap: '24px', alignItems: 'start' }}>
          {/* Raise Support Ticket Form */}
          <form onSubmit={handleCreateTicket} className="card-static" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', marginBottom: '4px' }}>Raise a Support Ticket</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Facing a charger issue, stuck session, or payment question? Report it here.
              </p>
            </div>

            <div>
              <label htmlFor="tk-station" className="form-label">Related Station</label>
              <select
                id="tk-station"
                className="form-select"
                value={ticketForm.stationId}
                onChange={(e) => setTicketForm({ ...ticketForm, stationId: Number(e.target.value) })}
              >
                {stations.map((st) => (
                  <option key={st.id} value={st.id}>{st.stationName}</option>
                ))}
              </select>
            </div>

            <div className="grid-2-col" style={{ gap: '12px' }}>
              <div>
                <label htmlFor="tk-category" className="form-label">Issue Type</label>
                <select
                  id="tk-category"
                  className="form-select"
                  value={ticketForm.category}
                  onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                >
                  {SUPPORT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="tk-priority" className="form-label">Urgency</label>
                <select
                  id="tk-priority"
                  className="form-select"
                  value={ticketForm.priority}
                  onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="tk-subject" className="form-label">Subject</label>
              <input
                id="tk-subject"
                type="text"
                className="form-input"
                placeholder="e.g. Connector latch not unlocking at Bay #2"
                value={ticketForm.subject}
                onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="tk-desc" className="form-label">Describe the Issue</label>
              <textarea
                id="tk-desc"
                rows={4}
                className="form-input"
                placeholder="Include bay number, booking ID, or error message shown on screen..."
                value={ticketForm.description}
                onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                required
              />
            </div>

            <Button type="submit" variant="primary" size="lg" loading={submittingTicket} style={{ width: '100%' }}>
              <LifeBuoy size={16} />
              <span>{submittingTicket ? 'Submitting Ticket...' : 'Submit Support Request'}</span>
            </Button>
          </form>

          {/* Support Tickets List */}
          <div className="card-static" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem' }}>
                {isAdmin ? 'All Customer Support Tickets' : 'Your Support Tickets'}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Track live ticket progress and support responses.
              </p>
            </div>

            {loading ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading tickets...</div>
            ) : tickets.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="No Support Tickets" description="Need help? Open a support ticket on the left anytime." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {tickets.map((tk) => (
                  <div key={tk.id} className="surface-inset" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)' }}>
                            {tk.ticketNumber}
                          </span>
                          <Badge variant={ticketBadgeVariant(tk.status)}>{tk.status?.replace('_', ' ')}</Badge>
                          <Badge variant={priorityBadgeVariant(tk.priority)}>{tk.priority}</Badge>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginTop: '4px' }}>
                          {tk.subject}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {tk.stationName} • {tk.category} • By {tk.userName}
                        </div>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                      {tk.description}
                    </p>

                    {tk.adminReply && (
                      <div
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--success-bg)',
                          border: '1px solid var(--success-border)',
                          fontSize: '0.83rem',
                          color: 'var(--success-text)',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '8px',
                        }}
                      >
                        <ShieldCheck size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div>
                          <strong>Support Team Reply:</strong> {tk.adminReply}
                        </div>
                      </div>
                    )}

                    {isAdmin && tk.status !== 'RESOLVED' && (
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '6px', borderTop: '1px solid var(--border)' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Write reply to driver..."
                          value={replyDrafts[tk.id] || ''}
                          onChange={(e) => setReplyDrafts({ ...replyDrafts, [tk.id]: e.target.value })}
                          style={{ flex: 1, minWidth: '180px', padding: '8px 12px', fontSize: '0.84rem' }}
                        />
                        <Button size="sm" variant="primary" onClick={() => handleReplyTicket(tk, 'RESOLVED')}>
                          <CheckCircle2 size={13} />
                          <span>Resolve</span>
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleReplyTicket(tk, 'IN_PROGRESS')}>
                          <Clock size={13} />
                          <span>In Progress</span>
                        </Button>
                      </div>
                    )}

                    {(isAdmin || tk.userId === user?.id) && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button size="sm" variant="ghost" onClick={() => handleDeleteTicket(tk.id)}>
                          <Trash2 size={13} />
                          <span>Remove</span>
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
