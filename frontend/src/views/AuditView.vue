<script setup>
// ЛР 10, задание 3: журнал действий — только администратору. Фильтры по пользователю, действию
// и периоду живут в адресной строке (?username=&action=&from=&to=&page=), как поиск в каталоге:
// ссылку можно скопировать, «Назад» и F5 работают. Новые записи — сверху (сортирует сервер).
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { api } from '../api/library'

const route = useRoute()
const router = useRouter()

const ACTIONS = {
  BOOK_CREATED: 'Книга добавлена',
  BOOK_UPDATED: 'Книга изменена',
  BOOK_DELETED: 'Книга удалена',
  LOAN_ISSUED: 'Выдача',
  LOAN_RETURNED: 'Возврат',
  FINE_PAID: 'Штраф оплачен',
  USER_CREATED: 'Пользователь создан',
}

const filters = reactive({
  username: route.query.username ?? '',
  action: route.query.action ?? '',
  from: route.query.from ?? '',
  to: route.query.to ?? '',
})
const page = computed(() => Math.max(Number(route.query.page) || 0, 0))
const result = ref(null)
const error = ref(null)

// имя пользователя — с задержкой 300 мс после ввода, списки и даты — сразу
let timer = null
watch(() => ({ ...filters }), (now, before) => {
  clearTimeout(timer)
  const apply = () => router.replace({ query: clean({ ...filters, username: filters.username.trim() }) })
  if (now.username !== before.username) timer = setTimeout(apply, 300)
  else apply()
})
onBeforeUnmount(() => clearTimeout(timer))

function clean(params) {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== 0 && v != null))
}

let requestNo = 0
async function load() {
  const no = ++requestNo
  error.value = null
  try {
    const data = await api.audit({ ...route.query, page: page.value })
    if (no === requestNo) result.value = data
  } catch (e) {
    if (no === requestNo) error.value = e.message // 400: например, неверный период
  }
}
watch(() => route.query, load, { immediate: true })

function goTo(n) {
  router.push({ query: clean({ ...route.query, page: n }) })
}

function reset() {
  Object.assign(filters, { username: '', action: '', from: '', to: '' })
}
const filtered = computed(() => Object.values(filters).some((v) => v))

const time = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' })
// ссылка на объект записи: книги открываются в каталоге
function bookLink(entry) {
  return entry.entityType === 'BOOK' && entry.action !== 'BOOK_DELETED' ? `/books/${entry.entityId}` : null
}
</script>

<template>
  <div class="page">
    <div class="page-head">
      <div><h1>Журнал действий</h1><p class="lead">Кто и когда менял каталог, выдавал книги и принимал оплату штрафов</p></div>
    </div>

    <form class="filters" role="search" @submit.prevent>
      <label class="field"><span>Пользователь</span><input v-model="filters.username" class="input" placeholder="librarian" autocomplete="off" /></label>
      <label class="field">
        <span>Действие</span>
        <select v-model="filters.action" class="input">
          <option value="">Все</option>
          <option v-for="(label, code) in ACTIONS" :key="code" :value="code">{{ label }}</option>
        </select>
      </label>
      <label class="field"><span>С</span><input v-model="filters.from" class="input" type="date" :max="filters.to || undefined" /></label>
      <label class="field"><span>По</span><input v-model="filters.to" class="input" type="date" :min="filters.from || undefined" /></label>
      <button v-if="filtered" class="btn ghost" type="button" @click="reset">Сбросить</button>
    </form>

    <div v-if="error" class="alert error" role="alert">{{ error }}</div>

    <template v-if="result">
      <p class="count">Записей: {{ result.totalElements }}</p>
      <div v-if="result.content.length === 0" class="empty">
        <h3>Записей нет</h3>
        <p v-if="filtered">Под эти фильтры ничего не попало — измените их или сбросьте</p>
        <p v-else>Журнал заполнится, когда кто-нибудь добавит книгу, выдаст или примет её</p>
      </div>
      <div v-else class="table-wrap">
        <table class="shelf">
          <thead><tr><th>Время</th><th>Пользователь</th><th>Действие</th><th>Описание</th><th class="hide-sm">Объект</th></tr></thead>
          <tbody>
            <tr v-for="e in result.content" :key="e.id">
              <td class="when">{{ time.format(new Date(e.createdAt)) }}</td>
              <td>{{ e.username }}</td>
              <td><span class="action" :class="e.action">{{ ACTIONS[e.action] ?? e.action }}</span></td>
              <td>{{ e.description }}</td>
              <td class="hide-sm object">
                <RouterLink v-if="bookLink(e)" :to="bookLink(e)">{{ e.entityId }}</RouterLink>
                <span v-else>{{ e.entityType }} {{ e.entityId }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <nav v-if="result.totalPages > 1" class="pager" aria-label="Страницы журнала">
        <button class="btn ghost small" type="button" :disabled="page === 0" @click="goTo(page - 1)">Назад</button>
        <span>Страница {{ page + 1 }} из {{ result.totalPages }}</span>
        <button class="btn ghost small" type="button" :disabled="page + 1 >= result.totalPages" @click="goTo(page + 1)">Вперёд</button>
      </nav>
    </template>
  </div>
</template>

<style scoped>
.filters { display: grid; grid-template-columns: 1.4fr 1.4fr 1fr 1fr auto; gap: 16px; align-items: end; margin-bottom: 32px; }
.count { margin-bottom: 12px; font-size: 14px; color: var(--ink-muted); font-variant-numeric: tabular-nums; }
.when { white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--ink-soft); }
.object { font-size: 13px; color: var(--ink-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
/* цвет — только у действий, которые что-то значат: удаление красное, оплата зелёная */
.action { white-space: nowrap; font-weight: 500; }
.action.BOOK_DELETED { color: var(--stamp); }
.action.FINE_PAID { color: var(--spine); }
@media (max-width: 900px) { .filters { grid-template-columns: 1fr 1fr; } .filters .btn { justify-self: start; } }
</style>
