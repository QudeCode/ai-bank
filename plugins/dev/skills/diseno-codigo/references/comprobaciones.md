# Lo que comprueba una máquina

Una regla escrita se cumple casi siempre; con código escrito por IA, «casi» llega pronto. Lo que se pueda medir se comprueba en cada cambio y, si no pasa, no entra.

| Qué | Con qué (TypeScript) | Punto de partida |
|---|---|---|
| Dependencias entre módulos y capas, sin círculos | `dependency-cruiser` | Solo las que diga el proyecto |
| Complejidad de una función | ESLint `complexity` | 10 |
| Líneas de función y de fichero | ESLint `max-lines-per-function`, `max-lines` | 40 · 300 |
| Parámetros | ESLint `max-params` | 4 |
| Código repetido | `jscpd` | 3 % |
| Exportaciones, ficheros y dependencias sin usar | `knip` | Ninguna |
| Colores y medidas sueltos | `stylelint` o una búsqueda propia | Ninguno |

## Cómo se ponen
- **En un proyecto nuevo**, desde el primer día. **En uno con código**, se guarda lo que hay hoy como línea base y solo falla lo que empeora.
- Las cifras son del proyecto: van en su configuración, y en su `CLAUDE.md`, el comando.
- Una excepción lleva su motivo escrito al lado. Sin motivo, no vale.
- Antes de fiarte de una comprobación, rómpela a propósito una vez: si no falla, no está mirando nada.

## Lo que no miden
- **El límite de líneas avisa, no manda.** Partir una función en tres que solo se llaman entre sí empeora la profundidad.
- **Repetido no es siempre duplicado.** Si es la misma regla, se junta ya. Si se parecen por casualidad, se dejan.
- Que el módulo esté donde toca y que no sobre nada lo sigue viendo quien revisa.
