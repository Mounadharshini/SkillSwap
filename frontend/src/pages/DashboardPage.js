import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { renderStars, getInitials, formatDateTime } from '../utils/helpers';
import './DashboardPage.css';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [topMatches, setTopMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [sessionsRes, matchesRes] = await Promise.all([
          api.get('/sessions'),
          api.get('/users/matches'),
        ]);

        const now = new Date();
        const upcoming = sessionsRes.data
          .filter((s) => s.status === 'scheduled' && new Date(s.scheduledAt) >= now)
          .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
          .slice(0, 3);

        setUpcomingSessions(upcoming);
        setTopMatches(matchesRes.data.slice(0, 4));

        setStats({
          sessionsCompleted: user?.sessionsCompleted || 0,
          sessionsConducted: user?.sessionsConducted || 0,
          badges: user?.badges?.length || 0,
          rating: user?.rating || 0,
          totalRatings: user?.totalRatings || 0,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user]);

  if (loading) {
    return (
      <div className="page-center">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Hero greeting */}
      <div className="dash-hero">
        <div>
          <h1 className="dash-greeting">
            Hey, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="dash-sub">
            {!user?.skillsOffered?.length
              ? "Complete your profile to start swapping skills →"
              : `You're offering ${user.skillsOffered.length} skill${user.skillsOffered.length > 1 ? 's' : ''} · ${topMatches.length} people can help you learn`}
          </p>
        </div>
        {!user?.skillsOffered?.length && (
          <Link to="/profile" className="btn btn-primary">
            Set Up Profile →
          </Link>
        )}
      </div>

      {/* Stats row */}
      <div className="dash-stats">
        {[
          { label: 'Sessions Taught', value: stats?.sessionsConducted, icon: '🎓' },
          { label: 'Sessions Attended', value: stats?.sessionsCompleted, icon: '📚' },
          { label: 'Your Rating', value: stats?.rating ? `${stats.rating.toFixed(1)} ★` : 'No ratings', icon: '⭐' },
          { label: 'Badges Earned', value: stats?.badges, icon: '🏅' },
        ].map((stat) => (
          <div key={stat.label} className="stat-card card">
            <span className="stat-icon">{stat.icon}</span>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        {/* Top matches */}
        <div className="dash-section">
          <div className="section-header">
            <h2 className="section-title" style={{ marginBottom: 0 }}>Top Matches</h2>
            <Link to="/matches" className="see-all">See all →</Link>
          </div>

          {topMatches.length === 0 ? (
            <div className="card empty-state" style={{ padding: '30px' }}>
              <div className="icon">🤝</div>
              <p>Add skills to your profile to find matches</p>
              <Link to="/profile" className="btn btn-primary btn-sm">Update Profile</Link>
            </div>
          ) : (
            <div className="match-list">
              {topMatches.map((match) => (
                <div key={match._id} className="match-card card">
                  <div className="match-header">
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <div className="avatar" style={{ width: 44, height: 44, fontSize: 16 }}>
                        {getInitials(match.name)}
                      </div>
                    </div>
                    <div className="match-info">
                      <div className="match-name">{match.name}</div>
                      <div className="match-college">{match.college || 'Student'}</div>
                    </div>
                    {match.isBidirectional && (
                      <span className="badge badge-green">Mutual 🔄</span>
                    )}
                  </div>

                  <div className="match-skills">
                    {match.theyCanTeachMe?.slice(0, 2).map((s) => (
                      <span key={s} className="tag tag-offer">📖 {s}</span>
                    ))}
                    {match.iCanTeachThem?.slice(0, 2).map((s) => (
                      <span key={s} className="tag tag-want">🎓 {s}</span>
                    ))}
                  </div>

                  <div className="match-footer">
                    <span className="stars">{renderStars(match.rating)}</span>
                    <Link
                      to={`/matches`}
                      state={{ highlight: match._id }}
                      className="btn btn-secondary btn-sm"
                    >
                      Connect
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming sessions + badges */}
        <div className="dash-aside">
          <div className="dash-section">
            <div className="section-header">
              <h2 className="section-title" style={{ marginBottom: 0 }}>Upcoming</h2>
              <Link to="/sessions" className="see-all">See all →</Link>
            </div>

            {upcomingSessions.length === 0 ? (
              <div className="card" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
                No sessions scheduled
                <br />
                <Link to="/matches" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>
                  Find a match
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {upcomingSessions.map((session) => {
                  const other = session.teacher._id === user?._id ? session.learner : session.teacher;
                  return (
                    <div key={session._id} className="card session-mini">
                      <div className="session-mini-skill">{session.skill}</div>
                      <div className="session-mini-with">with {other?.name}</div>
                      <div className="session-mini-time">📅 {formatDateTime(session.scheduledAt)}</div>
                      {session.meetingLink && (
                        <a href={session.meetingLink} target="_blank" rel="noreferrer" className="btn btn-success btn-sm" style={{ marginTop: 8 }}>
                          Join Meeting
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Badges */}
          {user?.badges?.length > 0 && (
            <div className="dash-section">
              <h2 className="section-title">Your Badges</h2>
              <div className="badges-grid">
                {user.badges.map((badge, i) => (
                  <div key={i} className="badge-card card">
                    <span className="badge-emoji">{badge.icon}</span>
                    <span className="badge-name">{badge.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick links */}
          <div className="quick-links">
            {[
              { to: '/skills', icon: '🔍', label: 'Browse All Skills' },
              { to: '/leaderboard', icon: '🏆', label: 'View Leaderboard' },
            ].map((l) => (
              <Link key={l.to} to={l.to} className="card quick-link">
                <span>{l.icon}</span>
                <span>{l.label}</span>
                <span style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}>→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
