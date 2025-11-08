import React, { useEffect } from "react";
import { FaPhoneAlt } from "react-icons/fa";

const EmergencyContacts = () => {
  const contacts = [
    { name: "National Helpline", number: "1075" },
    { name: "State Helpline (Gujarat)", number: "104" },
    { name: "Police", number: "100" },
    { name: "Police", number: "100" },
    { name: "Police", number: "100" },
    { name: "Ambulance", number: "108" },
  ];

  // Inject animation CSS safely
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes blinker {
        0% { opacity: 1; }
        100% { opacity: 0.6; }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <section style={styles.section}>
      <h2 style={styles.heading}>🚨 Emergency Contacts 🚨</h2>
      <div style={styles.grid}>
        {contacts.map((contact, index) => (
          <div
            key={index}
            style={styles.card}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.05)";
              e.currentTarget.style.boxShadow =
                "0px 6px 20px rgba(230, 57, 70, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.boxShadow =
                "0px 4px 15px rgba(0, 0, 0, 0.05)";
            }}
          >
            <FaPhoneAlt style={styles.icon} />
            <h3 style={styles.contactName}>{contact.name}</h3>
            <a href={`tel:${contact.number}`} style={styles.phoneLink}>
              {contact.number}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
};

const styles = {
  section: {
    padding: "3rem 1rem",
    backgroundColor: "#fff5f5",
    textAlign: "center",
  },
  heading: {
    fontSize: "2rem",
    marginBottom: "2rem",
    color: "#e63946",
    fontWeight: "bold",
    animation: "blinker 1.2s infinite alternate",
    textShadow: "0 0 10px rgba(230, 57, 70, 0.6)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "1.5rem",
    maxWidth: "900px",
    margin: "0 auto",
  },
  card: {
    backgroundColor: "#fff",
    padding: "1.5rem",
    borderRadius: "10px",
    boxShadow: "0px 4px 15px rgba(0, 0, 0, 0.05)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
    border: "2px solid #e63946",
  },
  icon: {
    fontSize: "1.8rem",
    color: "#e63946",
    marginBottom: "0.5rem",
  },
  contactName: {
    fontSize: "1.2rem",
    color: "#444",
    marginBottom: "0.3rem",
  },
  phoneLink: {
    color: "#007bff",
    fontWeight: "bold",
    fontSize: "1.1rem",
    textDecoration: "none",
  },
};

export default EmergencyContacts;
