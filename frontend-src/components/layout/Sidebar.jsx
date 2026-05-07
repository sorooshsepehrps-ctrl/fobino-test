import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { path: '/dashboard/subscription', label: 'اشتراک‌ها', icon: '★' },
  { path: '/dashboard/producer-verification', label: 'احراز تولیدکننده', icon: '🏭' },
  { path: '/dashboard/consultations', label: 'درخواست مشاوره', icon: '🎧' },
  { path: '/dashboard/admin', label: 'پنل ادمین', icon: '🛡️' },
];

export default function Sidebar() {
  return (
    <aside className="dashboard-sidebar" aria-label="منوی داشبورد">
      <nav>
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) => `dashboard-sidebar__link ${isActive ? 'dashboard-sidebar__link--active' : ''}`}>
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
