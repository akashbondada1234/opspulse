import { useState } from 'react';
import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const sectionNames = {
  incidents: 'Incidents',
  services: 'Services',
  deployments: 'Deployments',
};

const todayFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const [today] = useState(() => todayFormatter.format(new Date()));
  const sectionKey = pathname.split('/')[1];
  const section = sectionNames[sectionKey] || 'Dashboard';

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="icon-button topbar__menu"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <p className="topbar__breadcrumb">
          Operations <span aria-hidden="true">/</span> <strong>{section}</strong>
        </p>
      </div>
      <div className="topbar__right">
        <span className="topbar__date">{today}</span>
        <span className="topbar__avatar" title="Signed in as Akash">
          AK
        </span>
      </div>
    </header>
  );
}
