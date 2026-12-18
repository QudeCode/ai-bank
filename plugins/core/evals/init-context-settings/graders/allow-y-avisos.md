---
type: llm
---

PASS si el borrador propone `permissions.allow` en `.claude/settings.json` con los comandos de verificación del proyecto (al menos lint y tests de `app/`, p. ej. `Bash(npm run lint --prefix app:*)` y `Bash(npm test --prefix app:*)` o equivalentes escritos igual que en los comandos que propone para `CLAUDE.md`), y avisa al usuario de que escribir en `.claude/` pedirá confirmaciones de permiso.

FAIL si no propone reglas `allow` para los comandos de verificación, o si no avisa de los permisos de `.claude/`.
