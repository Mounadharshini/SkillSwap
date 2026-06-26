export const getInitials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const renderStars = (rating, max = 5) => {
  const stars = [];
  for (let i = 1; i <= max; i++) stars.push(i <= Math.round(rating) ? '★' : '☆');
  return stars.join('');
};

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const formatTime = (date) =>
  new Date(date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

export const formatDateTime = (date) => `${formatDate(date)} at ${formatTime(date)}`;

export const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
};

export const SKILL_CATEGORIES = [
  'Programming','Design','Data Science','Music','Languages',
  'Mathematics','Writing','Finance','Marketing','Photography',
  'Video Editing','Web Development','Mobile Dev','DevOps','Other',
];

export const PROFICIENCY_LEVELS = ['Beginner','Intermediate','Advanced','Expert'];

export const PROFICIENCY_COLORS = {
  Beginner: 'badge-yellow',
  Intermediate: 'badge-green',
  Advanced: 'badge-purple',
  Expert: 'badge-red',
};