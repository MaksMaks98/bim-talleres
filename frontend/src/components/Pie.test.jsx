import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import Pie from './Pie.jsx';

const abrir = (props) =>
  render(
    <MemoryRouter>
      <Pie {...props} />
    </MemoryRouter>,
  );
const enlace = (nombre) => screen.queryByRole('link', { name: nombre });

describe('Pie de página', () => {
  it('enlaza las redes y el email de BIM', () => {
    abrir();
    expect(enlace('Instagram')).toHaveAttribute('href', 'https://www.instagram.com/bim.arg/');
    expect(enlace('Facebook')).toHaveAttribute('href', 'https://www.facebook.com/bim.arg.ok/');
    expect(enlace('bim.lr.argentina@gmail.com')).toHaveAttribute('href', 'mailto:bim.lr.argentina@gmail.com');
    expect(enlace('Instagram')).toHaveAttribute('rel', 'noreferrer');
  });

  it('muestra el año, la versión y el aviso de datos', () => {
    abrir();
    const pie = screen.getByRole('contentinfo');
    expect(pie).toHaveTextContent(`© ${new Date().getFullYear()} BIM`);
    expect(pie).toHaveTextContent('Versión 1.0.0');
    expect(pie).toHaveTextContent('solo para gestionar tu inscripción');
  });

  it('ofrece el acceso de administración solo sin sesión', () => {
    abrir();
    expect(enlace('Acceso de administración')).toBeInTheDocument();
  });

  it('con sesión no ofrece el acceso', () => {
    abrir({ conSesion: true });
    expect(enlace('Acceso de administración')).not.toBeInTheDocument();
  });
});
