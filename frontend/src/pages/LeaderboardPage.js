import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { getInitials, renderStars } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './LeaderboardPage.css';

const MEDALS = ['🥇', '🥈', '🥉'];

const LeaderboardPage = () => {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/users/leaderboard');
        setLeaders(data);
      } catch { toast.error('Failed to load leaderboard'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="page-center"><div className="spinner" /></div>;

  return (
    <div className="lb-page">
      <div className="lb-hero">
        <h1>🏆 <span className="gradient-text">Leaderboard</span></h1>
        <p style={{ color: 'var(--text-secondary)' }}>Top contributors ranked by sessions taught and community rating</p>
      </div>

      {leaders.length === 0 ? (
        <div className="empty-state card"><div className="icon">🏆</div><p>No leaders yet — complete sessions to appear here!</p></div>
      ) : (
        <>
          {/* Podium for top 3 */}
          {leaders.length >= 3 && (
            <div className="podium">
              {[leaders[1], leaders[0], leaders[2]].map((l, idx) => {
                const rank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
                return (
                  <div key={l._id} className={`podium-slot rank-${rank}`}>
                    <div className="podium-medal">{MEDALS[rank - 1]}</div>
                    <div className="avatar podium-avatar" style={{ fontSize: 20 }}>{getInitials(l.name)}</div>
                    <div className="podium-name">{l.name.split(' ')[0]}</div>
                    <div className="podium-sessions">{l.sessionsConducted} sessions</div>
                    <div className="podium-block" style={{ height: rank === 1 ? 80 : rank === 2 ? 60 : 40 }} />
                  </div>
                );
              })}
            </div>
          )}

          {/* Full table */}
          <div className="lb-table card">
            <div className="lb-table-header">
              <span>#</span>
              <span>User</span>
              <span>Sessions Taught</span>
              <span>Rating</span>
              <span>Badges</span>
            </div>
            {leaders.map((l, i) => (
              <div key={l._id} className={`lb-row ${l._id === user?._id ? 'lb-row-me' : ''}`}>
                <span className="lb-rank">
                  {i < 3 ? MEDALS[i] : `#${i + 1}`}
                </span>
                <div className="lb-user">
                  <div className="avatar" style={{ width: 36, height: 36, fontSize: 13 }}>{getInitials(l.name)}</div>
                  <div>
                    <div className="lb-name">{l.name}{l._id === user?._id && <span className="badge badge-purple" style={{ marginLeft: 6 }}>You</span>}</div>
                    <div className="lb-college">{l.college || 'Student'}</div>
                  </div>
                </div>
                <div className="lb-stat">
                  <span className="lb-big">{l.sessionsConducted}</span>
                  <span className="lb-small">taught</span>
                </div>
                <div className="lb-stat">
                  <span className="stars">{renderStars(l.rating)}</span>
                  <span className="lb-small">{l.rating ? l.rating.toFixed(1) : 'N/A'} ({l.totalRatings})</span>
                </div>
                <div className="lb-badges">
                  {l.badges?.slice(0, 2).map((b, bi) => (
                    <span key={bi} title={b.name}>{b.icon}</span>
                  ))}
                  {l.badges?.length > 2 && <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>+{l.badges.length - 2}</span>}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default LeaderboardPage;
