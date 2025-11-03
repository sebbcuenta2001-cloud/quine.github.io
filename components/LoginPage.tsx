import React, { useState, FormEvent } from 'react';

interface LoginPageProps {
  onLoginSuccess: (username: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(true);

  // State for forms
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const clearForms = () => {
    setUsername('');
    setPassword('');
    setLoginUsername('');
    setLoginPassword('');
    setError('');
    setSuccess('');
  }

  const handleToggle = (state: boolean) => {
    setIsSignUp(state);
    clearForms();
  }

  const handleSignUpSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    const users = JSON.parse(localStorage.getItem('quiniela_users') || '[]');
    const existingUser = users.find((user: any) => user.username.toLowerCase() === username.toLowerCase());
    if (existingUser) {
        setError('Ya existe una cuenta con este nombre de usuario.');
        return;
    }
    
    // Use username for name field, email is null to maintain object structure
    const newUser = { name: username, email: null, username, password, profilePicture: null };
    localStorage.setItem('quiniela_users', JSON.stringify([...users, newUser]));
    setSuccess('¡Registro exitoso! Ahora puedes iniciar sesión.');

    setTimeout(() => {
      handleToggle(false);
    }, 2000);
  };

  const handleSignInSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const users = JSON.parse(localStorage.getItem('quiniela_users') || '[]');
    const user = users.find((user: any) => user.username.toLowerCase() === loginUsername.toLowerCase() && user.password === loginPassword);

    if (user) {
      onLoginSuccess(user.username);
    } else {
      setError('Usuario o contraseña incorrectos.');
      setLoginPassword('');
    }
  };

  return (
    <div className="login-page-container">
      <main className="w-full flex-grow flex items-center justify-center">
        <div className={`container ${isSignUp ? 'right-panel-active' : ''}`} id="container">
          {/* Sign Up Form */}
          <div className="form-container sign-up-container">
            <form onSubmit={handleSignUpSubmit}>
              <h1>Crea tu Cuenta</h1>
              <span className="mt-4">Usa tu usuario para registrarte</span>
              <input type="text" placeholder="Usuario" value={username} onChange={e => setUsername(e.target.value)} required />
              <input type="password" placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)} required />
              <div className="error-message">{isSignUp && (error || success) && (error ? <p>{error}</p> : <p className="success-message">{success}</p>)}</div>
              <button type="submit" className="form-btn mt-2">REGISTRAR</button>
            </form>
          </div>
          
          {/* Sign In Form */}
          <div className="form-container sign-in-container">
            <form onSubmit={handleSignInSubmit}>
              <h1>Iniciar Sesión</h1>
              <span className="mt-4">Usa tu cuenta para ingresar</span>
              <input type="text" placeholder="Usuario" value={loginUsername} onChange={e => setLoginUsername(e.target.value)} required />
              <input type="password" placeholder="Contraseña" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required />
              <div className="error-message">{!isSignUp && error && <p>{error}</p>}</div>
              <a href="#">Olvidaste tu contraseña?</a>
              <button type="submit" className="form-btn">INICIAR SESIÓN</button>
            </form>
          </div>

          {/* Overlay Panels */}
          <div className="overlay-container">
            <div className="overlay">
              <div className="overlay-panel overlay-left">
                <h1>¡Bienvenido!</h1>
                <p>Inicia sesión con tu cuenta</p>
                <button className="ghost" onClick={() => handleToggle(false)}>INICIA SESIÓN</button>
              </div>
              <div className="overlay-panel overlay-right">
                <h1>Hola!!!</h1>
                <p>Crear tu cuenta</p>
                <button className="ghost" onClick={() => handleToggle(true)}>REGISTRAR</button>
              </div>
            </div>
          </div>
        </div>
      </main>
       <footer className="text-gray-500 text-center pb-4 text-[11px]">
        <p>&copy; {new Date().getFullYear()} Desarrollado por Sebastián. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
};

export default LoginPage;