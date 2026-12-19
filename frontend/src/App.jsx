import { useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router';
import TalleresPage from './pages/TalleresPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NuevoTallerPage from './pages/NuevoTallerPage.jsx';
import EditarTallerPage from './pages/EditarTallerPage.jsx';
import Pie from './components/Pie.jsx';

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem('token'));

  function ingresar(nuevo) {
    sessionStorage.setItem('token', nuevo);
    setToken(nuevo);
  }
  function salir() {
    sessionStorage.removeItem('token');
    setToken(null);
  }

  return (
    <>
      <header>
        <h1>
          <img src="/logo-bim.png" alt="BIM" /> <span>Talleres</span>
        </h1>
        <nav>
          <Link to="/">Talleres</Link>
          {token ? (
            <>
              <Link to="/nuevo">Nuevo taller</Link>
              <button type="button" className="secundario" onClick={salir}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link to="/ingresar">Ingresar</Link>
          )}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<TalleresPage token={token} onSesionVencida={salir} />} />
          <Route
            path="/ingresar"
            element={token ? <Navigate to="/nuevo" replace /> : <LoginPage onIngresar={ingresar} />}
          />
          <Route
            path="/nuevo"
            element={
              token ? <NuevoTallerPage token={token} onSesionVencida={salir} /> : <Navigate to="/ingresar" replace />
            }
          />
          <Route
            path="/talleres/:id/editar"
            element={
              token ? <EditarTallerPage token={token} onSesionVencida={salir} /> : <Navigate to="/ingresar" replace />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Pie conSesion={Boolean(token)} />
    </>
  );
}
