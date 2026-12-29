# El contrato de datos (versión 1)

La fuente de verdad es [`contract/contract.json`](../contract/contract.json). Si este documento y el JSON no coinciden, manda el JSON.

Buen Rollo es la dueña de las dos tablas y la única que las publica. Pollo y Arroz solo lee; no publica nada aquí.

## Reglas

- **Solo comida confirmada.** Un producto se publica cuando el usuario ha dicho que es comida. Lo que no lo es, o está sin confirmar, no sale de Buen Rollo.
- **Nunca viajan** el total del ticket, la hora, la foto ni ningún dato de pago.
- **Apagado de fábrica.** Se comparte cuando el usuario lo activa en Buen Rollo. Al quitarlo, `clearPublished()` borra lo compartido.
- **`null` es «no se sabe»**, nunca cero ni una suposición.
- **Se publica todo cada vez:** `publish` sustituye la tabla entera. Primero `products` y después `purchases`. Son dos escrituras, así que quien lee debe saltarse una compra cuyo producto aún no esté.
- **Comprado no es comido.** Quien lee no apunta nada en el diario por su cuenta.
- **El ticket no dice los alérgenos.** Un nombre puede añadir un aviso; nunca sirve para decir que algo no lleva un alérgeno.
- Fechas `YYYY-MM-DD`, las impresas en el ticket. Dinero en enteros (peniques o céntimos).

## `products`

Una fila por alimento comprado alguna vez. Clave: `product_id`. Fecha: `last_purchased_on`.

| Columna | Tipo | Null | Significado |
|---|---|---|---|
| `product_id` | text | no | Id propio de Buen Rollo |
| `supermarket_id`, `supermarket_name` | text | no | `mercado_azul` y «Mercado Azul» |
| `code` | text | sí | Código impreso. Solo es único dentro de su supermercado |
| `receipt_name` | text | no | Nombre impreso, tal cual |
| `display_name` | text | sí | Nombre que confirmó el usuario |
| `size_value`, `size_unit` | real, `g` \| `ml` \| `unit` | sí, los dos a la vez | Contenido de un artículo: `2PT` son 1136 ml, `6X330ML` son 1980 ml y `5PK`, 5 unidades |
| `last_price_minor` | integer ≥ 0 | sí | Último precio |
| `price_per` | `each` \| `kg` | no | Si ese precio es por artículo o por kilo |
| `currency` | `GBP` \| `EUR` | no | Moneda |
| `last_price_is_reduced` | boolean | no | Estaba rebajado |
| `last_purchased_on` | date | no | Última compra |

**El id puede cambiar.** Si se corrige el código de un ticket o se reinstala Buen Rollo, el mismo producto llega con otro `product_id`. Quien enlace productos debe guardar también `supermarket_id`, `code` y `receipt_name` para reconocerlo.

## `purchases`

Una fila por alimento de cada ticket de los últimos 60 días, contando hoy. Clave: `purchase_id`. Fecha: `purchased_on`.

| Columna | Tipo | Null | Significado |
|---|---|---|---|
| `purchase_id` | text | no | Este producto en este ticket. Quien lee no lo interpreta |
| `product_id` | text | no | Fila de `products` |
| `purchased_on` | date | no | Fecha del ticket |
| `quantity` | integer ≥ 1 | no | Cuántos artículos. A peso, cuántas pesadas |
| `weight_g` | integer ≥ 1 | sí | Gramos en total, si se vendió a peso |

`purchase_id` se forma con el ticket y el producto, **nunca con el id de la línea**: Buen Rollo vuelve a crear las líneas al corregir un ticket, y la compra reaparecería como nueva. Si el producto sale en varias líneas, se suman.

## Cómo cambiar el contrato

`contractVersion` solo sube con cambios incompatibles: quitar o renombrar algo, cambiar su tipo o su significado, o hacerlo obligatorio. Con versiones distintas, la lectura devuelve `incompatible`.

Son compatibles, y no la suben, añadir una tabla o una columna que admita `null`. Un valor nuevo en un `enum` solo lo es si quien lee tolera los que no conoce.

1. Pedir permiso a Alberto: cambia lo que una app cuenta a la otra.
2. Editar `contract/contract.json`, `npm run generate` y `npm test`.
3. Actualizar este documento, `CHANGELOG.md` y la versión de `package.json`.
4. Actualizar la librería en las dos apps.
