import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { getInitials, SKILL_CATEGORIES, PROFICIENCY_LEVELS, renderStars } from '../utils/helpers';
import './ProfilePage.css';

const SkillInput = ({ label, skills, onChange, tagClass }) => {
  const [name, setName] = useState('');
  const [proficiency, setProficiency] = useState('Intermediate');
  const [category, setCategory] = useState('Programming');

  const addSkill = () => {
    if (!name.trim()) return;
    const already = skills.some((s) => s.name.toLowerCase() === name.trim().toLowerCase());
    if (already) { toast.error('Skill already added'); return; }
    onChange([...skills, { name: name.trim(), proficiency, category }]);
    setName('');
  };

  const removeSkill = (idx) => onChange(skills.filter((_, i) => i !== idx));

  return (
    <div className="skill-section">
      <h3 className="skill-section-title">{label}</h3>

      <div className="skill-tags">
        {skills.map((s, i) => (
          <span key={i} className={`tag ${tagClass}`}>
            {s.name}
            <span className="skill-level">· {s.proficiency}</span>
            <button className="tag-remove" onClick={() => removeSkill(i)}>✕</button>
          </span>
        ))}
        {skills.length === 0 && (
          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>None added yet</span>
        )}
      </div>

      <div className="skill-add-row">
        <input
          className="form-input"
          placeholder="e.g. Python, Figma, Guitar..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
          style={{ flex: 2 }}
        />
        <select className="form-select" value={proficiency} onChange={(e) => setProficiency(e.target.value)} style={{ flex: 1 }}>
          {PROFICIENCY_LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
        <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)} style={{ flex: 1 }}>
          {SKILL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="btn btn-primary" onClick={addSkill}>+ Add</button>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    college: user?.college || '',
    bio: user?.bio || '',
    skillsOffered: user?.skillsOffered || [],
    skillsWanted: user?.skillsWanted || [],
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', form);
      updateUser(data);
      toast.success('Profile saved!');
    } catch (err) {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar-wrap">
          <div className="avatar profile-avatar">
            {getInitials(form.name)}
          </div>
          {user?.rating > 0 && (
            <div className="profile-rating">
              <span className="stars">{renderStars(user.rating)}</span>
              <span>{user.rating.toFixed(1)} ({user.totalRatings} reviews)</span>
            </div>
          )}
        </div>

        <div className="profile-meta">
          <h1 className="profile-name">{form.name || 'Your Name'}</h1>
          <p className="profile-college">{form.college || 'College / Institution'}</p>
          <div className="profile-stats-row">
            <span>🎓 {user?.sessionsConducted || 0} taught</span>
            <span>📚 {user?.sessionsCompleted || 0} attended</span>
            <span>🏅 {user?.badges?.length || 0} badges</span>
          </div>
        </div>
      </div>

      {/* Badges */}
      {user?.badges?.length > 0 && (
        <div className="profile-badges-section card">
          <h2 className="section-title">Your Badges</h2>
          <div className="badges-flex">
            {user.badges.map((b, i) => (
              <div key={i} className="badge-pill">
                <span>{b.icon}</span> {b.name}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="profile-form card">
        <h2 className="section-title">Edit Profile</h2>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">College / Institution</label>
            <input className="form-input" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} placeholder="e.g. IIT Madras" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Bio</label>
          <textarea
            className="form-input"
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Tell others what you're passionate about..."
            rows={3}
            style={{ resize: 'vertical' }}
          />
        </div>

        <hr className="profile-divider" />

        <SkillInput
          label="Skills I Can Teach 🎓"
          skills={form.skillsOffered}
          onChange={(s) => setForm({ ...form, skillsOffered: s })}
          tagClass="tag-offer"
        />

        <hr className="profile-divider" />

        <SkillInput
          label="Skills I Want to Learn 📚"
          skills={form.skillsWanted}
          onChange={(s) => setForm({ ...form, skillsWanted: s })}
          tagClass="tag-want"
        />

        <div style={{ marginTop: 24 }}>
          <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
