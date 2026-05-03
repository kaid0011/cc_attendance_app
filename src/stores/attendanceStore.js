import { defineStore } from 'pinia'
import { supabase } from '@/supabase/config.js'
import { uid } from 'quasar'

export const useAttendanceStore = defineStore('attendanceStore', {
  state: () => ({
    isLoading: false,
    logs: [],
    userProfile: null
  }),

  actions: {
    getDeviceFingerprint() {
      let deviceId = localStorage.getItem('ccas_device_id')
      if (!deviceId) {
        deviceId = uid()
        localStorage.setItem('ccas_device_id', deviceId)
      }
      return deviceId
    },

    // 1. SILENT STARTUP CHECK (Replaces login session checking)
    async checkDeviceStatus() {
      const localDeviceId = this.getDeviceFingerprint()
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, name, position, pay_per_hour, device_id')
        .eq('device_id', localDeviceId)
        .single()

      if (profile) {
        this.userProfile = profile
        return true // Device is recognized and bound
      }
      return false // Device is unknown, needs PIN
    },

    // 2. THE ONE-TIME HANDSHAKE
    async linkDevice(pinCode) {
      this.isLoading = true
      try {
        const localDeviceId = this.getDeviceFingerprint()

        // Find the profile holding this 6-digit manager code
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('id, name, position')
          .eq('link_code', pinCode)
          .single()

        if (error || !profile) {
          return { error: true, message: 'Invalid or expired Link Code.' }
        }

        // Bind the device AND erase the code so it can't be reused
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ 
            device_id: localDeviceId,
            link_code: null 
          })
          .eq('id', profile.id)

        if (updateError) throw updateError

        this.userProfile = profile
        return { error: false, message: 'Device successfully bound!' }
      } catch (err) {
        console.error('Link error:', err)
        return { error: true, message: 'System error during linking.' }
      } finally {
        this.isLoading = false
      }
    },

    // 3. PROCESS STATIC QR
    async processStaticQrScan(scannedText) {
      this.isLoading = true
      try {
        console.log(`[DEBUG] Attempting to process scan for location_code: "${scannedText}"`)

        const { data: location, error: locError } = await supabase
          .from('companies') 
          .select('location_code, qr_wifi_ssid')
          .eq('location_code', scannedText)
          .eq('is_active', true)
          .single()

        if (locError || !location) {
          console.log('[DEBUG] Supabase Fetch Error:', JSON.stringify(locError, null, 2)); 
          return { error: true, message: 'Invalid or inactive location.' }
        }

        return { 
          error: false, 
          message: 'Location Verified', 
          siteData: location 
        }

      } catch (err) {
        console.error('[DEBUG] Try/Catch Block Error:', err)
        return { error: true, message: 'Connection Error.' }
      } finally {
        this.isLoading = false
      }
    },

    // 3.5 SMART CONFIRM ATTENDANCE (Time In / Time Out Logic)
    async confirmAttendance(locationCode) {
      this.isLoading = true
      try {
        console.log(`[DEBUG] Starting confirmAttendance for location: ${locationCode}`)
        
        if (!this.userProfile) {
          throw new Error('Device not bound to a user. UserProfile is missing.')
        }

        console.log(`[DEBUG] User ID: ${this.userProfile.id}`)

        const now = new Date()
        const nowIso = now.toISOString()

        // Step 1: Look for an open shift for this user (time_out is null)
        console.log('[DEBUG] Querying for open shift...')
        const { data: openLog, error: fetchError } = await supabase
          .from('attendance')
          .select('id, time_in')
          .eq('user_id', this.userProfile.id)
          .is('time_out', null)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (fetchError) throw fetchError

        if (openLog) {
          // Step 2a: Open shift found. Process as a TIME OUT.
          console.log('[DEBUG] Open shift found. Logging Time Out.')
          const { error: updateError } = await supabase
            .from('attendance')
            .update({ time_out: nowIso })
            .eq('id', openLog.id)

          if (updateError) throw updateError
          return { error: false, type: 'Time Out' }
          
        } else {
        // Step 2b: No open shift. Process as a TIME IN.
          console.log('[DEBUG] No open shift. Attempting to Log Time In.')

          const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
          const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).toISOString()

          console.log('[DEBUG] Counting today\'s shifts...')
          const { count, error: countError } = await supabase
            .from('attendance')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', this.userProfile.id)
            .gte('time_in', startOfDay)
            .lte('time_in', endOfDay)

          if (countError) throw countError

          if (count >= 2) {
            console.log(`[DEBUG] Blocked: User already has ${count} shifts today.`)
            return { error: true, message: 'Limit reached: You have already completed 2 shifts today.' }
          }

         console.log('[DEBUG] Fetching current profile snapshot...')
          const { data: liveProfile, error: profileError } = await supabase
            .from('profiles')
            .select('pay_per_hour, position')
            .eq('id', this.userProfile.id)
            .single()

          if (profileError) throw profileError

          console.log('[DEBUG] Checking holiday status and global multipliers...')

          // 1. Get today's local date
          const todayStr = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0]

          // 2. Check for Public Holiday
          const { data: holidayData } = await supabase
            .from('public_holidays')
            .select('holiday_name')
            .eq('holiday_date', todayStr)
            .maybeSingle()

          // 3. Get the current global payroll settings
          const { data: settings } = await supabase
            .from('payroll_settings')
            .select('ot_multiplier, holiday_multiplier')
            .eq('id', 1)
            .single()

          const otMult = settings ? settings.ot_multiplier : 1.5;
          const holMult = settings ? settings.holiday_multiplier : 2.0;
          const isHol = !!holidayData;

          console.log('[DEBUG] Inserting new Time In row with Ledger data...')
          const { error: insertError } = await supabase
            .from('attendance')
            .insert({
              user_id: this.userProfile.id,
              location_code: locationCode,
              time_in: nowIso,
              
              // HISTORICAL SNAPSHOTS (The Ledger):
              position: liveProfile.position,
              pay_rate: liveProfile.pay_per_hour, // THIS IS THE FIX! Stamping the base rate.
              is_holiday: isHol,
              snapshot_ot_multiplier: otMult,
              snapshot_hol_multiplier: holMult
            })

          if (insertError) throw insertError
          return { error: false, type: 'Time In' }
        }

      } catch (err) {
        console.error('[DEBUG] EXACT PUNCH ERROR DETAILS:', JSON.stringify(err, null, 2))
        console.error('[DEBUG] PUNCH ERROR MESSAGE:', err.message)
        return { error: true, message: 'Failed to record punch.' }
      } finally {
        this.isLoading = false
      }
    },

    // 4. FETCH LOGS
    async fetchMyAttendanceLogs() {
      this.isLoading = true
      try {
        const deviceId = localStorage.getItem('ccas_device_id')
        
        if (!deviceId) throw new Error('Device not linked.')

        const { data, error } = await supabase.rpc('get_kiosk_attendance', {
          p_device_id: deviceId
        })

        if (error) throw error

        this.logs = data
        console.log('✅ Securely fetched logs:', data)

      } catch (err) {
        console.error('Failed to fetch logs:', err.message)
      } finally {
        this.isLoading = false
      }
    },

    // 5. UNLINK / LOGOUT
    async unlinkDevice() {
      this.userProfile = null
      this.logs = []
    }
  }
})