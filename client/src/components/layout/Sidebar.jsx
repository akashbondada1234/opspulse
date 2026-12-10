import { NavLink } from 'react-router-dom';
import { Activity, LayoutDashboard, Rocket, Server, Siren } from 'lucide-react';

const navigation = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Incidents', to: '/incidents', icon: Siren },
  { label: 'Services', to: '/services', icon: Server },
  { label: 'Deployments', to: '/deployments', icon: Rocket },
];

export default function Sidebar({ open, onNavigate }) {
  return (
    <aside className={`sidebar ${open ? 'sidebar--open' : ''}`} aria-label="Primary navigation">
      <div className="sidebar__brand">
        <span className="sidebar__logo" aria-hidden="true">
          <Activity size={20} />
        </span>
        <div>
          <p className="sidebar__name">OpsPulse</p>
          <p className="sidebar__tagline">Operations control</p>
        </div>
      </div>

      <nav className="sidebar__nav">
        <p className="sidebar__section-label">Monitoring</p>
        {navigation.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`.trim()
            }
            onClick={onNavigate}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <p className="sidebar__footer-title">Frigga Cloud Labs</p>
        <p className="sidebar__footer-text">Software Developer Intern assessment</p>
      </div>
    </aside>
  );
}
