import { randomUUID } from 'node:crypto';

const REPO = 'YurianaCantilloS/tienda-imagenes';
const SUPABASE_URL = 'https://mvgzofhgtlqyjtylhkhl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_OzxgAMu9ENo_3ASV0xjvag_Cms2VpYr';
const MAX_BYTES = 3 * 1024 * 1024;
const EXTENSIONES = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'heic', 'heif', 'bmp', 'svg']);
const TIPOS = new Set(['banner', 'producto', 'fondo']);

export async function POST(request) {
  const error = (mensaje, status) => Response.json({ mensaje }, { status });
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return error('Vuelve a iniciar sesión para subir la foto', 401);
  }

  const { GITHUB_IMAGES_TOKEN, ATENAS_UPLOAD_USER_IDS } = process.env;
  if (!GITHUB_IMAGES_TOKEN || !ATENAS_UPLOAD_USER_IDS) {
    return error('Falta configurar la subida a GitHub en Vercel', 503);
  }

  try {
    const sesion = await fetch(SUPABASE_URL + '/auth/v1/user', {
      headers: { apikey: SUPABASE_KEY, authorization }
    });
    if (sesion.status === 401 || sesion.status === 403) {
      return error('Vuelve a iniciar sesión para subir la foto', 401);
    }
    if (!sesion.ok) return error('No se pudo verificar la sesión del panel', 502);

    const { id } = await sesion.json();
    const usuarios = ATENAS_UPLOAD_USER_IDS.split(',').map(valor => valor.trim());
    if (!id || !usuarios.includes(id)) {
      return error('Tu usuario no tiene permiso para subir fotos', 403);
    }

    const { tipo, extension, content } = (await request.json().catch(() => null)) || {};
    if (!TIPOS.has(tipo) || !EXTENSIONES.has(extension) || typeof content !== 'string' || !content) {
      return error('Elige una imagen en un formato compatible', 400);
    }
    if (content.length > MAX_BYTES * 4 / 3) return error('La foto supera los 3 MB', 413);
    if (Buffer.from(content, 'base64').toString('base64') !== content) {
      return error('El archivo no se pudo leer como imagen', 400);
    }

    const nombre = tipo + '-' + randomUUID() + '.' + extension;
    const ruta = 'imagenes/' + nombre;
    const respuesta = await fetch('https://api.github.com/repos/' + REPO + '/contents/' + ruta, {
      method: 'PUT',
      headers: {
        Authorization: 'Bearer ' + GITHUB_IMAGES_TOKEN,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message: 'Agregar foto ' + nombre, content, branch: 'main' })
    });

    if (!respuesta.ok) {
      if (respuesta.status === 401) return error('GitHub rechazó el token de subida', 502);
      if (respuesta.status === 403 || respuesta.status === 404) {
        return error('GitHub no permitió escribir en el repositorio de fotos', 502);
      }
      return error('GitHub no pudo guardar la foto (código ' + respuesta.status + ')', 502);
    }

    const { commit } = await respuesta.json();
    if (!/^[a-f0-9]{40}$/i.test(commit?.sha || '')) {
      return error('GitHub no devolvió el enlace de la foto', 502);
    }

    return Response.json({ url: 'https://cdn.jsdelivr.net/gh/' + REPO + '@' + commit.sha + '/' + ruta });
  } catch {
    return error('No se pudo conectar con el servicio de subida', 502);
  }
}
