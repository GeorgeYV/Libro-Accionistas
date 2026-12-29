import { getCurrentUser, fetchAuthSession, signOut } from 'aws-amplify/auth';

// En Amplify v6 la sesión es asíncrona: App la carga una vez y las vistas la leen de aquí.
let sesion = null;
// Cada carga o cierre invalida las cargas anteriores que sigan pendientes.
let generacion = 0;

export async function cargarSesion() {
  generacion += 1;
  const actual = generacion;
  const [{ username }, { tokens }] = await Promise.all([getCurrentUser(), fetchAuthSession()]);
  if (actual === generacion) sesion = { username, grupos: tokens?.accessToken?.payload['cognito:groups'] || [] };
  return sesion;
}

export const usuarioSesion = () => sesion;
export const nombreUsuario = () => (sesion ? sesion.username : '');

export async function cerrarSesion() {
  generacion += 1;
  try {
    await signOut();
  } finally {
    sesion = null;
  }
}

// Para los botones: si signOut falla, recargar vuelve a evaluar el estado real de la sesión.
export const salir = () => cerrarSesion().catch(() => window.location.reload());
