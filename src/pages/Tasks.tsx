import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Plus, Search, Pencil, Trash2, X, ListTodo,
} from 'lucide-react'
import { useTaskStore } from '../store/taskStore'
import type { Task, TaskStatus, TaskPriority, CreatetaskInput } from '../types/Task'

const emptyForm: CreatetaskInput = {
  title: '',
  description: '',
  status: 'pending',
  priority: 'medium',
  dueDate: '',
}

export default function Tasks() {
  const {
    tasks, fetchTasks, addTask, updateTask, deleteTask,
    isLoading, error,
  } = useTaskStore()

    const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [form, setForm] = useState<CreatetaskInput>(emptyForm)
  const [formError, setFormError] = useState('')



    useEffect(() => {
    void fetchTasks()
  }, [fetchTasks])

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.description.toLowerCase().includes(search.toLowerCase())

        const matchesStatus =
            statusFilter === 'all' || task.status === statusFilter

        const matchesPriority =
            priorityFilter === 'all' || task.priority === priorityFilter

        return matchesSearch && matchesStatus && matchesPriority

    })
    }, [tasks, search, statusFilter, priorityFilter])

    const openCreateForm = () => {
        setEditingTask(null)
        setForm(emptyForm)
        setFormError('')
        setShowForm(true)
    }

    const openEditForm = (task: Task) => {
        setEditingTask(task)
        setForm({
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate,  
        })

        setFormError('')
        setShowForm(true)
    }

    const closeForm = () => {
        setShowForm(false)
        setEditingTask(null)
        setForm(emptyForm)
        setFormError('')
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {

        event.preventDefault()

        if (form.title.trim().length < 3) {
            setFormError('Title must be at least 3 characters long.')
            return
        }

        if (form.description.trim().length < 10) {
            setFormError('Description must be at least 10 characters long.')
            return
        }

        if (!form.dueDate){
            setFormError('Please select a due date.')
            return
        }

        if (editingTask) {
            updateTask(editingTask.id, form)

        }else {
            addTask(form)
        }

        closeForm()
    }

    const handleDelete = (task: Task) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
        )
        if (confirmed) {
            deleteTask(task.id)
        }
    }

    if (isLoading) {
        return (
            <div className="page-container">
                <p>Loading tasks...</p>
            </div>
        )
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
          <p className="eyebrow">WORKSPACE</p>
          <h1>All tasks</h1>
          <p className="page-description">
            Organize, track and manage your work.
          </p>
        </div>
        <button className="primary-button" onClick={openCreateForm}>
          <Plus size={18} /> New task
        </button>
      </header>

      <section className="content-card task-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            aria-label="Search tasks"
            placeholder="Search tasks..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In progress</option>
          <option value="completed">Completed</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
        >
          <option value="all">All priorities</option>
          <option value="low">Low priority</option>
          <option value="medium">Medium priority</option>
          <option value="high">High priority</option>
        </select>
      </section>

      <div className="task-results-heading">
        <span>{filteredTasks.length} task(s) found</span>
        <span>{tasks.length} total</span>
      </div>

      {filteredTasks.length === 0 ? (
        <section className="content-card empty-state">
          <ListTodo size={38} />
          <h2>No tasks found</h2>
          <p>Try changing your filters or create a new task.</p>
          <button className="primary-button" onClick={openCreateForm}>
            <Plus size={17} /> Create task
          </button>
        </section>
      ) : (
        <section className="task-grid" aria-label="Task list">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={() => openEditForm(task)}
              onDelete={() => handleDelete(task)}
            />
          ))}
        </section>
      )}

      {showForm && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeForm()
        }}>
          <section
            className="task-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-form-title"
          >
            <div className="modal-heading">
              <div>
                <h2 id="task-form-title">
                  {editingTask ? 'Edit task' : 'Create a task'}
                </h2>
                <p>Enter the details for your task below.</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="task-form">
              <label htmlFor="task-title">Task title</label>
              <input
                id="task-title"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                placeholder="e.g. Complete project report"
                maxLength={80}
                required
              />

              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="Describe what needs to be done..."
                rows={4}
                maxLength={500}
                required
              />

              <div className="form-row">
                <div>
                  <label htmlFor="task-status">Status</label>
                  <select
                    id="task-status"
                    value={form.status}
                    onChange={(event) => setForm({
                      ...form,
                      status: event.target.value as TaskStatus,
                    })}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={form.priority}
                    onChange={(event) => setForm({
                      ...form,
                      priority: event.target.value as TaskPriority,
                    })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <label htmlFor="task-due-date">Due date</label>
              <input
                id="task-due-date"
                type="date"
                value={form.dueDate.toString()}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
                required
              />

              {formError && <p className="form-error" role="alert">{formError}</p>}

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={closeForm}>
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  {editingTask ? 'Save changes' : 'Create task'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

interface TaskCardProps {
  task: Task
  onEdit: () => void
  onDelete: () => void
}

function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  return (
    <article className="content-card task-card">
      <div className="task-card-top">
        <span className={`priority-badge ${task.priority}`}>
          {task.priority} priority
        </span>
        <div className="task-actions">
          <button className="icon-button" onClick={onEdit} aria-label={`Edit ${task.title}`}>
            <Pencil size={17} />
          </button>
          <button className="icon-button delete-icon" onClick={onDelete} aria-label={`Delete ${task.title}`}>
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      <h3>{task.title}</h3>
      <p className="task-description">{task.description}</p>

      <div className="task-card-bottom">
        <span className={`status-badge ${task.status}`}>
          {task.status.replace('-', ' ')}
        </span>
        <span>
            Due {new Date(task.dueDate.toString()).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
            })}
        </span>
      </div>
    </article>
  )


}