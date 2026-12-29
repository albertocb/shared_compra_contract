# Integrar la librería en una app

No está en npm: se instala desde GitHub, fijada a un commit.

```bash
npm install github:albertocb/shared_compra_contract#COMMIT
```

En `app.json`, añade el plugin `"shared-compra-contract"` y vuelve a generar `android/`. El plugin falla si el paquete de la app no está en el contrato; las compilaciones de prueba con otro paquete tienen que saltárselo.

**Quién puede leer.** Solo las apps del contrato, firmadas con su clave de publicación o con la misma clave que la app que comparte. Por eso dos compilaciones de desarrollo se entienden entre sí, pero una de desarrollo y una publicada, no.

**Buen Rollo** publica al arrancar, al guardar, corregir o borrar un ticket, al cambiar un nombre o la marca de comida, y al activar el interruptor. Conviene publicar también al volver a la app: la ventana de 60 días se mueve sola.

**Pollo y Arroz** lee al abrirse y al volver a primer plano. `read` nunca lanza: hay que mirar `status`. Android arranca Buen Rollo en segundo plano si está cerrada.

## Probar sin Buen Rollo

`harness/` es una app mínima con el paquete de Buen Rollo que publica datos inventados. **Solo para un emulador donde no esté la app real:** tienen el mismo paquete.

Usa el Gradle de una app que ya tenga generada su carpeta `android/`, y se firma con la clave de desarrollo que se le indique, que debe ser la de la otra app:

```bash
JAVA_HOME=/usr/lib/jvm/java-17-openjdk scripts/turno.sh --app shared-compra-contract compilar -- \
  ../Pollo-Y-Arroz/android/gradlew -p harness assembleDebug --no-daemon -Pkeystore="$(realpath ../Pollo-Y-Arroz/android/app/debug.keystore)"
adb -s emulator-5554 install harness/build/outputs/apk/debug/harness-debug.apk
# Unos pocos productos; con --ei filas 2000, también 2.000 inventados
adb -s emulator-5554 shell am start -n com.albertocb.buenrollo/expo.modules.sharedcompracontract.HarnessActivity
```
