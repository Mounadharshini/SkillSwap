import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { getInitials, renderStars } from '../utils/helpers';
import './MatchesPage.css';

const MatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const { data } = await api.get('/users/matches');
        setMatches(data);
      } catch (err) {
        toast.error('Failed to load matches');
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const handleConnect = async (match) => {
    setConnecting(match._id);
    try {
      const { data } = await api.post('/chat/match-request', {
        targetUserId: match._id,
        matchedSkills: [
          ...(match.theyCanTeachMe || []).map((s) => ({
            user1Offers: '',
            user2Offers: s,
          })),
          ...(match.iCanTeachThem || []).map((s) => ({
            user1Offers: s,
            user2Offers: '',
          })),
        ],
      });
      toast.success(`Connected with ${match.name}! Start chatting.`);
      navigate('/chat', { state: { matchId: data._id, user: match } });
    } catch (err) {
      toast.error('Failed to connect');
    } finally {
      setConnecting(null);
    }
  };

  if (loading) {
    return <div className="page-center"><div className="spinner" /></div>;
  }

  return (
    <div className="matches-page">
      <div className="matches-hero">
        <h1 className="section-title" style={{ fontSize: 28, marginBottom: 8 }}>
          Your <span className="gradient-text">Smart Matches</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Ranked by mutual skill overlap and reputation. 🤝 Mutual = you can both teach each other.
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="empty-state card">
          <div className="icon">🔍</div>
          <h3>No matches found yet</h3>
          <p>Add skills to your profile — both what you offer and what you want to learn.</p>
          <a href="/profile" className="btn btn-primary">Update Profile</a>
        </div>
      ) : (
        <div className="matches-grid">
          {matches.map((match) => {
            const scorePercent = Math.min((match.matchScore / 60) * 100, 100);
            return (
              <div key={match._id} className="match-full-card card">
                {match.isBidirectional && (
                  <div className="mutual-banner">🔄 Mutual Swap</div>
                )}

                <div className="match-top">
                  <div className="match-avatar-wrap">
                    <div className="avatar" style={{ width: 56, height: 56, fontSize: 20 }}>
                      {getInitials(match.name)}
                    </div>
                  </div>
                  <div className="match-details">
                    <div className="match-name-row">
                      <h3>{match.name}</h3>
                    </div>
                    <div className="match-college">{match.college || 'Student'}</div>
                    <div className="match-rating-row">
                      <span className="stars">{renderStars(match.rating)}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {match.rating ? match.rating.toFixed(1) : 'New'}
                        {match.totalRatings > 0 && ` (${match.totalRatings})`}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 8 }}>
                        · {match.sessionsConducted || 0} sessions
                      </span>
                    </div>
                  </div>
                </div>

                {/* Match score bar */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    <span>Match Quality</span>
                    <span>{Math.round(scorePercent)}%</span>
                  </div>
                  <div className="match-bar">
                    <div className="match-bar-fill" style={{ width: `${scorePercent}%` }} />
                  </div>
                </div>

                <div className="skill-exchange">
                  {match.theyCanTeachMe?.length > 0 && (
                    <div className="skill-exchange-col">
                      <div className="skill-exchange-label">They can teach you</div>
                      <div className="skill-exchange-tags">
                        {match.theyCanTeachMe.map((s) => (
                          <span key={s} className="tag tag-offer">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {match.iCanTeachThem?.length > 0 && (
                    <div className="skill-exchange-col">
                      <div className="skill-exchange-label">You can teach them</div>
                      <div className="skill-exchange-tags">
                        {match.iCanTeachThem.map((s) => (
                          <span key={s} className="tag tag-want">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {match.badges?.length > 0 && (
                  <div className="match-badges">
                    {match.badges.slice(0, 3).map((b, i) => (
                      <span key={i} className="badge badge-purple">{b.icon} {b.name}</span>
                    ))}
                  </div>
                )}

                <button
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: 14 }}
                  onClick={() => handleConnect(match)}
                  disabled={connecting === match._id}
                >
                  {connecting === match._id ? 'Connecting...' : '💬 Connect & Chat'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MatchesPage;
