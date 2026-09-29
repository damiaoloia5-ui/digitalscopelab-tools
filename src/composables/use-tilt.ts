import type { Directive } from 'vue'

/**
 * 卡片 3D 视差指令（v-tilt）：指针在卡内移动时轻微朝向指针倾斜（≤4°），
 * 离开回弹。纯 transform（GPU 合成层）；仅 pointer: fine 且非 reduced-motion
 * 时激活；只写样式变量，不产生任何数据（与 use-pointer-glow 同一隐私口径）。
 */

const MAX_TILT_DEG = 4

function tiltEnabled(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

interface TiltState {
  frame: number
  onMove: (event: PointerEvent) => void
  onLeave: () => void
}

const states = new WeakMap<HTMLElement, TiltState>()

export const vTilt: Directive<HTMLElement> = {
  mounted(el) {
    if (!tiltEnabled()) return
    let tx = 0
    let ty = 0
    let frame = 0
    const apply = (): void => {
      frame = 0
      el.style.setProperty('--tx', `${tx.toFixed(2)}deg`)
      el.style.setProperty('--ty', `${ty.toFixed(2)}deg`)
    }
    const schedule = (): void => {
      if (frame === 0) frame = requestAnimationFrame(apply)
    }
    const onMove = (event: PointerEvent): void => {
      const rect = el.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width - 0.5
      const py = (event.clientY - rect.top) / rect.height - 0.5
      ty = px * MAX_TILT_DEG * 2
      tx = -py * MAX_TILT_DEG * 2
      schedule()
    }
    const onLeave = (): void => {
      tx = 0
      ty = 0
      schedule()
    }
    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave, { passive: true })
    states.set(el, { frame, onMove, onLeave })
  },
  unmounted(el) {
    const state = states.get(el)
    if (state !== undefined) {
      el.removeEventListener('pointermove', state.onMove)
      el.removeEventListener('pointerleave', state.onLeave)
      if (state.frame !== 0) cancelAnimationFrame(state.frame)
      states.delete(el)
    }
  },
}
