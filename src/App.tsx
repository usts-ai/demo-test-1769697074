import React, { useState, useCallback } from 'react';

// Types
type Priority = 'basse' | 'normale' | 'haute' | 'urgente';
type Status = 'a_faire' | 'en_cours' | 'termine';

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  deadline: string;
  status: Status;
}

// Données initiales
const initialTasks: Task[] = [
  { id: '1', title: 'Revue du design système', priority: 'haute', deadline: '2025-01-30', status: 'a_faire' },
  { id: '2', title: 'Sprint planning Q1', priority: 'urgente', deadline: '2025-01-31', status: 'en_cours' },
  { id: '3', title: 'Documentation API', priority: 'normale', deadline: '2025-02-05', status: 'a_faire' },
  { id: '4', title: 'Tests e2e dashboard', priority: 'haute', deadline: '2025-02-01', status: 'en_cours' },
  { id: '5', title: 'Migration base de données', priority: 'urgente', deadline: '2025-01-29', status: 'termine' },
  { id: '6', title: 'Optimisation performances', priority: 'normale', deadline: '2025-02-10', status: 'a_faire' },
];

const statusConfig: Record<Status, { label: string; color: string; bgColor: string }> = {
  a_faire: { label: 'À faire', color: 'text-amber-600', bgColor: 'bg-amber-500/10 border-amber-500/30' },
  en_cours: { label: 'En cours', color: 'text-blue-600', bgColor: 'bg-blue-500/10 border-blue-500/30' },
  termine: { label: 'Terminé', color: 'text-emerald-600', bgColor: 'bg-emerald-500/10 border-emerald-500/30' },
};

const priorityConfig: Record<Priority, { label: string; dot: string }> = {
  basse: { label: 'Basse', dot: 'bg-slate-400' },
  normale: { label: 'Normale', dot: 'bg-sky-500' },
  haute: { label: 'Haute', dot: 'bg-orange-500' },
  urgente: { label: 'Urgente', dot: 'bg-red-500' },
};

// Images Unsplash (avatars, fond)
const AVATAR_URL = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face';
const HERO_IMG = 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&q=80';

function App() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<Status | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, task: Task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, status: Status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverStatus(status);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOverStatus(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, newStatus: Status) => {
    e.preventDefault();
    setDragOverStatus(null);
    if (draggedTask) {
      setTasks((prev) =>
        prev.map((t) => (t.id === draggedTask.id ? { ...t, status: newStatus } : t))
      );
      setDraggedTask(null);
    }
  }, [draggedTask]);

  const tasksByStatus = (status: Status) => tasks.filter((t) => t.status === status);
  const stats = {
    total: tasks.length,
    enCours: tasksByStatus('en_cours').length,
    urgent: tasks.filter((t) => t.priority === 'urgente' && t.status !== 'termine').length,
    terminees: tasksByStatus('termine').length,
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-900/95 backdrop-blur supports-[backdrop-filter]:bg-slate-900/80">
        <div className="flex items-center justify-between h-16 px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen((o) => !o)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-800 transition-colors"
              aria-label="Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <span className="font-semibold text-lg bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
                TaskFlow
              </span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-1">
            {['Dashboard', 'Tâches', 'Calendrier', 'Équipe'].map((item) => (
              <button
                key={item}
                type="button"
                className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all duration-200"
              >
                {item}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <span className="text-slate-400 text-sm">Aujourd'hui</span>
              <span className="text-slate-200 font-medium text-sm">29 jan.</span>
            </div>
            <button
              type="button"
              className="relative p-1 rounded-full ring-2 ring-slate-700 hover:ring-violet-500/50 transition-all duration-200"
            >
              <img
                src={AVATAR_URL}
                alt="Avatar"
                className="w-9 h-9 rounded-full object-cover"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`
            fixed lg:static inset-y-0 left-0 z-30 w-64 flex-shrink-0
            bg-slate-900/98 border-r border-slate-800
            transform transition-transform duration-300 ease-out
            lg:transform-none pt-16 lg:pt-0
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          <div className="h-full flex flex-col py-4">
            <nav className="px-3 space-y-0.5">
              {[
                { icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Dashboard' },
                { icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', label: 'Tâches' },
                { icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', label: 'Calendrier' },
                { icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z', label: 'Équipe' },
                { icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z', label: 'Paramètres' },
              ].map((item, i) => (
                <button
                  key={item.label}
                  type="button"
                  className={`
                    w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                    ${i === 1 ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'text-slate-400 hover:text-white hover:bg-slate-800'}
                  `}
                >
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            <div className="mt-auto px-3 pt-4 border-t border-slate-800">
              <div
                className="rounded-xl overflow-hidden border border-slate-700/50 bg-slate-800/30 p-3"
                style={{ backgroundImage: `url(${HERO_IMG})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
              >
                <div className="bg-slate-900/80 rounded-lg p-3 backdrop-blur">
                  <p className="text-xs font-medium text-slate-300">Boostez votre productivité</p>
                  <p className="text-xs text-slate-400 mt-0.5">Passez à la version Pro</p>
                  <button type="button" className="mt-2 text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors">
                    En savoir plus →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Overlay mobile */}
        {sidebarOpen && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden fixed inset-0 z-20 bg-slate-950/60 backdrop-blur-sm"
            aria-label="Fermer"
          />
        )}

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          <div className="p-4 lg:p-6 space-y-6">
            {/* Hero / titre */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-gradient-to-br from-slate-800/80 to-slate-900/80">
              <div className="absolute inset-0 opacity-30">
                <img src={HERO_IMG} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="relative px-6 py-8 md:py-10">
                <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                  Tableau de bord
                </h1>
                <p className="mt-1 text-slate-400 max-w-xl">
                  Gérez vos tâches quotidiennes avec priorités et deadlines. Glissez-déposez pour réorganiser.
                </p>
              </div>
            </div>

            {/* Stats widgets */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total tâches', value: stats.total, icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', color: 'from-violet-500/20 to-fuchsia-500/20 border-violet-500/30', iconColor: 'text-violet-400' },
                { label: 'En cours', value: stats.enCours, icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30', iconColor: 'text-blue-400' },
                { label: 'Urgent', value: stats.urgent, icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z', color: 'from-orange-500/20 to-red-500/20 border-orange-500/30', iconColor: 'text-orange-400' },
                { label: 'Terminées', value: stats.terminees, icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30', iconColor: 'text-emerald-400' },
              ].map((widget, i) => (
                <div
                  key={widget.label}
                  className={`
                    group relative rounded-xl border bg-gradient-to-br p-4
                    transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-slate-900/50
                    ${widget.color}
                  `}
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-slate-400 text-sm">{widget.label}</p>
                      <p className="text-2xl font-bold text-white mt-1">{widget.value}</p>
                    </div>
                    <div className={`p-2 rounded-lg bg-slate-800/50 ${widget.iconColor} group-hover:scale-110 transition-transform`}>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={widget.icon} />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Kanban */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Tâches — Glissez-déposez</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {(['a_faire', 'en_cours', 'termine'] as const).map((status) => {
                  const config = statusConfig[status];
                  const isDropTarget = dragOverStatus === status;
                  return (
                    <div
                      key={status}
                      onDragOver={(e) => handleDragOver(e, status)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, status)}
                      className={`
                        rounded-xl border-2 min-h-[280px] p-4 transition-all duration-200
                        ${config.bgColor} ${isDropTarget ? 'ring-2 ring-violet-400 scale-[1.02]' : ''}
                      `}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className={`font-medium ${config.color}`}>{config.label}</span>
                        <span className="text-sm text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded-full">
                          {tasksByStatus(status).length}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {tasksByStatus(status).map((task) => (
                          <div
                            key={task.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, task)}
                            className={`
                              rounded-lg border border-slate-700/50 bg-slate-800/50 p-3 cursor-grab active:cursor-grabbing
                              hover:border-slate-600 hover:bg-slate-800/80 transition-all duration-200
                              ${draggedTask?.id === task.id ? 'opacity-50 scale-95' : ''}
                            `}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${priorityConfig[task.priority].dot}`} />
                              <span className="font-medium text-slate-200 text-sm truncate">{task.title}</span>
                            </div>
                            <div className="flex items-center justify-between mt-2 text-xs text-slate-500">
                              <span>{task.deadline}</span>
                              <span className="text-slate-500">{priorityConfig[task.priority].label}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="border-t border-slate-800 mt-auto">
            <div className="px-4 lg:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <span className="text-slate-400 text-sm">TaskFlow — Application de Gestion de Tâches</span>
              </div>
              <div className="flex items-center gap-6 text-sm text-slate-500">
                <button type="button" className="hover:text-slate-300 transition-colors">Mentions légales</button>
                <button type="button" className="hover:text-slate-300 transition-colors">Confidentialité</button>
                <button type="button" className="hover:text-slate-300 transition-colors">Support</button>
              </div>
            </div>
            <div className="px-4 lg:px-6 py-3 border-t border-slate-800/50 text-center text-slate-500 text-xs">
              © 2025 TaskFlow. Secteur Technologie / Startups.
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;
