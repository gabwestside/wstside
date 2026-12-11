const STORAGE_KEY = 'wstside-sidebar'
const COLLAPSED = 'collapsed'

// Runs in <head> before the first paint, so a collapsed sidebar never flashes open.
// The attribute drives the `sidebar-collapsed:` Tailwind variant (tailwind.config.ts).
export const SIDEBAR_INIT_SCRIPT = `try{if(localStorage.getItem('${STORAGE_KEY}')==='${COLLAPSED}')document.documentElement.dataset.sidebar='${COLLAPSED}'}catch(e){}`

const listeners = new Set<() => void>()
let collapsed: boolean | undefined

function readStorage() {
  try {
    return localStorage.getItem(STORAGE_KEY) === COLLAPSED
  } catch {
    return false
  }
}

export function getSidebarCollapsed() {
  collapsed ??= readStorage()
  return collapsed
}

export function applySidebarAttribute() {
  if (getSidebarCollapsed()) {
    document.documentElement.dataset.sidebar = COLLAPSED
  } else {
    delete document.documentElement.dataset.sidebar
  }
}

export function setSidebarCollapsed(next: boolean) {
  collapsed = next

  try {
    localStorage.setItem(STORAGE_KEY, next ? COLLAPSED : 'expanded')
  } catch {
    // Storage unavailable: the choice still holds until the page reloads.
  }

  applySidebarAttribute()
  listeners.forEach((listener) => listener())
}

export function subscribeSidebar(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
