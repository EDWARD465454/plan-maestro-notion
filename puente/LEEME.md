# Conectar la página con Notion (una sola vez)

1. **Llave de Notion:** https://www.notion.so/profile/integrations → Nueva integración (interna) → copia el "secreto".
2. **Permiso:** abre la página "Mi 2027" en Notion → ··· → Conexiones → agrega tu integración.
3. **Puente:** https://dash.cloudflare.com (cuenta gratis) → Workers & Pages → Create → Worker "Hello World" → Deploy → Edit code → borra todo, pega `worker.js` → Deploy.
4. **Secretos:** en el Worker → Settings → Variables and Secrets → agrega `NOTION_TOKEN` (la llave) y `APP_KEY` (una clave larga que tú inventes), ambos como **Secret**.
5. **En tu página:** botón "Conectar Notion" → pega la dirección del Worker (`https://....workers.dev`) y tu APP_KEY.

No pegues la llave de Notion en chats ni en este repositorio.

## Actualizar el puente (cuando la app Ippo lo pida)

Tus claves no se tocan. En https://dash.cloudflare.com → Workers & Pages → tu puente → **Edit code** → borra todo → pega el `worker.js` nuevo → **Deploy**.

Lo nuevo: sesiones de cursos (`/cursos`), fotos (`/foto`) y notas (`/nota`). Las tablas «Mis cursos» y «Mis clases» deben estar dentro de «Mi 2027», que ya compartiste con tu integración.
