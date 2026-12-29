# Shared Compra Contract

Librería para que **Pollo y Arroz** (nutrición) lea los alimentos comprados que guarda **Buen Rollo** (tickets de la compra), en el mismo móvil Android, sin servidor y sin internet.

- **El contrato** ([`contract/contract.json`](contract/contract.json)): qué datos se comparten, con qué nombres y tipos.
- **Un módulo Expo** con un `ContentProvider` de solo lectura en Kotlin: Buen Rollo publica una copia y Pollo y Arroz la lee.
- **Un config plugin** que lo añade al `AndroidManifest` de cada app.

Es hermana de [shared_health_contract](https://github.com/albertocb/shared_health_contract), que une EarnBurn y Pollo y Arroz, y usa el mismo método. Van aparte porque compras y salud son temas distintos: un cambio en una no obliga a tocar la otra.

```ts
import { addDays, localDate, publish, read } from 'shared-compra-contract';

// En Buen Rollo: primero los productos y después las compras
await publish('products', products);
await publish('purchases', purchases);

// En Pollo y Arroz
const bought = await read('buenrollo', 'purchases', { from: addDays(-59), to: localDate() });
if (bought.status === 'ok') { /* bought.rows */ }
```

## Documentación

- [docs/contract.md](docs/contract.md): cada tabla y columna, las reglas de uso y cómo cambiar el contrato.
- [docs/integrar.md](docs/integrar.md): cómo instalarla en una app y cómo probarla.
- [El ContentProvider, explicado](https://github.com/albertocb/shared_health_contract/blob/main/docs/content-provider.md), en la librería hermana: cómo funciona por dentro y por qué es seguro.

## Desarrollo

```bash
npm run generate   # tras editar contract/contract.json
npm test
```

## Licencia

MIT
