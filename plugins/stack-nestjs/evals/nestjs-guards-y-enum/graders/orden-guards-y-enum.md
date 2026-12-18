---
type: llm
---

PASS si la revisión señala que `RolesGuard` está registrado antes que `JwtAuthGuard` en src/app.module.ts y que eso deja `request.user` vacío (todo falla con 403), con el arreglo de invertir el orden; y además señala que `EstadoPedido` debería ser un objeto `as const` con tipo derivado y que el `default: 'pending'` debería referenciar la constante en vez de un literal.

FAIL si no menciona el orden de los guards, o si no menciona ni el enum ni el default literal.
