import {NavLink, Outlet, useNavigate} from "react-router-dom"
import { LayoutDashboard, ListTodo, LogOut, CheckSquare, } from "lucide-react"
import {useAuthStore} from "../store/authStore"


export default function AppLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navItems = [
    {to: '/', label: 'Dashboard', icon: LayoutDashboard},
    {to: '/tasks', label: 'All Tasks', icon: ListTodo},

  ]

  return (
    <div className="app-shell">
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-icon"><CheckSquare size={32} /></div>
                <span>TaskFlow</span>
            </div>
        
        <p className="nav-heading">WORKSPACE</p>

        <nav className="side-nav">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-info">
            <div className="avatar">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <strong>{user?.name}</strong>
              <small>{user?.email}</small>
            </div>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={18} /> Sign out
          </button>
        </div>

        </aside>   

        <main className="main-content">
        <Outlet />
      </main>
       
    </div>
  )

}