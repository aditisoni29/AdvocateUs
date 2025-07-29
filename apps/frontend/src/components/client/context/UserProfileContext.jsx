import { useNavigate } from "react-router-dom"; // ⬅️ Add this at the top

// Inside your AuthProvider or component:
const navigate = useNavigate(); // ⬅️ Add this inside the component

const loadUserProfile = async () => {
  try {
    const user = await authService.getUser(); // this will now throw if not verified
    setCurrentUser(user);
  } catch (error) {
    if (error.message === "EMAIL_NOT_VERIFIED") {
      navigate("/signup/client/verification"); // ⬅️ Redirect to verification page
    } else {
      console.error("Failed to load user", error);
    }
  }
};
