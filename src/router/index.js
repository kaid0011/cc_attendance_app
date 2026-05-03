import { route } from 'quasar/wrappers'
import { createRouter, createMemoryHistory, createWebHistory, createWebHashHistory } from 'vue-router'
import routes from './routes'
import { useAttendanceStore } from 'src/stores/attendanceStore'

export default route(function ({ store }) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : (process.env.VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory)

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(process.env.VUE_ROUTER_BASE)
  })

Router.beforeEach(async (to, from, next) => {
  try {
    const attendanceStore = useAttendanceStore(store)
    
    console.log('Mobile Debug: Checking device status...')
    
    const isBound = await attendanceStore.checkDeviceStatus()
    console.log('Mobile Debug: isBound =', isBound)

    if (to.path !== '/link' && !isBound) {
      next('/link')
    } else {
      next()
    }
  } catch (err) {
    console.error('Mobile Router Error:', err)
    next('/link')
  }
})

  return Router
})