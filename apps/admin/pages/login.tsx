export default function Login() {
  return (
    <div style={{ padding: 24, maxWidth: 420 }}>
      <h1>Admin Login (stub)</h1>
      <p>On submit, a cookie <code>role=admin</code> will be set.</p>
      <form method="post" action="/api/mock-login">
        <input name="email" placeholder="Email" /><br />
        <input name="password" placeholder="Password" type="password" /><br />
        <button>Sign in</button>
      </form>
    </div>
  );
}
