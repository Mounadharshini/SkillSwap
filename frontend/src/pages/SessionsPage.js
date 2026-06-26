import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { getInitials, formatDateTime, renderStars } from '../utils/helpers';
import './SessionsPage.css';

const ReviewModal = ({ session, onClose, onSubmit, currentUser }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const reviewee =
    session.teacher._id === currentUser._id ? session.learner : session.teacher;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Rate your session with {reviewee?.name}</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Topic: <strong>{session.skill}</strong>
        </p>

        <div className="rating-picker">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              className={`star-btn ${n <= rating ? 'active' : ''}`}
              onClick={() => setRating(n)}
            >
              ★
            </button>
          ))}
          <span style={{ marginLeft: 8, color: 'var(--text-secondary)', fontSize: 14 }}>{rating}/5</span>
        </div>

        <div className="form-group">
          <label className="form-label">Review (optional)</label>
          <textarea
            className="form-input"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience..."
          />
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button className="btn btn-primary" onClick={() => onSubmit(session._id, rating, comment, reviewee._id)}>
            Submit Review
          </button>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

const ScheduleModal = ({ conversations, onClose, onSchedule }) => {
  const [form, setForm] = useState({
    matchId: '',
    learnerId: '',
    skill: '',
    scheduledAt: '',
    duration: 60,
    meetingLink: '',
    notes: '',
  });

  const handleSubmit = async () => {
    if (!form.matchId || !form.skill || !form.scheduledAt) {
      toast.error('Fill in required fields');
      return;
    }
    onSchedule(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Schedule a Session</h3>

        <div className="form-group">
          <label className="form-label">Select Match *</label>
          <select
            className="form-select"
            value={form.matchId}
            onChange={(e) => {
              const conv = conversations.find((c) => c.matchId === e.target.value);
              setForm({ ...form, matchId: e.target.value, learnerId: conv?.otherUser?._id || '' });
            }}
          >
            <option value="">-- Choose a connection --</option>
            {conversations.map((c) => (
              <option key={c.matchId} value={c.matchId}>
                {c.otherUser?.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Skill / Topic *</label>
          <input className="form-input" value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })} placeholder="e.g. Python Basics, UI Design" />
        </div>

        <div className="form-row-modal">
          <div className="form-group">
            <label className="form-label">Date & Time *</label>
            <input type="datetime-local" className="form-input" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Duration (min)</label>
            <select className="form-select" value={form.duration} onChange={(e) => setForm({ ...form, duration: +e.target.value })}>
              {[30, 45, 60, 90, 120].map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Meeting Link (optional)</label>
          <input className="form-input" value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} placeholder="https://meet.google.com/..." />
        </div>

        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="What will you cover?" />
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button className="btn btn-primary" onClick={handleSubmit}>Schedule Session</button>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

const SessionsPage = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [reviewModal, setReviewModal] = useState(null);
  const [scheduleModal, setScheduleModal] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [sessRes, convRes] = await Promise.all([
          api.get('/sessions'),
          api.get('/chat/conversations'),
        ]);
        setSessions(sessRes.data);
        setConversations(convRes.data);
      } catch (err) {
        toast.error('Failed to load sessions');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSchedule = async (form) => {
    try {
      const { data } = await api.post('/sessions', form);
      setSessions((prev) => [...prev, data]);
      setScheduleModal(false);
      toast.success('Session scheduled! ✅');
    } catch (err) {
      toast.error('Failed to schedule session');
    }
  };

  const handleMarkComplete = async (sessionId) => {
    try {
      const { data } = await api.put(`/sessions/${sessionId}`, { status: 'completed' });
      setSessions((prev) => prev.map((s) => (s._id === sessionId ? data : s)));
      toast.success('Session marked as completed!');
    } catch (err) {
      toast.error('Failed to update session');
    }
  };

  const handleReview = async (sessionId, rating, comment, revieweeId) => {
    try {
      await api.post(`/sessions/${sessionId}/review`, { rating, comment, revieweeId });
      toast.success('Review submitted! ⭐');
      setReviewModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
  };

  const now = new Date();
  const upcoming = sessions.filter((s) => s.status === 'scheduled' && new Date(s.scheduledAt) >= now);
  const past = sessions.filter((s) => s.status === 'completed' || (s.status === 'scheduled' && new Date(s.scheduledAt) < now));

  const displayed = tab === 'upcoming' ? upcoming : past;

  if (loading) return <div className="page-center"><div className="spinner" /></div>;

  return (
    <div className="sessions-page">
      <div className="sessions-header">
        <div>
          <h1 className="section-title" style={{ fontSize: 28, marginBottom: 4 }}>Sessions</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your learning and teaching schedule</p>
        </div>
        <button className="btn btn-primary" onClick={() => setScheduleModal(true)}>
          + Schedule Session
        </button>
      </div>

      <div className="sessions-tabs">
        <button className={`tab-btn ${tab === 'upcoming' ? 'active' : ''}`} onClick={() => setTab('upcoming')}>
          Upcoming ({upcoming.length})
        </button>
        <button className={`tab-btn ${tab === 'past' ? 'active' : ''}`} onClick={() => setTab('past')}>
          Past ({past.length})
        </button>
      </div>

      {displayed.length === 0 ? (
        <div className="empty-state card">
          <div className="icon">{tab === 'upcoming' ? '📅' : '📚'}</div>
          <h3>{tab === 'upcoming' ? 'No upcoming sessions' : 'No past sessions'}</h3>
          <p>{tab === 'upcoming' ? 'Connect with a match and schedule your first session!' : 'Completed sessions will appear here.'}</p>
          {tab === 'upcoming' && (
            <button className="btn btn-primary" onClick={() => setScheduleModal(true)}>
              Schedule Now
            </button>
          )}
        </div>
      ) : (
        <div className="sessions-grid">
          {displayed.map((session) => {
            const isTeacher = session.teacher?._id === user?._id;
            const other = isTeacher ? session.learner : session.teacher;
            const hasReviewed = session.reviews?.some((r) => r.reviewer === user?._id || r.reviewer?._id === user?._id);
            const isPast = session.status === 'completed' || new Date(session.scheduledAt) < now;

            return (
              <div key={session._id} className="session-card card">
                <div className="session-card-top">
                  <div className="session-role-badge">
                    {isTeacher ? '🎓 Teaching' : '📚 Learning'}
                  </div>
                  <span className={`badge ${session.status === 'completed' ? 'badge-green' : 'badge-yellow'}`}>
                    {session.status}
                  </span>
                </div>

                <div className="session-skill">{session.skill}</div>

                <div className="session-with">
                  <div className="avatar" style={{ width: 32, height: 32, fontSize: 12 }}>
                    {getInitials(other?.name)}
                  </div>
                  <span>with <strong>{other?.name}</strong></span>
                </div>

                <div className="session-time">
                  📅 {formatDateTime(session.scheduledAt)}
                  <span className="session-duration">· {session.duration} min</span>
                </div>

                {session.notes && (
                  <div className="session-notes">📝 {session.notes}</div>
                )}

                <div className="session-actions">
                  {session.meetingLink && (
                    <a href={session.meetingLink} target="_blank" rel="noreferrer" className="btn btn-success btn-sm">
                      Join Meeting 🎥
                    </a>
                  )}
                  {!isPast && (
                    <button className="btn btn-secondary btn-sm" onClick={() => handleMarkComplete(session._id)}>
                      Mark Complete
                    </button>
                  )}
                  {session.status === 'completed' && !hasReviewed && (
                    <button className="btn btn-primary btn-sm" onClick={() => setReviewModal(session)}>
                      ⭐ Review
                    </button>
                  )}
                  {hasReviewed && (
                    <span className="badge badge-green">✓ Reviewed</span>
                  )}
                </div>

                {/* Show existing reviews */}
                {session.reviews?.length > 0 && (
                  <div className="session-reviews">
                    {session.reviews.map((r, i) => (
                      <div key={i} className="mini-review">
                        <span className="stars" style={{ fontSize: 11 }}>{renderStars(r.rating)}</span>
                        {r.comment && <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 6 }}>{r.comment}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {reviewModal && (
        <ReviewModal
          session={reviewModal}
          onClose={() => setReviewModal(null)}
          onSubmit={handleReview}
          currentUser={user}
        />
      )}

      {scheduleModal && (
        <ScheduleModal
          conversations={conversations}
          onClose={() => setScheduleModal(false)}
          onSchedule={handleSchedule}
        />
      )}
    </div>
  );
};

export default SessionsPage;
