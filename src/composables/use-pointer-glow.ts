import { onBeforeUnmount, onMounted, type Ref } from 'vue'

/**
 * 指针跟随光效（本地评审批准的视觉轮）：
 * 把指针在容器内的位置写成 CSS 变量 --mx / --my（百分比），供聚光 mask /
 * 卡片视差 / 光晕消费。rAF 节流；仅精确指针（pointer: fine）且未开
 * reduced-motion 时启用；数值只进样式，不落地、不上报（隐私契约不变）。
 */

export interface PointerGlowOptions {
  /** 跟随的容器元素 */
  target: Ref<HTMLElement | null>
}

export function usePointerGlow({ target }: PointerGlowOptions): void {
  let frame = 0
  let unbind: (() => void) | null = null

  function enabled(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  }

  onMounted(() => {
    const el = target.value
    if (el === null || !enabled()) return

    let nextX = 50
    let nextY = 50

    const apply = (): void => {
      frame = 0
      el.style.setProperty('--mx', `${nextX}%`)
      el.style.setProperty('--my', `${nextY}%`)
    }

    const onMove = (event: PointerEvent): void => {
      const rect = el.getBoundingClientRect()
      nextX = ((event.clientX - rect.left) / rect.width) * 100
      nextY = ((event.clientY - rect.top) / rect.height) * 100
      el.style.setProperty('--spot-o', '1')
      if (frame === 0) frame = requestAnimationFrame(apply)
    }

    /** 指针离开：光斑淡出（--spot-o 由聚光层 CSS 消费；初始缺省 0 = 隐藏） */
    const onLeave = (): void => {
      el.style.setProperty('--spot-o', '0')
    }

    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave, { passive: true })
    unbind = () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      if (frame !== 0) cancelAnimationFrame(frame)
    }
  })

  onBeforeUnmount(() => {
    unbind?.()
  })
}
