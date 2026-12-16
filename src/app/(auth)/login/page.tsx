import LoginForm from "./components/LoginForm";
import AuthShell from "../components/AuthShell";

// authentication page for the application
export default function LoginPage() {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}
