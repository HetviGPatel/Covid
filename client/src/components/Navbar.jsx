
// import React, { useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import '../styles/Navbar.css';
// import LoginModal from '../pages/LoginModal';
// import SignupModal from '../pages/SignupModal';
// import { FaUserCircle } from 'react-icons/fa';

// const Navbar = () => {
//   const [showLoginModal, setShowLoginModal] = useState(false);
//   const [showSignupModal, setShowSignupModal] = useState(false);
//   const navigate = useNavigate();


//   const handleLoginSuccess = (data) => {
//     setShowLoginModal(false);
//     // Store token and user data
//     localStorage.setItem('token', data.token);
//     localStorage.setItem('user', JSON.stringify(data.user));

//     // Redirect based on role - make sure data.user.role exists
//     if (data.user.role === 'hospital') {
//       navigate('/hospital-dashboard');
//     } else if(data.user.role === 'patient') {
//       navigate('/user-dashboard');
//     }
//     else{
//       navigate('/admin-dashboard')
//     }
//   };


//   const handleSignupSuccess = (data) => {
//     setShowSignupModal(false);
//     // Redirect based on role
//     if (data.user.role === 'hospital') {
//       navigate('/hospital-dashboard');
//     } else {
//       navigate('/user-dashboard');
//     }
//   };

//   return (
//     <>
//       <nav className="navbar navbar-expand-lg navbar-dark">
//         <div className="container">
//           <Link to="/" className="navbar-brand">
//             COVID Assist
//           </Link>

//           <button
//             className="navbar-toggler"
//             type="button"
//             data-bs-toggle="collapse"
//             data-bs-target="#navbarNav"
//             aria-controls="navbarNav"
//             aria-expanded="false"
//             aria-label="Toggle navigation"
//           >
//             <span className="navbar-toggler-icon"></span>
//           </button>

//           <div className="collapse navbar-collapse" id="navbarNav">
//             <ul className="navbar-nav ms-auto">
//               <li className="nav-item">
//                 <Link to="/" className="nav-link">Home</Link>
//               </li>
//               <li className="nav-item">
//                 <Link to="/stats" className="nav-link">Stats</Link>
//               </li>
//               <li className="nav-item">
//                 <Link to="/compare" className="nav-link">Compare</Link>
//               </li>
//               <li className="nav-item">
//                 <Link to="/shop" className="nav-link">ShopNow</Link>
//               </li>
//               <li className="nav-item">
//                 <button
//                   className="nav-link login-icon-btn"
//                   onClick={() => setShowLoginModal(true)}
//                 >
//                   <FaUserCircle className="login-icon" />
//                 </button>
//               </li>
//             </ul>
//           </div>
//         </div>
//       </nav>

//       {/* Login Modal */}
//       {showLoginModal && (
//         <LoginModal
//           onClose={() => setShowLoginModal(false)}
//           onLoginSuccess={handleLoginSuccess}
//           showSignup={() => {
//             setShowLoginModal(false);
//             setShowSignupModal(true);
//           }}
//         />
//       )}

//       {/* Signup Modal */}
//       {showSignupModal && (
//         <SignupModal
//           onClose={() => setShowSignupModal(false)}
//           onSignupSuccess={handleSignupSuccess}
//           showLogin={() => {
//             setShowSignupModal(false);
//             setShowLoginModal(true);
//           }}
//         />
//       )}
//     </>
//   );
// };

// export default Navbar;



import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom'; // 👈 use NavLink instead of Link
import '../styles/Navbar.css';
import LoginModal from '../pages/LoginModal';
import SignupModal from '../pages/SignupModal';
import { FaUserCircle } from 'react-icons/fa';

const Navbar = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const navigate = useNavigate();

  const handleLoginSuccess = (data) => {
    setShowLoginModal(false);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    if (data.user.role === 'hospital') {
      navigate('/hospital-dashboard');
    } else if (data.user.role === 'patient') {
      navigate('/user-dashboard');
    } else {
      navigate('/admin-dashboard');
    }
  };

  const handleSignupSuccess = (data) => {
    setShowSignupModal(false);
    if (data.user.role === 'hospital') {
      navigate('/hospital-dashboard');
    } else {
      navigate('/user-dashboard');
    }
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark">
        <div className="container">
          <NavLink to="/" className="navbar-brand">
            COVID Assist
          </NavLink>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>Home</NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/stats" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>Stats</NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/compare" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>Compare</NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/shop" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>ShopNow</NavLink>
              </li>
              <li className="nav-item">
                <button
                  className="nav-link login-icon-btn"
                  onClick={() => setShowLoginModal(true)}
                >
                  <FaUserCircle className="login-icon" />
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Login Modal */}
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onLoginSuccess={handleLoginSuccess}
          showSignup={() => {
            setShowLoginModal(false);
            setShowSignupModal(true);
          }}
        />
      )}

      {/* Signup Modal */}
      {showSignupModal && (
        <SignupModal
          onClose={() => setShowSignupModal(false)}
          onSignupSuccess={handleSignupSuccess}
          showLogin={() => {
            setShowSignupModal(false);
            setShowLoginModal(true);
          }}
        />
      )}
    </>
  );
};

export default Navbar;
