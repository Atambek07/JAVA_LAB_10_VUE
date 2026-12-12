<script setup>
// Задание 6: «Мои книги» — выдачи вошедшего читателя (номер билета берётся из JWT на сервере).
// ЛР 10: здесь же брони (с отменой) и штрафы; неоплаченный штраф запрещает новые выдачи.
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '../api/library'
import { useNoticesStore } from '../stores/notices'
import { useRealtimeStore } from '../stores/realtime'
import { daysUntil, formatDate, plural } from '../utils/dates'
import { formatMoney } from '../utils/money'
import ConfirmDialog from '../components/ConfirmDialog.vue'

const notices = useNoticesStore()
const realtime = useRealtimeStore()
const loans = ref([])
const reservations = ref([])
const fines = ref([])
const error = ref(null)
const confirm = ref(null)

async function load() {
  try {
    ;[loans.value, reservations.value, fines.value] = await Promise.all([api.myLoans(), api.myReservations(), api.myFines()])
  } catch (e) {
    error.value = e.message
  }
}

// уведомление о закреплении брони приходит в личную очередь — сразу показываем новый статус
let stop = null
onMounted(() => {
  load()
  stop = realtime.on('/user/queue/notifications', load)
})
onUnmounted(() => stop?.())

const activeReservations = computed(() => reservations.value.filter((r) => r.status === 'WAITING' || r.status === 'HELD'))
const unpaid = computed(() => fines.value.filter((f) => !f.paid))
const unpaidTotal = computed(() => unpaid.value.reduce((sum, f) => sum + Number(f.amount), 0))

async function cancel(r) {
  if (!(await confirm.value.ask(`Отменить бронь на «${r.title}»?`, 'Отменить бронь'))) return
  try {
    await api.cancelReservation(r.id)
    reservations.value = reservations.value.filter((x) => x.id !== r.id)
    notices.push('Бронь отменена', 'success')
  } catch (e) {
    error.value = e.message
  }
}

const active = computed(() => loans.value.filter((l) => !l.returnedOn).sort((a, b) => a.dueOn.localeCompare(b.dueOn)))
const history = computed(() => loans.value.filter((l) => l.returnedOn))

function left(loan) {
  const days = daysUntil(loan.dueOn)
  if (days < 0) return { n: -days, text: `${plural(-days, 'день', 'дня', 'дней')} просрочки`, kind: 'late' }
  if (days === 0) return { n: 0, text: 'вернуть сегодня', kind: 'soon' }
  return { n: days, text: `${plural(days, 'день', 'дня', 'дней')} до возврата`, kind: days <= 2 ? 'soon' : 'ok' }
}
</script>

<template>
  <div class="page">
    <div class="page-head"><div><h1>Мои книги</h1><p class="lead">Книги на руках и сроки возврата</p></div></div>
    <div v-if="error" class="alert error" role="alert">{{ error }}</div>

    <div v-if="active.length === 0 && !error" class="empty">
      <h3>У вас нет книг на руках</h3>
      <p>Найдите книгу в <RouterLink to="/books">каталоге</RouterLink> и попросите библиотекаря выдать её</p>
    </div>
    <ul v-else class="cards">
      <li v-for="loan in active" :key="loan.id" class="card" :class="left(loan).kind">
        <div class="count"><strong>{{ left(loan).n }}</strong><span>{{ left(loan).text }}</span></div>
        <div>
          <RouterLink class="title" :to="`/books/${loan.isbn}`">{{ loan.title }}</RouterLink>
          <p class="muted">Вернуть до {{ formatDate(loan.dueOn) }}</p>
        </div>
        <span v-if="loan.overdue" class="stamp">ПРОСРОЧЕНО</span>
      </li>
    </ul>

    <!-- ЛР 10, задание 2: неоплаченные штрафы — первое, что нужно знать читателю -->
    <div v-if="unpaid.length" class="alert error debt" role="status">
      Неоплаченные штрафы: <strong>{{ formatMoney(unpaidTotal) }}</strong>. Пока они не оплачены, новые книги не выдаются — оплатить можно у библиотекаря
    </div>

    <!-- ЛР 10, задание 1: брони -->
    <template v-if="activeReservations.length">
      <h2 class="section-title">Брони</h2>
      <ul class="holds">
        <li v-for="r in activeReservations" :key="r.id" :class="{ held: r.status === 'HELD' }">
          <div>
            <RouterLink class="title" :to="`/books/${r.isbn}`">{{ r.title }}</RouterLink>
            <p v-if="r.status === 'HELD'" class="ready">Отложена для вас до {{ formatDate(r.heldUntil) }}</p>
            <p v-else class="muted">{{ r.position }} место в очереди</p>
          </div>
          <button class="btn ghost small" type="button" @click="cancel(r)">Отменить</button>
        </li>
      </ul>
    </template>

    <template v-if="fines.length">
      <h2 class="section-title">Штрафы</h2>
      <table class="shelf">
        <thead><tr><th>Книга</th><th class="num">Дней просрочки</th><th class="num">Сумма</th><th>Статус</th></tr></thead>
        <tbody>
          <tr v-for="f in fines" :key="f.id">
            <td>{{ f.title }}</td>
            <td class="num">{{ f.daysOverdue }}</td>
            <td class="num">{{ formatMoney(f.amount) }}</td>
            <td><span v-if="f.paid" class="muted">оплачен {{ formatDate(f.paidOn) }}</span><span v-else class="due-tag">не оплачен</span></td>
          </tr>
        </tbody>
      </table>
    </template>

    <template v-if="history.length">
      <h2 class="history-title">Прочитано</h2>
      <table class="shelf">
        <thead><tr><th>Книга</th><th>Взята</th><th>Возвращена</th></tr></thead>
        <tbody>
          <tr v-for="loan in history" :key="loan.id">
            <td>{{ loan.title }}</td><td>{{ formatDate(loan.issuedOn) }}</td><td>{{ formatDate(loan.returnedOn) }}</td>
          </tr>
        </tbody>
      </table>
    </template>
    <ConfirmDialog ref="confirm" />
  </div>
</template>

<style scoped>
.cards { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
/* яркое место — большая цифра дней; её цвет и есть статус, без полос сбоку */
.card {
  position: relative;
  display: flex;
  gap: 20px;
  align-items: center;
  padding: 20px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-m);
  box-shadow: var(--shadow-s);
}
.count { display: grid; justify-items: center; text-align: center; min-width: 72px; }
.count strong { font-family: var(--font-display); font-weight: 500; font-size: 40px; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; color: var(--spine); }
.card.soon .count strong { color: var(--brass); }
.card.late .count strong { color: var(--stamp); }
.count span { margin-top: 4px; font-size: 12px; line-height: 1.3; color: var(--ink-muted); }
.title { font-weight: 500; text-decoration: none; }
.title:hover { text-decoration: underline; text-decoration-color: var(--brass); text-underline-offset: 3px; }
.card .muted { margin-top: 4px; font-size: 14px; }
.card .stamp { position: absolute; right: 16px; top: 12px; }
.history-title, .section-title { margin: 48px 0 16px; }
.debt { margin-top: 32px; }
.holds { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; max-width: 720px; }
.holds li { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 20px; background: var(--card); border: 1px solid var(--line); border-radius: var(--radius-m); }
.holds li.held { border-color: rgba(46, 125, 91, 0.35); background: var(--spine-tint); }
.holds p { margin-top: 2px; font-size: 14px; }
.ready { color: var(--spine); font-weight: 500; }
.due-tag { color: var(--stamp); font-weight: 500; }
</style>
