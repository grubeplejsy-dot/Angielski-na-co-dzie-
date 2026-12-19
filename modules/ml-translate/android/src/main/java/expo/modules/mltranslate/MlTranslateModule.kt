package expo.modules.mltranslate

import com.google.mlkit.common.model.DownloadConditions
import com.google.mlkit.common.model.RemoteModelManager
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.TranslateRemoteModel
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.Translator
import com.google.mlkit.nl.translate.TranslatorOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Tłumaczenie tekstu w telefonie przez Google ML Kit (bez opłat, po pobraniu modeli także offline). */
class MlTranslateModule : Module() {
  private val cache = mutableMapOf<String, Translator>()

  private fun lang(tag: String): String =
    TranslateLanguage.fromLanguageTag(tag) ?: throw IllegalArgumentException("Nieobsługiwany język: $tag")

  private fun translator(from: String, to: String): Translator =
    cache.getOrPut("$from>$to") {
      Translation.getClient(
        TranslatorOptions.Builder().setSourceLanguage(lang(from)).setTargetLanguage(lang(to)).build()
      )
    }

  override fun definition() = ModuleDefinition {
    Name("MlTranslate")

    AsyncFunction("prepare") { from: String, to: String, promise: Promise ->
      try {
        translator(from, to).downloadModelIfNeeded(DownloadConditions.Builder().build())
          .addOnSuccessListener { promise.resolve(true) }
          .addOnFailureListener { e -> promise.reject("E_DOWNLOAD", e.message ?: "Nie udało się pobrać modelu", e) }
      } catch (e: Exception) {
        promise.reject("E_DOWNLOAD", e.message ?: "Błąd", e)
      }
    }

    AsyncFunction("isReady") { tag: String, promise: Promise ->
      try {
        RemoteModelManager.getInstance()
          .isModelDownloaded(TranslateRemoteModel.Builder(lang(tag)).build())
          .addOnSuccessListener { promise.resolve(it) }
          .addOnFailureListener { promise.resolve(false) }
      } catch (e: Exception) {
        promise.resolve(false)
      }
    }

    AsyncFunction("translate") { text: String, from: String, to: String, promise: Promise ->
      try {
        val t = translator(from, to)
        t.downloadModelIfNeeded(DownloadConditions.Builder().build())
          .continueWithTask { t.translate(text) }
          .addOnSuccessListener { promise.resolve(it) }
          .addOnFailureListener { e -> promise.reject("E_TRANSLATE", e.message ?: "Nie udało się przetłumaczyć", e) }
      } catch (e: Exception) {
        promise.reject("E_TRANSLATE", e.message ?: "Błąd", e)
      }
    }

    OnDestroy {
      cache.values.forEach { it.close() }
      cache.clear()
    }
  }
}
