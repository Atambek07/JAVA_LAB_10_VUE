<script setup>
// Задание 2: карточка книги — название, авторы, год, свободные экземпляры, обложка.
// Дополнительно — сведения Open Library из ЛР 7 (издательство, страницы), если сервис ответил.
// ЛР 10: читатель бронирует книгу, когда свободных экземпляров нет; персонал видит очередь броней.
import { computed, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { api } from '../api/library'
import { useAuthStore } from '../stores/auth'
import { useNoticesStore } from '../stores/notices'
import { formatDate } from '../utils/dates'
import BookCover from '../components/BookCover.vue'
import CopiesMeter from '../components/CopiesMeter.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import NotFoundView from './NotFoundView.vue'

const props = defineProps({ isbn: { type: String, required: true } })
const auth = useAuthStore()
const notices = useNoticesStore()
const router = useRouter()

const book = ref(null)
const details = ref(null)
const detailsState = ref('loading') // loading | ok | none
const missing = ref(false)
const error = ref(null)
const flash = ref(notices.takeFlash()) // сообщение после сохранения формы — один раз
const confirm = ref(null)
const myReservation = ref(null) // активная бронь читателя на эту книгу (WAITING или HELD)
const queue = ref([]) // очередь броней — только персоналу
const reserving = ref(false)
const coverVersion = ref(0)
const uploading = ref(false)
const coverInput = ref(null)

// ЛР 7 в интерфейсе: персонал загружает обложку прямо с карточки (сервер проверяет тип по первым байтам и размер)
async function uploadCover(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  uploading.value = true
  error.value = null
  try {
    await api.uploadCover(book.value.isbn, file)
    coverVersion.value = Date.now()
    notices.push('Обложка загружена', 'success')
  } catch (e) {
    error.value = e.message // 415 — не PNG/JPEG, 413 — больше 2 МБ
  } finally {
    uploading.value = false
  }
}

const ACTIVE = ['WAITING', 'HELD']

// Брони не важнее самой карточки: если запрос не удался, карточка всё равно показывается.
async function loadReservations() {
  myReservation.value = null
  queue.value = []
  try {
    if (auth.isReader) {
      myReservation.value = (await api.myReservations()).find((r) => r.isbn === book.value.isbn && ACTIVE.includes(r.status)) ?? null
    } else if (auth.isStaff) {
      queue.value = await api.reservationQueue(book.value.isbn)
    }
  } catch {
    // без брони и очереди карточка остаётся рабочей
  }
}

async function reserve() {
  reserving.value = true
  error.value = null
  try {
    myReservation.value = await api.reserve(book.value.isbn)
    notices.push(`Вы в очереди на «${book.value.title}»`, 'success')
  } catch (e) {
    error.value = e.message // 409: лимит 3 брони, бронь уже есть, книга на руках, есть свободный экземпляр
  } finally {
    reserving.value = false
  }
}

async function cancelReservation() {
  if (!(await confirm.value.ask(`Отменить бронь на «${book.value.title}»?`, 'Отменить бронь'))) return
  try {
    await api.cancelReservation(myReservation.value.id)
    myReservation.value = null
    notices.push('Бронь отменена', 'success')
  } catch (e) {
    error.value = e.message
  }
}

async function load() {
  missing.value = false
  error.value = null
  try {
    book.value = await api.book(props.isbn)
  } catch (e) {
    if (e.status === 404) missing.value = true
    else error.value = e.message
    return
  }
  loadReservations()
  detailsState.value = 'loading'
  try {
    details.value = await api.bookDetails(props.isbn)
    detailsState.value = 'ok'
  } catch {
    detailsState.value = 'none'
  }
}
watch(() => props.isbn, load, { immediate: true })

const isbnPretty = computed(() => book.value?.isbn.replace(/^(\d{3})(\d)(\d{4})(\d{4})(\d)$/, '$1-$2-$3-$4-$5'))

async function remove() {
  if (!(await confirm.value.ask(`Удалить книгу «${book.value.title}» из каталога?`))) return
  try {
    await api.deleteBook(book.value.isbn)
    notices.push(`Книга «${book.value.title}» удалена`, 'success')
    router.push('/books')
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <NotFoundView v-if="missing" what="книги с таким ISBN нет в каталоге" />
  <div v-else class="page">
    <RouterLink class="back" to="/books">Каталог</RouterLink>

    <div v-if="flash" class="alert success" role="status">{{ flash }}</div>
    <div v-if="error" class="alert error" role="alert">{{ error }}</div>

    <article v-if="book" class="book">
      <BookCover :isbn="book.isbn" :title="book.title" size="large" :version="coverVersion" />

      <div class="book-body">
        <h1>{{ book.title }}</h1>
        <p class="authors">{{ book.authors.join(', ') }}</p>

        <dl class="facts">
          <div><dt>Год</dt><dd>{{ book.year }}</dd></div>
          <div><dt>ISBN</dt><dd>{{ isbnPretty }}</dd></div>
          <div><dt>Экземпляры</dt><dd><CopiesMeter :available="book.availableCopies" :total="book.totalCopies" /></dd></div>
          <template v-if="detailsState === 'ok'">
            <div v-if="details.publisher"><dt>Издательство</dt><dd>{{ details.publisher }}</dd></div>
            <div v-if="details.pages"><dt>Страниц</dt><dd>{{ details.pages }}</dd></div>
            <div v-if="details.publishDate"><dt>Издано</dt><dd>{{ details.publishDate }}</dd></div>
          </template>
        </dl>
        <p v-if="detailsState === 'loading'" class="muted">Запрашиваем сведения в Open Library…</p>
        <p v-else-if="detailsState === 'none'" class="muted">В Open Library сведений об этой книге нет</p>

        <!-- ЛР 10, задание 1: бронь читателя -->
        <section v-if="auth.isReader && (myReservation || book.availableCopies === 0)" class="reserve">
          <template v-if="myReservation?.status === 'HELD'">
            <p class="reserve-state held">Книга отложена для вас до {{ formatDate(myReservation.heldUntil) }}</p>
            <p class="muted">Подойдите к библиотекарю — выдать её другому читателю нельзя</p>
          </template>
          <template v-else-if="myReservation">
            <p class="reserve-state"><span class="place">{{ myReservation.position }}</span> место в очереди</p>
            <p class="muted">Когда экземпляр вернут, он будет закреплён за первым в очереди на 3 дня</p>
          </template>
          <template v-else>
            <p class="reserve-state">Все экземпляры на руках</p>
            <p class="muted">Встаньте в очередь — мы сообщим, когда книга освободится</p>
          </template>
          <div class="reserve-actions">
            <button v-if="!myReservation" class="btn" type="button" :disabled="reserving" @click="reserve">Забронировать</button>
            <button v-else class="btn ghost" type="button" @click="cancelReservation">Отменить бронь</button>
          </div>
        </section>

        <!-- ЛР 10, задание 1: очередь броней видит персонал -->
        <section v-if="auth.isStaff && queue.length" class="queue">
          <h2>Очередь: {{ queue.length }}</h2>
          <ol>
            <li v-for="r in queue" :key="r.id">
              <span>{{ r.readerName }} <small class="muted">{{ r.cardNumber }}</small></span>
              <span v-if="r.status === 'HELD'" class="held-tag">отложена до {{ formatDate(r.heldUntil) }}</span>
              <span v-else class="muted">ждёт</span>
            </li>
          </ol>
        </section>

        <div v-if="auth.isStaff" class="book-actions">
          <RouterLink class="btn" :to="`/books/${book.isbn}/edit`">Изменить</RouterLink>
          <button class="btn ghost" type="button" :disabled="uploading" @click="coverInput.click()">{{ uploading ? 'Загружаем…' : 'Загрузить обложку' }}</button>
          <input ref="coverInput" class="visually-hidden" type="file" accept="image/png,image/jpeg" tabindex="-1" aria-hidden="true" @change="uploadCover" />
          <button class="btn danger" type="button" @click="remove">Удалить</button>
        </div>
      </div>
    </article>

    <ConfirmDialog ref="confirm" />
  </div>
</template>

<style scoped>
.back { display: inline-flex; align-items: center; gap: 4px; margin-bottom: 24px; color: var(--ink-muted); text-decoration: none; font-size: 14px; transition: color var(--fast) var(--ease); }
.back::before { content: '‹'; font-size: 18px; line-height: 1; }
.back:hover { color: var(--ink); }
.alert { margin-bottom: 24px; }
.book { display: grid; grid-template-columns: auto 1fr; gap: 48px; align-items: start; }
.authors { font-size: 17px; color: var(--ink-soft); margin: 12px 0 32px; }
.facts { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 20px 32px; margin: 0 0 24px; }
.facts dt { font-size: 13px; color: var(--ink-muted); }
.facts dd { margin: 4px 0 0; font-weight: 500; font-variant-numeric: tabular-nums; }
.book-actions { display: flex; gap: 8px; margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--line); }
/* бронь — тихая панель; место в очереди — крупная цифра, как дни в «Моих книгах» */
.reserve { display: grid; gap: 4px; margin-top: 8px; padding: 20px; border: 1px solid var(--line); border-radius: var(--radius-m); background: var(--card); max-width: 480px; }
.reserve-state { font-weight: 500; display: flex; align-items: baseline; gap: 8px; }
.reserve-state.held { color: var(--spine); }
.place { font-family: var(--font-display); font-size: 32px; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.reserve .muted { font-size: 14px; }
.reserve-actions { margin-top: 12px; }
.queue { margin-top: 32px; max-width: 560px; }
.queue h2 { font-size: 16px; margin-bottom: 12px; font-variant-numeric: tabular-nums; }
.queue ol { margin: 0; padding-left: 20px; display: grid; gap: 8px; font-size: 14px; }
.queue li { padding-left: 4px; }
.queue li > span + span { margin-left: 12px; }
.held-tag { color: var(--spine); font-weight: 500; }
@media (max-width: 720px) { .book { grid-template-columns: 1fr; gap: 24px; } }
</style>
