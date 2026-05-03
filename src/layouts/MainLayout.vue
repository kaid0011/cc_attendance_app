<template>
  <q-layout view="lHh Lpr lFf">
        <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { useAttendanceStore } from '@/stores/attendanceStore'

const store = useAttendanceStore()
</script>

<style scoped>
.q-toolbar {
  min-height: 60px;
}
</style>