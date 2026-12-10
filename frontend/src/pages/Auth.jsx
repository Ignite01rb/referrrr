// Legacy route kept as redirect to the active Login page
import { Navigate } from "react-router-dom";

export default function Auth() {
  return <Navigate to="/login" replace />;
}
