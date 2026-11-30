import { createFileRoute, Link } from '@tanstack/react-router';

export const Route = createFileRoute('/_authed/no-access')({
  component: NoAccessPage,
});

function NoAccessPage() {
  return (
    <div>
      <h1>You don't have access to this page</h1>
      {/* // TODO: "Sign in with a different account" --> signOut(), then /sign-in?redirect=<page they wanted> */}
      <Link to="/sign-in">Sign in with a different account</Link>
    </div>
  );
}
