import {
  FiAward,
  FiBookOpen,
  FiCheckSquare,
  FiClipboard,
  FiGrid,
  FiLayers,
  FiLink,
  FiUsers,
} from 'react-icons/fi';

export const ACADEMIC_NAV_ITEMS = [
  { id: 'dashboard', label: 'Tableau de bord', path: '/dashboard', icon: FiGrid },
  { id: 'students', label: 'Inscriptions élèves', path: '/students', icon: FiUsers },
  { id: 'classes', label: 'Classes', path: '/classes', icon: FiLayers },
  { id: 'subjects', label: 'Matières', path: '/subjects', icon: FiBookOpen },
  { id: 'teacherSubjects', label: 'Affectations', path: '/teacher-subjects', icon: FiLink },
  { id: 'assessments', label: 'Évaluations', path: '/assessments', icon: FiClipboard },
  { id: 'grades', label: 'Notes', path: '/grades', icon: FiAward },
  { id: 'attendances', label: 'Présences', path: '/attendances', icon: FiCheckSquare },
];

const byId = (ids) => ACADEMIC_NAV_ITEMS.filter((item) => ids.includes(item.id));

export const ROLE_CONFIG = {
  admin: {
    label: 'Administrateur',
    shortLabel: 'Admin',
    color: '#5538EE',
    nav: ACADEMIC_NAV_ITEMS,
  },
  teacher: {
    label: 'Enseignant',
    shortLabel: 'Prof',
    color: '#11BFAE',
    nav: byId(['dashboard', 'classes', 'subjects', 'teacherSubjects', 'assessments', 'grades', 'attendances']),
  },
  student: {
    label: 'Étudiant',
    shortLabel: 'Élève',
    color: '#16A34A',
    nav: byId(['dashboard', 'subjects', 'assessments', 'grades', 'attendances']),
  },
  parent: {
    label: 'Parent / Tuteur',
    shortLabel: 'Parent',
    color: '#F59E0B',
    nav: byId(['dashboard', 'assessments', 'grades', 'attendances']),
  },
};

export const DEFAULT_ROLE = 'admin';
export const roleOptions = Object.entries(ROLE_CONFIG).map(([value, config]) => ({
  value,
  label: config.label,
}));

export const getRoleConfig = (role) => ROLE_CONFIG[role] || ROLE_CONFIG[DEFAULT_ROLE];
