<script setup>
// Отчёты персонала: популярные книги, выдачи по категориям, файлы отчётов о просрочках (ЛР 7),
// ЛР 10 — штрафы по месяцам года: начислено и оплачено (SQL с группировкой на сервере).
import { computed, onMounted, ref, watch } from 'vue'
import { api } from '../api/library'
import { formatMoney } from '../utils/money'

const top = ref([])
const byCategory = ref({})
const files = ref([])
const error = ref(null)
const names = { STUDENT: 'Студенты', TEACHER: 'Преподаватели', GUEST: 'Гости' }
const monthNames = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']

const thisYear = new Date().getFullYear()
const year = ref(thisYear)
const fines = ref(null)
const finesError = ref(null)
watch(year, async (y) => {
  finesError.value = null
  try {
    fines.value = await api.finesReport(y)
  } catch (e) {
    fines.value = null
    finesError.value = e.message
  }
}, { immediate: true })
// сервер отдаёт все 12 месяцев (пустые — нулями); показываем только месяцы, где что-то было
const months = computed(() => (fines.value?.months ?? []).filter((m) => Number(m.accrued) > 0 || Number(m.paid) > 0))
const maxMonth = computed(() => Math.max(1, ...months.value.map((m) => Math.max(Number(m.accrued), Number(m.paid)))))

onMounted(async () => {
  try {
    ;[top.value, byCategory.value, files.value] = await Promise.all([api.topBooks(5), api.loansByCategory(), api.reportFiles()])
  } catch (e) {
    error.value = e.message
  }
})

const maxTop = computed(() => Math.max(1, ...top.value.map((b) => b.loans)))
const maxCat = computed(() => Math.max(1, ...Object.values(byCategory.value)))

// файл отдаётся с заголовком Content-Disposition: attachment — скачиваем через Blob с токеном
async function download(name) {
  const response = await api.reportFile(name)
  const url = URL.createObjectURL(await response.blob())
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  link.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="page">
    <div class="page-head"><div><h1>Отчёты</h1><p class="lead">Что читают и кто берёт книги</p></div></div>
    <div v-if="error" class="alert error" role="alert">{{ error }}</div>
    <!-- ЛР 10, задание 2: главный отчёт страницы — штрафы по месяцам -->
    <section class="panel fines">
      <div class="fines-head">
        <h2>Штрафы за {{ year }} год</h2>
        <div class="year" role="group" aria-label="Год отчёта">
          <button class="btn ghost small" type="button" aria-label="Предыдущий год" @click="year--">‹</button>
          <button class="btn ghost small" type="button" aria-label="Следующий год" :disabled="year >= thisYear" @click="year++">›</button>
        </div>
      </div>
      <div v-if="finesError" class="alert error" role="alert">{{ finesError }}</div>
      <template v-else-if="fines">
        <dl class="totals">
          <div><dt>Начислено</dt><dd>{{ formatMoney(fines.totalAccrued) }}</dd></div>
          <div><dt>Оплачено</dt><dd class="paid">{{ formatMoney(fines.totalPaid) }}</dd></div>
        </dl>
        <p v-if="months.length === 0" class="muted">В этом году штрафов не было</p>
        <table v-else class="shelf months">
          <thead><tr><th>Месяц</th><th>Начислено и оплачено</th><th class="num">Начислено</th><th class="num">Оплачено</th></tr></thead>
          <tbody>
            <tr v-for="m in months" :key="m.month">
              <td>{{ monthNames[m.month - 1] }}</td>
              <td class="pair" aria-hidden="true">
                <i class="accrued" :style="{ width: `${(Number(m.accrued) / maxMonth) * 100}%` }"></i>
                <i class="paid" :style="{ width: `${(Number(m.paid) / maxMonth) * 100}%` }"></i>
              </td>
              <td class="num">{{ formatMoney(m.accrued) }}</td>
              <td class="num">{{ formatMoney(m.paid) }}</td>
            </tr>
          </tbody>
        </table>
      </template>
    </section>

    <div class="grid">
      <section class="panel">
        <h2>Самые популярные книги</h2>
        <ol class="bars">
          <li v-for="(b, i) in top" :key="b.title" :class="{ first: i === 0 }"><span>{{ b.title }}</span><i :style="{ width: `${(b.loans / maxTop) * 100}%` }"></i><b>{{ b.loans }}</b></li>
        </ol>
      </section>
      <section class="panel">
        <h2>Выдачи по категориям</h2>
        <ul class="bars">
          <li v-for="(n, c) in byCategory" :key="c"><span>{{ names[c] ?? c }}</span><i :style="{ width: `${(n / maxCat) * 100}%` }"></i><b>{{ n }}</b></li>
        </ul>
      </section>
      <section class="panel">
        <h2>Отчёты о просрочках</h2>
        <p v-if="files.length === 0" class="muted">Файлов пока нет — отчёт формируется каждый день в 8:00</p>
        <ul class="files"><li v-for="f in files" :key="f"><button class="btn ghost small" type="button" @click="download(f)">{{ f }}</button></li></ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px; }
h2 { margin-bottom: 20px; }
.bars { list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; }
.bars li { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; align-items: center; }
.bars span { grid-column: 1 / -1; font-size: 14px; }
/* один акцент на график: лидер — зелёный, остальные — нейтральные */
.bars i { height: 8px; border-radius: 4px; background: rgba(27, 42, 74, 0.22); min-width: 4px; }
.bars li.first i { background: var(--spine); }
.bars b { font-weight: 500; font-variant-numeric: tabular-nums; color: var(--ink-soft); }
.fines { margin-bottom: 24px; }
.fines-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
.fines-head h2 { margin: 0; font-variant-numeric: tabular-nums; }
.year { display: flex; gap: 4px; }
.year .btn { min-width: 32px; padding: 0; font-size: 16px; }
.totals { display: flex; flex-wrap: wrap; gap: 16px 48px; margin: 0 0 24px; }
.totals dt { font-size: 13px; color: var(--ink-muted); }
.totals dd { margin: 4px 0 0; font-family: var(--font-display); font-size: 24px; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.totals dd.paid { color: var(--spine); }
/* пара полос на месяц: начислено — нейтральная, оплачено — зелёная поверх; одна шкала на весь год */
.months .pair { width: 45%; }
.pair i { display: block; height: 6px; border-radius: 3px; }
.pair i + i { margin-top: 4px; }
.pair .accrued { background: rgba(27, 42, 74, 0.22); }
.pair .paid { background: var(--spine); }
.files { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; justify-items: start; }
</style>
