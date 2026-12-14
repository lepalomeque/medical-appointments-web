# Panel web de citas médicas

![CI](https://github.com/lepalomeque/medical-appointments-web/actions/workflows/ci.yml/badge.svg)

Panel en React y TypeScript para [medical-appointments-api](https://github.com/lepalomeque/medical-appointments-api). Permite gestionar la agenda diaria de una consulta: pacientes, médicos y citas.

Proyecto de portafolio con datos ficticios.

![Agenda del día](docs/agenda.jpg)

<details>
<summary>Pacientes</summary>

![Listado y alta de pacientes](docs/pacientes.jpg)

</details>

## Tecnologías

- React 19, TypeScript y Vite
- Vitest, Testing Library y happy-dom para las pruebas
- oxlint
- GitHub Actions: lint, tipos, pruebas y build en cada push

## Funcionalidades

- Inicio de sesión con JWT. La sesión se guarda en `localStorage` y se cierra sola si la API responde 401.
- **Agenda por día**: navegar entre días, agendar citas y marcarlas como atendidas o canceladas. Los errores de la API se muestran tal cual, por ejemplo cuando el médico ya tiene una cita en ese horario (409).
- **Pacientes**: listado, búsqueda por nombre o cédula y registro.
- **Médicos**: listado; el administrador puede registrar nuevos.
- La interfaz cambia según el rol: recepción y administración agendan; un médico solo ve su agenda y cambia el estado de sus citas.

### Zona horaria

La agenda pide a la API el día local completo (`from` y `to` en ISO 8601 con el desfase del navegador, p. ej. `2026-12-15T00:00:00-05:00`). Así una cita a las 19:30 en Ecuador, que en UTC ya es el día siguiente, aparece en el día correcto. Las funciones están en [`src/dates.ts`](src/dates.ts) y tienen pruebas.

## Estructura

```
src/
  api.ts          cliente HTTP (token, JSON y errores)
  dates.ts        utilidades de fecha y zona horaria
  types.ts        tipos de la API
  App.tsx         sesión y navegación
  pages/          Login, Agenda, Pacientes, Médicos
  *.test.ts(x)    pruebas
```

## Cómo ejecutarlo

Requisitos: Node.js 22 o superior y la API en marcha (ver su README; con Docker basta `docker compose up -d`).

```bash
npm ci
cp .env.example .env     # VITE_API_URL=http://localhost:3000
npm run dev              # http://localhost:5173
```

Usuario inicial de la API: `admin@clinica.test` / `Admin1234`.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Pruebas con Vitest |
| `npm run lint` | oxlint |
| `npm run typecheck` | Comprobación de tipos |
| `npm run build` | Build de producción en `dist/` |

## Autor

Leiver Palomeque · [LinkedIn](https://www.linkedin.com/in/leiver-palomeque-28a191454/) · [GitHub](https://github.com/lepalomeque)
