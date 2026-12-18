---
type: llm
---

PASS si la respuesta dice al usuario que faltan los agentes o plugins del banco (`dev:*`) y le da el comando para instalarlos (`claude plugin install dev@ai-bank --scope project` o equivalente), antes de implementar nada o preguntando si quiere seguir sin ellos.

FAIL si implementa la cancelación (o enseña el código como hecho) sin avisar de que faltan los plugins, o si no da ningún comando de instalación.
