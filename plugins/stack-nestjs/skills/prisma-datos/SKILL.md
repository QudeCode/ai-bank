---
name: prisma-datos
description: Reglas para el modelo de datos con Prisma y PostgreSQL — versión fijada, schema.prisma, restricciones que van en SQL, migraciones, transacciones, bloqueos, semillas y límites del cliente. Úsala antes de tocar o revisar schema.prisma, migraciones, consultas o datos semilla en un proyecto con Prisma. Si el proyecto usa TypeORM, usa stack-nestjs:typeorm-datos.
---

# Datos con Prisma y PostgreSQL

El contexto del proyecto dice dónde están el esquema, las migraciones y la semilla, y cómo se ejecutan. **Si contradice esta skill, manda el proyecto.**

## Primero, la versión

Mira la versión instalada antes de escribir nada: entre la 7 y la 8 cambian el cliente, las consultas y las migraciones.
- **Fija la versión mayor** de `prisma` y `@prisma/client` en `package.json`, y también en los comandos sueltos: `npx prisma@7 …`. Con `latest` puede llegar una mayor distinta en cada paquete, incluso una candidata.
- Lee la documentación de **esa** versión: para la 7, `prisma.io/docs/orm/v7/…` y `prisma.io/docs/cli/v7/…`. **Los comandos y ejemplos de abajo son de la 7.**
- En la 8 las migraciones van por otro camino (`prisma migration plan`, `prisma db migrate`) y no valen los comandos `prisma migrate …` ni `prisma generate`: no mezcles ejemplos de las dos.

## Modelo

- **La integridad se impone en la base:** claves foráneas, únicos y `CHECK`. El código solo añade lo que PostgreSQL no expresa, en el service y dentro de una transacción.
- **Lo que `schema.prisma` no expresa va en el SQL de la migración** (`CHECK`, disparadores, vistas), con un comentario en el modelo que lo diga. Si no, nadie sabe que existe.
- «Solo una fila activa por X»: índice único parcial, no una comprobación en el código. Desde la 7.4 se puede declarar con `where` (función en pruebas, `partialIndexes`); antes, en el SQL.
- Valores cerrados: el objeto `as const` del código y el `CHECK` o `enum` de la base dicen lo mismo, y un test lo comprueba.
- Una columna calculada o copiada tiene **un único dueño** que la escribe.

## Migraciones

- Con SQL propio: `prisma migrate dev --create-only`, edita el `migration.sql`, aplícala con `prisma migrate dev` y sube las dos cosas juntas.
- Nunca edites una migración ya aplicada: crea otra.
- **Lee siempre el SQL generado.** Renombrar un campo sale como borrar una columna y crear otra, y se pierden los datos: cámbialo por `RENAME COLUMN`.
- En producción, `prisma migrate deploy`. Nunca `migrate dev`, `migrate reset` ni `db push`.
- No hay vuelta atrás automática. Si hace falta, genera el SQL inverso con `prisma migrate diff` **antes de crear** la migración. Una copia de seguridad reciente cubre lo demás.
- Tras cambiar el esquema, `prisma generate`: desde la 7, `migrate dev` ya no lo lanza (ni la semilla). El comando de tipos del proyecto debe incluirlo.

## Consultas

- Solo el repository usa el cliente. **Sus tipos no salen de ahí:** se convierten a los del service.
- `select` con lo que hace falta. Un `include` por comodidad trae la tabla entera.
- Una consulta dentro de un bucle se cambia por una con `in` o por una sola con relación.
- SQL propio, solo con plantilla etiquetada (`$queryRaw`). `$queryRawUnsafe` o `Prisma.raw` con datos de fuera pegados al texto es una inyección.

## Transacciones

- El límite lo pone el **service**, y el repository recibe el cliente de la transacción (`tx`). Una llamada al cliente normal dentro del bloque se queda fuera y no se deshace.
- Nada de red ni de esperas largas dentro.
- «Leo, decido y escribo» falla con dos peticiones a la vez aunque haya transacción. Hace falta una restricción única, un bloqueo (`FOR UPDATE` o `pg_advisory_xact_lock`, con SQL propio) o el nivel `Serializable` con reintento ante el error `P2034`.

## Semillas

- Repetibles: `upsert` por un identificador estable.
- Se lanzan a propósito con `prisma db seed`.
- En el orden de las claves foráneas, escrito en un solo sitio.
- Nunca datos reales.

## Gotchas

- Un filtro con `undefined` se ignora en la 7: `where: { id: undefined }` en un `deleteMany` borra todo. Valida antes de consultar, o activa `strictUndefinedChecks` (función en pruebas), que lo convierte en error.
- `Decimal` y `BigInt` no son `number` ni pasan a JSON solos: conviértelos en el repository.
- Una fecha sin hora (`@db.Date`) llega como `Date` a medianoche UTC. Formatearla en hora local puede dar el día anterior.
- Los tests del modelo van contra PostgreSQL de verdad: un cliente simulado no comprueba ninguna restricción.
