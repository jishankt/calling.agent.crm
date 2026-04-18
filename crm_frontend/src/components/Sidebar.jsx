import { useNavigate } from "react-router-dom";

const Sidebar = ({ currentModule }) => {
  const navigate = useNavigate();

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', path: '/dashboard' },
    { id: 'leads', name: 'Leads', path: '/leadlist' },
    { id: 'opportunities', name: 'Opportunities', path: '/opportunity' },
    { id: 'users', name: 'Users', path: '/users' },
    { id: 'quotes', name: 'Quotes', path: '/quotes' },
    { id: 'orders', name: 'Orders', path: '/orders' },
    { id: 'customers', name: 'Customers', path: '/customers' }, 
    { id: 'reports', name: 'Reports', path: '/reports' },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>ERP System</h1>
        <p>Enterprise Resource Planning</p>
      </div>
      <div className="nav-items">
        {menuItems.map((item) => (
          <div
            key={item.id}
            className={`nav-item ${currentModule === item.id ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span>{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;