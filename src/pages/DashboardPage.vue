<template>
  <q-page class="app-bg window-height column no-wrap">

    <div class="header-gradient text-white q-pb-xl safe-area-top header-curve shadow-4">
      <div class="q-py-md q-px-lg row items-center justify-between">
        <div>
          <div class="text-h6 text-weight-bolder tracking-tight">CC Attendance System</div>
          <div class="text-caption text-teal-2 opacity-80 row items-center">
            <q-icon name="lock" size="12px" class="q-mr-xs" /> Device Bound: Secure Mode
          </div>
        </div>
      </div>

      <div class="q-px-lg q-pt-sm row items-center">
        <q-avatar color="white" text-color="primary" size="56px" class="q-mr-md shadow-3 text-weight-bolder text-h6">
          {{ staffInitials }}
        </q-avatar>
        <div class="column">
          <div class="text-subtitle2 text-teal-1 text-weight-medium">{{ timeGreeting }},</div>
          <div class="text-h5 text-weight-bolder text-white" style="line-height: 1.2;">{{ staffName }}</div>
        </div>
      </div>
    </div>

    <div class="q-px-lg" style="margin-top: -32px; position: relative; z-index: 2;">
      <div class="bg-white rounded-xl shadow-modern q-py-lg text-center border-subtle">
        <div class="text-h3 text-blue-grey-9 text-weight-bolder clock-font">{{ currentTime }}</div>
        <div class="text-subtitle2 text-blue-grey-5 text-weight-bold uppercase tracking-widest q-mt-xs">{{ currentDate
          }}</div>
      </div>
    </div>

    <div class="col-grow flex flex-center q-pa-lg">
      <div class="scanner-card bg-white full-width shadow-modern overflow-hidden rounded-2xl border-subtle">
        <div class="row items-center justify-between q-pa-md bg-surface-header border-bottom">
          <div class="text-subtitle1 text-weight-bold text-blue-grey-9">Scan to Time In/Out</div>
          <q-icon name="photo_camera" size="sm" color="primary" />
        </div>

        <q-card-section class="q-pa-lg text-center flex flex-center" style="min-height: 280px;">
          <div v-if="isScanning" class="full-width relative-position">
            <div class="scanner-viewport bg-dark rounded-xl overflow-hidden shadow-inner border-subtle">
              <qrcode-stream @detect="onDetect" @error="onError"></qrcode-stream>
              <div class="scanner-overlay absolute-full flex flex-center">
                <div class="scan-box">
                  <div class="scan-line"></div>
                </div>
              </div>
            </div>
            <q-btn unelevated color="negative" class="q-mt-lg rounded-borders full-width text-weight-bold"
              label="Cancel Scan" icon="close" @click="stopScan" />
          </div>

          <div v-else class="column items-center">
            <div class="bg-blue-50 q-pa-md rounded-full q-mb-md">
              <q-icon name="qr_code_scanner" size="48px" color="primary" />
            </div>
            <q-btn color="primary" label="Open Camera" class="text-weight-bold q-px-xl q-py-md q-mb-md shadow-3"
              style="border-radius: 14px; font-size: 1.1rem; min-width: 220px;" unelevated :loading="store.isLoading"
              @click="startScan" />
            <div class="text-body2 text-blue-grey-5" style="max-width: 220px;">
              Please allow camera permission if the device asks
            </div>
          </div>
        </q-card-section>
      </div>
    </div>

    <div class="bg-cc-teal q-pa-lg column items-center shadow-up-modern rounded-t-3xl relative-position">
      <div class="text-subtitle1 text-white text-weight-bolder text-uppercase q-mb-md tracking-widest">
        Today's Activity
      </div>

      <div class="punches-wrapper full-width" style="max-width: 450px;">
        <table class="punches-table bg-white text-center text-body2 full-width shadow-2">
          <thead class="text-weight-bold text-blue-grey-9 bg-blue-grey-1">
            <tr>
              <th class="q-py-md border-right border-bottom">Shift 1</th>
              <th class="q-py-md border-bottom">Shift 2</th>
            </tr>
          </thead>
          <tbody class="text-blue-grey-8">
            <tr>
              <td class="q-py-sm border-right border-bottom">
                <div class="text-caption text-grey-6 uppercase">Time In</div>
                <div :class="todayLog?.shift_1_in ? 'text-primary text-weight-bold' : 'text-grey-4'">
                  {{ formatTime(todayLog?.shift_1_in) || '--:-- --' }}
                </div>
              </td>
              <td class="q-py-sm border-bottom">
                <div class="text-caption text-grey-6 uppercase">Time In</div>
                <div :class="todayLog?.shift_2_in ? 'text-primary text-weight-bold' : 'text-grey-4'">
                  {{ formatTime(todayLog?.shift_2_in) || '--:-- --' }}
                </div>
              </td>
            </tr>
            <tr>
              <td class="q-py-sm border-right">
                <div class="text-caption text-grey-6 uppercase">Time Out</div>
                <div :class="todayLog?.shift_1_out ? 'text-primary text-weight-bold' : 'text-grey-4'">
                  {{ formatTime(todayLog?.shift_1_out) || '--:-- --' }}
                </div>
              </td>
              <td>
                <div class="text-caption text-grey-6 uppercase">Time Out</div>
                <div :class="todayLog?.shift_2_out ? 'text-primary text-weight-bold' : 'text-grey-4'">
                  {{ formatTime(todayLog?.shift_2_out) || '--:-- --' }}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <q-btn flat no-caps color="white" class="q-mt-lg text-weight-bold" icon="visibility"
        label="View Complete Timesheet" @click="showTimesheet = true" />
    </div>

    <div class="q-py-md text-center app-bg">
      <div class="text-caption text-blue-grey-4 text-weight-bold uppercase tracking-widest" style="font-size: 9px;">
        © 2026 Azaza • All Rights Reserved
      </div>
    </div>

    <q-dialog v-model="showTimesheet" maximized transition-show="slide-up" transition-hide="slide-down">
      <q-card class="column no-wrap bg-blue-grey-1">

        <q-card-section
          class="bg-cc-teal text-white row items-center justify-between q-py-md q-px-lg shadow-2 safe-area-top"
          style="z-index: 10;">
          <div class="row items-center">
            <q-icon name="history" size="sm" class="q-mr-sm" />
            <div class="text-h6 text-weight-bolder">My Attendance Record</div>
          </div>
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="col scroll q-pa-sm q-pa-md-xl">
          <q-card class="timesheet-container shadow-10 bg-white full-width q-mx-auto">

            <div class="bg-blue-grey-9 text-white text-center q-py-md relative-position">
              <div class="text-h6 text-weight-bolder letter-spacing-2">COTTON CARE MANAGEMENT</div>
              <div class="text-caption text-blue-grey-3 uppercase">{{ viewMode }} ATTENDANCE RECORD</div>

              <!-- Added View Mode Toggle Here -->
              <div class="q-mt-md flex flex-center">
                <q-btn-toggle v-model="viewMode" push rounded color="white" text-color="blue-grey-9"
                  toggle-color="primary" toggle-text-color="white" :options="[
                    { label: 'Weekly View', value: 'weekly' },
                    { label: 'Monthly View', value: 'monthly' }
                  ]" size="sm" class="shadow-2" />
              </div>
            </div>

            <div class="row q-pa-lg border-bottom bg-grey-1">
              <div class="col-12 col-md-6 column q-gutter-y-xs">
                <div class="row items-center"><span
                    class="col-4 text-grey-7 text-weight-bold uppercase">Employee:</span> <span
                    class="col-8 text-weight-bolder text-uppercase text-blue-grey-9">{{ employeeMeta.name }}</span>
                </div>
                <div class="row items-center"><span
                    class="col-4 text-grey-7 text-weight-bold uppercase">Position:</span> <span
                    class="col-8 text-weight-medium text-uppercase text-blue-grey-8">{{ employeeMeta.position }}</span>
                </div>
              </div>

              <div class="col-12 col-md-6 column q-gutter-y-xs q-mt-md q-mt-md-none">
                <div class="row items-center no-wrap">
                  <span class="col-4 text-grey-7 text-weight-bold uppercase">Period:</span>
                  <div class="col-8 row items-center no-wrap">
                    <q-btn flat round dense icon="chevron_left" size="sm" color="primary"
                      @click="prevTimesheetPeriod" />
                    <span class="text-weight-bold text-primary q-px-sm" style="white-space: nowrap;">{{
                      employeeMeta.periodText }}</span>
                    <q-btn flat round dense icon="chevron_right" size="sm" color="primary" @click="nextTimesheetPeriod"
                      :disable="isCurrentTimesheetPeriod" />
                  </div>
                </div>
              </div>
            </div>

            <div class="row text-center q-py-lg border-bottom bg-white justify-center">
              <div class="col-12">
                <div class="text-caption text-grey-6 uppercase text-weight-bold tracking-widest">Total Hours</div>
                <!-- Change {{ totalWeeklyHours }} to {{ totalPeriodHours }} -->
<div class="text-h3 text-weight-bolder text-blue-grey-9 q-my-sm clock-font">{{ totalPeriodHours }}</div>
                <div class="text-caption text-grey-5 border-top q-mt-sm q-pt-sm"
                  style="max-width: 200px; margin: 0 auto;">Calculated Total</div>
              </div>
            </div>

            <div class="q-pa-md">
        <q-table
                :rows="displayLogs"
                :columns="columns"
                row-key="date"
                flat
                bordered
                separator="cell"
                hide-bottom
                :pagination="{ rowsPerPage: 31 }"
                class="timesheet-grid"
              >
                <!-- DATE COLUMN (Minimized) -->
                <template v-slot:body-cell-date="props">
                  <q-td :props="props" :class="isWeekend(props.row.date) ? 'bg-grey-2' : ''" style="width: 70px">
                    <div class="text-weight-bolder">{{ date.formatDate(props.row.date, 'MM/DD') }}</div>
                    <div class="text-caption text-grey-7">{{ date.formatDate(props.row.date, 'ddd') }}</div>
                  </q-td>
                </template>

                <!-- VERTICAL STACKED LOGS COLUMN -->
                <template v-slot:body-cell-logs="props">
                  <q-td :props="props" class="q-pa-xs">
                    <div v-if="!props.row.shift_1_in" class="text-grey-4 italic text-caption">No records</div>

                    <div class="column q-gutter-y-xs">
                      <!-- Shift 1 Section -->
                      <div v-if="props.row.shift_1_in" class="bg-blue-grey-1 q-pa-xs rounded-borders border-subtle">
                        <div class="text-weight-bold text-teal-9" style="font-size: 10px">SHIFT 1</div>
                        <div class="row justify-between items-center no-wrap">
                          <span class="text-caption text-grey-8">In: {{ formatTime(props.row.shift_1_in) }}</span>
                          <span class="text-caption text-grey-8">Out: {{ formatTime(props.row.shift_1_out) || '--:--'
                            }}</span>
                        </div>
                      </div>

                      <!-- Shift 2 Section -->
                      <div v-if="props.row.shift_2_in" class="bg-orange-1 q-pa-xs rounded-borders border-subtle">
                        <div class="text-weight-bold text-orange-9" style="font-size: 10px">SHIFT 2</div>
                        <div class="row justify-between items-center no-wrap">
                          <span class="text-caption text-grey-8">In: {{ formatTime(props.row.shift_2_in) }}</span>
                          <span class="text-caption text-grey-8">Out: {{ formatTime(props.row.shift_2_out) || '--:--'
                            }}</span>
                        </div>
                      </div>
                    </div>
                  </q-td>
                </template>

                <!-- PAYABLE HOURS -->
                <template v-slot:body-cell-hours="props">
                  <q-td :props="props" class="text-weight-bolder text-blue-grey-9">
                    {{ props.row.hours_timed_in }}
                  </q-td>
                </template>

                <!-- NOTES -->
                <template v-slot:body-cell-signature="props">
                  <q-td :props="props" class="text-caption" style="max-width: 100px; white-space: normal;">
                    {{ props.row.signature || '--' }}
                  </q-td>
                </template>
              </q-table>
            </div>

            <div class="q-pa-md text-center text-caption text-grey-5">
              This record is generated automatically based on system scan logs.
            </div>
          </q-card>
        </q-card-section>
      </q-card>
    </q-dialog>

  </q-page>
</template>

<style scoped>
/* Core Dashboard Colors */
.app-bg {
  background-color: #e8eef2;
}

.bg-cc-teal {
  background-color: #385a59;
}

.bg-surface-header {
  background-color: #f1f5f9;
}

.bg-blue-50 {
  background-color: #e6f0fa;
}

.header-gradient {
  background: linear-gradient(135deg, #1f3b3a 0%, #385a59 100%);
}

/* Safe Area Handling */
.safe-area-top {
  padding-top: constant(safe-area-inset-top);
  padding-top: env(safe-area-inset-top);
}

/* Dashboard Shapes & Borders */
.header-curve {
  border-bottom-left-radius: 32px;
  border-bottom-right-radius: 32px;
}

.rounded-xl {
  border-radius: 20px;
}

.rounded-2xl {
  border-radius: 24px;
}

.rounded-t-3xl {
  border-top-left-radius: 32px;
  border-top-right-radius: 32px;
}

.border-subtle {
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.border-bottom {
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.border-top {
  border-top: 1px solid rgba(0, 0, 0, 0.08);
}

.border-right {
  border-right: 1px solid rgba(0, 0, 0, 0.08);
}

/* Shadows */
.shadow-modern {
  box-shadow: 0 12px 30px -10px rgba(0, 0, 0, 0.1);
}

.shadow-up-modern {
  box-shadow: 0 -12px 30px -10px rgba(0, 0, 0, 0.15);
}

/* Typography */
.tracking-tight {
  letter-spacing: -0.5px;
}

.tracking-widest {
  letter-spacing: 2px;
}

.letter-spacing-2 {
  letter-spacing: 3px;
}

.clock-font {
  font-family: 'Inter', -apple-system, sans-serif;
  letter-spacing: -1.5px;
}

.uppercase {
  text-transform: uppercase;
}

/* Dashboard UI Components */
.scanner-card {
  transition: transform 0.3s ease;
}

.scanner-viewport {
  height: 280px;
  width: 100%;
  border: 3px solid #1e293b;
}

.scan-box {
  width: 180px;
  height: 180px;
  border: 3px solid #10b981;
  border-radius: 24px;
  box-shadow: 0 0 0 4000px rgba(0, 0, 0, 0.5);
  position: relative;
  overflow: hidden;
}

/* Animated Scanner Line */
.scan-line {
  position: absolute;
  width: 100%;
  height: 4px;
  background: #10b981;
  box-shadow: 0 0 15px #10b981;
  animation: scan 2.5s infinite linear;
}

@keyframes scan {
  0% {
    top: -10%;
    opacity: 0;
  }

  10% {
    opacity: 1;
  }

  90% {
    opacity: 1;
  }

  100% {
    top: 110%;
    opacity: 0;
  }
}

/* Dashboard Punches Table */
.punches-wrapper {
  border-radius: 12px;
  overflow: hidden;
}

.punches-table {
  border-collapse: collapse;
}

.punches-table td {
  height: 60px;
}

/* Timesheet Container (Restored Old Layout) */
.timesheet-container {
  max-width: 900px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #d1d9d8;
}

.timesheet-grid {
  border: 1px solid #ccc;
}

/* Accessible Timesheet Headers (Bold with explicit borders) */
:deep(.q-table th) {
  font-size: 12px;
  text-transform: uppercase;
  border-bottom: 2px solid rgba(0, 0, 0, 0.15) !important;
  border-right: 1px solid rgba(0, 0, 0, 0.1) !important;
  letter-spacing: 1px;
}

:deep(.q-table th:last-child) {
  border-right: none !important;
}

/* Accessible Timesheet Cells (Larger text and explicit borders) */
:deep(.q-table td) {
  font-size: 14px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1) !important;
  border-right: 1px solid rgba(0, 0, 0, 0.08) !important;
  padding: 14px 10px;
}

:deep(.q-table td:last-child) {
  border-right: none !important;
}
</style>
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useQuasar, date } from 'quasar'
import { useAttendanceStore } from '@/stores/attendanceStore'
import { useRouter } from 'vue-router'
import { QrcodeStream } from 'vue-qrcode-reader'
import { CapacitorWifi } from '@capgo/capacitor-wifi'

const $q = useQuasar()
const store = useAttendanceStore()
const router = useRouter()

const isScanning = ref(false)
const showTimesheet = ref(false)
const currentTime = ref('')
const currentDate = ref('')
let timerInterval = null

const formatTime = (val) => val ? date.formatDate(val, 'h:mm A') : ''
const formatDateString = (val) => val ? date.formatDate(val, 'D/M/YYYY') : ''
const formatDay = (val) => val ? date.formatDate(val, 'dddd') : ''

const columns = [
  {
    name: 'date',
    label: 'Date',
    align: 'center',
    field: 'date',
    classes: 'text-weight-bold'
  },
  {
    name: 'logs',
    label: 'Logs (In/Out)',
    align: 'center',
    field: 'shift_1_in'
  },
  {
    name: 'hours',
    label: 'Payable Hours',
    align: 'center',
    field: 'hours_timed_in'
  },
  {
    name: 'signature',
    label: 'Notes',
    align: 'center',
    field: 'signature'
  }
]
const staffName = computed(() => store.userProfile?.name || 'Staff Member')

const staffInitials = computed(() => {
  const name = staffName.value
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
})

const timeGreeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
})

const viewMode = ref('weekly')

const timesheetWeekStart = ref(
  date.startOfDate(date.subtractFromDate(new Date(), { days: new Date().getDay() }), 'day')
)
const timesheetMonthStart = ref(
  date.startOfDate(new Date(), 'month')
)

const prevTimesheetPeriod = () => {
  if (viewMode.value === 'weekly') {
    timesheetWeekStart.value = date.subtractFromDate(timesheetWeekStart.value, { days: 7 })
  } else {
    timesheetMonthStart.value = date.subtractFromDate(timesheetMonthStart.value, { month: 1 })
  }
}

const nextTimesheetPeriod = () => {
  if (viewMode.value === 'weekly') {
    timesheetWeekStart.value = date.addToDate(timesheetWeekStart.value, { days: 7 })
  } else {
    timesheetMonthStart.value = date.addToDate(timesheetMonthStart.value, { month: 1 })
  }
}

const isCurrentTimesheetPeriod = computed(() => {
  if (viewMode.value === 'weekly') {
    const currentWeekStart = date.startOfDate(date.subtractFromDate(new Date(), { days: new Date().getDay() }), 'day')
    return timesheetWeekStart.value >= currentWeekStart
  } else {
    const currentMonthStart = date.startOfDate(new Date(), 'month')
    return timesheetMonthStart.value >= currentMonthStart
  }
})

const employeeMeta = computed(() => {
  let periodLabel = ''
  
  if (viewMode.value === 'weekly') {
    const start = timesheetWeekStart.value
    const end = date.endOfDate(date.addToDate(start, { days: 6 }), 'day')
    periodLabel = `${date.formatDate(start, 'MMM D, YYYY')} - ${date.formatDate(end, 'MMM D, YYYY')}`
  } else {
    periodLabel = date.formatDate(timesheetMonthStart.value, 'MMMM YYYY')
  }
  
  return {
    name: store.userProfile?.name || 'Loading...',
    position: store.userProfile?.position || 'Loading...',
    periodText: periodLabel,
    rate: Number(store.userProfile?.pay_per_hour || 0).toFixed(2)
  }
})

const groupedDailyLogs = computed(() => {
  const rawLogs = store.logs || []
  const dailyGroups = {}

  rawLogs.forEach(log => {
    const rawDate = log.created_at || log.time_in || log.date
    if (!rawDate) return
    const dateKey = rawDate.split('T')[0]
    if (!dailyGroups[dateKey]) dailyGroups[dateKey] = []
    dailyGroups[dateKey].push(log)
  })

  const processed = {}
  for (const [dateKey, rows] of Object.entries(dailyGroups)) {
    const allIns = rows.map(r => r.time_in).filter(t => t !== null).sort()
    const allOuts = rows.map(r => r.time_out).filter(t => t !== null).sort()

    const s1_in = allIns[0] || null
    const s1_out = allOuts[0] || null
    const s2_in = allIns[1] || null
    const s2_out = allOuts[1] || null

    const calcHours = (start, end) => {
      if (!start || !end) return 0
      const diff = new Date(end) - new Date(start)
      return Math.max(0, diff / (1000 * 60 * 60)) 
    }

    const totalRaw = calcHours(s1_in, s1_out) + calcHours(s2_in, s2_out)
    const roundedHours = Math.floor(totalRaw * 2) / 2

    processed[dateKey] = {
      date: dateKey,
      shift_1_in: s1_in,
      shift_1_out: s1_out,
      shift_2_in: s2_in,
      shift_2_out: s2_out,
      raw_hours: totalRaw.toFixed(2),
      hours_timed_in: roundedHours.toFixed(1), 
      signature: rows.find(r => r.signature)?.signature || ''
    }
  }
  return processed
})

const displayLogs = computed(() => {
  const days = []
  
  if (viewMode.value === 'weekly') {
    let currentDay = new Date(timesheetWeekStart.value)
    for (let i = 0; i < 7; i++) {
      const gridDateString = date.formatDate(currentDay, 'YYYY-MM-DD')
      const dailySummary = groupedDailyLogs.value[gridDateString]
      if (dailySummary) {
        days.push(dailySummary)
      } else {
        days.push({
          id: `empty-${i}`, date: gridDateString, shift_1_in: null, shift_1_out: null, shift_2_in: null, shift_2_out: null, hours_timed_in: 0, signature: ''
        })
      }
      currentDay = date.addToDate(currentDay, { days: 1 })
    }
  } else {
    let currentDay = new Date(timesheetMonthStart.value)
    const daysInMonth = date.daysInMonth(currentDay)
    for (let i = 0; i < daysInMonth; i++) {
      const gridDateString = date.formatDate(currentDay, 'YYYY-MM-DD')
      const dailySummary = groupedDailyLogs.value[gridDateString]
      if (dailySummary) {
        days.push(dailySummary)
      } else {
        days.push({
          id: `empty-${i}`, date: gridDateString, shift_1_in: null, shift_1_out: null, shift_2_in: null, shift_2_out: null, hours_timed_in: 0, signature: ''
        })
      }
      currentDay = date.addToDate(currentDay, { days: 1 })
    }
  }
  return days
})

const totalPeriodHours = computed(() => {
  const total = displayLogs.value.reduce((sum, log) => sum + Number(log.hours_timed_in || 0), 0)
  return total.toFixed(2)
})

const todayLog = computed(() => {
  const todayString = date.formatDate(new Date(), 'YYYY-MM-DD')
  return groupedDailyLogs.value[todayString] || null
})

const isWeekend = (dateString) => {
  const dayName = date.formatDate(new Date(dateString), 'dddd')
  return dayName === 'Saturday' || dayName === 'Sunday'
}

const startScan = () => { isScanning.value = true }
const stopScan = () => { isScanning.value = false }

const onError = (err) => {
  isScanning.value = false
  console.error('Camera Error:', err)
  if (err.name === 'NotAllowedError') {
    $q.dialog({ title: 'Camera Blocked', message: 'Please allow camera access in your browser settings.', ok: 'Got it' })
  } else {
    $q.notify({ type: 'negative', message: `Camera error: ${err.message}` })
  }
}
const onDetect = async (detectedCodes) => {
  stopScan();
  const qrString = detectedCodes[0].rawValue.trim();

  let targetLocationCode = qrString;
  if (qrString.startsWith('{')) {
    try {
      const data = JSON.parse(qrString);
      if (data.loc) targetLocationCode = data.loc;
    } catch (e) { console.error('JSON Parse Error:', e); }
  }

  $q.loading.show({ message: 'Verifying Location & Network...' });

  try {
    const result = await store.processStaticQrScan(targetLocationCode);

    if (result.error) {
      $q.notify({ type: 'negative', message: result.message, position: 'top' });
      return;
    }

    // MULTI-WIFI VERIFICATION LOGIC (Using Array from DB)
    const authorizedssid = result.siteData?.qr_wifi_ssid || [];

    // DEBUG LOG 1: See exactly what the database returned
    console.log('[DEBUG] Authorized ssid from DB:', authorizedssid);

    if (authorizedssid.length > 0) {
      const perm = await CapacitorWifi.checkPermissions();
      if (perm.location !== 'granted') {
        await CapacitorWifi.requestPermissions();
      }

      const wifiInfo = await CapacitorWifi.getWifiInfo();
      const currentSsid = wifiInfo.ssid ? wifiInfo.ssid.replace(/"/g, '') : null;

      // DEBUG LOG 2: See what the phone thinks it is connected to
      console.log('[DEBUG] Current Device SSID:', currentSsid);

      // Checks if current network is in the authorized array
      const isAuthorized = authorizedssid.some(ssid => {
        const cleanedSsid = ssid.replace(/"/g, '').trim();
        // Optional: uncomment the line below to see every comparison it attempts
        // console.log(`[DEBUG] Comparing: "${cleanedSsid}" === "${currentSsid}"`); 
        return cleanedSsid === currentSsid;
      });

      // DEBUG LOG 3: Did it find a match?
      console.log('[DEBUG] Is Authorized Match Found?', isAuthorized);

      if (!isAuthorized) {
        $q.notify({
          type: 'warning',
          message: `Unauthorized Network. Please connect to an office Wi-Fi.`,
          caption: `Authorized: ${authorizedssid.join(', ')}`,
          position: 'center',
          icon: 'wifi_off',
          timeout: 5000
        });
        return;
      }
    }

    // Finalize the Punch
    const punchResult = await store.confirmAttendance(targetLocationCode);

    if (punchResult.error) {
      $q.notify({
        type: 'negative',
        message: punchResult.message,
        position: 'center',
        icon: 'error_outline',
        timeout: 4000
      });
    } else {
      const isTimeIn = punchResult.type === 'Time In';

      $q.notify({
        type: 'positive',
        message: `${punchResult.type} Successful!`,
        caption: isTimeIn ? `Welcome to ${targetLocationCode}` : 'Have a great rest!',
        position: 'top',
        icon: isTimeIn ? 'login' : 'logout',
        color: isTimeIn ? 'positive' : 'orange-9',
        timeout: 3000
      });

      await store.fetchMyAttendanceLogs();
    }

  } catch (err) {
    $q.notify({ type: 'negative', message: 'System Error. Try again.' });
  } finally {
    $q.loading.hide();
  }
}

onMounted(async () => {
  const updateClock = () => {
    const now = new Date()
    currentTime.value = date.formatDate(now, 'h:mm A')
    currentDate.value = date.formatDate(now, 'ddd, DD MMM YYYY')
  }
  updateClock()
  timerInterval = setInterval(updateClock, 1000)
  if (!store.userProfile) {
    await store.checkDeviceStatus()
  }
  await store.fetchMyAttendanceLogs()
})

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
})
</script>