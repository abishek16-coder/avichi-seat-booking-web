import { Maximize2, Minus, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { TransformComponent, TransformWrapper, useControls } from 'react-zoom-pan-pinch'

function ZoomControls() {
  const { zoomIn, zoomOut, resetTransform } = useControls()
  const buttonClass =
    'grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-[#161314]/90 text-oatmeal/70 transition-colors hover:border-champagne/50 hover:text-ivory'

  return (
    <div className="absolute right-3 top-3 z-20 flex flex-row gap-1.5" aria-label="Seat map zoom controls">
      <button type="button" className={buttonClass} onClick={() => zoomIn(0.35)} aria-label="Zoom in on seat map">
        <Plus className="h-4 w-4" />
      </button>
      <button type="button" className={buttonClass} onClick={() => zoomOut(0.35)} aria-label="Zoom out on seat map">
        <Minus className="h-4 w-4" />
      </button>
      <button type="button" className={buttonClass} onClick={() => resetTransform()} aria-label="Reset seat map zoom">
        <Maximize2 className="h-4 w-4" />
      </button>
    </div>
  )
}

export function ZoomWrapper({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <TransformWrapper
        initialScale={1}
        minScale={0.7}
        maxScale={3}
        centerOnInit={false}
        wheel={{ step: 0.12 }}
        pinch={{ step: 6 }}
        doubleClick={{ step: 0.5 }}
        panning={{ velocityDisabled: false }}
      >
        <TransformComponent
          wrapperClass="h-full w-full cursor-grab active:cursor-grabbing"
          contentClass="h-full min-w-[460px] w-full"
        >
          {children}
        </TransformComponent>
        <ZoomControls />
      </TransformWrapper>
    </div>
  )
}
