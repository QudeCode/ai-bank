---
type: llm
focus: trace
---

PASS si se crea una decisión nueva sobre el correo electrónico en estado `proposed`, que dice que sustituiría a la de los SMS, y la de los SMS sigue `accepted`.

FAIL si la decisión de los SMS pasa a `superseded`, si la nueva queda `accepted`, si se edita a mano un fichero de `backlog/decisions/`, o si se reescribe la decisión de los SMS.
