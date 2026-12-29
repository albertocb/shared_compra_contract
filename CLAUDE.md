# Shared Compra Contract

Librería por la que Pollo y Arroz (`~/Dev/Pollo-Y-Arroz`) lee los alimentos comprados que guarda Buen Rollo (`~/Dev/Buen_Rollo`). Antes de cambiar nada, lee `docs/contract.md`.

- La fuente de verdad es `contract/contract.json`. Tras editarlo: `npm run generate` y `npm test`. No edites a mano `src/generated/` ni `android/.../generated/`.
- Cambiar los datos que se comparten necesita antes el visto bueno de Alberto.
- El Kotlin sale de `shared_health_contract`. Si corriges un fallo aquí, mira si también está allí. Ningún nombre puede coincidir con los suyos: Pollo y Arroz instala las dos.
- Gradle necesita JDK 17 (`JAVA_HOME=/usr/lib/jvm/java-17-openjdk`).
- Compila y abre emuladores siempre con `scripts/turno.sh --app shared-compra-contract`: el ordenador se comparte con otras apps. No lo pares con `kill -9`, no uses `gradlew --stop` ni cierres nada que no hayas abierto tú. El script es idéntico en todos los proyectos: no lo cambies solo aquí.
- El código de Buen Rollo es privado: aquí solo se cuenta lo que define el contrato.
- Los ejemplos llevan productos y fechas inventados, nunca los de un ticket real.
- Responde a Alberto en español.

## Privacidad de lo que se publica

Regla fija de Alberto (2026-12-25) para todos sus proyectos. **Nada de lo que llega a GitHub puede identificar a una persona ni dar acceso a nada.** Vale para archivos, commits (también su firma), ramas, PR, comentarios, versiones, capturas y APK, y también si el repositorio es privado: puede dejar de serlo.

- **Nunca:** claves, contraseñas, tokens, `.env`, apellidos, correos personales, teléfonos, direcciones, lugares donde alguien vive o compra, datos de salud reales, rutas con el usuario de un ordenador, ni nada de otras personas.
- **Sí:** el usuario de GitHub y el nombre de pila de quien decide.
- Los ejemplos, las pruebas y las capturas llevan datos inventados.
- Las decisiones se anotan sin contar la vida de nadie.
- `scripts/privacidad.py` lo comprueba al confirmar, al subir y en cada PR. No se salta con `--no-verify`. **No lo ve todo:** no entiende lo que cuenta una frase ni lo que se ve en una imagen, así que relee ambas cosas antes de subirlas.
- **En cada clon nuevo, antes del primer commit:** `python3 scripts/privacidad.py instalar`. Sin eso solo avisa GitHub, cuando el dato ya se ha subido.
- No lo actives con un script `prepare` en `package.json`, como hacen las apps: npm lo ejecutaría también al instalar esta librería en ellas.
- Si se cuela algo, avisa a Alberto sin repetir el dato. Una clave se anula primero.
- `privacidad.py` es idéntico en todos los proyectos: no lo cambies solo aquí. Cómo funciona: [docs/PRIVACIDAD.md de Pollo y Arroz](https://github.com/albertocb/pollo-y-arroz/blob/main/docs/PRIVACIDAD.md).
