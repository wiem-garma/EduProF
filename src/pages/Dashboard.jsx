import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiBookOpen, FiCalendar, FiPlus, FiUsers } from 'react-icons/fi';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { fetchAcademicOverview } from '../services/api';
import { formatClass, formatDate, formatSubject, statusLabel } from '../utils/formatters';

const Metric = ({ label, value, detail, icon: Icon, accent = 'primary', featured = false }) => {
  const accentClass = {
    primary: 'bg-primary/10 text-primary',
    teal: 'bg-accent/[0.12] text-teal-700',
    warning: 'bg-warning/[0.12] text-amber-700',
    danger: 'bg-danger/10 text-red-700',
  }[accent];

  if (featured) {
    return (
      <Card className="border-primary bg-primary p-4 text-white shadow-[0_18px_34px_rgba(85,56,238,0.24)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase text-white/70">{label}</p>
            <p className="mt-3 text-2xl font-extrabold">{value}</p>
            <p className="mt-1 text-xs font-bold text-white/70">{detail}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-white">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase text-soft-muted">{label}</p>
          <p className="mt-3 text-2xl font-extrabold text-ink">{value}</p>
          <p className="mt-1 text-xs font-bold text-muted">{detail}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentClass}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
};

const percent = (value) => `${Math.round(value)} %`;

export const Dashboard = () => {
  const [overview, setOverview] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    fetchAcademicOverview()
      .then((data) => {
        if (mounted) setOverview(data);
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const students = overview.studentClasses || [];
    const attendances = overview.attendances || [];
    const grades = overview.grades || [];
    const assessments = overview.assessments || [];
    const presentCount = attendances.filter((item) => item.status === 'present').length;
    const average = grades.length
      ? grades.reduce((total, grade) => total + Number(grade.value || 0), 0) / grades.length
      : 0;
    const attendanceRate = attendances.length ? (presentCount / attendances.length) * 100 : 0;

    return {
      students: students.length,
      classes: overview.classes?.length || 0,
      subjects: overview.subjects?.length || 0,
      assessments: assessments.length,
      average,
      attendanceRate,
    };
  }, [overview]);

  const classBars = useMemo(() => {
    const enrollments = overview.studentClasses || [];
    const classes = overview.classes || [];
    const byClass = enrollments.reduce((map, item) => {
      const id = item.classId?._id || item.classId;
      map[id] = (map[id] || 0) + 1;
      return map;
    }, {});

    return classes.slice(0, 7).map((item) => ({
      label: item.name || item.level || 'Classe',
      value: byClass[item._id] || 0,
      capacity: item.capacity || 1,
    }));
  }, [overview]);

  const upcomingAssessments = useMemo(() => {
    const today = new Date();
    return (overview.assessments || [])
      .filter((item) => item.date && new Date(item.date) >= today)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 4);
  }, [overview]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-soft-muted">
            <span>Académique</span>
            <span>/</span>
            <span className="text-ink">Tableau de bord</span>
          </div>
          <h1 className="text-2xl font-extrabold text-ink">Service académique</h1>
          <p className="mt-1 text-sm font-semibold text-muted">
            Vue consolidée des classes, inscriptions, notes, présences et évaluations.
          </p>
        </div>
        <Button as={Link} to="/students" icon={FiPlus}>
          Nouvelle inscription
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-warning/25 bg-warning/[0.12] px-4 py-3 text-sm font-bold text-amber-800">
          API indisponible : {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric label="Élèves inscrits" value={loading ? '...' : stats.students} detail={`${stats.classes} classes actives`} icon={FiUsers} featured />
        <Metric label="Présence" value={loading ? '...' : percent(stats.attendanceRate)} detail="Depuis les pointages" icon={FiArrowUpRight} accent="teal" />
        <Metric label="Moyenne générale" value={loading ? '...' : stats.average.toFixed(1)} detail={`${overview.grades?.length || 0} notes saisies`} icon={FiBookOpen} accent="warning" />
        <Metric label="Évaluations" value={loading ? '...' : stats.assessments} detail={`${stats.subjects} matières suivies`} icon={FiCalendar} accent="primary" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.8fr_1fr]">
        <Card className="p-5">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold text-ink">Activité par classe</h2>
              <p className="text-xs font-semibold text-soft-muted">Inscriptions comparées aux capacités</p>
            </div>
            <Badge variant="teal">Année courante</Badge>
          </div>
          <div className="flex h-72 items-end gap-4 rounded-lg bg-surface-soft p-5">
            {classBars.length === 0 && (
              <div className="flex h-full w-full items-center justify-center text-sm font-bold text-soft-muted">
                Aucune classe disponible
              </div>
            )}
            {classBars.map((item) => {
              const height = Math.max(12, Math.min(100, (item.value / Math.max(item.capacity, item.value, 1)) * 100));

              return (
                <div key={item.label} className="flex h-full flex-1 flex-col justify-end gap-3">
                  <div className="flex flex-1 items-end">
                    <div className="chart-bar w-full" style={{ height: `${height}%` }} />
                  </div>
                  <div className="text-center">
                    <p className="truncate text-xs font-extrabold text-ink">{item.value}</p>
                    <p className="truncate text-[11px] font-bold text-soft-muted">{item.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-4 text-base font-extrabold text-ink">Prochaines évaluations</h2>
            <div className="space-y-3">
              {upcomingAssessments.length === 0 && (
                <p className="text-sm font-bold text-soft-muted">Aucune évaluation planifiée.</p>
              )}
              {upcomingAssessments.map((item) => (
                <div key={item._id} className="rounded-lg border border-border bg-surface-soft/60 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold text-ink">{item.title}</p>
                      <p className="mt-1 text-xs font-bold text-muted">
                        {formatSubject(item.subjectId)} / {formatClass(item.classId)}
                      </p>
                    </div>
                    <Badge variant="warning">{statusLabel(item.type)}</Badge>
                  </div>
                  <p className="mt-3 text-xs font-extrabold text-primary">{formatDate(item.date)}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border-primary/20 bg-[#171530] p-5 text-white shadow-[0_18px_36px_rgba(20,20,43,0.18)]">
            <p className="text-xs font-extrabold uppercase text-accent">EDUPRO</p>
            <h2 className="mt-6 text-xl font-extrabold">Connecter. Collaborer. Progresser ensemble.</h2>
            <p className="mt-3 text-sm font-semibold text-indigo-100">
              Une interface centrée sur le microservice académique existant.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};
