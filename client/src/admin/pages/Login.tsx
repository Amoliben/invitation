import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

/**
 * Redirects to the unified /login page.
 * The unified login will redirect back to /:slug/admin after authentication.
 */
export function Login() {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();

  useEffect(() => {
    // Redirect to unified login, passing the slug so we can return here
    navigate(`/login?from=${slug ?? ""}`, { replace: true });
  }, [navigate, slug]);

  return null;
}
