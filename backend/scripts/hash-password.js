import { hashPassword } from '../src/services/password.js';

// Lee la contraseña sin mostrarla en pantalla y sin guardarla; imprime solo el hash.
function pedirPassword(pregunta) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) return reject(new Error('Ejecutalo en una terminal interactiva.'));
    process.stdout.write(pregunta);
    let valor = '';
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');
    const onData = (chunk) => {
      for (const c of chunk) {
        if (c === '\r' || c === '\n') {
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdin.off('data', onData);
          process.stdout.write('\n');
          return resolve(valor);
        }
        if (c === '\u0003') {
          process.stdin.setRawMode(false);
          return reject(new Error('Cancelado.'));
        }
        if (c === '\u007f' || c === '\b') valor = valor.slice(0, -1);
        else valor += c;
      }
    };
    process.stdin.on('data', onData);
  });
}

try {
  const password = await pedirPassword('Contraseña: ');
  if (!password) throw new Error('La contraseña no puede estar vacía.');
  console.log(await hashPassword(password));
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
