import "./Login.css";



function Login() {
  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Recruiter Login</h1>

        <input
          type="email"
          placeholder="Enter Email"
        />

        <input
          type="password"
          placeholder="Enter Password"
        />

          <button>Login</button>

        <p>Forgot Password?</p>

        <p>
  Don&apos;t have an account? <a href="#">Register</a>
</p>

      </div>
    </div>
  );
}


export default Login;