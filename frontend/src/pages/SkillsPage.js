import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { getInitials, renderStars, PROFICIENCY_COLORS } from '../utils/helpers';
import toast from 'react-hot-toast';
import './SkillsPage.css';

const SkillsPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtered, setFiltered] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/users/skills');
        setUsers(data);
        setFiltered(data);
      } catch {
        toast.error('Failed to load skills');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  useEffect(() => {
    if (!search.trim()) { setFiltered(users); return; }
    const t = search.toLowerCase();
    setFiltered(users.filter(u =>
      u.skillsOffered.some(s => s.name.toLowerCase().includes(t)) ||
      u.skillsWanted.some(s => s.name.toLowerCase().includes(t)) ||
      u.name.toLowerCase().includes(t)
    ));
  }, [search, users]);

  if (loading) return <div className="page-center"><div className="spinner" /></div>;

  return (
    <div className="skills-page">
      <div className="skills-hero">
        <h1>Browse <span className="gradient-text">Skills</span></h1>
        <p style={{ color: 'var(--text-secondary)' }}>Discover what the community is teaching and learning</p>
        <input className="form-input skills-search" placeholder="🔍  Search skills, people..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state card"><div className="icon">🔍</div><p>No results for "{search}"</p></div>
      ) : (
        <div className="skills-grid">
          {filtered.map(u => (
            <div key={u._id} className="skill-user-card card">
              <div className="skill-user-top">
                <div className="avatar" style={{ width: 48, height: 48, fontSize: 17 }}>{getInitials(u.name)}</div>
                <div>
                  <div className="skill-user-name">{u.name}</div>
                  <div className="skill-user-college">{u.college || 'Student'}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <span className="stars" style={{ fontSize: 12 }}>{renderStars(u.rating)}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{u.sessionsConducted || 0} sessions</span>
                  </div>
                </div>
              </div>
              {u.skillsOffered.length > 0 && (
                <div className="skill-group">
                  <div className="skill-group-label">🎓 Offers</div>
                  <div className="skill-tags-row">
                    {u.skillsOffered.map((s, i) => (
                      <span key={i} className="tag tag-offer">
                        {s.name}
                        <span className={`badge ${PROFICIENCY_COLORS[s.proficiency]} badge-tiny`}>{s.proficiency}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {u.skillsWanted.length > 0 && (
                <div className="skill-group">
                  <div className="skill-group-label">📚 Wants</div>
                  <div className="skill-tags-row">
                    {u.skillsWanted.map((s, i) => (
                      <span key={i} className="tag tag-want">{s.name}</span>
                    ))}
                  </div>
                </div>
              )}
              {u.badges?.length > 0 && (
                <div className="skill-badges">
                  {u.badges.slice(0, 2).map((b, i) => (
                    <span key={i} className="badge badge-purple">{b.icon} {b.name}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SkillsPage;
