

// import React from 'react';
// import { 
//   FaHome, 
//   FaSignOutAlt, 
//   FaTachometerAlt, 
//   FaBed,
//   FaCalendarCheck 
// } from 'react-icons/fa';
// import { useNavigate } from 'react-router-dom';
// import '../styles/SidebarP.css';

// const Sidebar = ({ activeView, setActiveView }) => {
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     localStorage.removeItem('token');
//     navigate('/');
//   };

//   return (
//     <div className="sidebar-patient">
//       <div className="sidebar-patient-header">
//         <h2>Hospital Admin</h2>
//       </div>
//       <nav className="sidebar-patient-nav">
//         <ul>
//           <li
//             className={activeView === 'dashboard' ? 'sidebar-patient-active' : ''}
//             onClick={() => setActiveView('dashboard')}
//           >
//             <FaHome className="sidebar-patient-nav-icon" />
//             <span>Dashboard</span>
//           </li>
//           <li
//             className={activeView === 'bed-management' ? 'sidebar-patient-active' : ''}
//             onClick={() => setActiveView('bed-management')}
//           >
//             <FaBed className="sidebar-patient-nav-icon" />
//             <span>Bed Management</span>
//           </li>
//           <li
//             className={activeView === 'booking-requests' ? 'sidebar-patient-active' : ''}
//             onClick={() => setActiveView('booking-requests')}
//           >
//             <FaCalendarCheck className="sidebar-patient-nav-icon" />
//             <span>Booking Requests</span>
//           </li>

//           {/* Mobile-only logout option */}
//           <li className="sidebar-patient-mobile-logout" onClick={handleLogout}>
//             <FaSignOutAlt className="sidebar-patient-nav-icon" />
//             <span>Logout</span>
//           </li>
//         </ul>
//       </nav>
//       <div className="sidebar-patient-footer">
//         <button
//           className="sidebar-patient-btn sidebar-patient-logout-btn"
//           onClick={handleLogout}
//         >
//           <FaSignOutAlt className="sidebar-patient-btn-icon" />
//           <span>Logout</span>
//         </button>
//       </div>
//     </div>
//   );
// };

// export default Sidebar;




import React from 'react';
import {
  FaHome,
  FaSignOutAlt,
  FaBed,
  FaCalendarCheck
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import '../styles/SidebarP.css';

const Sidebar = ({ activeView, setActiveView }) => {
  const navigate = useNavigate();

  // ✅ Get hospital admin details
  const user = JSON.parse(localStorage.getItem('user'));
  const userName = user?.name || "Admin";
  const userInitial = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="sidebar-patient">
      <div className="sidebar-patient-header">
        {/* 🔵 Avatar with user initial */}
        <div className="sidebar-avatar">{userInitial}</div>
        <h2>{userName}</h2>
      </div>

      <nav className="sidebar-patient-nav">
        <ul>
          <li
            className={activeView === 'dashboard' ? 'sidebar-patient-active' : ''}
            onClick={() => setActiveView('dashboard')}
          >
            <FaHome className="sidebar-patient-nav-icon" />
            <span>Dashboard</span>
          </li>

          <li
            className={activeView === 'bed-management' ? 'sidebar-patient-active' : ''}
            onClick={() => setActiveView('bed-management')}
          >
            <FaBed className="sidebar-patient-nav-icon" />
            <span>Bed Management</span>
          </li>

          <li
            className={activeView === 'booking-requests' ? 'sidebar-patient-active' : ''}
            onClick={() => setActiveView('booking-requests')}
          >
            <FaCalendarCheck className="sidebar-patient-nav-icon" />
            <span>Booking Requests</span>
          </li>
          <li
            className="sidebar-patient-mobile-logout"
            onClick={handleLogout}
          >
            <FaSignOutAlt className="sidebar-patient-nav-icon" />
            <span>Logout</span>
          </li>
        </ul>
      </nav>

      <div className="sidebar-patient-footer">
        <button
          className="sidebar-patient-btn sidebar-patient-logout-btn"
          onClick={handleLogout}
        >
          <FaSignOutAlt className="sidebar-patient-btn-icon" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
