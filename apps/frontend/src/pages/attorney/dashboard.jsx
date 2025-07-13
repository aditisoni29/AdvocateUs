import React, { useEffect, useRef, useState } from 'react';
import {
  FaBell,
  FaCalendarAlt,
  FaChartLine,
  FaCheck,
  FaChevronRight,
  FaClock,
  FaFileAlt,
  FaPlus,
  FaUsers
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import DocumentFeatureCard from "../../components/attorney/DocumentFeatureCard";
import DocumentUploader from "../../components/attorney/DocumentUploader";
import { listDocuments } from '../../services/legal/documentService';
import DocumentVersionControl from "./Version";

import io from 'socket.io-client';
import { useAuth } from '../../context/client/AuthContext'; // (attorney dashboard)
import InvoiceBillingSystem from '../../pages/attorney/InvoiceBillingSystem'; // Adjusted import path


// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.03); }
  100% { transform: scale(1); }
`;

const gradientBG = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;




// Styled Components
const DashboardPage = styled.div`
  padding: 2rem 2.5rem 4rem;
  max-width: 1600px;
  margin: 0 auto;
  min-height: calc(100vh - 80px);
  background-color: #f8fafc;
`;

const DashboardLoading = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh; /* Ensure it covers the whole screen during loading */
`;

const SpinnerLarge = styled.div`
  width: 3.5rem;
  height: 3.5rem;
  border: 4px solid rgba(99, 102, 241, 0.1);
  border-radius: 50%;
  // border-top-color: #6366f1;
  border-top-color: var(--primary); 
  animation: ${spin} 1s linear infinite, ${pulse} 2s ease infinite;
  margin-bottom: 1.5rem;
`;

const DashboardHeader = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3rem;
  flex-wrap: wrap;
  gap: 1.5rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 2rem;
  }
`;

const WelcomeContainer = styled.div`
  h1 {
    margin-bottom: 0.5rem;
    font-size: 2.4rem;
    font-weight: 700;
    color: #1e293b;
    // background: linear-gradient(90deg, #6366f1, #8b5cf6); 
    background: var(--primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
`;

const DashboardSubtitle = styled.p`
  color: #64748b;
  font-size: 1.1rem;
  margin-bottom: 0;
  font-weight: 500;
`;

const QuickActions = styled.div`
  display: flex;
  gap: 1.25rem;

  .btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 600;
    transition: all 0.2s ease;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2);
    }
  }

  .btn-primary {
    background: linear-gradient(to right, var(--primary)); 
    color: white;
    border: none;
  }

  .btn-secondary {
    background: white;
    color: var(--primary); 
    border: 1px solid #e2e8f0;
    
    &:hover {
      border-color: #c7d2fe; 
    }
  }

  @media (max-width: 768px) {
    width: 100%;
    
    .btn {
      flex: 1;
      justify-content: center;
    }
  }
`;

const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 1.75rem;

  @media (max-width: 1400px) {
    grid-template-columns: repeat(6, 1fr);
  }

  @media (max-width: 992px) {
    grid-template-columns: 1fr;
  }
`;

const DashboardCard = styled.div`
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  padding: 1.75rem;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
  position: relative;
  overflow: hidden;
  animation: ${fadeInUp} 0.5s ease forwards;
  opacity: 0;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(0,0,0,0.08);
    border-color: #c7d2fe; 
  }

  h3 {
    margin-bottom: 1.5rem;
    font-size: 1.25rem;
    color: #1e293b;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ViewAll = styled.a`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.85rem;
  color: var(--primary); 
  font-weight: 600;
  transition: all 0.2s ease;

  svg {
    transition: transform 0.2s ease;
    font-size: 0.7rem;
  }

  &:hover {
    color: #8b5cf6; 
    text-decoration: none;

    svg {
      transform: translateX(2px);
    }
  }
`;

// Stats Card
const StatsCard = styled(DashboardCard)`
  grid-column: span 12;
  animation-delay: 0.1s;
  padding: 1.5rem 1.75rem;
  background: linear-gradient(135deg, #f9fafb, #f3f4f6);
  border: none;

  @media (max-width: 1400px) {
    grid-column: span 6;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
`;

const StatItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
  background-color: white;
  border-radius: 10px;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 2px rgba(0,0,0,0.03);

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.1);
    border-color: #c7d2fe; 
  }
`;

const StatIcon = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: white;
  background: ${({ type }) => 
    type === 'client' ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 
    type === 'case' ? 'linear-gradient(135deg, #ec4899, #f43f5e)' : 
    type === 'matter' ? 'linear-gradient(135deg, #10b981, #14b8a6)' : 
    'linear-gradient(135deg, #f59e0b, #ef4444)'}; 
  box-shadow: 0 4px 6px rgba(0,0,0,0.05);
`;

const StatInfo = styled.div`
  h4 {
    font-size: 1.8rem;
    margin: 0;
    line-height: 1;
    font-weight: 700;
    color: #1e293b;
    letter-spacing: -0.5px;
  }

  p {
    margin: 0.25rem 0 0;
    color: #64748b;
    font-size: 0.9rem;
    font-weight: 500;
  }
`;

// Activity Card
const ActivityCard = styled(DashboardCard)`
  grid-column: span 4;
  animation-delay: 0.2s;

  @media (max-width: 1400px) {
    grid-column: span 3;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }
`;

const ActivityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ActivityItem = styled.div`
  display: flex;
  gap: 1.25rem;
  padding: 1rem;
  border-radius: 8px;
  background-color: white;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: ${({ type }) => 
      type === 'case' ? '#6366f1' : 
      type === 'meeting' ? '#ec4899' : 
      '#10b981'}; 
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    border-color: #c7d2fe; 
  }
`;

const ActivityIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${({ type }) => 
    type === 'case' ? '#e0e7ff' : 
    type === 'meeting' ? '#fce7f3' : 
    '#d1fae5'}; 
  color: ${({ type }) => 
    type === 'case' ? '#6366f1' : 
    type === 'meeting' ? '#ec4899' : 
    '#10b981'}; 
  font-size: 1rem;
`;

const ActivityContent = styled.div`
  flex: 1;
  h4 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: #1e293b;
  }

  p {
    margin: 0.25rem 0 0;
    font-size: 0.9rem;
    color: #64748b;
  }
`;

const ActivityDate = styled.span`
  display: inline-block;
  margin-top: 0.5rem;
  font-size: 0.8rem;
  color: #94a3b8;
  background-color: #f1f5f9;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
`;

// Calendar Card
const CalendarCard = styled(DashboardCard)`
  grid-column: span 4;
  animation-delay: 0.3s;

  @media (max-width: 1400px) {
    grid-column: span 3;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }
`;

const EventsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const EventItem = styled.div`
  display: flex;
  gap: 1.25rem;
  padding: 1.25rem;
  border-radius: 8px;
  background-color: white;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: linear-gradient(to right, var(--primary)); 
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    border-color: #c7d2fe; 
  }

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 0.75rem;
  }
`;

const EventDate = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  color: var(--primary); 
  font-size: 0.9rem;
  min-width: 80px;

  svg {
    font-size: 1.1rem;
    color: #8b5cf6; 
  }

  @media (max-width: 768px) {
    flex-direction: row;
    justify-content: flex-start;
    gap: 0.75rem;
  }
`;

const EventDetails = styled.div`
  flex: 1;
  h4 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: #1e293b;
  }
`;

const EventMeta = styled.div`
  display: flex;
  gap: 1.25rem;
  margin-top: 0.75rem;
  font-size: 0.85rem;
  color: #64748b;

  span {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  svg {
    font-size: 0.8rem;
    color: #94a3b8;
  }
`;

// Tasks Card
const TasksCard = styled(DashboardCard)`
  grid-column: span 4;
  animation-delay: 0.4s;

  @media (max-width: 1400px) {
    grid-column: span 6;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }
`;

const TasksContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const TaskProgress = styled.div`
  margin-bottom: 0.5rem;
`;

const ProgressInfo = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.9rem;
  color: #64748b;
  font-weight: 500;
`;

const ProgressBar = styled.div`
  height: 8px;
  background-color: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: linear-gradient(to right, var(--primary)); 
  border-radius: 4px;
  transition: width 0.5s ease;
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.1) 0%,
      rgba(255, 255, 255, 0.3) 50%,
      rgba(255, 255, 255, 0.1) 100%
    );
    animation: ${gradientBG} 2s ease infinite;
    background-size: 200% 100%;
  }
`;

const TaskList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const TaskItem = styled.div`
  position: relative;
`;

const TaskCheckbox = styled.input.attrs({ type: 'checkbox' })`
  position: absolute;
  opacity: 0;
`;

const TaskLabel = styled.label`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem 1rem 3rem;
  border-radius: 8px;
  background-color: white;
  cursor: pointer;
  position: relative;
  font-weight: 500;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;

  &:hover {
    border-color: #c7d2fe; 
    box-shadow: 0 2px 8px rgba(0,0,0,0.03);
  }

  &::before {
    content: '';
    position: absolute;
    left: 1.25rem;
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    border: 2px solid #e2e8f0;
    border-radius: 4px;
    transition: all 0.2s ease;
  }

  ${TaskCheckbox}:checked + &::before {
    background-color: #10b981; 
    border-color: #10b981; 
  }

  ${TaskCheckbox}:checked + &::after {
    content: '';
    position: absolute;
    left: 1.25rem;
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='20 6 9 17 4 12'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: center;
  }

  ${TaskCheckbox}:checked + & .task-title {
    color: #94a3b8;
    text-decoration: line-through;
  }
`;

const TaskTitle = styled.span`
  color: #1e293b;
  transition: color 0.2s ease;
`;

const TaskDue = styled.span`
  font-size: 0.85rem;
  color: #64748b;
  background-color: #f1f5f9;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 500;
`;

// Document Card
const DocumentCard = styled(DashboardCard)`
  grid-column: span 12;
  animation-delay: 0.5s;
  padding: 2rem;

  .document-header {
    margin-bottom: 2rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid #e2e8f0;

    h3 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
      color: #1e293b;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    p {
      color: #64748b;
      font-size: 0.95rem;
      margin: 0;
    }
  }

  .document-selector {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 2rem;
    gap: 1rem;
    flex-wrap: wrap; /* Allow wrapping on small screens */

    label {
      font-weight: 500;
      color: #475569;
      white-space: nowrap; /* Prevent label from wrapping */
    }

    select {
      flex: 1;
      max-width: 400px; /* Limit max width for select box */
      padding: 0.75rem 1rem;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      background-color: white;
      font-size: 0.95rem;
      color: #1e293b;
      transition: all 0.2s ease;

      &:focus {
        outline: none;
        border-color: var(--primary); 
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
      }
    }
  }

  .features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
  }

  .version-history {
    margin-top: 3rem;

    h4 {
      font-size: 1.25rem;
      margin-bottom: 1.5rem;
      color: #1e293b;
      position: relative;
      padding-bottom: 0.75rem;

      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 40px;
        height: 3px;
        //background: linear-gradient(90deg, #6366f1, #8b5cf6); 
        background: var(--primary);
        border-radius: 3px;
      }
    }
  }

  @media (max-width: 1400px) {
    grid-column: span 6;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }
`;

// Styled Component for the Billing Section
const BillingCard = styled(DashboardCard)`
  grid-column: span 12; /* Full width on larger screens */
  animation-delay: 0.6s; /* Stagger animation */
  padding: 0; /* BillingInvoicePage has its own internal padding */
  overflow: hidden; /* Ensure no overflow from inner content */

  @media (max-width: 1400px) {
    grid-column: span 6;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }

  /* Adjustments to make the BillingInvoicePage's internal elements fit nicely */
  & h1 { /* Targeting the H1 inside BillingInvoicePage */
    font-size: 1.75rem; /* Slightly smaller than dashboard H1 for hierarchy */
    margin: 1.5rem 0 1rem; /* Adjust margin to fit within the card */
    padding: 0 1.75rem; /* Add horizontal padding matching other cards */
    color: var(--primary); /* Use primary color from :root for consistency with billing page */
    text-align: left; /* Align to left within the card */
  }

  /* Adjust the top/bottom padding of the inner billing-page-container to match the card's padding */
  & .billing-page-container {
    padding: 1.5rem 1.75rem; /* Match dashboard card padding for its content sections */
    /* Ensure the background color is explicitly set here if it was defined in billing-page-container but overridden by parent card */
    background-color: var(--gray-light); /* Or whatever is defined in billinginvoice.css for .billing-page-container */
  }
  /* Remove the top margin from the internal billing page's h1 if it's already provided by the card */
  & .billing-page-container > h1 {
    padding-top: 0;
    margin-top: 0;
  }

  /* Adjust padding for inner sections to maintain consistency if BillingInvoicePage has its own padding */
  & .billing-summary-section,
  & .invoice-history-section {
    /* If BillingInvoicePage already has sufficient internal padding, these might not be needed or need slight adjustment */
    padding: 1.5rem; /* Example: to match a common inner padding */
  }
`;


// Component
const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [docs, setDocs] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState("");
  const [loadingDocs, setLoadingDocs] = useState(true);
  const API_BASE = process.env.REACT_APP_API_URL?.replace(/\/+$/, "");
  const API_URL = 'http://localhost:5001'; // or your backend URL
  const socketRef = useRef();
  const { currentUser } = useAuth(); // currentUser should have _id, name, etc.

  useEffect(() => {
    // This useEffect hook was previously used to set RGB CSS variables.
    // As per your instruction to not change dashboard.jsx CSS, especially colors,
    // and since the original styled components used hardcoded colors,
    // this block is no longer needed.
    // The BillingCard itself uses the --primary etc. variables, which are
    // expected to be defined in your global CSS (e.g., app.css or billinginvoice.css)
    // as per your initial root variable setup.
  }, []);

  useEffect(() => {
    if (!currentUser?._id) return;

    // Connect to Socket.IO
    socketRef.current = io(API_URL, { path: '/socket.io' });

    // Emit online status
    socketRef.current.on('connect', () => {
      console.log('Socket.IO connected:', socketRef.current.id);
      socketRef.current.emit('lawyerOnline', currentUser._id);
    });

    // On window/tab close, emit offline and disconnect
    const handleBeforeUnload = () => {
      socketRef.current.emit('lawyerOffline', currentUser._id);
      socketRef.current.disconnect();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    // Cleanup on unmount
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      socketRef.current.emit('lawyerOffline', currentUser._id);
      socketRef.current.disconnect();
    };
  }, [currentUser?._id]);


  async function loadDocuments() {
    setLoadingDocs(true);
    try {
      const arr = await listDocuments();
      setDocs(arr);
      if (arr.length > 0 && !selectedDocId) {
        setSelectedDocId(arr[0]._id);
      }
    } catch (err) {
      console.error("Failed to load documents", err);
    } finally {
      setLoadingDocs(false);
    }
  }

  useEffect(() => {
    // Simulate fetching user data
    setTimeout(() => {
      setUserData({
        name: "Manu Mahawar",
        accountType: "Attorney",
        notifications: 3,
        activeClients: 8,
        pendingCases: 5,
        activeMatters: 12,
        profileImage: "https://res.cloudinary.com/deznpnojk/image/upload/v1749665414/lrr84iwg7yn4omrof00s.jpg"
      });
      setLoading(false);
    }, 1000);

    loadDocuments();
  }, []);

  // Mock data
  const recentActivity = [
    { id: 1, type: 'case', title: 'Wilson v. State', date: '3 hours ago', action: 'Document uploaded' },
    { id: 2, type: 'meeting', title: 'Client consultation', date: 'Yesterday', action: 'Meeting notes added' },
    { id: 3, type: 'case', title: 'Hernandez Estate', date: '2 days ago', action: 'New deadline set' },
    { id: 4, type: 'document', title: 'Contract Review', date: '3 days ago', action: 'Completed review' }
  ];

  const upcomingEvents = [
    { id: 1, title: 'Case Hearing - Wilson v. State', date: 'Apr 18, 2025', time: '10:00 AM', location: 'County Courthouse' },
    { id: 2, title: 'Client Meeting - Mark Johnson', date: 'Apr 19, 2025', time: '2:30 PM', location: 'Office' },
    { id: 3, title: 'Conference Call - Johnson Legal Team', date: 'Apr 21, 2025', time: '11:00 AM', location: 'Virtual' }
  ];

  const docFeatures = [
    {
      title: "📄 PDF Viewing & Collaboration",
      api: "PDF Embed API",
      description: "View PDFs in-browser with annotations.",
      action: "View PDF",
      icon: <FaFileAlt />
    },
    {
      title: "🔄 PDF Conversion",
      api: "PDF Services API",
      description: "Convert Word/Excel/PowerPoint to PDF.",
      action: "Convert File",
      icon: <FaFileAlt />
    },
    {
      title: "🧩 Merge/Split PDFs",
      api: "PDF Services API",
      description: "Combine or split PDF documents.",
      action: "Manage PDFs",
      icon: <FaFileAlt />
    },
    {
      title: "✍️ E-signatures",
      api: "Acrobat Sign API",
      description: "Send and track legal signatures.",
      action: "Start Signing",
      icon: <FaFileAlt />
    },
    {
      title: "📝 Auto Document Generation",
      api: "Document Generation API",
      description: "Generate documents from templates.",
      action: "Generate Doc",
      icon: <FaFileAlt />
    },
    {
      title: "📜 Version Control",
      api: "Custom Backend",
      description: "Track document versions & history.",
      action: "View History",
      icon: <FaFileAlt />
    },
    {
      title: "💬 Real-Time Collaboration",
      api: "Socket.IO / Firebase",
      description: "Edit and comment with others live.",
      action: "Collaborate",
      icon: <FaFileAlt />
    },
    {
      title: "📩 Auto-capture from Email/WhatsApp",
      api: "Gmail/Twilio Webhooks",
      description: "Auto-route attachments to folders.",
      action: "Capture File",
      icon: <FaFileAlt />
    }
  ];

  if (loading || loadingDocs) {
    return (
      <DashboardLoading>
        <SpinnerLarge />
        <p>Loading your dashboard...</p>
      </DashboardLoading>
    );
  }

  return (
    <DashboardPage>
      <DashboardHeader>
        <WelcomeContainer>
          <h1>Welcome back, {userData.name}</h1>
          <DashboardSubtitle>Here's what's happening with your practice today</DashboardSubtitle>
        </WelcomeContainer>
        <QuickActions>
          <button className="btn btn-primary" onClick={() => navigate('/new-case-component')}>
            <FaPlus /> New Case
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/schedule-meeting')}>
            <FaCalendarAlt /> Schedule
          </button>
        </QuickActions>
      </DashboardHeader>

      <DashboardGrid>
        <StatsCard>
          <h3><FaChartLine /> Practice Overview</h3>
          <StatsGrid>
            <StatItem>
              <StatIcon type="client">
                <FaUsers />
              </StatIcon>
              <StatInfo>
                <h4>{userData.activeClients}</h4>
                <p>Active Clients</p>
              </StatInfo>
            </StatItem>
            <StatItem>
              <StatIcon type="case">
                <FaFileAlt />
              </StatIcon>
              <StatInfo>
                <h4>{userData.pendingCases}</h4>
                <p>Pending Cases</p>
              </StatInfo>
            </StatItem>
            <StatItem>
              <StatIcon type="matter">
                <FaChartLine />
              </StatIcon>
              <StatInfo>
                <h4>{userData.activeMatters}</h4>
                <p>Active Matters</p>
              </StatInfo>
            </StatItem>
            <StatItem>
              <StatIcon type="notification">
                <FaBell />
              </StatIcon>
              <StatInfo>
                <h4>{userData.notifications}</h4>
                <p>Notifications</p>
              </StatInfo>
            </StatItem>
          </StatsGrid>
        </StatsCard>

        <ActivityCard>
          <CardHeader>
            <h3><FaFileAlt /> Recent Activity</h3>
            <ViewAll href="/activity">
              View All <FaChevronRight />
            </ViewAll>
          </CardHeader>
          <ActivityList>
            {recentActivity.map(activity => (
              <ActivityItem key={activity.id} type={activity.type}>
                <ActivityIcon type={activity.type}>
                  {activity.type === 'case' && <FaFileAlt />}
                  {activity.type === 'meeting' && <FaUsers />}
                  {activity.type === 'document' && <FaFileAlt />}
                </ActivityIcon>
                <ActivityContent>
                  <h4>{activity.title}</h4>
                  <p>{activity.action}</p>
                  <ActivityDate>{activity.date}</ActivityDate>
                </ActivityContent>
              </ActivityItem>
            ))}
          </ActivityList>
        </ActivityCard>

        <CalendarCard>
          <CardHeader>
            <h3><FaCalendarAlt /> Upcoming Events</h3>
            <ViewAll href="/calendar">
              View All <FaChevronRight />
            </ViewAll>
          </CardHeader>
          <EventsList>
            {upcomingEvents.map(event => (
              <EventItem key={event.id}>
                <EventDate>
                  <FaCalendarAlt />
                  <span>{event.date}</span>
                </EventDate>
                <EventDetails>
                  <h4>{event.title}</h4>
                  <EventMeta>
                    <span><FaClock /> {event.time}</span>
                    <span>{event.location}</span>
                  </EventMeta>
                </EventDetails>
              </EventItem>
            ))}
          </EventsList>
        </CalendarCard>

        <TasksCard>
          <CardHeader>
            <h3><FaCheck /> Priority Tasks</h3>
            <ViewAll href="/task-section">
              View All <FaChevronRight />
            </ViewAll>
          </CardHeader>
          <TasksContent>
            <TaskProgress>
              <ProgressInfo>
                <span>Overall Progress</span>
                <span>68%</span>
              </ProgressInfo>
              <ProgressBar>
                <ProgressFill style={{ width: '68%' }} />
              </ProgressBar>
            </TaskProgress>
            <TaskList>
              <TaskItem>
                <TaskCheckbox id="task1" />
                <TaskLabel htmlFor="task1">
                  <TaskTitle className="task-title">File motion in Wilson case</TaskTitle>
                  <TaskDue>Due tomorrow</TaskDue>
                </TaskLabel>
              </TaskItem>
              <TaskItem>
                <TaskCheckbox id="task2" />
                <TaskLabel htmlFor="task2">
                  <TaskTitle className="task-title">Prepare client documents</TaskTitle>
                  <TaskDue>Due Apr 20</TaskDue>
                </TaskLabel>
              </TaskItem>
              <TaskItem>
                <TaskCheckbox id="task3" checked readOnly />
                <TaskLabel htmlFor="task3">
                  <TaskTitle className="task-title">Review contract amendments</TaskTitle>
                  <TaskDue>Completed</TaskDue>
                </TaskLabel>
              </TaskItem>
              <TaskItem>
                <TaskCheckbox id="task4" />
                <TaskLabel htmlFor="task4">
                  <TaskTitle className="task-title">Contact expert witness</TaskTitle>
                  <TaskDue>Due Apr 22</TaskDue>
                </TaskLabel>
              </TaskItem>
            </TaskList>
          </TasksContent>
        </TasksCard>

        {/* Integration of the BillingInvoicePage within a styled card */}
        <BillingCard>
            {/* The BillingInvoicePage component will render its own content and styles */}
            <InvoiceBillingSystem/>
        </BillingCard>

        <DocumentCard>
          <div className="document-header">
            <h3>📁 Document Management System</h3>
            <p>Access and manage legal documents using integrated Adobe features</p>
          </div>

          <div className="mb-4">
            <DocumentUploader
              onUploaded={doc => {
                loadDocuments();
                setSelectedDocId(doc._id);
              }}
            />
          </div>
          
          <div className="document-selector">
            <label>Choose Document:</label>
            <select
              value={selectedDocId}
              onChange={e => setSelectedDocId(e.target.value)}
            >
              {docs.map(doc => (
                <option key={doc._id} value={doc._id}>
                  {doc.metadata?.title || doc.fileUrl.split("/").pop()}
                </option>
              ))}
            </select>
          </div>
          
          <div className="features-grid">
            {docFeatures.map((f, idx) => (
              <DocumentFeatureCard
                key={idx}
                title={f.title}
                api={f.api}
                description={f.description}
                action={f.action}
                icon={f.icon}
                docId={selectedDocId}
                onClick={
                  f.title === "📜 Version Control"
                    ? () => navigate(`/versions/${selectedDocId}`)
                    : undefined
                }
              />
            ))}
          </div>
          
          {selectedDocId && (
            <div className="version-history">
              <h4>Version History</h4>
              <DocumentVersionControl docId={selectedDocId} />
            </div>
          )}
        </DocumentCard>
      </DashboardGrid>
    </DashboardPage>
  );
};

export default Dashboard;












// import { useEffect, useState } from 'react';
// import { FaCalendarAlt, FaChartLine, FaClock, FaComments, FaFileAlt, FaUsers } from 'react-icons/fa';
// import { useNavigate } from 'react-router-dom';
// import DocumentFeatureCard from "../components/DocumentFeatureCard";
// import DocumentUploader from "../components/DocumentUploader";
// import { listDocuments } from '../services/documentService';
// import DocumentVersionControl from "./Version";


// fetch("/api/dashboard")

// const Dashboard = () => {
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(true);
//   const [userData, setUserData] = useState(null);
//   const [docs, setDocs]             = useState([]);
//   const [selectedDocId, setSelectedDocId] = useState("");
//   const [loadingDocs, setLoadingDocs]     = useState(true);


//     const API_BASE = process.env.REACT_APP_API_URL.replace(/\/+$/, "");

//   async function loadDocuments() {
//   setLoadingDocs(true);
//    try {
//      const arr = await listDocuments();
//      setDocs(arr);
//      if (arr.length > 0 && !selectedDocId) {
//         setSelectedDocId(arr[0]._id);
//       }
//     } catch (err) {
//       console.error("Failed to load documents", err);
//     } finally {
//      setLoadingDocs(false);
//    }
//  }
//   useEffect(() => {
//   // 1️⃣ Simulate fetching user data
//   setTimeout(() => {
//     setUserData({
//       name: "Jane Smith",
//       accountType: "Attorney",
//       notifications: 3,
//       activeClients: 8,
//       pendingCases: 5,
//       activeMatters: 12
//     });
//     setLoading(false);
//   }, 1000);

//   loadDocuments();
// }, []);


//   // Mock data for charts and stats
//   const recentActivity = [
//     { id: 1, type: 'case', title: 'Wilson v. State', date: '3 hours ago', action: 'Document uploaded' },
//     { id: 2, type: 'meeting', title: 'Client consultation', date: 'Yesterday', action: 'Meeting notes added' },
//     { id: 3, type: 'case', title: 'Hernandez Estate', date: '2 days ago', action: 'New deadline set' },
//     { id: 4, type: 'document', title: 'Contract Review', date: '3 days ago', action: 'Completed review' }
//   ];

//   const upcomingEvents = [
//     { id: 1, title: 'Case Hearing - Wilson v. State', date: 'Apr 18, 2025', time: '10:00 AM', location: 'County Courthouse' },
//     { id: 2, title: 'Client Meeting - Mark Johnson', date: 'Apr 19, 2025', time: '2:30 PM', location: 'Office' },
//     { id: 3, title: 'Conference Call - Johnson Legal Team', date: 'Apr 21, 2025', time: '11:00 AM', location: 'Virtual' }
//   ];

//   const docFeatures = [
//   {
//     title: "📄 PDF Viewing & Collaboration",
//     api: "PDF Embed API",
//     description: "View PDFs in-browser with annotations.",
//     action: "View PDF"
//   },
//   {
//     title: "🔄 PDF Conversion",
//     api: "PDF Services API",
//     description: "Convert Word/Excel/PowerPoint to PDF.",
//     action: "Convert File"
//   },
//   {
//     title: "🧩 Merge/Split PDFs",
//     api: "PDF Services API",
//     description: "Combine or split PDF documents.",
//     action: "Manage PDFs"
//   },
//   {
//     title: "✍️ E-signatures",
//     api: "Acrobat Sign API",
//     description: "Send and track legal signatures.",
//     action: "Start Signing"
//   },
//   {
//     title: "📝 Auto Document Generation",
//     api: "Document Generation API",
//     description: "Generate documents from templates.",
//     action: "Generate Doc"
//   },
//   {
//     title: "📜 Version Control",
//     api: "Custom Backend",
//     description: "Track document versions & history.",
//     action: "View History"
//   },
//   {
//     title: "💬 Real-Time Collaboration",
//     api: "Socket.IO / Firebase",
//     description: "Edit and comment with others live.",
//     action: "Collaborate"
//   },
//   {
//     title: "📩 Auto-capture from Email/WhatsApp",
//     api: "Gmail/Twilio Webhooks",
//     description: "Auto-route attachments to folders.",
//     action: "Capture File"
//   }
// ];




//   if (loading || loadingDocs) {
//     return (
//       <div className="dashboard-loading">
//         <div className="spinner-large"></div>
//         <p>Loading your dashboard...</p>
//       </div>
//     );
//   }

//   return (
//     <div className="dashboard-page">
//       <div className="dashboard-header">
//         <div className="welcome-container">
//           <h1>Welcome back, {userData.name}</h1>
//           <p className="dashboard-subtitle">Here's an overview of your legal practice today</p>
//         </div>
//         <div className="quick-actions">
//           <button className="btn btn-primary" onClick={() => navigate('/new-case-component')}>
//             <FaFileAlt /> New Case
//           </button>
//           <button className="btn btn-secondary" onClick={() => navigate('/schedule-meeting')}>
//             <FaCalendarAlt /> Schedule Meeting
//           </button>
//         </div>
//       </div>

//       <div className="dashboard-grid">
//         <div className="dashboard-card stats-card">
//           <h3>Practice Overview</h3>
//           <div className="stats-grid">
//             <div className="stat-item">
//               <div className="stat-icon client-icon">
//                 <FaUsers />
//               </div>
//               <div className="stat-info">
//                 <h4>{userData.activeClients}</h4>
//                 <p>Active Clients</p>
//               </div>
//             </div>
//             <div className="stat-item">
//               <div className="stat-icon case-icon">
//                 <FaFileAlt />
//               </div>
//               <div className="stat-info">
//                 <h4>{userData.pendingCases}</h4>
//                 <p>Pending Cases</p>
//               </div>
//             </div>
//             <div className="stat-item">
//               <div className="stat-icon matter-icon">
//                 <FaChartLine />
//               </div>
//               <div className="stat-info">
//                 <h4>{userData.activeMatters}</h4>
//                 <p>Active Matters</p>
//               </div>
//             </div>
//             <div className="stat-item">
//               <div className="stat-icon notification-icon">
//                 <FaComments />
//               </div>
//               <div className="stat-info">
//                 <h4>{userData.notifications}</h4>
//                 <p>Notifications</p>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="dashboard-card activity-card">
//           <div className="card-header">
//             <h3>Recent Activity</h3>
//             <a href="/activity" className="view-all">View All</a>
//           </div>
//           <div className="activity-list">
//             {recentActivity.map(activity => (
//               <div className="activity-item" key={activity.id}>
//                 <div className="activity-icon">
//                   {activity.type === 'case' && <FaFileAlt />}
//                   {activity.type === 'meeting' && <FaUsers />}
//                   {activity.type === 'document' && <FaFileAlt />}
//                 </div>
//                 <div className="activity-content">
//                   <h4>{activity.title}</h4>
//                   <p>{activity.action}</p>
//                   <span className="activity-date">{activity.date}</span>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//         <div className="dashboard-card calendar-card">
//           <div className="card-header">
//             <h3>Upcoming Events</h3>
//             <a href="/calendar" className="view-all">Full Calendar</a>
//           </div>
//           <div className="events-list">
//             {upcomingEvents.map(event => (
//               <div className="event-item" key={event.id}>
//                 <div className="event-date">
//                   <FaCalendarAlt />
//                   <span>{event.date}</span>
//                 </div>
//                 <div className="event-details">
//                   <h4>{event.title}</h4>
//                   <div className="event-meta">
//                     <span><FaClock /> {event.time}</span>
//                     <span>{event.location}</span>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

        


        

//         <div className="dashboard-card tasks-card">
//           <div className="card-header">
//             <h3>Priority Tasks</h3>
//             <a href="/task-section" className="view-all">All Tasks</a>
//           </div>
//           <div className="tasks-content">
//             <div className="task-progress">
//               <div className="progress-info">
//                 <span>Overall Progress</span>
//                 <span>68%</span>
//               </div>
//               <div className="progress-bar">
//                 <div className="progress-fill" style={{ width: '68%' }}></div>
//               </div>
//             </div>
//             <div className="task-list">
//               <div className="task-item">
//                 <input type="checkbox" id="task1" />
//                 <label htmlFor="task1">
//                   <span className="task-title">File motion in Wilson case</span>
//                   <span className="task-due">Due tomorrow</span>
//                 </label>
//               </div>
//               <div className="task-item">
//                 <input type="checkbox" id="task2" />
//                 <label htmlFor="task2">
//                   <span className="task-title">Prepare client documents</span>
//                   <span className="task-due">Due Apr 20</span>
//                 </label>
//               </div>
//               <div className="task-item">
//                 <input type="checkbox" id="task3" checked readOnly />
//                 <label htmlFor="task3">
//                   <span className="task-title">Review contract amendments</span>
//                   <span className="task-due">Completed</span>
//                 </label>
//               </div>
//               <div className="task-item">
//                 <input type="checkbox" id="task4" />
//                 <label htmlFor="task4">
//                   <span className="task-title">Contact expert witness</span>
//                   <span className="task-due">Due Apr 22</span>
//                 </label>
//               </div>
//             </div>
//           </div>
//         </div>
// <div className="dashboard-card document-card col-span-3 p-6 bg-white rounded-lg shadow-md">
//   <div className="mb-4 border-b pb-2">
//     <h3 className="text-2xl font-semibold text-gray-800">📁 Document Management System</h3>
//     <p className="text-sm text-gray-500 mt-1">Access and manage legal documents using integrated Adobe features</p>
//   </div>

//   <div className="mb-4">
//       <DocumentUploader
//         onUploaded={doc => {
//           // after we upload, re-load list and select the new one
//           loadDocuments();
//           setSelectedDocId(doc._id);
//         }}
//       />
//     </div>
//    <div className="mb-4 flex items-center justify-between">
//   <label className="text-gray-700 mr-2">Choose Document:</label>
//   <select
//     className="border rounded p-1"
//     value={selectedDocId}
//     onChange={e => setSelectedDocId(e.target.value)}
//   >
//     {docs.map(doc => (
//       <option key={doc._id} value={doc._id}>
//         {doc.metadata?.title || doc.fileUrl.split("/").pop()}
//       </option>
//     ))}
//   </select>
//  </div>
//   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    
//     {docFeatures.map((f, idx) => (
//     <DocumentFeatureCard
//       key={idx}
//        title={f.title}
//        api={f.api}
//        description={f.description}
//        action={f.action}
//        docId={selectedDocId}
//        onClick={
//         f.title === "📜 Version Control"
//           ? () => navigate(`/versions/${selectedDocId}`)
//           : undefined
//       }
//     />
//   ))}
//   </div>
//   {/* ↓ Inline version-history UI ↓ */}
//   {selectedDocId && (
//    <div className="mt-8">
//      <h4 className="text-xl font-semibold mb-4">Version History</h4>
//       <DocumentVersionControl docId={selectedDocId} />
//     </div>
//   )}
// </div>   
//       </div>
//     </div>
//   );
// };

// export default Dashboard;
