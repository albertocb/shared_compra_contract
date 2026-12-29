package expo.modules.sharedcompracontract

import android.app.Activity
import android.net.Uri
import android.os.Bundle
import android.widget.TextView
import expo.modules.sharedcompracontract.generated.Contract
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate

/**
 * Publishes made-up products as Buen Rollo would, today and last week.
 *   --ei filas N        also N invented products, each bought once
 *   --ez apagar true    deletes what was shared, as turning sharing off does
 */
class HarnessActivity : Activity() {
  override fun onCreate(state: Bundle?) {
    super.onCreate(state)
    val store = SnapshotStore.get(this)
    val start = System.currentTimeMillis()
    val text = if (intent.getBooleanExtra("apagar", false)) {
      store.clear()
      "Apagado"
    } else {
      val (products, purchases) = sample(intent.getIntExtra("filas", 0))
      for ((name, rows) in listOf("products" to products, "purchases" to purchases)) {
        val spec = Contract.DATASETS.getValue(name)
        RowValidator.validate(spec, rows)
        store.replace(spec, rows)
      }
      "Publicado: ${products.length()} productos, ${purchases.length()} compras, ${System.currentTimeMillis() - start} ms"
    }
    for (path in Contract.DATASETS.keys + SharedCompraProvider.META) {
      contentResolver.notifyChange(Uri.parse("content://$packageName${Contract.AUTHORITY_SUFFIX}/$path"), null)
    }
    android.util.Log.i("Harness", text)
    setContentView(TextView(this).apply { this.text = text; textSize = 20f; setPadding(48, 160, 48, 48) })
  }

  private fun sample(extra: Int): Pair<JSONArray, JSONArray> {
    val today = LocalDate.now()
    val products = JSONArray()
    val purchases = JSONArray()
    fun add(id: String, shop: Pair<String, String>, code: String?, printed: String, name: String?, size: Pair<Int, String>?, price: Int, on: LocalDate, quantity: Int = 1, grams: Int? = null) {
      products.put(JSONObject().apply {
        put("product_id", id)
        put("supermarket_id", shop.first)
        put("supermarket_name", shop.second)
        put("code", code ?: JSONObject.NULL)
        put("receipt_name", printed)
        put("display_name", name ?: JSONObject.NULL)
        put("size_value", size?.first ?: JSONObject.NULL)
        put("size_unit", size?.second ?: JSONObject.NULL)
        put("last_price_minor", price)
        put("price_per", if (grams == null) "each" else "kg")
        put("currency", "GBP")
        put("last_price_is_reduced", false)
        put("last_purchased_on", on.toString())
      })
      purchases.put(JSONObject().apply {
        put("purchase_id", "$on:$id")
        put("product_id", id)
        put("purchased_on", on.toString())
        put("quantity", quantity)
        put("weight_g", grams ?: JSONObject.NULL)
      })
    }
    val azul = "mercado_azul" to "Mercado Azul"
    val verde = "mercado_verde" to "Mercado Verde"
    val lastWeek = today.minusDays(7)
    add("p_rice", azul, "100001", "BROWN RICE 1KG", "Arroz integral, 1 kg", 1000 to "g", 200, today)
    add("p_carrot", azul, "100002", "CARROTS", "Zanahorias", null, 100, today, 2)
    add("p_turkey", azul, "100003", "TURKEY DICED 500G", "Pavo en dados, 500 g", 500 to "g", 500, today, 2)
    add("p_milk", azul, "100004", "MILK WHOLE 2PT", "Leche entera, 2 pintas", 1136 to "ml", 120, today)
    add("p_apple", azul, "100005", "APPLES 6PK", "Manzanas, pack de 6", 6 to "unit", 150, today)
    add("p_bread", azul, "100006", "WHITE BREAD 800G", "Pan blanco, 800 g", 800 to "g", 100, today)
    add("p_oil", verde, null, "OLIVE OIL 750ML", "Aceite de oliva, 750 ml", 750 to "ml", 600, lastWeek)
    add("p_cheese", verde, null, "GOUDA LOOSE", null, null, 900, lastWeek, 1, 320)
    for (i in 1..extra) add("p_x$i", azul, "${200000 + i}", "INVENTED FOOD $i 500G", "Alimento inventado $i", 500 to "g", 100 + i % 900, today.minusDays((i % 60).toLong()))
    return products to purchases
  }
}
