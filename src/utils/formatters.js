export const getId = (value) => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value._id || value.id || '';
};

export const shortId = (value) => {
  const id = getId(value);
  return id ? `${id.slice(0, 6)}...${id.slice(-4)}` : 'Non défini';
};

export const formatUser = (user) => {
  if (!user) return 'Utilisateur non défini';
  if (typeof user === 'string') return shortId(user);

  const firstName = user.firstName || user.prenom || '';
  const lastName = user.lastName || user.nom || '';
  const fullName = `${firstName} ${lastName}`.trim();

  return fullName || user.email || shortId(user);
};

export const formatClass = (schoolClass) => {
  if (!schoolClass) return 'Classe non définie';
  if (typeof schoolClass === 'string') return shortId(schoolClass);

  const section = schoolClass.section ? ` ${schoolClass.section}` : '';
  return schoolClass.name || `${schoolClass.level || 'Niveau'}${section}`.trim() || shortId(schoolClass);
};

export const formatSubject = (subject) => {
  if (!subject) return 'Matière non définie';
  if (typeof subject === 'string') return shortId(subject);
  return subject.name || subject.code || shortId(subject);
};

export const formatDate = (date) => {
  if (!date) return 'Non planifié';

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return 'Date invalide';

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
};

export const toDateInputValue = (date) => {
  if (!date) return '';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
};

export const asNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const initials = (value) => {
  if (!value) return 'ED';
  if (typeof value === 'object') return initials(formatUser(value));

  const parts = String(value).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ED';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

export const normalizeForSearch = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const statusLabel = (value) => {
  const labels = {
    active: 'Actif',
    inactive: 'Inactif',
    present: 'Présent',
    absent: 'Absent',
    late: 'Retard',
    quiz: 'Quiz',
    exam: 'Examen',
    td: 'TD',
    controle: 'Contrôle',
    others: 'Autre',
  };

  return labels[value] || value || 'Non défini';
};
