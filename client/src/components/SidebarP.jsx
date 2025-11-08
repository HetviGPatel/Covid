

// import React from 'react';
// import { FaHome, FaBed, FaRobot, FaSignOutAlt } from 'react-icons/fa';
// import { useNavigate } from 'react-router-dom';
// import '../styles/SidebarP.css';

// const SidebarP = ({ activeView, setActiveView }) => {
//   const navigate = useNavigate();

//   // ✅ Get user details from localStorage
//   const user = JSON.parse(localStorage.getItem('user'));
//   const userName = user?.name || "User";
//   const userInitial = userName.charAt(0).toUpperCase();

//   const handleLogout = () => {
//     localStorage.removeItem('token');
//     localStorage.removeItem('user');
//     navigate('/');
//   };

//   return (
//     <div className="sidebar-patient">
//       <div className="sidebar-patient-header">
//         {/* 👤 User avatar with initial */}
//         <             div className="sidebar-avatar">{userInitial}</div>
//         <h2>{userName}</h2>
//       </div>

//       <nav className="sidebar-patient-nav">
//         <ul>
//           <li
//             className={activeView === 'search' ? 'sidebar-patient-active' : ''}
//             onClick={() => setActiveView('search')}
//           >
//             <FaHome className="sidebar-patient-nav-icon" />
//             <span>Dashboard</span>
//           </li>
//           <li
//             className={activeView === 'bookings' ? 'sidebar-patient-active' : ''}
//             onClick={() => setActiveView('bookings')}
//           >
//             <FaBed className="sidebar-patient-nav-icon" />
//             <span>Your Bookings</span>
//           </li>
//           <li
//             className={activeView === 'ai-friend' ? 'sidebar-patient-active' : ''}
//             onClick={() => setActiveView('ai-friend')}
//           >
//             <FaRobot className="sidebar-patient-nav-icon" />
//             <span>AI Health Friend</span>
//           </li>
//           <li
//             className={activeView === 'reviews' ? 'sidebar-patient-active' : ''}
//             onClick={() => setActiveView('reviews')}
//           >
//             <FaHome className="sidebar-patient-nav-icon" />
//             <span>Patient Reviews</span>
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

// export default SidebarP;
 

import React from 'react';
import { FaHome, FaBed, FaRobot, FaSignOutAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import '../styles/SidebarP.css';

const SidebarP = ({ activeView, setActiveView }) => {
  const navigate = useNavigate();

  // ✅ Get user details from localStorage
  const user = JSON.parse(localStorage.getItem('user'));
  const userName = user?.name || "User";
  const userInitial = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="sidebar-patient">
      <div className="sidebar-patient-header">
        {/* 👤 User avatar with initial */}
        <div className="sidebar-avatar">{userInitial}</div>
        <h2>{userName}</h2>
      </div>

      <nav className="sidebar-patient-nav">
        <ul>
          <li
            className={activeView === 'search' ? 'sidebar-patient-active' : ''}
            onClick={() => setActiveView('search')}
          >
            <FaHome className="sidebar-patient-nav-icon" />
            <span>Dashboard</span>
          </li>
          <li
            className={activeView === 'bookings' ? 'sidebar-patient-active' : ''}
            onClick={() => setActiveView('bookings')}
          >
            <FaBed className="sidebar-patient-nav-icon" />
            <span>Your Bookings</span>
          </li>
          <li
            className={activeView === 'ai-friend' ? 'sidebar-patient-active' : ''}
            onClick={() => setActiveView('ai-friend')}
          >
            <FaRobot className="sidebar-patient-nav-icon" />
            <span>AI Health Friend</span>
          </li>
          <li
            className={activeView === 'reviews' ? 'sidebar-patient-active' : ''}
            onClick={() => setActiveView('reviews')}
          >
            <FaHome className="sidebar-patient-nav-icon" />
            <span>Patient Reviews</span>
          </li>
          
          {/* Mobile-only logout option */}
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

export default SidebarP;