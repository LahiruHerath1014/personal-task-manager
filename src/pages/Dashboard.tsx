import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import {CheckCircle2, Clock3, ListTodo, AlertCircle, ArrowRight,} from 'lucide-react'
import { useTaskStore } from '../store/taskStore'

export default function Dashboard() {
  const { tasks, fetchTasks, isLoading, error } = useTaskStore()

  useEffect(() => {
    void fetchTasks()
  }, [fetchTasks])

  const completed = tasks.filter((task) => task.status === 'completed').length
  const pending = tasks.filter((task) => task.status === 'pending').length
  const inProgress = tasks.filter((task) => task.status === 'in-progress').length
  const overdue = tasks.filter(
    (task) =>
      task.status !== 'completed' &&
      new Date(task.dueDate) < new Date(new Date().toDateString()),
  ).length

  const stats = [
    { label: 'Total tasks', value: tasks.length, icon: ListTodo, color: 'blue' },
    { label: 'Completed', value: completed, icon: CheckCircle2, color: 'green' },
    { label: 'In progress', value: inProgress, icon: Clock3, color: 'orange' },
    { label: 'Overdue', value: overdue, icon: AlertCircle, color: 'red' },
  ]

  const recentTasks = [...tasks]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 5)

  if (isLoading) {
    return <div className="page-container"><p>Loading dashboard...</p></div>
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-panel" role="alert">
          {error}
          <button className="secondary-button" onClick={() => void fetchTasks()}>
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="page-description">
            Here's what's happening with your tasks.
          </p>
        </div>
        <Link to="/tasks" className="primary-button">
          View all tasks <ArrowRight size={17} />
        </Link>
      </header>

      <section className="stats-grid" aria-label="Task statistics">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <article className="stat-card" key={label}>
            <div className={`stat-icon ${color}`}><Icon size={21} /></div>
            <div>
              <p>{label}</p>
              <h2>{value}</h2>
            </div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="content-card recent-card">
          <div className="section-heading">
            <div>
              <h2>Recent tasks</h2>
              <p>Your latest task activity</p>
            </div>
            <Link to="/tasks" className="text-link">
              See all <ArrowRight size={15} />
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <div className="empty-state">
              <ListTodo size={32} />
              <p>No tasks yet. Create your first task.</p>
              <Link to="/tasks" className="text-link">Go to tasks</Link>
            </div>
          ) : (
            <div className="recent-list">
              {recentTasks.map((task) => (
                <div className="recent-task" key={task.id}>
                  <div className="recent-task-main">
                    <strong>{task.title}</strong>
                    <span>
                        Due {task.dueDate.toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                        })}
                    </span>
                  </div>
                  <span className={`status-badge ${task.status}`}>
                    {task.status.replace('-', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="content-card progress-card">
          <h2>Task progress</h2>
          <p className="card-muted">Your overall completion rate</p>
          <div className="progress-number">
            {tasks.length ? Math.round((completed / tasks.length) * 100) : 0}%
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Task completion"
            aria-valuenow={tasks.length ? Math.round((completed / tasks.length) * 100) : 0}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="progress-fill"
              style={{
                width: `${tasks.length ? (completed / tasks.length) * 100 : 0}%`,
              }}
            />
          </div>
          <div className="progress-legend">
            <span><i className="legend-dot completed-dot" /> Completed ({completed})</span>
            <span><i className="legend-dot pending-dot" /> Pending ({pending})</span>
          </div>
          <Link to="/tasks" className="secondary-button full-button">
            Manage tasks
          </Link>
        </article>
      </section>
    </div>
  )
}