import React, { useState } from 'react';
import SignupClient from './pages/client/SignupClient'; 
import SignupLawyerStep1 from './pages/attorney/SignupLawyerStep1'; 
import SignupLawyerStep2 from './pages/attorney/SignupLawyerStep2';
import SignupLawFirmStep1 from './pages/admin/SignupLawFirmStep1'; 
import SignupLawFirmStep2 from './pages/admin/SignupLawFirmStep2';
import SignupLawFirmStep3 from './pages/admin/SignupLawFirmStep3';


import './styles/pages/SignupGlobal.css'; 
// import './pages/Signup.css';

const SignupUserType = () => {
  const [selected, setSelected] = useState('');
  const [lawyerStep, setLawyerStep] = useState(1);
  const [lawFirmStep, setLawFirmStep] = useState(1);

  // CLIENT: Single step
  if (selected === 'client') return <SignupClient />;

  // LAWYER: Step 1 → Step 2
  if (selected === 'lawyer') {
    if (lawyerStep === 1)
      return <SignupLawyerStep1 onNext={() => setLawyerStep(2)} />;
    if (lawyerStep === 2)
      return <SignupLawyerStep2 />;
  }

  // LAWFIRM: Step 1 → Step 2 → Step 3
  if (selected === 'lawfirm') {
    if (lawFirmStep === 1)
      return <SignupLawFirmStep1 onNext={() => setLawFirmStep(2)} />;
    if (lawFirmStep === 2)
      return <SignupLawFirmStep2 onNext={() => setLawFirmStep(3)} />;
    if (lawFirmStep === 3)
      return <SignupLawFirmStep3 />;
  }

  // User type selection
  return (
    <div className="signup-main">
      <h2 className="signup-heading">Sign Up</h2>
      <p className="signup-desc">Select your user type:</p>
      <div className="signup-btn-row-main">
        <button onClick={() => setSelected('client')} className="signup-btn-main">CLIENT</button>
        <button onClick={() => setSelected('lawyer')} className="signup-btn-main">ATTORNEY / LAWYER</button>
        <button onClick={() => setSelected('lawfirm')} className="signup-btn-main">LAWFIRM</button>
      </div>
    </div>
  );
};

export default SignupUserType; 