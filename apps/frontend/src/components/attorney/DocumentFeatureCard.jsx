import { useNavigate } from 'react-router-dom';

function isValidObjectId(id) {
  return /^[a-f\d]{24}$/i.test(id);
}

const DocumentFeatureCard = ({
  title,
  icon,
  description,
  action,
  docId,
  disabled,
  onClick,
}) => {
  const navigate = useNavigate();

  const routeMap = {
    'View PDF': docId ? `/attorney/view-document/${docId}` : null,
    'Convert File': '/convert',
    'Manage PDFs': '/merge-split',
    'Start Signing': '/sign',
    'Generate Doc': '/generate',
    'View History': docId ? `/versions/${docId}` : null,
    Collaborate: '/collaborate',
    'Capture File': '/capture',
    Upload: '/upload',
  };

  const handleCardClick = (e) => {
    if (disabled) return;
    addRipple(e);
    const route = routeMap[action];
    if (!route || (action === 'View PDF' && !isValidObjectId(docId))) {
      alert('Please select a valid document first');
      return;
    }
    if (onClick) return onClick();
    navigate(route);
  };

  const handleButtonClick = (e) => {
    e.stopPropagation();
    if (disabled) return;
    addRipple(e);
    const route = routeMap[action];
    if (!route || (action === 'View PDF' && !isValidObjectId(docId))) {
      alert('Please select a valid document first');
      return;
    }
    if (onClick) return onClick();
    navigate(route);
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      handleCardClick(e);
    }
  };

  // Ripple effect helper
  const addRipple = (e) => {
    const card = e.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(card.clientWidth, card.clientHeight);
    const radius = diameter / 2;
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - card.getBoundingClientRect().left - radius}px`;
    circle.style.top = `${e.clientY - card.getBoundingClientRect().top - radius}px`;
    circle.classList.add('docfeature-ripple');
    const ripple = card.getElementsByClassName('docfeature-ripple')[0];
    if (ripple) ripple.remove();
    card.appendChild(circle);
  };

  return (
    <>
      <style>{`
        .docfeature-card {
          background: #fff;
          border-radius: 18px;
          box-shadow: 0 4px 18px rgba(30, 64, 175, 0.10), 0 1.5px 6px rgba(0,0,0,0.04);
          border: 1.5px solid #e5e7eb;
          padding: 32px 28px 24px 28px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: space-between;
          min-height: 220px;
          transition: box-shadow 0.18s, transform 0.18s, border-color 0.18s;
          cursor: ${disabled ? 'not-allowed' : 'pointer'};
          position: relative;
          outline: none;
          opacity: ${disabled ? 0.6 : 1};
          pointer-events: ${disabled ? 'none' : 'auto'};
        }
        .docfeature-card:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px #2563eb33, 0 8px 32px rgba(30, 64, 175, 0.16);
        }
        .docfeature-card:hover {
          box-shadow: 0 8px 32px rgba(30, 64, 175, 0.16), 0 2px 12px rgba(0,0,0,0.08);
          transform: translateY(-4px) scale(1.025);
        }
        .docfeature-card:active {
          transform: scale(0.98);
        }
        .docfeature-icon {
          font-size: 2.2rem;
          margin-bottom: 10px;
          transition: transform 0.25s cubic-bezier(.4,2,.6,1), color 0.18s;
        }
        .docfeature-card:hover .docfeature-icon {
          transform: scale(1.18) rotate(-8deg);
          filter: brightness(1.2);
        }
        .docfeature-title {
          font-size: 1.35rem;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .docfeature-desc {
          color: #475569;
          font-size: 1.05rem;
          margin-bottom: 18px;
        }
        .docfeature-btn {
          margin-top: auto;
          padding: 10px 22px;
          background: linear-gradient(90deg, #2563eb 0%, #1e40af 100%);
          color: #fff;
          border-radius: 8px;
          font-weight: 700;
          font-size: 1rem;
          border: none;
          box-shadow: 0 1.5px 6px rgba(37,99,235,0.10);
          cursor: ${disabled ? 'not-allowed' : 'pointer'};
          transition: background 0.18s, box-shadow 0.18s, transform 0.15s;
          opacity: ${disabled ? 0.6 : 1};
          pointer-events: ${disabled ? 'none' : 'auto'};
        }
        .docfeature-btn:hover {
          background: #1e40af;
          box-shadow: 0 2.5px 10px rgba(37,99,235,0.13);
          transform: scale(1.06);
        }
        .docfeature-btn:active {
          transform: scale(0.97);
        }
        .docfeature-ripple {
          position: absolute;
          border-radius: 50%;
          transform: scale(0);
          animation: docfeature-ripple 0.5s linear;
          background-color: rgba(37,99,235,0.18);
          pointer-events: none;
          z-index: 2;
        }
        @keyframes docfeature-ripple {
          to {
            transform: scale(2.5);
            opacity: 0;
          }
        }
        @media (max-width: 900px) {
          .docfeature-card { padding: 22px 12px 16px 12px; min-height: 180px; }
          .docfeature-title { font-size: 1.1rem; }
        }
      `}</style>
      <div
        className="docfeature-card"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={handleKeyDown}
        role="button"
        aria-label={title + ' feature'}
      >
        {icon && <span className="docfeature-icon">{icon}</span>}
        <div className="docfeature-title">{title}</div>
        <div className="docfeature-desc">{description}</div>
        <button
          type="button"
          tabIndex={-1}
          onClick={handleButtonClick}
          className="docfeature-btn"
          disabled={disabled}
        >
          {action}
        </button>
      </div>
    </>
  );
};

export default DocumentFeatureCard;
