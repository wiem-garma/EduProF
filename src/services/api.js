const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

export const ENDPOINTS = {
  classes: '/classes',
  subjects: '/subjects',
  studentClasses: '/student-classes',
  grades: '/grades',
  attendances: '/attendances',
  assessments: '/assessments',
  teacherSubjects: '/teacher-subjects',
};

const buildUrl = (endpoint, id) => {
  const path = id ? `${endpoint}/${id}` : endpoint;
  return `${API_BASE_URL}${path}`;
};

const readError = async (response) => {
  const body = await response.json().catch(() => ({}));
  return body.message || body.error || `Erreur ${response.status}: ${response.statusText}`;
};

const request = async (endpoint, options = {}) => {
  const response = await fetch(endpoint, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  if (response.status === 204) return null;
  return response.json();
};

export const listResource = (endpoint) => request(buildUrl(endpoint));

export const getResource = (endpoint, id) => request(buildUrl(endpoint, id));

export const createResource = (endpoint, payload) =>
  request(buildUrl(endpoint), {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateResource = (endpoint, id, payload) =>
  request(buildUrl(endpoint, id), {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteResource = (endpoint, id) =>
  request(buildUrl(endpoint, id), {
    method: 'DELETE',
  });

export const fetchAcademicOverview = async () => {
  const entries = await Promise.allSettled(
    Object.entries(ENDPOINTS).map(async ([key, endpoint]) => [key, await listResource(endpoint)])
  );

  return entries.reduce((overview, result) => {
    if (result.status === 'fulfilled') {
      const [key, value] = result.value;
      overview[key] = Array.isArray(value) ? value : [];
    }
    return overview;
  }, {});
};

export const fetchStudents = () => listResource(ENDPOINTS.studentClasses);
export const createStudent = (student) => createResource(ENDPOINTS.studentClasses, student);
export const updateStudent = (id, student) => updateResource(ENDPOINTS.studentClasses, id, student);
export const deleteStudent = (id) => deleteResource(ENDPOINTS.studentClasses, id);
