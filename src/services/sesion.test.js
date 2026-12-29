import { getCurrentUser, fetchAuthSession, signOut } from 'aws-amplify/auth';
import { cargarSesion, usuarioSesion, nombreUsuario, cerrarSesion } from './sesion';

jest.mock('aws-amplify/auth', () => ({ getCurrentUser: jest.fn(), fetchAuthSession: jest.fn(), signOut: jest.fn() }));

const simular = (payload) => {
  getCurrentUser.mockResolvedValue({ username: 'ana' });
  fetchAuthSession.mockResolvedValue({ tokens: { accessToken: { payload } } });
};

afterEach(async () => {
  signOut.mockResolvedValue();
  await cerrarSesion();
});

test('sin sesión cargada no hay usuario', () => {
  expect(usuarioSesion()).toBeNull();
  expect(nombreUsuario()).toBe('');
});

test('cargarSesion guarda el usuario y sus grupos', async () => {
  simular({ 'cognito:groups': ['BackOffice'] });
  await expect(cargarSesion()).resolves.toEqual({ username: 'ana', grupos: ['BackOffice'] });
  expect(nombreUsuario()).toBe('ana');
  expect(usuarioSesion()).toEqual({ username: 'ana', grupos: ['BackOffice'] });
});

test('usuario sin grupo queda con grupos vacíos', async () => {
  simular({});
  await expect(cargarSesion()).resolves.toEqual({ username: 'ana', grupos: [] });
});

test('cerrarSesion limpia lo guardado aunque signOut falle', async () => {
  simular({});
  await cargarSesion();
  signOut.mockRejectedValueOnce(new Error('sin red'));
  await expect(cerrarSesion()).rejects.toThrow('sin red');
  expect(nombreUsuario()).toBe('');
  expect(usuarioSesion()).toBeNull();
});
