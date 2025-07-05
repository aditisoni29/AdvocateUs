// import { useEffect, useState } from 'react';
// import { Toaster } from 'react-hot-toast';
// import { Route, Routes } from 'react-router-dom';
// import { AuthProvider } from './AuthContext';
// import Backtop from './components/legal/Backtop.jsx';
// import Footer from './components/footer';
// import Navbar from './components/navbar';
// import NewCase from './components/new-case-component.jsx';
// import Payment from './components/Payment.jsx';
// import ProtectedRoute from './components/ProtectedRoute.jsx';
// import Meeting from './components/schedule-meeting.jsx';
// import Scrolltop from './components/Scrolltotop.jsx';
// import Success from './components/Success.jsx';
// import TaskModal from './components/task-modal.jsx';
// import TaskSection from './components/task-section.jsx';
// import AvailabilityForm from './pages/AvailabilityForm';
// import CalendarPage from './pages/Calendar.jsx';
// import CaptureFile from './pages/CaptureFile';
// import { default as CaseDetail } from './pages/CaseDetails.jsx';
// import CaseList from './pages/CaseList.jsx';
// import CauseList from './pages/causelist.jsx';
// import ClientManagement from './pages/ClientManagement.jsx';
// import Collaboration from './pages/Collaboration.jsx';
// import ConvertPage from './pages/ConvertPDF.jsx';
// import Dashboard from './pages/dashboard.jsx';
// import DocumentPage from './pages/DocumentPage.jsx';
// import DocumentUploadForm from './pages/DocumentUploadForm';
// import DocumentView from './pages/DocumentView.jsx';
// import ELibrary from './pages/elibrary.jsx';
// import Gen from './pages/gen.jsx';
// import Home from './pages/home.jsx';
// import LawyerClock from './pages/LawyerClock.jsx';
// import LMD from './pages/LMD.jsx';
// import Login from './pages/login.jsx';
// import ManagePDFS from './pages/managePDFs.jsx';
// import Profile from './pages/profile.jsx';
// import Signup from './pages/signup.jsx';
// import Version from './pages/Version.jsx';
// import ActivityPage from './pages/activity.jsx';
// import OurAttorneys from './pages/our-attorney.jsx';
// import axios from 'axios';

// function App() {
//   // Initialize with empty array, will be populated from backend
//   const [data, setdata] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // Always fetch events from backend on mount
//   const fetchEventsFromBackend = async () => {
//     try {
//       // Clear any existing cache first
//       localStorage.removeItem('events');
      
//       const API_BASE = process.env.REACT_APP_API_URL;
//       const token = localStorage.getItem("token");
//       const url = `${API_BASE}/calendarevent/events`;
//       console.log('Fetching events from:', url);
//       const response = await axios.get(url, {
//         headers: token ? { Authorization: `Bearer ${token}` } : {}
//       });
//       console.log('Raw response from backend:', response);
//       const eventsData = response.data.data || [];
//       console.log('Events data to set:', eventsData);
//       if (Array.isArray(eventsData)) {
//         setdata(eventsData);
//         // Also save to localStorage as backup
//         localStorage.setItem('events', JSON.stringify(eventsData));
//       } else {
//         console.error("App: Backend returned non-array data:", eventsData);
//         setdata([]);
//       }
//     } catch (error) {
//       console.error("App: Failed to fetch from backend:", error);
//       // Fallback to localStorage if backend fails
//       try {
//         const savedEvents = localStorage.getItem('events');
//         if (savedEvents) {
//           const parsed = JSON.parse(savedEvents);
//           setdata(Array.isArray(parsed) ? parsed : []);
//         } else {
//           setdata([]);
//         }
//       } catch (localStorageError) {
//         console.error("App: localStorage fallback failed:", localStorageError);
//         setdata([]);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Function to force refresh and clear cache
//   const forceRefreshEvents = () => {
//     localStorage.removeItem('events'); // Clear cached data
//     fetchEventsFromBackend(); // Fetch fresh data
//   };

//   useEffect(() => {
//     fetchEventsFromBackend();
//   }, []);

//   // Function to refresh events (can be passed to child components)
//   const refreshEvents = () => {
//     fetchEventsFromBackend();
//   };

//   return (
//     <>
//       <Toaster position="top-center" reverseOrder={false} />
    
//      <AuthProvider>
//       <Navbar />
//       <Routes>
//         <Route path="/" element={<Home />} />
//         <Route path="/dashboard" element={<ProtectedRoute><Dashboard events={data} refreshEvents={refreshEvents} /></ProtectedRoute>} />
//         <Route path="/Calendar" element={<ProtectedRoute><CalendarPage events={data} setEvents={setdata} refreshEvents={refreshEvents}/></ProtectedRoute>} />
//         <Route path="/login" element={<Login />} />
//         <Route path="/signup" element={<Signup />} />
//         <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
//         <Route path="/elibrary" element={<ProtectedRoute><ELibrary /></ProtectedRoute>} />
//         <Route path="/our-attorney" element={<ProtectedRoute><LMD /></ProtectedRoute>} />
//         <Route path="/my-clients" element={<ProtectedRoute><ClientManagement /></ProtectedRoute>} />
//         <Route path="/new-case-component" element={<ProtectedRoute><NewCase /></ProtectedRoute>} />
//         <Route path="/CaseDetails" element={<ProtectedRoute><CaseDetail /></ProtectedRoute>} />
//         <Route path="/schedule-meeting" element={<ProtectedRoute><Meeting /></ProtectedRoute>} />
//         <Route path="/task-modal" element={<ProtectedRoute><TaskModal /></ProtectedRoute>} />         
//         <Route path="/task-section" element={<ProtectedRoute><TaskSection /></ProtectedRoute>} />
//         <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
//         <Route path="/success" element={<ProtectedRoute><Success /></ProtectedRoute>} />
//         <Route path="/view-all" element={<ProtectedRoute><DocumentView /></ProtectedRoute>} />
//         <Route path="/upload" element={<ProtectedRoute><DocumentUploadForm /></ProtectedRoute>} />
//         <Route path="/convert" element={<ProtectedRoute><ConvertPage /></ProtectedRoute>} />
//         <Route path="/merge-split" element={<ProtectedRoute><ManagePDFS /></ProtectedRoute>} />
//         <Route path="/generate" element={<ProtectedRoute><Gen /></ProtectedRoute>} />
//         <Route path="/versions/:docId" element={<ProtectedRoute><Version /></ProtectedRoute>} />
//         <Route path="/causelist" element={<ProtectedRoute><CauseList /></ProtectedRoute>} />
//         <Route path="/collaborate" element={<ProtectedRoute><Collaboration /></ProtectedRoute>} />
//         <Route path="/documents/:docId" element={<ProtectedRoute><DocumentPage /></ProtectedRoute>} />
//         <Route path="/capture" element={<ProtectedRoute><CaptureFile /></ProtectedRoute>} />
//         <Route path="/cases/:caseNumber" element={<ProtectedRoute><CaseDetail /></ProtectedRoute>} />
//       </Routes>
//       <Footer />
//       <Scrolltop />
//       <Backtop />
//     </AuthProvider>
//     </>
//   );
// }

// export default App;