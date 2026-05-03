<template>
  <q-page class="bg-slate-50 column no-wrap overflow-hidden font-sans">
    
    <div class="header-gradient text-white safe-area-top shadow-sm">
      <div class="column items-center justify-center q-py-xl">
        <q-avatar size="60px" color="white" text-color="teal-9" class="text-weight-bolder shadow-10 q-mb-md">
          CC
        </q-avatar>
        <div class="text-h5 text-weight-bolder text-uppercase tracking-tighter">Device Activation</div>
        <div class="text-caption text-teal-2 font-bold uppercase tracking-widest text-opacity-70 q-mt-xs">
          Secure Enrollment
        </div>
      </div>
    </div>

    <div class="col column items-center justify-between q-pa-lg relative-position q-pb-xl">
      
      <div class="full-width text-center q-mt-sm" style="max-width: 400px;">
        <div class="text-blue-grey-6 text-body2 q-mb-lg q-px-md" style="line-height: 1.5;">
          Ask your manager for your <span class="text-weight-bold text-blue-grey-9">6-digit PIN</span> to securely bind this device to your account.
        </div>
        
        <div class="row justify-center q-gutter-x-sm no-wrap" dir="ltr">
          <div
            v-for="(digit, index) in pinDigits"
            :key="index"
            class="otp-box flex flex-center"
            :class="{ 
              'otp-box-active': currentFocus === index,
              'otp-box-filled': digit !== '' 
            }"
          >
            <div v-if="digit" class="digit-dot"></div>
            <div v-else-if="currentFocus === index" class="focus-cursor"></div>
          </div>
        </div>
      </div>

      <div class="keypad-wrapper">
        <div class="row q-col-gutter-y-md q-col-gutter-x-lg justify-center">
          <div v-for="n in [1, 2, 3, 4, 5, 6, 7, 8, 9]" :key="n" class="col-4 flex flex-center">
            <q-btn round flat class="num-key" @click="pressKey(n)">{{ n }}</q-btn>
          </div>
          <div class="col-4"></div> 
          <div class="col-4 flex flex-center">
            <q-btn round flat class="num-key" @click="pressKey(0)">0</q-btn>
          </div>
          <div class="col-4 flex flex-center">
            <q-btn round flat class="num-key text-blue-grey-2" icon="backspace" size="14px" @click="pressBackspace" />
          </div>
        </div>
      </div>

      <div class="full-width q-px-lg" style="max-width: 320px;">
        <q-btn
          label="Link Device"
          class="full-width text-uppercase btn-modern tracking-tighter text-weight-bolder shadow-2"
          size="lg"
          unelevated
          no-caps
          :disable="!isPinValid"
          :loading="store.isLoading"
          @click="onSubmit"
        >
          <template v-slot:loading>
            <q-spinner-dots color="white" />
          </template>
        </q-btn>
      </div>
    </div>
  </q-page>
</template>

<style scoped>
/* Colors & Typography */
.bg-slate-50 { background-color: #f8fafc; }
.header-gradient { background: linear-gradient(180deg, #1f3b3a 0%, #2d5250 100%); }
.text-teal-9 { color: #1f3b3a !important; }
.text-teal-2 { color: #a5d6a7; }
.tracking-tighter { letter-spacing: 1px; }
.tracking-widest { letter-spacing: 0.15em; }

/* OTP Boxes */
.otp-box {
  width: 40px;
  height: 50px;
  border-radius: 10px;
  background: white;
  border: 1.5px solid #e2e8f0;
  transition: all 0.2s ease;
}
.otp-box-active {
  border-color: #385a59;
  background: #ffffff;
  box-shadow: 0 4px 12px rgba(56, 90, 89, 0.08);
  transform: translateY(-2px);
}
.otp-box-filled {
  border-color: #1f3b3a;
  background: #f1f5f9;
}
.digit-dot {
  width: 10px;
  height: 10px;
  background: #1f3b3a;
  border-radius: 50%;
}
.focus-cursor {
  width: 2px;
  height: 18px;
  background: #385a59;
  animation: blink 1s infinite;
}

/* Keypad (Reduced size as requested) */
.keypad-wrapper {
  width: 100%;
  max-width: 280px; 
}
.num-key {
  width: 60px; 
  height: 60px; 
  font-size: 1.5rem; 
  font-weight: 500;
  color: #334155;
  background: white;
  border: 1px solid #cdd2d8;
  box-shadow: 0 1px 2px rgba(0,0,0,0.03);
}
.num-key:active {
  background: #f1f5f9;
  transform: scale(0.92);
}

/* Primary Button */
.btn-modern {
  background: linear-gradient(135deg, #1f3b3a 0%, #385a59 100%);
  color: white;
  border-radius: 12px;
  height: 54px;
  margin-bottom: 2em !important;
} 
.btn-modern:disabled {
  background: #e2e8f0 !important;
  color: #94a3b8 !important;
  opacity: 1 !important;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.safe-area-top {
  padding-top: constant(safe-area-inset-top);
  padding-top: env(safe-area-inset-top);
}
</style>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useAttendanceStore } from '@/stores/attendanceStore'

const $q = useQuasar()
const router = useRouter()
const store = useAttendanceStore()

const pinDigits = ref(['', '', '', '', '', ''])
const currentFocus = computed(() => {
  const index = pinDigits.value.findIndex(d => d === '')
  return index === -1 ? 5 : index
})

const pinCode = computed(() => pinDigits.value.join(''))
const isPinValid = computed(() => pinDigits.value.every(d => d !== ''))

const pressKey = (num) => {
  const nextIndex = pinDigits.value.findIndex(d => d === '')
  if (nextIndex !== -1) {
    pinDigits.value[nextIndex] = num.toString()
  }
}

const pressBackspace = () => {
  // Find the last filled index
  const lastFilledIndex = [...pinDigits.value].reverse().findIndex(d => d !== '')
  if (lastFilledIndex !== -1) {
    const actualIndex = 5 - lastFilledIndex
    pinDigits.value[actualIndex] = ''
  }
}

const onSubmit = async () => {
  if (!isPinValid.value) return

  const response = await store.linkDevice(pinCode.value)

  if (response.error) {
    $q.notify({ type: 'negative', message: response.message, position: 'top' })
    // Clear PIN on error so they can try again
    pinDigits.value = ['', '', '', '', '', '']
  } else {
    $q.notify({ type: 'positive', message: 'Device securely connected.', position: 'top' })
    router.push('/')
  }
}

onMounted(async () => {
  const isBound = await store.checkDeviceStatus()
  if (isBound) {
    router.push('/')
  }
})
</script>
