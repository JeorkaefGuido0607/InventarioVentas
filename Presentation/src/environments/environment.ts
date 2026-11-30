// Configuración de producción (build de Docker: pnpm build).
// El navegador del usuario llama a la API publicada por Docker en el puerto 9090.
export const environment = {
  servidor: 'http://localhost:9090/api'
};
