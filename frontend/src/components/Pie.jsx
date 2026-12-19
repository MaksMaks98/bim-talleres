import { Link } from 'react-router';
import { version } from '../../package.json';

const EMAIL = 'bim.lr.argentina@gmail.com';

const REDES = [
  {
    nombre: 'Instagram',
    url: 'https://www.instagram.com/bim.arg/',
    icono: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.6" />
      </>
    ),
  },
  {
    nombre: 'Facebook',
    url: 'https://www.facebook.com/bim.arg.ok/',
    icono: <path d="M14 21v-8h3l.5-3.5H14V7.4c0-1 .4-1.9 2-1.9h1.6V2.6S16.3 2.4 15.1 2.4c-2.6 0-4.1 1.6-4.1 4.4v2.7H8V13h3v8z" />,
  },
];

function Icono({ children }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      {children}
    </svg>
  );
}

export default function Pie({ conSesion }) {
  return (
    <footer>
      <div className="pie-columnas">
        <div>
          <p className="pie-marca">BIM</p>
          <p>Encuadernación y objetos de diseño personalizados.</p>
          <p>
            Entre nuestra lista de productos encontrás agendas, cuadernos, cuadros con hilo, cuadros en vinilo ¡y mucho
            más! Consultanos por encargos o precios a través de WhatsApp.
          </p>
          <p>La Rioja, Argentina</p>
        </div>
        <div>
          <p className="pie-titulo">Contacto</p>
          <ul>
            {REDES.map((red) => (
              <li key={red.nombre}>
                <a href={red.url} target="_blank" rel="noreferrer">
                  <Icono>{red.icono}</Icono>
                  {red.nombre}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${EMAIL}`}>
                <Icono>
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </Icono>
                {EMAIL}
              </a>
            </li>
          </ul>
        </div>
        <nav aria-label="Pie de página">
          <p className="pie-titulo">La app</p>
          <ul>
            <li>
              <Link to="/">Ver los talleres</Link>
            </li>
            {!conSesion && (
              <li>
                <Link to="/ingresar">Acceso de administración</Link>
              </li>
            )}
          </ul>
        </nav>
      </div>
      <div className="pie-legal">
        <p>Tu nombre y tu email se piden solo para gestionar tu inscripción a los talleres.</p>
        <p>
          © {new Date().getFullYear()} BIM. Todos los derechos reservados. · Versión {version}
        </p>
      </div>
    </footer>
  );
}
