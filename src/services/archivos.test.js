import { uploadData, downloadData, remove } from 'aws-amplify/storage';
import { rutaS3, subirArchivo, abrirArchivo, eliminarArchivo } from './archivos';

jest.mock('aws-amplify/storage', () => ({ uploadData: jest.fn(), downloadData: jest.fn(), remove: jest.fn() }));
jest.mock('uuid', () => ({ v4: () => 'U' }));

// CRA reinicia los mocks antes de cada test: las respuestas se definen dentro de cada uno.
const bytes = (texto) => Uint8Array.from(texto, (c) => c.charCodeAt(0)).buffer;

test('rutaS3 antepone el prefijo public/', () => {
  expect(rutaS3('abc.pdf')).toBe('public/abc.pdf');
});

test('subirArchivo sube a public/ y devuelve la clave sin prefijo', async () => {
  uploadData.mockReturnValue({ result: Promise.resolve({}) });
  const pdf = new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
  // jsdom no implementa Blob.arrayBuffer
  pdf.slice = () => ({ arrayBuffer: async () => bytes('%PDF-') });
  await expect(subirArchivo(pdf)).resolves.toBe('Udoc.pdf');
  expect(uploadData).toHaveBeenCalledWith({ path: 'public/Udoc.pdf', data: pdf, options: { contentType: 'application/pdf' } });
});

test('eliminarArchivo borra el objeto en public/', async () => {
  remove.mockResolvedValue({});
  await eliminarArchivo('Udoc.pdf');
  expect(remove).toHaveBeenCalledWith({ path: 'public/Udoc.pdf' });
});

test('abrirArchivo descarga de public/ y abre el PDF en otra pestaña', async () => {
  const blob = new Blob(['%PDF-1.4']);
  blob.slice = () => ({ arrayBuffer: async () => bytes('%PDF-1.4') });
  downloadData.mockReturnValue({ result: Promise.resolve({ body: { blob: async () => blob } }) });
  URL.createObjectURL = jest.fn(() => 'blob:x');
  const abrir = jest.spyOn(window, 'open').mockImplementation(() => {});
  jest.useFakeTimers();
  URL.revokeObjectURL = jest.fn();
  await abrirArchivo('x.pdf');
  jest.runAllTimers();
  jest.useRealTimers();
  expect(downloadData).toHaveBeenCalledWith({ path: 'public/x.pdf' });
  expect(abrir).toHaveBeenCalledWith('blob:x');
});

test('abrirArchivo avisa si el documento no está en el almacenamiento', async () => {
  downloadData.mockImplementation(() => ({ result: Promise.reject(new Error('NoSuchKey')) }));
  await expect(abrirArchivo('x.pdf')).rejects.toThrow('El documento no se encuentra en el almacenamiento. Vuelva a subirlo.');
});
