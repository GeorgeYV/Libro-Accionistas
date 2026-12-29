import { getCurrentUser, fetchAuthSession, signOut } from 'aws-amplify/auth';

// En Amplify v6 la sesión es asíncrona: App la carga una vez y las vistas la leen de aquí.
let sesion = null;

export async function cargarSesion() {
  const [{ username }, { tokens }] = await Promise.all([getCurrentUser(), fetchAuthSession()]);
  sesion = { username, grupos: tokens?.accessToken?.payload['cognito:groups'] || [] };
  return sesion;
}

export const usuarioSesion = () => sesion;
export const nombreUsuario = () => (sesion ? sesion.username : '');

export async function cerrarSesion() {
  try {
    await signOut();
  } finally {
    sesion = null;
  }
}
